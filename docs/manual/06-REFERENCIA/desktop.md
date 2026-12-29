# Referência — desktop (Electron)

> **Dono:** doc-redator-referencia · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`: exports reconferidos e entradas com comportamento mudado; módulos só com mudança interna não foram relidos, ver linha abaixo); anterior: 09/12/2026 (delta `34c8a1b0..cde933cf`: modo app da Steam — `main.js` `APP_MODE`/moldura/Soulmon passeando, `preload.js`, `auth-preload.js`, `frame.html`, `offline.html`, `main.ts` cartão do pet, `care.ts` › `feedGains`, `tokens.css` `--sm2-credit-ink`); anterior: 09/11/2026 (delta `5229b1be..62f204e1b`: só `desktop/tsconfig.json` — `paths` de `class-system`); anterior: 22/09/2026 (2ª sincronização do dia: delta `a6c1cd8a..592e2c14`, QA Rodada 2 — `jwtExp.js` completa, `main.js` `auth-clear`, `preload.js` `clearAuth`, `cloudSync.ts` `'deleted'`, `menu.ts` sessão zerada no 410, `phrases.ts` frases de vigilância trocadas, `main.ts` `alt=""`) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29); anterior: escrito em 09/12/2026 por doc-redator-referencia, verificado em 09/12/2026 por doc-verificador; anterior: verificado em 09/11/2026 por doc-verificador (delta `5229b1be..62f204e1b` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — conferido símbolo a símbolo; `wc -l` `main.js` 374, `menu.ts` 735, `jwtExp.js` 32; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 §5 — `auth-preload.js` › `DEFAULT_TOKEN_TTL_MS` e `main.js` › `auth-get` conferidos no fonte; anterior: delta `9f4e5a7a..f9faf7a7`, QA geral — só as passagens que o diff tocou, conferidas por grep; anterior: mecânico completo; delta `dc72579e..9875477b` conferido símbolo a símbolo, sha a sha)
> **Não relido em 29/12/2026:** 1 de 5 módulos modificados no delta `c8c639d0..8aba8c29` (mudança interna, sem export novo; contagem: `git diff --name-only --diff-filter=M` menos as entradas com nota de 29/12).
> **Verificação:** `npx tsc -p desktop/tsconfig.json --noEmit && npx vitest run desktop`
> **Não cobre:** regra de negócio em profundidade (→ `02-REGRAS-DE-NEGOCIO.md`), o build/release do desktop (→ `08-INTEGRACOES-E-DEPLOY.md`, `desktop/README.md`), as regras de cuidado em si (→ `src/utils/careRules.ts` em `06-REFERENCIA/utils.md`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

## Índice
- [Visão geral](#visão-geral)
- [desktop/electron — processo principal](#desktopelectron--processo-principal) — `main.js` · `navigationPolicy.js` · `googleLogin.js` · `modePolicy.js` · `updatePolicy.js` · `preload.js` · `auth-preload.js` · `frame.html` · `offline.html`
- [desktop/renderer/src/map — mapa 3D](#desktoprenderersrcmap--mapa-3d-flutuante-casca-padrão-27122026) — `blocks.ts` · `world.ts` · `renderer.ts` · `map.ts`
- [desktop/renderer/src — overlay](#desktoprendererSrc--overlay) — `care.ts` · `cloudSync.ts` · `config.ts` · `state.ts` · `sprites.ts` · `phrases.ts` · `main.ts` · `menu.ts` · `tokens.css`
- [Testes de paridade como régua](#testes-de-paridade-como-régua)

---

## Visão geral

`desktop/` é um app Electron **separado** do bundle web — um "controle remoto" do Soulmon: uma faixa transparente encostada na barra de tarefas do Windows onde o pet anda, mais uma janela de menu para ações de cuidado (carinho, comida, banho, dormir, marcar tarefa). Criar/editar tarefa e todo o resto continuam só no app web. O overlay lê e escreve o MESMO save do celular, via `/api/save` — nunca duplica a regra de cuidado: `care.ts` importa as regras de `src/utils/` (ver footgun 9 do `CLAUDE.md`, item "as regras de CUIDADO deixaram de ser cópia").

A separação de responsabilidade é física, não estilística: `desktop/electron/main.js` faz `require('electron')` e cria janela no corpo do módulo — nenhum teste em `node` consegue importá-lo. Por isso as DECISÕES (política de navegação, política de auto-update) vivem em módulos puros ao lado (`navigationPolicy.js`, `updatePolicy.js`), testáveis, e `main.js` fica só com a FIAÇÃO (chamar, não decidir). O mesmo padrão se repete no renderer: `menu.ts` toca o DOM no topo e não é importável por teste — a fronteira de cuidado testável é `care.ts`.

**`desktop/tsconfig.json` (09/11/2026).** `include` é só `renderer/src/**/*.ts` e `checkJs` segue `false`; novo `paths: { "class-system": ["../vendor/class-system/index.d.ts"] }`. Motivo: os tipos de `src/utils/soulProfile/ficha` (puxados pelo overlay via `dailyReset` → `formaSnapshot`) citam o pacote `class-system` só como TIPO; sem o mapeamento o `tsc -p desktop/tsconfig.json` não resolve o import. É configuração de tipos, não código novo: nenhum módulo do overlay mudou neste delta.

---

## desktop/electron — processo principal

### `desktop/electron/main.js` (655 linhas — `wc -l`, 29/12/2026; 374 em 22/09/2026; 349 em 10/09/2026)
**Dono de:** o processo principal do Electron — cria a janela do overlay (transparente, sempre no topo, click-through exceto sobre o pet) e a janela de menu, gerencia a bandeja (Tray), o IPC entre as janelas, a sessão de auth capturada da janela do app completo, e o auto-update (delegando a DECISÃO a `updatePolicy.js`).
**Modo app (PoC Steam):** `APP_MODE = isAppMode(pkgEmpacotado, process.env)` (`modePolicy.js`). Ligado, não cria overlay/bandeja nem menu de primeira execução: `whenReady` chama só `openFullApp()` (e `second-instance` também), `STRIP_HEIGHT` sobe de 72 para 360 (pet até 192 px e o cartão cabem na faixa), e `openFullApp` usa `createAppFrame` — `BrowserWindow` sem moldura do sistema (`PHONE` 390×844 encolhido para a área útil, `FRAME = {top:40, side:12}`), carrega `frame.html` e põe o app web num `WebContentsView` (`appView`, zoom proporcional, mesmas travas de navegação aplicadas ao `contents` da view). Fechar a moldura com o Soulmon passeando só a esconde (`petOut`); fechar sem ele faz `app.quit()`. Sem rede, `did-fail-load` (exceto `-3`) carrega `offline.html`. Fora do modo app a janela do app completo ganhou `minWidth/minHeight`, ícone e altura limitada à área útil.
**Exports:** nenhum (`module.exports` ausente) — é o entrypoint do processo principal, carregado pelo `package.json` (`main`), sem chamador dentro do próprio repositório em JS. Desde `592e2c14` escuta **`ipcMain.on('auth-clear')`**: zera `authSession` (o único lugar em que a sessão mora) e manda `auth-changed(null)` às duas janelas — é o que o overlay/menu pedem ao ver um 410 `account-deleted`; qualquer janela pode pedir (só apaga; não há o que forjar).
**Canais IPC novos (modo app):** `pet-set-out` (só `isTrustedAuthSender` e só em `APP_MODE`; valida o sprite — `https:`, `data:image/` ou a origem do app — e limita `scale`/nome/corações/energia a faixas fixas; guarda `petOut` e cria/atualiza o overlay via `pet-look`, ou o destrói com `null`), `pet-is-out`/`pet-info` (`invoke`), `pet-home` (volta o Soulmon para casa e reabre o app), `pet-out-changed` (main → app), `open-sound` (moldura → app, abre o modal de volumes), `window-control` (`minimize`/`close` da barra própria), `google-sign-in` (`invoke`, só origem confiável; `criarLoginGoogle(...).iniciar()` e, com `idToken`, traz o app à frente). `before-quit` marca `quitting`.
**Chamado por:** processo Electron (entrypoint), não por outro módulo.
**Régua:** nenhuma direta (não é importável); as decisões que ele delega são travadas por `desktop/renderer/src/navigationPolicy.test.ts` e `updatePolicy.test.ts`.
**Avisos do arquivo:** a DECISÃO de quem pode navegar e de quem pode publicar token mora em `navigationPolicy.js` "porque este aqui não é importável por teste nenhum" (comentário próprio, em PT sem acento — estilo do autor original desta seção). ⚰️ `FULL_APP_URL` citava, em comentário, "aponta pro Pages compartilhado" — resíduo de antes da migração de URL, corrigido em `f9faf7a7` (QA geral de 21/09/2026; o comentário agora nomeia as três fontes e a régua); a URL efetiva (`https://soulmon.mateus-sprnd.workers.dev`) já está certa nas três fontes, travada por `src/deploy/appUrl.contract.test.ts`.

