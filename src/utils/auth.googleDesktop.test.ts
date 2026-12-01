// @vitest-environment jsdom
/**
 * LOGIN COM GOOGLE NO DESKTOP (01/12/2026) — o Google recusa janela embutida,
 * então a conta é escolhida no navegador do sistema e só o idToken volta pela
 * ponte `soulmonDesktopAuth.googleSignIn`. O que este arquivo trava:
 *   1. com a ponte, popup/redirect do SDK NUNCA são chamados e o idToken vira a sessão web;
 *   2. prazo esgotado ou login substituído = "fechou", falha real = erro;
 *   3. casca antiga (sem `googleSignIn`): cai no popup de sempre;
 *   4. a página do navegador usa um app Firebase próprio, com sessão só em memória.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }));

const signInWithPopup = vi.fn<(a: unknown, b: unknown) => Promise<unknown>>();
const signInWithRedirect = vi.fn<(a: unknown, b: unknown) => Promise<unknown>>();
const signInWithCredential = vi.fn<(a: unknown, c: unknown) => Promise<unknown>>();
const initializeAuth = vi.fn((_app: unknown, _o: unknown) => ({ name: 'auth-desktop' }));
const credentialFromToken = vi.fn((idToken: string) => ({ providerId: 'google.com', idToken }));
const credentialFromResult = vi.fn<(r: unknown) => { idToken?: string } | null>();

vi.mock('firebase/app', () => ({
  initializeApp: (_cfg: unknown, nome?: string) => ({ name: nome ?? '[DEFAULT]' }),
  getApps: () => [],
}));

vi.mock('firebase/auth', () => {
  class GoogleAuthProvider {
    static credential(idToken: string) { return credentialFromToken(idToken); }
    static credentialFromResult(r: unknown) { return credentialFromResult(r); }
    addScope() {}
  }
  return {
    getAuth: () => ({ name: 'auth' }),
    initializeAuth: (a: unknown, o: unknown) => initializeAuth(a, o),
    inMemoryPersistence: 'memoria',
    browserPopupRedirectResolver: 'resolver',
    GoogleAuthProvider,
    signInWithPopup: (a: unknown, b: unknown) => signInWithPopup(a, b),
    signInWithRedirect: (a: unknown, b: unknown) => signInWithRedirect(a, b),
    signInWithCredential: (a: unknown, c: unknown) => signInWithCredential(a, c),
    setPersistence: async () => {},
    browserLocalPersistence: 'local',
    signOut: async () => {},
  };
});

vi.stubEnv('VITE_FIREBASE_API_KEY', 'chave-de-teste');
vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'soulmon-app.firebaseapp.com');
vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'soulmon-app');

const googleSignIn = vi.fn<() => Promise<{ idToken?: string; error?: string }>>();
function comPonte(googleSignInPresente = true) {
  (window as unknown as Record<string, unknown>).soulmonDesktopAuth = {
    isDesktop: true,
    publish() {},
    ...(googleSignInPresente ? { googleSignIn } : {}),
  };
}

describe('entrarComGoogle — desktop', () => {
  beforeEach(() => {
    googleSignIn.mockReset();
    signInWithPopup.mockReset();
    signInWithRedirect.mockReset();
    signInWithCredential.mockReset();
    credentialFromToken.mockClear();
  });
  afterEach(() => { delete (window as unknown as Record<string, unknown>).soulmonDesktopAuth; });

  it('usa o navegador do sistema e entra no SDK web com o idToken, sem popup', async () => {
    comPonte();
    const { entrarComGoogle } = await import('./auth');
    googleSignIn.mockResolvedValue({ idToken: 'tok-desktop' });
    signInWithCredential.mockResolvedValue({ user: { email: 'dono@exemplo.com' } });

    const r = await entrarComGoogle();

    expect(r).toEqual({ ok: true, email: 'dono@exemplo.com' });
    expect(credentialFromToken).toHaveBeenCalledWith('tok-desktop');
    expect(signInWithPopup).not.toHaveBeenCalled();
    expect(signInWithRedirect).not.toHaveBeenCalled();
  });

  it('prazo esgotado ou login substituído: volta como "fechou", sem erro de rede', async () => {
    comPonte();
    const { entrarComGoogle } = await import('./auth');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const error of ['timeout', 'substituido']) {
      googleSignIn.mockResolvedValue({ error });
      expect(await entrarComGoogle()).toEqual({ ok: false, erro: 'popup-fechado' });
    }
    expect(signInWithCredential).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('falha real (porta, navegador, origem): erro, nunca popup', async () => {
    comPonte();
    const { entrarComGoogle } = await import('./auth');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    googleSignIn.mockResolvedValue({ error: 'navegador' });

    expect(await entrarComGoogle()).toEqual({ ok: false, erro: 'desconhecido' });
    expect(signInWithPopup).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('[auth] entrarComGoogle (desktop) falhou', expect.any(Object));
    warn.mockRestore();
  });

  it('casca antiga sem googleSignIn: cai no popup de sempre', async () => {
    comPonte(false);
    const { entrarComGoogle } = await import('./auth');
    signInWithPopup.mockResolvedValue({ user: { email: 'a@b.c' } });

    expect(await entrarComGoogle()).toEqual({ ok: true, email: 'a@b.c' });
    expect(googleSignIn).not.toHaveBeenCalled();
  });
});

describe('idTokenGoogleSemSessao — página do navegador', () => {
  beforeEach(() => { signInWithPopup.mockReset(); credentialFromResult.mockReset(); });

  it('devolve o idToken do Google num app Firebase próprio, com sessão só em memória', async () => {
    const { idTokenGoogleSemSessao } = await import('./auth');
    signInWithPopup.mockResolvedValue({ user: {} });
    credentialFromResult.mockReturnValue({ idToken: 'tok-pagina' });

    expect(await idTokenGoogleSemSessao()).toEqual({ ok: true, idToken: 'tok-pagina' });
    expect(initializeAuth).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'desktop-login' }),
      expect.objectContaining({ persistence: 'memoria' }),
    );
    // segunda chamada (nova tentativa após fechar a janela) reaproveita o mesmo auth
    await idTokenGoogleSemSessao();
    expect(initializeAuth).toHaveBeenCalledTimes(1);
  });

  it('janela fechada → popup-fechado; resposta sem idToken → erro', async () => {
    const { idTokenGoogleSemSessao } = await import('./auth');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    signInWithPopup.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'auth/popup-closed-by-user' }));
    expect(await idTokenGoogleSemSessao()).toEqual({ ok: false, erro: 'popup-fechado' });

    signInWithPopup.mockResolvedValueOnce({ user: {} });
    credentialFromResult.mockReturnValueOnce(null);
    expect(await idTokenGoogleSemSessao()).toEqual({ ok: false, erro: 'desconhecido' });
    warn.mockRestore();
  });
});
