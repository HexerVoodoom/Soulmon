// Preload da janela do app web completo — ponte de LOGIN do desktop.
//
// Por que existe: quando `FIREBASE_PROJECT_ID` estiver definido no servidor,
// /api/save e /api/entitlements passam a exigir um ID token do Firebase. O
// overlay não tem SDK de auth próprio (e um fluxo de link de e-mail dentro de
// uma janela sem barra de endereço seria horrível). Então reaproveitamos o
// login que o app web já sabe fazer: esta janela loga normalmente e devolve o
// token para o processo principal, que o repassa ao overlay.
//
// Segurança: só expomos um canal de SAÍDA (`publish`). Esta ponte não permite
// que a página leia nada do Electron nem execute nada no processo principal —
// e o token vai só para a memória do main process, nunca para disco.
const { contextBridge, ipcRenderer } = require('electron');

// `exp` lido do próprio JWT (QA rodada 2, segurança §10): payload base64url com
// `exp` em segundos. Não verifica assinatura (isso é do servidor). Mora AQUI
// porque preload em sandbox não consegue `require` de arquivo local.
/**
 * @param {unknown} token
 * @returns {number | null} validade em ms (epoch), ou `null` se o token não
 *   tiver a forma `a.b.c` com `exp` numérico positivo no payload.
 */
function expDoJwtMs(token) {
  try {
    const partes = String(token).split('.');
    if (partes.length !== 3) return null;
    const b64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(Buffer.from(pad, 'base64').toString('utf8'));
    const exp = Number(payload && payload.exp);
    return Number.isFinite(exp) && exp > 0 ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Validade do ID token do Firebase por contrato do SDK: 1h. Só usada quando o
 * app não manda `expiresAt` legível E o próprio token não traz `exp` legível
 * (`expDoJwtMs`, QA rodada 2 §10). Validade DESCONHECIDA é "vence em 1h",
 * nunca "nunca vence": até 22/09/2026 ela colapsava em `exp: 0` e `main.js` ›
 * `auth-get` lia zero como sessão eterna (QA rodada 1 §5).
 */
const DEFAULT_TOKEN_TTL_MS = 60 * 60 * 1000;

// Soulmon andando na tela (src/utils/desktopPet.ts). No overlay antigo o
// processo principal ignora o pedido.
// Botão de som da moldura (frame.html) → abre o modal de volumes dentro do app.
contextBridge.exposeInMainWorld('soulmonDesktopSound', {
  onOpen(cb) {
    const ouvir = () => cb();
    ipcRenderer.on('open-sound', ouvir);
    return () => ipcRenderer.removeListener('open-sound', ouvir);
  },
});

// Mapa 3D do desktop → o app abre a área clicada (src/utils/desktopNav.ts). `take` cobre a
// janela que acabou de abrir (o pedido chegou antes de o app montar); `onGoTo`, a que já estava aberta.
contextBridge.exposeInMainWorld('soulmonDesktopNav', {
  take: () => ipcRenderer.invoke('nav-take'),
  onGoTo(cb) {
    const ouvir = (_e, area) => cb(area);
    ipcRenderer.on('nav-go', ouvir);
    return () => ipcRenderer.removeListener('nav-go', ouvir);
  },
});

contextBridge.exposeInMainWorld('soulmonDesktopPet', {
  isOut: () => ipcRenderer.invoke('pet-is-out'),
  walk: (sprite, facesLeft, info) => ipcRenderer.send('pet-set-out', { sprite, facesLeft, info }),
  onChange(cb) {
    const ouvir = (_e, out) => cb(out);
    ipcRenderer.on('pet-out-changed', ouvir);
    return () => ipcRenderer.removeListener('pet-out-changed', ouvir);
  },
});

contextBridge.exposeInMainWorld('soulmonDesktopAuth', {
  /** Marca de presença: o app web usa isto pra saber que roda no desktop. */
  isDesktop: true,
  /** Login Google pelo navegador do sistema → `{ idToken }` ou `{ error }`. */
  googleSignIn: () => ipcRenderer.invoke('google-sign-in'),
  /**
   * @param {{ token: string|null, email?: string|null, expiresAt?: number }} payload
   *   `null` em token = deslogou.
   */
  publish(payload) {
    if (!payload || typeof payload.token !== 'string') {
      ipcRenderer.send('auth-token', null);
      return;
    }
    const exp = Number(payload.expiresAt);
    ipcRenderer.send('auth-token', {
      token: payload.token,
      email: payload.email ?? '',
      // Ordem: `expiresAt` do app → `exp` do próprio JWT → 1h. NaN/ausente/0/
      // negativo NÃO viram "nunca expira".
      exp: Number.isFinite(exp) && exp > 0
        ? exp
        : (expDoJwtMs(payload.token) ?? Date.now() + DEFAULT_TOKEN_TTL_MS),
    });
  },
});