**Estrutura interna (não exportada, para orientação de leitura):**
- `createOverlay()` — janela transparente, `frame:false`, `skipTaskbar:true`, `setAlwaysOnTop(true,'screen-saver')`, `setIgnoreMouseEvents(true,{forward:true})` por padrão (click-through; o renderer avisa via `set-interactive` quando o mouse está sobre o pet). Faixa com `STRIP_HEIGHT = 72` e criatura `PET_SIZE = 64` (era 180/96 até `e2e196b2` — a criatura a 64, ÷6 de 384, escala inteira, rente ao chão; o balão passou a ficar AO LADO dela, não em cima, então não precisa mais de espaço acima do pet).
- `createMenuWindow(petCenterX)` — janela de menu posicionada colada ao pet (`positionMenuNearPet`), transparente para o CSS desenhar cantos arredondados. O card visível mede `MENU_CARD = {340, 520}`; a janela Electron soma `MENU_SHADOW = 12` de cada lado (`MENU_SIZE`), que é o espaço onde a sombra e os cantos arredondados aparecem sobre o desktop — o `body` de `menu.css` usa o mesmo padding.
- `createTray()` — ícone de bandeja com menu (mostrar/ocultar, abrir menu, abrir app completo, sair).
- `openFullApp()` — abre o app web completo numa `BrowserWindow` própria, com `auth-preload.js`, partição persistente (`persist:soulmon-app`) e as duas travas de navegação (`will-navigate`/`will-redirect` → `decideNavigation`; `setWindowOpenHandler` → `decideWindowOpen`), descritas no achado F-2 da auditoria (ver `navigationPolicy.js`).
- Canais IPC: `set-interactive`, `open-menu`, `open-full-app`, `app-quit`, `menu-minimize`, `state-changed` (propaga entre overlay/menu), `pet-effect` (menu → overlay, toca animação), `auth-token` (auth-preload → main, checado por origem via `isTrustedAuthSender`; desde `a6c1cd8a` o `exp` é normalizado AQUI também — ilegível/ausente/0/negativo vira `Date.now() + 1h`, o contrato do SDK do Firebase), `auth-get` (`ipcMain.handle`, devolve `null` se expirado em até 30s de folga; ⚰️ até `f4086ce0` a checagem era `authSession.exp && …`, e `exp: 0` era lido como **sessão eterna** — QA Rodada 1 §5; hoje `exp` é sempre > 0 e a comparação não tem `&&`).
- `isFirstRun()` — marca em `userData/first-run-done`; primeiro lançamento abre o menu sozinho depois de 1,2s.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** **Muda o texto acima.** A casca padrão é o MAPA 3D flutuante (`createMapWindow`, janela 560×620 transparente, `map.html`); overlay e modo app são a casca `classic`. `startUi`/`switchUi` trocam ao vivo e gravam `desktop-prefs.json` (`ui`, `mapPos`, `pinned`); a bandeja (PT/EN) tem o item de troca. IPC novo: `ui-info`, `ui-set` (só janela local), `open-area` (só a janela do mapa; `sanitizeDestino`), `nav-take` (só origem confiável do app), `map-pin`, `window-move-by`. No mapa, fechar o app completo não encerra o processo.

