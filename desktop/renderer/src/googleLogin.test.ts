// Login Google do desktop: servidor local de 127.0.0.1 (desktop/electron/googleLogin.js).
// Servidor e requisições são FALSOS (sem socket): o sujeito sob teste é a decisão
// de quem pode entregar o token; o transporte HTTP é andaime. `?raw` pelo mesmo
// motivo de `authBridge.test.ts`.
import { describe, it, expect, vi } from 'vitest';
import fonte from '../../electron/googleLogin.js?raw';

type Handler = (req: unknown, res: unknown) => void;
interface Modulo { criarLoginGoogle(dep: unknown): { iniciar(): Promise<{ idToken?: string; error?: string }> } }
const modulo = { exports: {} as Modulo };
new Function('module', 'exports', fonte)(modulo, modulo.exports);

const PORTA = 51777;
const JWT = 'aaaaaaaaaa.bbbbbbbbbb.cccccccccc';

function criarCenario(opcoes: { abrir?: () => unknown; timeoutMs?: number } = {}) {
  let handler: Handler = () => {};
  const fechados: number[] = [];
  const servidor = {
    on() {},
    close() { fechados.push(1); },
    address: () => ({ port: PORTA }),
    listen(_p: number, host: string, cb: () => void) { expect(host).toBe('127.0.0.1'); cb(); },
  };
  const abertas: string[] = [];
  const timers: Array<() => void> = [];
  const login = modulo.exports.criarLoginGoogle({
    http: { createServer: (h: Handler) => { handler = h; return servidor; } },
    randomBytes: () => ({ toString: () => '0123456789abcdef0123456789abcdef' }),
    timingSafeEqual: (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]),
    abrir: (u: string) => { abertas.push(u); return opcoes.abrir?.(); },
    appUrl: 'https://app.exemplo.com/',
    agendar: (fn: () => void) => { timers.push(fn); return timers.length; },
    cancelar: () => {},
    timeoutMs: opcoes.timeoutMs,
  });
  /** Dispara uma requisição falsa e devolve o status. */
  function pedir(req: { method: string; url: string; headers?: Record<string, string>; corpo?: string }): Promise<{ status: number; corpo: string }> {
    return new Promise((resolve) => {
      const ouvintes: Record<string, (d?: string) => void> = {};
      const res = {
        status: 0, body: '',
        writeHead(s: number) { this.status = s; },
        end(b?: string, cb?: () => void) { this.body = b ?? ''; resolve({ status: this.status, corpo: this.body }); cb?.(); },
      };
      handler({
        method: req.method, url: req.url,
        headers: { host: `127.0.0.1:${PORTA}`, ...req.headers },
        on(ev: string, fn: (d?: string) => void) { ouvintes[ev] = fn; },
        destroy() {},
      }, res);
      if (req.corpo !== undefined) { ouvintes.data?.(req.corpo); ouvintes.end?.(); }
    });
  }
  const postToken = (dados: unknown, headers: Record<string, string> = {}) =>
    pedir({ method: 'POST', url: '/token', headers: { origin: `http://127.0.0.1:${PORTA}`, ...headers }, corpo: JSON.stringify(dados) });
  return { login, abertas, timers, fechados, pedir, postToken };
}

describe('login Google do desktop', () => {
  it('abre o navegador no app com a porta e o state, e resolve com o idToken do state certo', async () => {
    const c = criarCenario();
    const resultado = c.login.iniciar();
    await Promise.resolve();
    expect(c.abertas).toEqual(['https://app.exemplo.com/desktop-login?port=51777&state=0123456789abcdef0123456789abcdef']);

    const r = await c.postToken({ state: '0123456789abcdef0123456789abcdef', idToken: JWT });
    expect(r.status).toBe(200);
    expect(await resultado).toEqual({ idToken: JWT });
    expect(c.fechados.length).toBeGreaterThan(0);
  });

  it('state errado, token malformado, Origin ou Host alheios: recusa e o login segue esperando', async () => {
    const c = criarCenario();
    const resultado = c.login.iniciar();
    await Promise.resolve();
    const certo = '0123456789abcdef0123456789abcdef';

    expect((await c.postToken({ state: 'f'.repeat(32), idToken: JWT })).status).toBe(403);
    expect((await c.postToken({ state: certo, idToken: 'nao-e-jwt' })).status).toBe(400);
    expect((await c.postToken({ state: certo, idToken: JWT }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await c.postToken({ state: certo, idToken: JWT }, { host: 'evil.example' })).status).toBe(403);
    expect((await c.pedir({ method: 'POST', url: '/token', headers: { origin: `http://127.0.0.1:${PORTA}` }, corpo: '{nao json' })).status).toBe(400);
    expect((await c.pedir({ method: 'GET', url: '/outra' })).status).toBe(404);

    // nenhuma das recusas encerrou o fluxo: o certo ainda passa
    expect((await c.postToken({ state: certo, idToken: JWT })).status).toBe(200);
    expect(await resultado).toEqual({ idToken: JWT });
  });

  it('a página local é servida só no host certo e sem o token na URL', async () => {
    const c = criarCenario();
    void c.login.iniciar();
    await Promise.resolve();
    const pagina = await c.pedir({ method: 'GET', url: '/' });
    expect(pagina.status).toBe(200);
    expect(pagina.corpo).toContain("fetch('/token'");
    expect((await c.pedir({ method: 'GET', url: '/', headers: { host: 'evil.example' } })).status).toBe(403);
  });

  it('prazo esgotado: devolve timeout e fecha o servidor', async () => {
    const c = criarCenario();
    const resultado = c.login.iniciar();
    await Promise.resolve();
    c.timers[0]();
    expect(await resultado).toEqual({ error: 'timeout' });
    expect(c.fechados.length).toBeGreaterThan(0);
  });

  it('novo login substitui o anterior', async () => {
    const c = criarCenario();
    const primeiro = c.login.iniciar();
    await Promise.resolve();
    void c.login.iniciar();
    expect(await primeiro).toEqual({ error: 'substituido' });
  });

  it('navegador que não abre: devolve erro "navegador"', async () => {
    const c = criarCenario({ abrir: () => { throw new Error('sem navegador'); } });
    expect(await c.login.iniciar()).toEqual({ error: 'navegador' });
  });

  it('promessa de abrir rejeitada (openExternal falhou): devolve erro "navegador" sem esperar o prazo', async () => {
    const c = criarCenario({ abrir: () => Promise.reject(new Error('sem navegador')) });
    expect(await c.login.iniciar()).toEqual({ error: 'navegador' });
  });

  it('corpo gigante é cortado com 413', async () => {
    const c = criarCenario();
    void c.login.iniciar();
    await Promise.resolve();
    const r = await c.pedir({ method: 'POST', url: '/token', headers: { origin: `http://127.0.0.1:${PORTA}` }, corpo: 'x'.repeat(20000) });
    expect(r.status).toBe(413);
  });
});

vi.setConfig({ testTimeout: 10000 });
