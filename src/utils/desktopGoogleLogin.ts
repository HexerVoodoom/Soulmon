// Contrato da página `/desktop-login` com o app de computador
// (`desktop/electron/googleLogin.js`): o app abre esta página no navegador do
// sistema com `?port=…&state=…` e recebe o idToken numa porta local.

export interface ParametrosLoginDesktop { port: number; state: string }

/** `null` = link inválido (não veio do app, ou foi adulterado). O `state` do app é 32 caracteres hex. */
export function lerParametrosLoginDesktop(search: string): ParametrosLoginDesktop | null {
  const q = new URLSearchParams(search);
  const port = Number(q.get('port'));
  const state = q.get('state') ?? '';
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return null;
  if (!/^[0-9a-f]{32}$/.test(state)) return null;
  return { port, state };
}

/** Sempre 127.0.0.1: o token nunca sai da máquina de quem fez o login. Fragmento, para não ir em log de servidor. */
export function urlDeRetornoDesktop({ port, state }: ParametrosLoginDesktop, idToken: string): string {
  return `http://127.0.0.1:${port}/#state=${state}&idToken=${encodeURIComponent(idToken)}`;
}
