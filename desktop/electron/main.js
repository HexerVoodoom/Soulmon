// Soulmon Desktop — processo principal do Electron.
// Cria uma faixa transparente, sempre no topo, encostada na barra de tarefas
// do Windows. O pet anda nessa faixa; a janela é "click-through" (cliques
// atravessam para o que estiver embaixo) exceto quando o mouse está sobre o
// pet — o renderer avisa via IPC ('set-interactive'). Clicar no pet abre uma
// janela separada com o menu de ações.
const { app, BrowserWindow, WebContentsView, Tray, Menu, ipcMain, screen, nativeImage, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { autoUpdater } = require('electron-updater');
// A DECISAO de quem pode navegar e de quem pode publicar token mora fora deste
// arquivo, em `navigationPolicy.js`, porque este aqui nao e importavel por
// teste nenhum (cria janela no corpo do modulo). Ver o cabecalho de la e
// `renderer/src/navigationPolicy.test.ts`. Aqui fica so a fiacao.
const { appOrigin, decideNavigation, decideWindowOpen, isTrustedAuthSender } = require('./navigationPolicy.js');

// Builds de Steam (ver `npm run dist:steam` + desktop/STEAM.md) marcam
// package.json com steamBuild:true via extraMetadata do electron-builder.
// Nessa variante o auto-update via GitHub Releases fica DESLIGADO — a
// atualização passa a ser responsabilidade do SteamPipe (senão os dois
// mecanismos brigariam pelo mesmo binário).
// A leitura da marcacao e a decisao "pode se auto-atualizar?" moram em
// `updatePolicy.js`, testadas em `renderer/src/updatePolicy.test.ts`. A
// comparacao estrita `=== true` que vivia aqui falhava para o lado PERIGOSO
// se a marcacao chegasse como string: o build de Steam se auto-atualizaria
// pelo GitHub por cima do SteamPipe. Ver o cabecalho de updatePolicy.js.
const { shouldAutoUpdate } = require('./updatePolicy.js');
const pkgEmpacotado = require('../package.json');
// Modo app (PoC Steam): em vez do overlay, abre o app completo numa janela.
const { isAppMode, resolveUiMode, sanitizeDestino, restoreMapPosition } = require('./modePolicy.js');
const { criarLoginGoogle } = require('./googleLogin.js');
const APP_MODE = isAppMode(pkgEmpacotado, process.env);

// Altura da faixa: 72 — a criatura a 64 (384 ÷ 6, escala inteira) rente ao
// chão e o balão AO LADO dela, não em cima (canvas Fora do app, D-F7/D-F8;
// era 180 com o pet a 96, que não é divisor inteiro de 384). O menu é uma
// janela própria (ver createMenuWindow), não precisa caber aqui.
// No modo app o pet chega a 192 (Ultra 3x, Huge 4.2x) e o cartão do pet precisa caber na faixa.
const STRIP_HEIGHT = APP_MODE ? 360 : 72;
const PET_SIZE = 64; // mesma constante do renderer (main.ts)
// URL do app web completo — o worker próprio do Soulmon (a mesma das três
// fontes: capacitor.config.json, desktop/renderer/src/config.ts e aqui; régua
// `src/deploy/appUrl.contract.test.ts`). Trocar nas três quando o domínio
// próprio existir.
const FULL_APP_URL = process.env.SOULMON_APP_URL || 'https://soulmon.mateus-sprnd.workers.dev';
// Origem confiavel derivada da URL acima. Como `SOULMON_APP_URL` e env var,
// `appOrigin` recusa o que nao for `https:` (ou `http:` em localhost) e cai no
// default — sem isso uma env com `file:` daria origem opaca ('null') e a
// checagem aceitaria qualquer origem opaca.
const APP_ORIGIN = appOrigin(FULL_APP_URL);
// O CARD do menu mede 340×520 (canvas Fora do app, X4: 480 de altura com
// conta, cabe nos 520). A janela é o card + `MENU_SHADOW` de cada lado, que é
// onde a sombra e os cantos arredondados aparecem sobre o desktop (o body do
// menu.css tem o mesmo padding — mude os dois juntos).
const MENU_CARD = { width: 340, height: 520 };
const MENU_SHADOW = 12;
const MENU_SIZE = { width: MENU_CARD.width + 2 * MENU_SHADOW, height: MENU_CARD.height + 2 * MENU_SHADOW };

// MAPA 3D FLUTUANTE: a casca padrão desde 27/12/2026. A ilha do Mapa, gerada em
// pontos (renderer/src/map/), numa janela transparente sobre a área de trabalho.
// A interface de antes (faixa do pet, ou o app na moldura no modo app) continua
// existindo: é a casca 'classic', e o jogador alterna pela barra do mapa, pela
// bandeja, pelo menu ou pela moldura. A escolha fica em `desktop-prefs.json`.
const MAP_SIZE = { width: 560, height: 620 };
/** @type {'map3d' | 'classic'} */
let uiMode = 'map3d';
/** @type {BrowserWindow | null} */
let mapWin = null;
/** Área (ou `area/predio`) que o mapa pediu e o app ainda não buscou (`nav-take`). @type {string | null} */
let pendingArea = null;
/** Adia a gravação da posição do mapa enquanto ele é arrastado. @type {NodeJS.Timeout | undefined} */
let gravarPosicao;
/** Trocando de casca: fechar a janela velha não encerra o app. */
let switchingUi = false;

const prefsPath = () => path.join(app.getPath('userData'), 'desktop-prefs.json');
function readPrefs() {
  try { return JSON.parse(fs.readFileSync(prefsPath(), 'utf8')) ?? {}; } catch { return {}; }
}
function writePrefs(patch) {
  try { fs.writeFileSync(prefsPath(), JSON.stringify({ ...readPrefs(), ...patch })); } catch { /* disco cheio/sem permissão: vale só nesta sessão */ }
}
/** Texto do processo principal (bandeja): inglês é a base, PT quando o sistema é PT. */
const tr = (pt, en) => (app.getLocale().toLowerCase().startsWith('pt') ? pt : en);

/** @type {BrowserWindow | null} */
let overlayWin = null;
/** @type {BrowserWindow | null} */
let menuWin = null;
/** @type {BrowserWindow | null} */
let fullAppWin = null;
/** Conteúdo web do app dentro da moldura (só no modo app). @type {WebContentsView | null} */
let appView = null;
/** Modo app: o Soulmon que está passeando na tela, ou null quando está em casa.
 * shortcut: não persiste; reabrir o app traz o Soulmon para casa.
 * @type {{ sprite: string, facesLeft: boolean } | null} */
let petOut = null;
let quitting = false;
/** @type {Tray | null} */
let tray = null;
/**
 * ID token do Firebase capturado da janela do app completo (ver
 * auth-preload.js). Guardado só em memória: expira em ~1h e é reemitido pelo
 * SDK dentro daquela janela, que reenvia por IPC. Nunca vai pra disco.
 * @type {{ token: string, email: string, exp: number } | null}
 */
let authSession = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (uiMode === 'map3d') { if (mapWin) { mapWin.restore(); mapWin.show(); } return; }
    if (APP_MODE) { openFullApp(); return; }
    if (overlayWin) overlayWin.showInactive();
  });

  app.whenReady().then(() => {
    uiMode = resolveUiMode(readPrefs(), process.env);
    startUi();
    screen.on('display-metrics-changed', positionOverlay);
    screen.on('display-added', positionOverlay);
    screen.on('display-removed', positionOverlay);

    // Primeiro lançamento: abre o menu sozinho. Sem isso o app "não faz nada"
    // ao abrir — o pet aparece numa faixa fina da barra de tarefas e o usuário
    // não tem como adivinhar que precisa clicar nele. Na Steam isso é pior
    // ainda: clicou em "Jogar" e nenhuma janela apareceu.
    if (uiMode === 'classic' && !APP_MODE && isFirstRun()) setTimeout(() => createMenuWindow(), 1200);

    if (shouldAutoUpdate({ isPackaged: app.isPackaged, pkg: pkgEmpacotado })) {
      checkForUpdates();
      setInterval(checkForUpdates, 4 * 60 * 60 * 1000); // a cada 4h
    }
  });
}