### `desktop/electron/navigationPolicy.js`
**Dono de:** a política de navegação e de confiança da janela do app completo — qual é a origem legítima, se uma navegação de topo pode acontecer, o que fazer com `window.open`, e se um remetente de IPC pode injetar token de auth. Extraído de `main.js` de propósito (achado F-2): decisão pura, testável.
**Exports:**
- `DEFAULT_APP_URL` — `https://soulmon.mateus-sprnd.workers.dev`, tem que bater com `main.js` e com `desktop/renderer/src/config.ts` (travado por `src/deploy/appUrl.contract.test.ts`).
- `appOrigin(rawUrl)` — origem confiável derivada da URL efetivamente carregada; só `https:` (ou `http:` em localhost) — qualquer outra coisa (env var com lixo, `file:`, `data:`) cai no default, nunca em origem opaca `'null'`.
- `decideNavigation(targetUrl, origemConfiavel)` — `{allow, openExternal}`; só a própria origem navega DENTRO da janela com o `auth-preload`; `https:` externo vai para o navegador do sistema; qualquer outro esquema é recusado.
- `decideWindowOpen(targetUrl)` — `window.open`/`target="_blank"` NUNCA abre dentro do Electron (seria uma janela sem barra de endereço, herdando preload) — sempre `allow:false`, `https:` externaliza.
- `isTrustedAuthSender(senderUrl, origemConfiavel)` — o remetente do IPC `auth-token` tem direito de gravar a sessão? Checa `event.senderFrame.url` (o FRAME, não a janela — um `<iframe>` de terceiro compartilha `event.sender` mas tem URL própria).
**Chamado por:** `desktop/electron/main.js`.
**Régua:** `desktop/renderer/src/navigationPolicy.test.ts`.
**Avisos do arquivo:** o ataque do achado F-2 é CONTRAINTUITIVO — `auth-preload.js` só expõe canal de SAÍDA, então uma página hostil não LÊ o token da vítima; o que ela consegue é o INVERSO — publicar o token DELA, e o overlay da vítima passa a sincronizar os dados dela para a conta do atacante (fixação de sessão ao contrário). Por isso a checagem é de ORIGEM do remetente, nunca de formato do payload.

### `desktop/electron/googleLogin.js`

**Dono de:** o login com Google do desktop pelo navegador do sistema (o Google recusa janela embutida): `criarLoginGoogle(dep).iniciar()` sobe um servidor em 127.0.0.1, abre `<app>/desktop-login?port&state` e resolve com `{ idToken }` ou `{ error }` (`timeout` em 3 min, `substituido`, `porta`, `navegador`). Confere `state` (uso único), Host e Origin; ligado em `main.js` pelo IPC `google-sign-in` (só origem confiável) e exposto como `soulmonDesktopAuth.googleSignIn`.

**Régua:** `desktop/renderer/src/googleLogin.test.ts`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** exports que faltavam: `PAGINA` (HTML da resposta ao navegador) e `TEMPO_MAXIMO_MS` (3 min).

### `desktop/electron/modePolicy.js`

**Dono de:** decidir se o processo abre o overlay (padrão) ou o app completo numa janela (modo app, prova de conceito da Steam): `isAppMode(pkg, env)`, ligado por `extraMetadata.appMode` (`dist:steam-app`) ou `SOULMON_DESKTOP_MODE=app`. `electron/offline.html` é o aviso de sem conexão dessa janela.

**Casca da interface (27/12/2026, REGISTRO §DESKTOP-MAPA-3D):** `UI_MODES`/`DEFAULT_UI_MODE` (`'map3d'`), `resolveUiMode(prefs, env)` (preferência gravada ou `SOULMON_DESKTOP_UI=classic|map3d`), `MAP_AREAS`/`MAP_LOTS`/`sanitizeDestino(valor)` (`area` ou `area/predio`, listas fechadas em paridade com `AREAS` de `src/navigation.ts` e `MAPA_LOTES` de `src/utils/desktopNav.ts`) e `restoreMapPosition(salvo, tamanho, areas)` (posição salva só vale se a janela ainda cabe numa tela). `main.js` usa as três em `startUi`/`switchUi`/`createMapWindow` e nos canais `ui-info`/`ui-set`/`open-area`/`nav-take`/`map-pin`/`window-move-by`.

**Régua:** `desktop/renderer/src/modePolicy.test.ts`.

### `desktop/electron/updatePolicy.js`
**Dono de:** a decisão "este processo pode se auto-atualizar sozinho?" — extraída de `main.js` pelo mesmo motivo de `navigationPolicy.js`.
**Exports:**
- `isSteamBuild(pkg)` — o `package.json` empacotado marca este build como Steam? Tolerante de propósito (booleano `true` OU string `'true'` contam) — o erro caro é o falso-negativo (build de Steam se auto-atualizando pelo GitHub por cima do SteamPipe).
- `shouldAutoUpdate({isPackaged, pkg})` — `isPackaged === true` E NÃO é build de Steam (lá quem atualiza é o SteamPipe; os dois mecanismos brigariam pelo mesmo binário).
**Chamado por:** `desktop/electron/main.js`.
**Régua:** `desktop/renderer/src/updatePolicy.test.ts`.
**Avisos do arquivo:** em 26/08/2026 foi PROVADO, lendo o `.asar`, que o valor chega como booleano para uma versão específica do electron-builder; a tolerância à string existe caso isso mude, porque uma comparação estrita `=== true` erraria para o lado PERIGOSO (silenciosamente).

### `desktop/electron/preload.js`
**Dono de:** a ponte `window.soulmonDesktop` exposta na janela do overlay/menu — o único canal entre o renderer (sandboxed, `contextIsolation:true`) e o processo principal.
**Exports:** (via `contextBridge.exposeInMainWorld`, não `module.exports`) `setInteractive`, `openMenu`, `minimizeMenu`, `openFullApp`, `quit`, `onUpdateReady`, `notifyStateChanged`, `onStateChanged`, `sendEffect`, `onEffect`, `getAuth` (invoke → `auth-get`), `onAuthChanged`, `petInfo` (`invoke` → `{appMode, look}`), `onPetLook`, `sendPetHome`, `windowControl(action)` (`'minimize'|'close'`), `openSound` (todos do modo app; `petInfo`/`onPetLook`/`sendPetHome` tipados em `desktop-api.d.ts`) e desde `592e2c14` **`clearAuth()`** (`send('auth-clear')` — descarta a sessão no processo principal depois de um 410; declarado opcional em `desktop-api.d.ts` para o renderer rodar contra um preload antigo).
**Chamado por:** `desktop/renderer/src/main.ts` e `menu.ts`, como `window.soulmonDesktop`.
**Régua:** nenhuma direta; a superfície é exercitada pelos testes que montam `window.soulmonDesktop` como mock (`care.*.parity.test.ts`, `pushCareAction.test.ts`).
**Avisos do arquivo:** nenhum comentário de aviso próprio além dos JSDoc de cada método citados nos exports.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** métodos novos para o mapa 3D: `uiInfo`, `setUiMode`, `openArea`, `setPinned`, `moveWindowBy`.

### `desktop/electron/auth-preload.js`
**Dono de:** a ponte de LOGIN — exposta só na janela do app web completo (`openFullApp`), nunca no overlay/menu.
**Exports:** `window.soulmonDesktopAuth = { isDesktop: true, googleSignIn(), publish(payload) }` — `googleSignIn()` é `invoke('google-sign-in')` (login Google pelo navegador do sistema, `{idToken}` ou `{error}`); `publish` é o canal de SAÍDA do token: a página não consegue ler nada do Electron nem executar nada no processo principal. `payload.token === null` sinaliza logout.
Além disso expõe duas pontes só do modo app: **`soulmonDesktopSound.onOpen(cb)`** (escuta `open-sound`, devolve a função que desinscreve) e **`soulmonDesktopPet`** — `isOut()` (`invoke pet-is-out`), `walk(sprite, facesLeft, info)` (`send pet-set-out`, o main revalida) e `onChange(cb)` (`pet-out-changed`); no overlay antigo o main ignora o pedido. `expDoJwtMs` agora mora no próprio arquivo (`jwtExp.js` ⚰️ apagado).
**Chamado por:** o app web completo (`src/`), quando roda dentro desta janela — detecta `window.soulmonDesktopAuth?.isDesktop` para saber que está no desktop e publica o ID token do Firebase sempre que ele muda/renova.
**Régua:** `desktop/renderer/src/authBridge.test.ts` (desde `a6c1cd8a` fecha o buraco do `exp` em vez de documentá-lo: guard textual de que `main.js` não compara com `&&`).
**Avisos do arquivo:** o token vai só para a MEMÓRIA do processo principal (`authSession` em `main.js`), nunca para disco; expira em ~1h e é reemitido pelo SDK dentro da própria janela. Desde `a6c1cd8a`: `DEFAULT_TOKEN_TTL_MS = 1h` — validade DESCONHECIDA é "vence em 1h", nunca "nunca vence" (⚰️ colapsava em `exp: 0`). **Ordem desde `592e2c14`:** `expiresAt` legível do app → **`exp` do próprio JWT** (`expDoJwtMs(payload.token)`, dentro do próprio preload desde 29/11/2026: preload em sandbox não faz `require` de arquivo local) → 1 h.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** ponte nova `soulmonDesktopNav` (`take()` = `nav-take`; `onGoTo(cb)` = evento `nav-go`), consumida por `src/utils/desktopNav.ts` / `useDesktopNav`.

### `desktop/electron/frame.html`
**Dono de:** a moldura do modo app — barra de 40 px arrastável (`-webkit-app-region: drag`) com o título e três botões (som → `soulmonDesktop.openSound()`, minimizar e fechar → `windowControl`), borda turquesa/cobre desenhada em CSS. Carregada por `createAppFrame` com o `preload.js`; CSP `default-src 'none'`. As medidas (barra 40, borda 12) espelham `FRAME` em `main.js`.
**Régua:** nenhuma.

### `desktop/electron/offline.html`
**Dono de:** o aviso PT/EN "sem conexão" mostrado quando o app web não carrega no modo app (`did-fail-load`), com link "tentar de novo" para a URL do app. Estático, CSP `default-src 'none'`.
**Régua:** nenhuma.

---

## desktop/renderer/src — overlay

### `desktop/renderer/src/care.ts` (348 linhas — corrigido de "349" por doc-verificador, `wc -l`, 10/09/2026)
**Dono de:** a FRONTEIRA de cuidado do desktop — adapta o `GameState` cru (vindo do servidor ou do estado local do overlay) para o formato que as regras de `src/utils/careRules.ts`/`careUpdaters.ts`/`playerDay.ts`/`restWindow.ts`/`poopDrain.ts` pedem, e chama a regra. NÃO decide nada de cuidado — cada função é um adaptador fino, deliberadamente, porque `menu.ts` (onde a decisão morava antes) não é importável por teste, e foi assim que o teto de carinho ficou por aparelho sem ninguém ver.
**Exports:**
- `RemoteState` — o `GameState` como chega do servidor: `Record<string, unknown>`, sem tipo.
- `remoteDayKey(remote, now)` — o dia do jogador do save remoto (`playerDayKey` + `sanitizePlayerDayAnchor(remote.playerDayTz)`), na MESMA forma (`toDateString()`) que o app usa — divergir de formato congelaria o teto do celular num "dia à frente" permanente.
- `CareOutcome<R>` — `{next: RemoteState} | {next: null, refused: R}`.
- `remoteRub(remote, now)` — carinho aplicado ao save REAL, via `applyRub` (`careUpdaters.ts`) — consertou o defeito em que o desktop passava `{date, healed:0}` fixo e nunca gravava o teto de volta (1 coração/dia curado duas vezes, uma por aparelho).
- `remoteFeed(remote, foodEmoji, now)` — comida aplicada ao save REAL, via `applyFeed` — mesmo defeito, outro contador (janela de 1h vinha do `localStorage` do overlay, nunca ia para `careCaps.feedTimes` do save).
- `LocalHearts`, `localRub(local, now)` — carinho SEM conta sincronizada (overlay sem save onde escrever); ainda assim usa `rubHealRecordFor`/`rubRefusal`/`RUB_HEAL_STEP` do app, não `hearts + 0.5` escrito à mão.
- `remoteRestState(remote)` — sanea o `rest` cru do save para `RestState` (`createRestState()` como padrão; `nights`/`dreams` só se REALMENTE forem listas) e injeta a âncora do dia (`playerDayTz`) de dentro do topo do save — sem isso o desktop nomearia a manhã pelo relógio do aparelho, ressuscitando o bug de noite duplicada.
- `remoteSleep(remote, sleptAt)` / `remoteWake(remote, sleptAt, wokeAt)` — deitar/acordar via `recordNight` (idempotente por dayKey da manhã); a JANELA continua no relógio de PAREDE local (deitar cedo é um gesto do mundo real), só a âncora do dia vem do save.
- `ShowerRefusal = 'already-clean'`, `remoteShower(remote)` — banho GERAL (sem `at`, porque o overlay não sabe qual dos cocôs está na tela do celular) via `cleanPoop`.
- `feedGains(remote, foodEmoji, now, isPt)` — uma frase com o que a comida DEU no save real (`nominalEffect` + `applyItem` de `itemEffects.ts`, com os tetos); vazia se recusada ou sem efeito. `menu.ts` › `doFeed` a anexa à fala do pet.
- `LocalFeedState`, `localFeed(local, foodEmoji, now)` — comida SEM conta, via `feedFood` (regra real, não recálculo à mão) — era a última regra reimplementada do `menu.ts` (energia somada manualmente, `+1` até um número em cache).
**Chamado por:** `desktop/renderer/src/menu.ts` (as 6 chamadas de `pushCareAction` que aplicam carinho/comida/banho/sono/acordar/tarefa passam por estas funções).
**Régua:** `desktop/renderer/src/care.parity.test.ts`, `care.feed.parity.test.ts`, `care.banhoSono.parity.test.ts`.
**Avisos do arquivo:** "regra copiada diverge em silêncio" (footgun 9) é citado no cabeçalho do próprio arquivo como o motivo de existir — tudo abaixo importa do app, nada reescreve.