/** Abre a casca escolhida. No mapa 3D a bandeja existe nas duas variantes (é onde mora o "voltar"). */
function startUi() {
  if (uiMode === 'map3d') {
    createMapWindow();
    createTray();
  } else if (APP_MODE) {
    tray?.destroy(); tray = null;
    openFullApp();
  } else {
    createOverlay();
    createTray();
  }
}

/** Troca de casca ao vivo: abre a nova ANTES de fechar a velha, para o app nunca ficar sem janela. */
function switchUi(mode) {
  if (mode === uiMode) return;
  switchingUi = true;
  uiMode = mode;
  writePrefs({ ui: mode });
  startUi();
  if (mode === 'classic') {
    mapWin?.destroy();
  } else if (!APP_MODE) {
    overlayWin?.destroy();
    menuWin?.close();
  }
  switchingUi = false;
}

function createMapWindow() {
  if (mapWin) { mapWin.show(); return; }
  const prefs = readPrefs();
  const telas = screen.getAllDisplays().map(d => d.workArea);
  const wa = screen.getPrimaryDisplay().workArea;
  const pos = restoreMapPosition(prefs.mapPos, MAP_SIZE, telas)
    ?? { x: wa.x + wa.width - MAP_SIZE.width - 24, y: wa.y + wa.height - MAP_SIZE.height - 24 };
  mapWin = new BrowserWindow({
    ...pos,
    ...MAP_SIZE,
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    show: false,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Soulmon',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  if (prefs.pinned === true) mapWin.setAlwaysOnTop(true, 'floating');
  // Fora da ilha o clique atravessa; o renderer avisa quando o ponteiro está sobre ela
  // ('set-interactive'). `forward` só existe no Windows: nas outras plataformas a janela
  // fica sempre interativa, senão nunca mais receberia o mouse.
  if (process.platform === 'win32') mapWin.setIgnoreMouseEvents(true, { forward: true });
  mapWin.loadFile(path.join(__dirname, '..', 'dist-renderer', 'map.html'));
  mapWin.once('ready-to-show', () => mapWin?.show());
  // 'move' e não 'moved': este existe só no Windows e no macOS.
  mapWin.on('move', () => {
    clearTimeout(gravarPosicao);
    gravarPosicao = setTimeout(() => { if (mapWin) { const [x, y] = mapWin.getPosition(); writePrefs({ mapPos: { x, y } }); } }, 400);
  });
  mapWin.on('closed', () => {
    clearTimeout(gravarPosicao);
    mapWin = null;
    if (uiMode === 'map3d' && !switchingUi) app.quit();
  });
}

/**
 * É a primeira vez que este app roda nesta máquina?
 *
 * Marca com um arquivo em `userData` (e não no localStorage) porque quem
 * decide é o processo principal, antes de qualquer janela existir. Erro de
 * escrita = trata como "não é primeira vez": abrir o menu à toa toda vez
 * incomodaria mais do que não abrir.
 */
function isFirstRun() {
  try {
    const marker = path.join(app.getPath('userData'), 'first-run-done');
    if (fs.existsSync(marker)) return false;
    fs.writeFileSync(marker, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

function checkForUpdates() {
  autoUpdater.checkForUpdatesAndNotify().catch(() => {
    // Sem internet ou sem release publicado ainda — silencioso, tenta de novo depois.
  });
}

// Baixa sozinho e instala na próxima vez que o app fechar — nunca precisa
// baixar/rodar o instalador de novo manualmente a partir do GitHub. (Só na
// build normal — na build de Steam isso nunca é chamado, ver shouldAutoUpdate.)
autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.on('update-downloaded', () => {
  if (overlayWin) overlayWin.webContents.send('update-ready');
});

function positionOverlay() {
  if (!overlayWin) return;
  // workArea exclui a barra de tarefas → o rodapé da janela encosta no topo
  // da barra, e o pet "anda em cima" dela como se fosse o chão.
  const wa = screen.getPrimaryDisplay().workArea;
  overlayWin.setBounds({
    x: wa.x,
    y: wa.y + wa.height - STRIP_HEIGHT,
    width: wa.width,
    height: STRIP_HEIGHT,
  });
}

function createOverlay() {
  const wa = screen.getPrimaryDisplay().workArea;
  overlayWin = new BrowserWindow({
    x: wa.x,
    y: wa.y + wa.height - STRIP_HEIGHT,
    width: wa.width,
    height: STRIP_HEIGHT,
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 'screen-saver' fica acima de (quase) tudo, inclusive da própria taskbar.
  overlayWin.setAlwaysOnTop(true, 'screen-saver');
  overlayWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Começa deixando tudo atravessar; forward:true mantém os mousemove
  // chegando ao renderer (só funciona no Windows — nosso alvo).
  overlayWin.setIgnoreMouseEvents(true, { forward: true });

  overlayWin.loadFile(path.join(__dirname, '..', 'dist-renderer', 'index.html'));
  overlayWin.once('ready-to-show', () => overlayWin.showInactive());
  overlayWin.on('closed', () => { overlayWin = null; });
}

/**
 * @param {number|undefined} petCenterX Centro do pet em coordenadas do overlay
 *   (0..workArea.width), mandado pelo renderer no clique. Undefined = centraliza.
 */
function createMenuWindow(petCenterX) {
  if (menuWin) {
    positionMenuNearPet(petCenterX);
    menuWin.show();
    menuWin.focus();
    return;
  }
  menuWin = new BrowserWindow({
    width: MENU_SIZE.width,
    height: MENU_SIZE.height,
    frame: false,
    resizable: false,
    show: false,
    skipTaskbar: false,
    // Transparente pra CSS desenhar cantos arredondados + sombra própria
    // (janela quadrada por baixo ficaria visível atrás do card arredondado).
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Soulmon',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  positionMenuNearPet(petCenterX);

  menuWin.loadFile(path.join(__dirname, '..', 'dist-renderer', 'menu.html'));
  menuWin.once('ready-to-show', () => menuWin.show());
  menuWin.on('closed', () => { menuWin = null; });
}

/** Abre a janela colada no pet: horizontalmente centrada nele, encostada
 * logo acima do sprite (em vez do canto fixo da tela). */
function positionMenuNearPet(petCenterX) {
  if (!menuWin) return;
  if (uiMode === 'map3d' && mapWin) {
    // No mapa 3D o menu abre AO LADO da ilha (à esquerda; sem espaço, à direita), dentro da tela dela.
    const b = mapWin.getBounds();
    const area = screen.getDisplayMatching(b).workArea;
    const esq = b.x - MENU_SIZE.width - 8;
    const mx = esq >= area.x + 8 ? esq : Math.min(b.x + b.width + 8, area.x + area.width - MENU_SIZE.width - 8);
    const my = Math.min(Math.max(b.y + (b.height - MENU_SIZE.height) / 2, area.y + 8), area.y + area.height - MENU_SIZE.height - 8);
    menuWin.setBounds({ x: Math.round(mx), y: Math.round(my), width: MENU_SIZE.width, height: MENU_SIZE.height });
    return;
  }
  const wa = screen.getPrimaryDisplay().workArea;
  const centerX = wa.x + (petCenterX ?? wa.width / 2);
  const x = Math.round(
    Math.min(Math.max(centerX - MENU_SIZE.width / 2, wa.x + 8), wa.x + wa.width - MENU_SIZE.width - 8),
  );
  const petTop = wa.y + wa.height - PET_SIZE;
  const y = Math.round(Math.max(wa.y + 8, petTop - MENU_SIZE.height - 8));
  menuWin.setBounds({ x, y, width: MENU_SIZE.width, height: MENU_SIZE.height });
}

function createTray() {
  tray?.destroy();
  const icon = nativeImage
    .createFromPath(path.join(__dirname, 'assets', 'icon.png'))
    .resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Soulmon');
  const mapa = uiMode === 'map3d';
  tray.setContextMenu(Menu.buildFromTemplate([
    mapa
      ? { label: tr('Mostrar/ocultar o mapa', 'Show/hide the map'), click: () => { if (mapWin) mapWin.isVisible() ? mapWin.hide() : mapWin.show(); } }
      : { label: tr('Mostrar/ocultar pet', 'Show/hide pet'), click: () => { if (overlayWin) overlayWin.isVisible() ? overlayWin.hide() : overlayWin.showInactive(); } },
    { label: tr('Abrir menu', 'Open menu'), click: () => createMenuWindow() },
    { label: tr('Abrir Soulmon completo', 'Open full Soulmon'), click: openFullApp },
    { type: 'separator' },
    mapa
      ? { label: tr('Usar a interface clássica', 'Use the classic interface'), click: () => switchUi('classic') }
      : { label: tr('Usar o mapa 3D', 'Use the 3D map'), click: () => switchUi('map3d') },
    { type: 'separator' },
    { label: tr('Sair', 'Quit'), click: () => app.quit() },
  ]));
  tray.on('click', () => {
    if (uiMode === 'map3d') { if (mapWin) { mapWin.restore(); mapWin.show(); mapWin.focus(); } return; }
    createMenuWindow();
  });
}

// Moldura do modo app: a tela do celular (390×844) encolhida para caber, com
// zoom proporcional, mais a barra própria (arrastar/fechar) e a borda do
// `frame.html` (mude as medidas nos dois). shortcut: tamanho fixo, sem
// redimensionar; mudar quando o dono pedir janela ajustável.
const PHONE = { width: 390, height: 844 };
const FRAME = { top: 40, side: 12 };

function createAppFrame(areaUtil, webPreferences) {
  const viewH = Math.min(PHONE.height, areaUtil.height - FRAME.top - FRAME.side);
  const viewW = Math.round((viewH * PHONE.width) / PHONE.height);
  const win = new BrowserWindow({
    width: viewW + 2 * FRAME.side,
    height: viewH + FRAME.top + FRAME.side,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    backgroundColor: '#0b1f22',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Soulmon',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  win.loadFile(path.join(__dirname, 'frame.html'));
  appView = new WebContentsView({ webPreferences });
  win.contentView.addChildView(appView);
  appView.setBounds({ x: FRAME.side, y: FRAME.top, width: viewW, height: viewH });
  appView.webContents.on('did-finish-load', () => appView?.webContents.setZoomFactor(viewW / PHONE.width));
  // Com o Soulmon passeando, fechar só esconde: o balão dele reabre o app.
  win.on('close', (event) => {
    if (!petOut || quitting) return;
    event.preventDefault();
    win.hide();
  });
  return win;
}

function setPetOut(next) {
  petOut = next;
  if (!next) overlayWin?.destroy();
  else if (overlayWin) overlayWin.webContents.send('pet-look', next);
  else createOverlay();
  appView?.webContents.send('pet-out-changed', !!next);
}

function openFullApp() {
  if (fullAppWin) {
    if (fullAppWin.isMinimized()) fullAppWin.restore();
    fullAppWin.show();
    fullAppWin.focus();
    return;
  }
  // O app web completo (mesmo do celular). Além de ser o app inteiro, esta
  // janela é o nosso fluxo de LOGIN: o auth-preload observa o Firebase Auth
  // lá dentro e devolve o ID token por IPC (ver docs/PLANO-DESKTOP-STEAM.md,
  // fase 2c). Sem isso, quando o servidor passar a exigir token, o overlay
  // pararia de sincronizar sem ter como se autenticar.
  // Limitado à área útil: 860 não cabe num notebook de 768 de altura.
  const areaUtil = screen.getPrimaryDisplay().workArea;
  const webPreferences = {
    preload: path.join(__dirname, 'auth-preload.js'),
    contextIsolation: true,
    nodeIntegration: false,
    // Partição persistente: o login sobrevive a fechar/reabrir a janela.
    partition: 'persist:soulmon-app',
  };
  fullAppWin = APP_MODE ? createAppFrame(areaUtil, webPreferences) : new BrowserWindow({
    width: 480,
    height: Math.min(860, areaUtil.height),
    minWidth: 360,
    minHeight: 560,
    backgroundColor: '#0b1f22',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Soulmon',
    autoHideMenuBar: true,
    webPreferences,
  });
  const contents = appView ? appView.webContents : fullAppWin.webContents;
  // F-2 da auditoria: o preload e propriedade da JANELA, nao da URL. Sem as
  // duas travas abaixo, qualquer navegacao para fora entregaria
  // `window.soulmonDesktopAuth` para a origem nova — que entao publicaria o
  // token DELA e desviaria os dados da vitima para a conta do atacante.
  // `will-redirect` junto com `will-navigate` porque redirecionamento de
  // servidor (302 para outra origem) NAO passa por `will-navigate`.
  for (const evento of ['will-navigate', 'will-redirect']) {
    contents.on(evento, (event, url) => {
      const decisao = decideNavigation(url, APP_ORIGIN);
      if (decisao.allow) return;
      event.preventDefault();
      if (decisao.openExternal) shell.openExternal(decisao.openExternal);
    });
  }
  // `target="_blank"` do app vira `window.open` aqui. Nunca abre dentro do
  // Electron: seria uma janela sem barra de endereco (e, sem handler, com
  // heranca de preload). Vai para o navegador do sistema, onde o usuario ve
  // para onde foi.
  contents.setWindowOpenHandler(({ url }) => {
    const decisao = decideWindowOpen(url);
    if (decisao.openExternal) shell.openExternal(decisao.openExternal);
    return { action: 'deny' };
  });
  // Sem rede a janela ficaria em branco: mostra aviso local com "tentar de novo".
  // -3 é navegação abortada (inclusive a que a política acima cancela).
  contents.on('did-fail-load', (_e, code, _desc, _url, isMainFrame) => {
    if (!isMainFrame || code === -3) return;
    contents.loadFile(path.join(__dirname, 'offline.html'));
  });
  contents.loadURL(FULL_APP_URL);
  // Página pronta: se o mapa 3D pediu uma área, o app vem buscar (`nav-take`).
  contents.on('did-finish-load', () => { if (pendingArea) contents.send('nav-go'); });
  fullAppWin.on('closed', () => {
    fullAppWin = null;
    appView = null;
    // No mapa 3D o app completo é uma janela a mais: fechá-la não encerra o Soulmon.
    if (APP_MODE && uiMode === 'classic' && !switchingUi) app.quit();
  });
}

ipcMain.on('set-interactive', (event, on) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  // A faixa do pet, como sempre; e o mapa 3D, só no Windows (ver createMapWindow).
  if (win === overlayWin || (win === mapWin && process.platform === 'win32')) win.setIgnoreMouseEvents(!on, { forward: true });
});

// ------------------------------------------------------------- mapa 3D
/** O pedido veio de uma janela NOSSA (arquivo local), não do app web nem de página de fora. */
const deJanelaLocal = (event) => String(event.senderFrame?.url ?? '').startsWith('file:');
ipcMain.handle('ui-info', () => ({ ui: uiMode, appMode: APP_MODE, pinned: readPrefs().pinned === true }));
ipcMain.on('ui-set', (event, mode) => {
  if (!deJanelaLocal(event)) return;
  if (mode === 'map3d' || mode === 'classic') switchUi(mode);
});
ipcMain.on('open-area', (event, area) => {
  if (!mapWin || event.sender !== mapWin.webContents) return;
  const pedida = sanitizeDestino(area);
  if (!pedida) return; // fora da lista: nem abre janela, nem apaga um pedido válido que ainda espera
  pendingArea = pedida;
  const jaAberto = !!fullAppWin;
  openFullApp();
  // Janela que já estava aberta: avisa na hora. A recém-criada avisa no `did-finish-load`.
  if (jaAberto) (appView ? appView.webContents : fullAppWin?.webContents)?.send('nav-go');
});
// O app web busca (e consome) a área pedida. Só a origem confiável do app.
ipcMain.handle('nav-take', (event) => {
  if (!isTrustedAuthSender(event.senderFrame?.url, APP_ORIGIN)) return null;
  const area = pendingArea;
  pendingArea = null;
  return area;
});
ipcMain.on('map-pin', (event, on) => {
  if (!mapWin || event.sender !== mapWin.webContents) return;
  mapWin.setAlwaysOnTop(on === true, 'floating');
  writePrefs({ pinned: on === true });
});
ipcMain.on('window-move-by', (event, dx, dy) => {
  if (!mapWin || event.sender !== mapWin.webContents) return;
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
  const [x, y] = mapWin.getPosition();
  const lim = (v) => Math.round(Math.min(400, Math.max(-400, v)));
  mapWin.setPosition(x + lim(dx), y + lim(dy));
});

ipcMain.on('open-menu', (_event, petCenterX) => createMenuWindow(petCenterX));
ipcMain.on('open-full-app', openFullApp);
// Soulmon andando na tela (modo app). Só o app confiável manda o Soulmon sair; o overlay chama de volta.
ipcMain.on('pet-set-out', (event, payload) => {
  if (!APP_MODE || !isTrustedAuthSender(event.senderFrame?.url, APP_ORIGIN)) return;
  const sprite = String(payload?.sprite ?? '');
  if (!/^(https:|data:image\/)/.test(sprite) && !sprite.startsWith(`${APP_ORIGIN}/`)) return;
  const i = payload?.info ?? {};
  const num = (v, min, max) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : 0);
  const txt = (v) => String(v ?? '').slice(0, 40);
  const info = {
    scale: num(i.scale, 0.5, 4.5) || 1,
    name: txt(i.name), stageName: txt(i.stageName),
    hearts: num(i.hearts, 0, 99), maxHearts: num(i.maxHearts, 0, 99),
    energy: num(i.energy, 0, 999), maxEnergy: num(i.maxEnergy, 0, 999),
  };
  setPetOut({ sprite, facesLeft: payload.facesLeft === true, info });
});
// Login com Google no navegador do sistema (o Google recusa janela embutida; ver googleLogin.js).
const loginGoogle = criarLoginGoogle({
  http: require('node:http'),
  randomBytes: require('node:crypto').randomBytes,
  timingSafeEqual: require('node:crypto').timingSafeEqual,
  abrir: (url) => shell.openExternal(url).then(
    () => console.error('[google-login] openExternal ok'),
    (e) => { console.error('[google-login] openExternal falhou:', e?.message); throw e; },
  ),
  appUrl: FULL_APP_URL,
});
ipcMain.handle('google-sign-in', async (event) => {
  if (!isTrustedAuthSender(event.senderFrame?.url, APP_ORIGIN)) return { error: 'origem' };
  const r = await loginGoogle.iniciar();
  if ('idToken' in r) openFullApp(); // traz a janela do app de volta à frente
  return r;
});
ipcMain.on('pet-home',() => { if (APP_MODE) { setPetOut(null); openFullApp(); } });
ipcMain.handle('pet-is-out', () => !!petOut);
ipcMain.handle('pet-info', () => ({ appMode: APP_MODE, look: petOut }));
// Botão de som da moldura: o modal vive no app web (volumes ficam no localStorage dele).
ipcMain.on('open-sound', () => {
  if (APP_MODE) appView?.webContents.send('open-sound');
});
ipcMain.on('window-control', (event, action) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (action === 'minimize') win?.minimize();
  if (action === 'close') win?.close();
});
// Fecha o APP inteiro (overlay + menu + tray) — não só a janela do menu.
ipcMain.on('app-quit', () => app.quit());
// Minimiza só a janela do menu (vira ícone na barra de tarefas do Windows).
ipcMain.on('menu-minimize', () => { menuWin?.minimize(); });
// Estado mudou numa janela (menu) — avisa o overlay pra recarregar e refletir
// o sprite/hearts atualizados sem precisar reiniciar o app.
ipcMain.on('state-changed', (event) => {
  for (const win of [overlayWin, menuWin, mapWin]) {
    if (win && win.webContents !== event.sender) win.webContents.send('state-changed');
  }
});
// Ação feita no menu (carinho/comida/banho/tarefa) — overlay toca a animação.
ipcMain.on('pet-effect', (_event, emoji, phrase) => {
  if (overlayWin) overlayWin.webContents.send('pet-effect', emoji, phrase);
});

// ------------------------------------------------------------------ auth
// A janela do app completo manda o ID token sempre que ele muda/renova.
ipcMain.on('auth-token', (event, payload) => {
  // O `auth-preload` so expoe canal de SAIDA, entao ninguem LE o token por
  // aqui — o risco e o inverso: injetar o token de OUTRA conta e fazer o
  // overlay da vitima sincronizar para ela. Por isso a checagem e de ORIGEM,
  // nao de formato: payload perfeito de origem errada e exatamente o ataque.
  // `senderFrame` e nao `sender` porque um <iframe> de terceiro compartilha o
  // `sender` da janela mas tem URL propria.
  const senderUrl = event.senderFrame ? event.senderFrame.url : undefined;
  if (!isTrustedAuthSender(senderUrl, APP_ORIGIN)) return;
  // `exp` é normalizado AQUI também (o preload já faz, mas a defesa fica nos
  // dois lados): validade ilegível = 1h a partir de agora (contrato do SDK do
  // Firebase), NUNCA 0 — zero era lido como "sessão eterna" (QA rodada 1 §5).
  const expBruto = payload ? Number(payload.exp) : Number.NaN;
  const exp = Number.isFinite(expBruto) && expBruto > 0 ? expBruto : Date.now() + 60 * 60 * 1000;
  authSession = payload && payload.token
    ? { token: String(payload.token), email: String(payload.email ?? ''), exp }
    : null;
  for (const win of [overlayWin, menuWin, mapWin]) {
    win?.webContents.send('auth-changed', authSession ? { email: authSession.email } : null);
  }
});
// 410 `account-deleted` visto pelo overlay/menu (QA rodada 2): a sessão é
// descartada aqui, no único lugar em que ela mora. Qualquer janela nossa pode
// pedir isto (só apaga; não há o que forjar), e as duas são avisadas.
ipcMain.on('auth-clear', () => {
  authSession = null;
  for (const win of [overlayWin, menuWin, mapWin]) {
    win?.webContents.send('auth-changed', null);
  }
});
// Overlay/menu perguntam o token na hora de sincronizar. Devolve null se
// expirou — o renderer trata como "não autenticado" e pede login de novo.
ipcMain.handle('auth-get', () => {
  if (!authSession) return null;
  // exp é SEMPRE > 0 depois da normalização acima; sem `&&` para nenhum zero
  // passar como "nunca expira" (guard textual em authBridge.test.ts).
  if (Date.now() >= authSession.exp - 30_000) return null;
  return authSession;
});

app.on('before-quit', () => { quitting = true; });

app.on('window-all-closed', () => {
  // Overlay é o app: fechar tudo = sair (sem comportamento macOS de ficar vivo).
  app.quit();
});