### `desktop/renderer/src/cloudSync.ts`
**Dono de:** sincronização com o save do app mobile/web — o MESMO mecanismo de `src/utils/cloudSave.ts` (e-mail → SHA-256 → saveId, GET/POST em `/api/save`), leitura (`fetchRemoteSnapshot`) e escrita de volta (`pushCareAction`).
**Exports:**
- `isAuthRequired()` — pergunta a `/api/config`; em caso de dúvida responde `true` (melhor pedir login à toa do que deixar o campo de e-mail livre com um servidor que já exige token).
- `emailToSaveId(email)` — a MESMA derivação do cliente web e do servidor (`soulmon:` + SHA-256, corte em 32) — a terceira das três implementações do footgun 9 citado em `CLAUDE.md`.
- `RemoteSnapshot`, `SyncResult` — tipos do snapshot exibido no overlay; `SyncResult` e `PushResult` ganharam `reason: 'deleted'` em `592e2c14`.
- `fetchRemoteSnapshot(email)` — GET `/api/save?id=`, com o ID token de `window.soulmonDesktop.getAuth()` quando existe; extrai `stage`, `stageName` (via `stageDisplayName`, procurando o nome na árvore única do jogador em `soulmonStages`), `hearts`/`maxHearts` (via `MAX_HP_BY_FORM[getStageLevel(stage)]`), `energy`/`maxEnergy`, `foodInventory`, `tasks` pendentes.
- `Wallet`, `fetchWallet(email)` — GET `/api/entitlements?id=`; a MESMA carteira de todas as plataformas (crédito comprado no celular aparece aqui); só leitura.
- `PushResult`, `pushCareAction(email, mutate)` — SEMPRE relê o save antes de escrever (KV é last-write-wins), aplica `mutate` sobre `normalizeForRules(current)`, valida com `isSaneCareState` antes de gravar (nunca salva `NaN`/estado incompleto), faz o POST com `?id=` na URL (contrato de `save.js`).
- `normalizeForRules(state)` — completa campos derivados que as regras de cuidado leem (`maxHealthPoints` derivado do estágio via `MAX_HP_BY_FORM`, `energyPoints`/atributos com fallback numérico).
- **410 `account-deleted` (desde `592e2c14`, QA Rodada 2 `04-dados-r2` #5/#13):** `fetchRemoteSnapshot` e os dois `fetch` de `pushCareAction` (releitura e POST) devolvem `{ ok: false, reason: 'deleted' }` via `contaExcluida()`, que chama `window.soulmonDesktop?.clearAuth?.()` (sem a ponte — browser puro — não lança) e NUNCA grava. ⚰️ O overlay tratava 410 como erro de rede e continuava tentando escrever num save com lápide.
- `isSaneCareState(state)` — os números que acabaram de ser mexidos continuam sendo números finitos e não-negativos?
**Chamado por:** `desktop/renderer/src/menu.ts`.
**Régua:** `desktop/renderer/src/cloudSync.test.ts`, `cloudSync.snapshot.test.ts`, `pushCareAction.test.ts` (+2 em `592e2c14`: GET e POST com lápide → `deleted`, `clearAuth` chamado 2×, nada gravado; sem ponte não lança).
**Avisos do arquivo:** até `d56bba7a` este arquivo tinha TRÊS cópias próprias (`MAX_HP_BY_LEVEL`, `ENERGY_BY_LEVEL`, uma `stageLevel` própria que só lia o PREFIXO do id) — a justificativa escrita ("importar `types/progression` arrasta o roster legado da masmorra") era falsa, e a cópia rebaixava save antigo de mega para rookie no overlay (3 corações em vez de 4), e o `maxHealthPoints` errado voltava para o SAVE em `normalizeForRules`, cortando a cura do mega no teto de um rookie. Hoje importa `MAX_HP_BY_FORM`/`getStageLevel`/`getMaxEnergyForStage` direto de `src/types/progression.ts`.

### `desktop/renderer/src/config.ts`
**Dono de:** as duas constantes compartilhadas pelo renderer do desktop.
**Exports:**
- `APP_URL = 'https://soulmon.mateus-sprnd.workers.dev'` — uma das três fontes que `src/deploy/appUrl.contract.test.ts` obriga a concordar (junto com `capacitor.config.json` e `desktop/electron/main.js`).
- `STORAGE_KEY = 'soulmon_desktop_v1'` — namespace local do desktop, separado do save real de propósito (o que mora aqui é DESTE APARELHO: idioma, cama, cache de leitura da nuvem).
**Chamado por:** `desktop/renderer/src/cloudSync.ts`, `state.ts`.
**Régua:** `src/deploy/appUrl.contract.test.ts` (as três fontes).
**Avisos do arquivo:** o comentário do arquivo registra que ele mesmo já afirmou, incorretamente, apontar para o Pages herdado do DigiApp — corrigido, mas citado como exemplo do padrão "referência que apodrece mais rápido que o número" do `CLAUDE.md`.

### `desktop/renderer/src/state.ts`
**Dono de:** o estado local do overlay (`DesktopState`), num namespace PRÓPRIO (`STORAGE_KEY`) — mistura de um CACHE de leitura do save real (pet/corações/energia) com campos de ação puramente locais (idioma, cama, janela deslizante de comida sem conta).
**Exports:**
- `RemoteTask` — tarefa de hoje, espelhada do save (`{id, name, emoji}`); o desktop NÃO cria tarefas.
- `DesktopState` — a interface inteira: campos espelho do save (`stage`, `stageName`, `genericLine`, `demoCharacterId?`, `hearts`, `maxHearts`, `energy`, `maxEnergy`, `foodInventory`) + campos só do desktop (`language`, `tasks`, `sleeping`, `sleepStartedAt`, `feedTimes`, `rubHeal?` — teto de carinho SÓ do modo sem conta —, `syncEmail`, `lastSyncAt`).
- `FOOD_LIMIT_PER_HOUR` — reexportado de `src/utils/careRules.ts` (nunca redefinido aqui, para não virar segunda cópia).
- `loadState()` / `saveState(state)` — leitura/escrita em `localStorage`, com fallback de padrões (`{...defaults(), ...parsed}`) e captura de exceção (modo privado/sem espaço).
- `formatLastSync(iso, isPt)` — rótulo da última sincronização; devolve `''` (não "Invalid Date") para ISO ilegível — extraído para cá porque `menu.ts` não é importável por teste.
- `foodCount(inventory)` — total de comidas no bolso.
- `firstFood(inventory)` — primeira comida disponível, ou `null` (o desktop não escolhe sabor).
**Chamado por:** `desktop/renderer/src/main.ts`, `menu.ts`, `care.ts` (via os tipos `LocalHearts`/`LocalFeedState` compatíveis).
**Régua:** `desktop/renderer/src/formatLastSync.test.ts`.
**Avisos do arquivo:** este cabeçalho já afirmou, incorretamente, que "a escrita de volta não existe (fase 2b)" — falso desde `f6fb5f30`/`86341fcb`; corrigido, com a nota "verificado em `menu.ts` (as seis chamadas de `pushCareAction`) antes de corrigir". `feedsLeft(state)` foi removida de propósito — havia duas portas para a mesma recusa (este pré-teste e o `hourly-limit` que a regra do app já devolve); quem precisa da janela chama `localFeed` (`care.ts`).

### `desktop/renderer/src/sprites.ts`
**Dono de:** nada de tabela própria — reaproveita `src/utils/sprites.ts` para a criatura do overlay ser exatamente a mesma do celular (o Soulmon não tem formas fixas escolhíveis à mão, como o DigiApp de origem tinha).
**Exports:**
- `GenericLine = 'tapirmon' | 'veemon' | 'salamon'` — `eggType` do save; ainda existe no save/snapshot, mas NÃO é mais parâmetro de sprite desde `1b14d2b8` (a arte vem toda de `src/assets/soulmon/`).
- `petSprite(stage, demoCharId?)` — `getSpriteForStage(stage, demoCharId)`.
- `facesLeft(_stage)` — sempre `false`; existe como função (não removida) porque `main.ts` espelha o sprite ao andar e precisa saber a orientação natural — a lista `LEFT_FACING_STAGES` que ela substituiu já era sempre falsa antes de a árvore nascer direto em rookie.
**Chamado por:** `desktop/renderer/src/main.ts`.
**Régua:** `desktop/renderer/src/sprites.parity.test.ts`.
**Avisos do arquivo:** nenhum além dos citados nos exports.

### `desktop/renderer/src/phrases.ts`
**Dono de:** as falas do pet no overlay — curtas, fofas, sem emoji (mesma convenção do `speak()` do app), PT-BR + EN sempre.
**Exports:**
- `idlePhrase(lang)` — fala aleatória do banco `IDLE` (ocioso, chamado periodicamente por `main.ts`). **`592e2c14`** (QA Rodada 2, `02b-design-i18n-estados-r2` A13): ⚰️ "Eu vi você digitando bem rápido!" / "Tô de olho na sua produtividade." (e os pares EN) — vigilância que o overlay não faz e L11 — → "Estou por aqui, se precisar." / "Hoje a gente vai no nosso ritmo." ("Around, if you need." / "Today we go at our own pace.").
- `eventPhrase(event, lang)` — fala aleatória de `BY_EVENT[event]` (`pet`, `petHealed`, `feed`, `full`, `noFood`, `shower`, `sleep`, `wake`, `taskDone`, `taskNew`).
**Chamado por:** `desktop/renderer/src/main.ts` (idle), `menu.ts` (evento de cuidado, repassado via `sendEffect`/`onEffect`).
**Régua:** nenhum teste próprio; conteúdo estático de texto (`narrativa.contract.test.ts` não varre `desktop/` por termos — só confere que caminhos `desktop/…` citados na bíblia existem).
**Avisos do arquivo:** nenhum.

### `desktop/renderer/src/main.ts`
**Dono de:** o overlay visível — o pet andando na faixa, o balão de fala, os efeitos de partícula, e a ponte com o processo principal via `window.soulmonDesktop`. Não é importado por nenhum outro módulo (é o entrypoint do `dist-renderer/index.html`).
**Modo app (09/12/2026):** `appMode`/`look` vêm de `petInfo()`/`onPetLook`; `PET_SIZE` passa a `BASE_PET(64) × look.info.scale` (variável CSS `--pet`), a arte e o `facesLeft` vêm de `look`; o pet para de andar com o balão `#choices` aberto; o clique, em vez do menu, abre o cartão (nome, estágio, barras de Humor/Energia) e os botões "Voltar para casa" (`sendPetHome`) e "Fechar"; a fala de boas-vindas some.
**Exports:** nenhum (script de entrypoint, sem `export`). Desde `592e2c14` o `<img id="pet-img">` tem `alt=""` (⚰️ `alt="pet"` — imagem decorativa anunciada pelo leitor de tela, R2 A13).
**Chamado por:** carregado como script pela janela do overlay (`createOverlay` em `main.js`).
**Régua:** nenhuma direta — comportamento coberto pelos testes dos módulos que ele orquestra (`sprites.ts`, `state.ts`, `phrases.ts`).
**Avisos do arquivo:** nenhum comentário de aviso formal; a lógica de caminhada (`tick`, `PET_SIZE=64`, `SPEED=28px/s`) e o espelhamento do sprite (`facesLeft`) estão descritos no corpo. Desde `e2e196b2` (canvas "Fora do app"): `PET_SIZE` caiu de 96 para 64 (espelha o mesmo valor em `desktop/electron/main.js`); o balão (`positionBubble`) passou a se posicionar AO LADO da criatura (`BUBBLE_GAP`), com o rabicho trocando de lado (`side-right`/`side-left`) perto da borda direita, em vez de centralizado acima dela; `burst()` desenha os efeitos com os PNGs de `EFFECT_ART` — carinho/banho (`glyph-affection`/`glyph-bath`, do HUD do app) e, desde `02d483af` (21/09/2026, R2-5), comida/sono (`glyph-food-32`/`glyph-sleep-32`, só do desktop, em `desktop/renderer/assets/`); emoji sem glifo cai no ícone Material `favorite` (nunca emoji do sistema). ⚰️ `EFFECT_ICON` (o mapa emoji → ícone Material `restaurant`/`bedtime`) foi apagado em `02d483af`.

### `desktop/renderer/src/menu.ts` (749 linhas — `wc -l`, 29/12/2026; 735 em 22/09/2026; 636 em 10/09/2026)
**Dono de:** a UI da janela de menu — painéis (principal, tarefas, configurações), os botões de ação de cuidado, e a orquestração de sincronização/carteira. NÃO decide regra de cuidado — delega tudo a `care.ts`/`cloudSync.ts`/`careRules.ts` (`completeTask` importado direto do app). Toca o DOM no topo do módulo (`document.getElementById`), por isso **nenhum teste em `node` consegue importá-lo** — foi assim que o teto de carinho ficou por aparelho sem ninguém ver, antes de `care.ts` existir.
**Exports:** nenhum (script de entrypoint da janela de menu, sem `export`).
**Chamado por:** carregado como script pela janela de menu (`createMenuWindow` em `main.js`).
**Régua:** nenhuma direta (não importável); a fronteira de cuidado que ele invoca é travada pelos testes de `care.ts`/`cloudSync.ts` listados acima.
**Avisos do arquivo:** o próprio cabeçalho explica por que a fronteira de cuidado mora em `care.ts` e não aqui. Estrutura interna (não exportada): `renderMain`/`renderTasks`/`renderSettings` (painéis), `doPet`/`doFeed`/`doShower`/`doSleepToggle`/`doCompleteTask` (as seis chamadas de `pushCareAction`, via `care.ts`), `syncNow(email)` (sincronização manual — desde `592e2c14` `reason === 'deleted'` zera `session` e mostra "Esta conta foi excluída. Se quiser voltar, entre de novo no Soulmon completo — o próximo login reabre." PT/EN; o mesmo `deleted` em `pushFailed` zera a sessão e troca o status), `applySnapshot(s)`/`pushFailed(reason)` (aplica o resultado da sincronização ao `DesktopState` local).
Desde `e2e196b2` (canvas "Fora do app", identidade visual Fase 2): a UI foi reformada sobre os tokens de `tokens.css` (ver entrada abaixo), mas a fronteira de comportamento não mudou — segue nenhum export, mesmas seis chamadas de `care.ts`. Mudanças de estrutura interna (não decisão de design, só o que passou a existir na função): `icon(name, size, fill)` monta um `<span class="ico">` da Material Symbols Rounded (ícone sempre pelado, nunca em caixa); `statusLine()` substituiu `heartsLabel()` — desenha corações/energia/comida como ícones (`favorite`/`bolt`/`restaurant`) em vez de string de emoji; `button()` ganhou parâmetro `iconName` (ícone + texto, nunca mais `innerHTML` com emoji); `careButton()` idem, ícone 24 pelado na fileira de cuidado; `labelTitlebar()` é novo — aplica `aria-label`/`title` em PT/EN nos três botões da barra de título (o HTML é estático, sem idioma); `body()` é novo — cria o container `.pb` (corpo do painel) que cada `render*` usa no lugar de anexar direto em `content`. "Tarefas de hoje" não exibe mais contagem numérica (nenhum `badge`) — decisão de produto registrada como 13.17 no `REGISTRO-DE-DECISOES.md`, não deste doc.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** as Configurações ganharam o botão de trocar de casca ("Usar a interface clássica" / "Usar o mapa 3D", via `setUiMode`).

### `desktop/renderer/src/tokens.css`
**Dono de:** os tokens visuais do overlay/menu (cor, fonte, raio, espaçamento) e das três fontes web (`Fredoka`, `Rubik`, `Material Symbols Rounded`) embarcadas via `@font-face` a partir de `public/fonts/*.woff2`. Não é módulo TypeScript — é CSS puro, importado por `style.css` (overlay) e `menu.css` (janela de menu) com `@import './tokens.css'`.
**Exports:** (custom properties CSS, não `export` de JS) — bloco `:root` do tema escuro (canônico: `--sm2-bg`, `--sm2-surface`, `--sm2-surface-2`, `--sm2-line`, `--sm2-ink`, `--sm2-muted`, `--sm2-primary-ink`, `--sm2-primary-fill`, `--sm2-primary-deep`, `--sm2-primary-soft`, `--sm2-on-primary`, `--sm2-gold-ink`, `--sm2-gold-fill`, `--sm2-on-gold`, `--sm2-viewport-bg`, `--sm2-viewport-ink`, `--sm2-viewport-ring`, `--sm2-viewport-ring-deep`, `--sm2-credit-ink` (turquesa `#6FE6F2` no escuro e `#087480` no claro desde 09/12/2026; era roxo), `--sm2-icon-grad`); o mesmo conjunto redefinido sob `@media (prefers-color-scheme: light)` para o tema claro; as invariantes que não mudam por tema (`--sm2-font-display`, `--sm2-font-text`, `--sm2-font-icon`, `--sm2-font-mono`, escala de texto `--sm2-text-xs/sm/md/lg`, `--sm2-leading-body/title`, raios `--sm2-radius-sm/md/lg`, `--sm2-dur-tap`, `--sm2-ease`); e um conjunto de classes "átomo" reutilizadas por `menu.ts` — `.ico`/`.on`/`.i18`/`.i20`/`.i24` (ícone Material, nunca em caixa), `.iconbtn` (alvo de toque 44×44), `.btn`/`.out`/`.gho`/`.full`/`.left` (botão de texto), `.ring`/`.screen`/`.glass` (o "visor" do retrato do pet — anel de cobre + vidro), `.num` (números tabulares) e `.note` (texto auxiliar pequeno).
**Chamado por:** `desktop/renderer/src/style.css` (overlay) e `desktop/renderer/src/menu.css` (janela de menu), ambos via `@import`.
**Régua:** `src/styles/overlayTokens.parity.test.ts`.
**Avisos do arquivo:** é **cópia DECLARADA** do bloco `--sm2-*` de `src/index.css` (commit `e2e196b2`, "tokens.css = copia declarada do --sm2-*") — o renderer do desktop não carrega o CSS do app principal (outro bundle, outro processo Electron), então os valores hex precisam existir fisicamente aqui também. Isso é o footgun 9 ("regra copiada diverge em silêncio") admitido por escrito no próprio cabeçalho do arquivo, e por isso existe `overlayTokens.parity.test.ts`: lê este arquivo e `index.css` e compara token a token, nos dois temas — quem mudar um valor no app e esquecer aqui quebra o teste, não descobre em produção. O tema **escuro é o canônico** (é o `:root` sem media query); o claro segue `prefers-color-scheme: light` do sistema operacional — a janela de menu acompanha o tema do Windows, a faixa em si é transparente e só pinta o balão de fala e os glifos de efeito. A paleta roxa herdada do DigiApp (`--sm-bg`, `--sm-surface`, `--sm-ink` etc., hardcoded antes deste commit) saiu inteira.

---

## desktop/renderer/src/map — mapa 3D flutuante (casca padrão, 27/12/2026)

Decisão em `docs/REGISTRO-DE-DECISOES.md` §DESKTOP-MAPA-3D; uso em `desktop/README.md`. Janela `desktop/renderer/map.html`, criada por `createMapWindow` em `main.js`. A ilha principal e os sete mapas internos são blocos provisórios até os modelos 3D.

### `desktop/renderer/src/map/blocks.ts`
**Dono de:** o bloco provisório e sua malha (puro, sem DOM nem WebGL).
**Exports:** `STRIDE` (8 floats por vértice: posição, cor, brilho, dono) · `Rgb` · `hex(cor)` · `Block` (caixa com giro e escala da face de cima/baixo: telhado, cristal, rocha) · `meshOf(blocks)` (triângulos com a luz de cada face já na cor).
**Chamado por:** `world.ts`, `renderer.ts`.
**Régua:** `desktop/renderer/src/map/world.test.ts`.

### `desktop/renderer/src/map/world.ts`
**Dono de:** a disposição e os blocos da ilha principal e dos mapas internos. `DISTRITO` e `predio` são o ponto de troca pelos modelos 3D.
**Exports:** `PLAZA_OWNER` · `Spot` · `World` (`mesh`, `spots`, `extent`, `walk`) · `layoutSpots()` (ângulos de `MAPA_MUNDO_PINTADO`) · `buildWorld()` · `layoutLots(area)` (posições de `LOT_PINTADO`) · `buildDistrict(area)`.
**Chamado por:** `map.ts`.
**Régua:** `desktop/renderer/src/map/world.test.ts` (um lugar por área/prédio do app, sem sobreposição, malha válida).

### `desktop/renderer/src/map/renderer.ts`
**Dono de:** o desenho em WebGL2 puro: os blocos e o Soulmon num quadro texturizado.
**Exports:** `Camera` · `Projected` · `SpriteDraw` · `FOV` · classe `MapRenderer` com `setMesh(data)`, `resize(grain)`, `setSprite(url)`, `render(cam, time, hover, motion, sprite, probe)` (devolve o alfa sob o ponteiro, usado pelo clique-através) e `project(x, y, z)`.
**Chamado por:** `map.ts`.
**Régua:** nenhuma em `node` (precisa de GPU); conferido por execução (`docs/STATUS.md`, 27/12/2026).

### `desktop/renderer/src/map/map.ts`
**Dono de:** a janela do mapa — câmera, rótulo-botão de cada lugar, entrar e sair de um distrito (`goInto`, `stepDive`; `Esc` volta), a barra, o Soulmon andando e o clique-através fora da ilha.
**Exports:** nenhum (script de entrada). Tocar num prédio chama `soulmonDesktop.openArea('area/predio')`.
**Chamado por:** `desktop/renderer/map.html`.
**Régua:** nenhuma direta em `node` (toca o DOM no topo); as listas fechadas e a posição da janela são testadas em `modePolicy.test.ts`.
**Avisos do arquivo:** superfície nova nasce muda (R-NOVA); movimento reduzido desliga o giro e a viagem da câmera; sem WebGL2 a casca volta para a clássica.

## Testes de paridade como régua

Estes testes não pertencem a um único módulo — travam o ENCONTRO entre o desktop e o app web/servidor, porque a regra é importada (não copiada) e a fronteira ainda pode divergir em silêncio se alguém alterar só um lado do tipo:

- **`desktop/renderer/src/care.parity.test.ts`** — carinho (`remoteRub`/`localRub`) bate com `src/utils/careUpdaters.ts`/`careRules.ts`.
- **`desktop/renderer/src/care.feed.parity.test.ts`** — comida (`remoteFeed`/`localFeed`) bate com `applyFeed`/`feedFood`.
- **`desktop/renderer/src/care.banhoSono.parity.test.ts`** — banho e sono (`remoteShower`/`remoteSleep`/`remoteWake`) batem com `cleanPoop`/`recordNight`.
- **`desktop/renderer/src/cloudSync.test.ts`** e **`cloudSync.snapshot.test.ts`** — `emailToSaveId` bate com `src/utils/cloudSave.ts` e `functions/api/_auth.js` (a terceira ponta do footgun 9 "sobrou a derivação do saveId"); snapshot lido do save bate com o que o app grava.
- **`desktop/renderer/src/sprites.parity.test.ts`** — o sprite mostrado no overlay é o mesmo que `getSpriteForStage` devolveria no app.
- **`desktop/renderer/src/navigationPolicy.test.ts`** e **`updatePolicy.test.ts`** — as políticas puras extraídas de `main.js` (ver acima).
- **`desktop/renderer/src/authBridge.test.ts`** — o contrato de `auth-preload.js` (`publish`, canal só de saída).
- **`desktop/renderer/src/pushCareAction.test.ts`** — o ciclo reler→mutar→gravar de `cloudSync.ts`, incluindo `isSaneCareState` recusando escrita de `NaN`.
- **`desktop/renderer/src/formatLastSync.test.ts`** — `state.ts`, ISO ilegível vira `''`, nunca "Invalid Date".
- **`src/styles/overlayTokens.parity.test.ts`** — `desktop/renderer/src/tokens.css` bate token a token com o bloco `--sm2-*` de `src/index.css`, nos dois temas (escuro e claro).

`functions/api/saveId.parity.test.js` (em `functions/api/`, listado em `api-workers.md`) também cobre a terceira ponta desta fronteira, do lado do servidor.
