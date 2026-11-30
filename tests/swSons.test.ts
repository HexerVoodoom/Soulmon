// `sw.js` de produção num ambiente falso: sons guardados (offline + Range) e poda do acervo que respeita o índice.
import { describe, it, expect } from 'vitest';
import fonteSw from '../public/sw.js?raw';

const O = 'https://x.test';
const req = (p: string, range?: string) => ({ url: O + p, method: 'GET', mode: 'no-cors', headers: { get: (k: string) => (k === 'range' ? range ?? null : null) } });
type Req = ReturnType<typeof req>;

function comoBasic(r: Response): Response {
  return Object.defineProperties(r, { type: { value: 'basic' }, clone: { value: () => comoBasic(Response.prototype.clone.call(r)) } });
}

function montar(rede: (url: string) => Promise<Response>) {
  const armazem = new Map<string, Map<string, Response>>();
  const sem = (u: string) => u.split('?')[0];
  const abrir = async (nome: string) => {
    if (!armazem.has(nome)) armazem.set(nome, new Map());
    const m = armazem.get(nome)!;
    return {
      match: async (r: Req, o?: { ignoreSearch?: boolean }) =>
        [...m].find(([u]) => (o?.ignoreSearch ? sem(u) === sem(r.url) : u === r.url))?.[1].clone(),
      put: async (r: Req, res: Response) => { m.set(r.url, res); },
      keys: async (r?: Req) => [...m.keys()].filter((u) => !r || sem(u) === sem(r.url)).map((url) => ({ url })),
      delete: async (r: { url: string }) => m.delete(r.url),
    };
  };
  const caches = { open: abrir, match: async () => undefined };
  const handlers: Record<string, (e: unknown) => void> = {};
  const self = { location: { origin: O }, addEventListener: (t: string, f: (e: unknown) => void) => { handlers[t] = f; } };
  const fetchFalso = async (r: Req | string) => comoBasic(await rede(typeof r === 'string' ? r : r.url));
  const api = new Function('self', 'caches', 'fetch', `${fonteSw}\nreturn { podarAcervo, ASSET_CACHE_MAX };`)(self, caches, fetchFalso) as
    { podarAcervo(): Promise<unknown>; ASSET_CACHE_MAX: number };
  const pedir = async (r: Req) => {
    const pendentes: Promise<unknown>[] = [];
    let resposta: Promise<Response> | undefined;
    handlers.fetch({ request: r, respondWith: (p: Promise<Response>) => { resposta = p; }, waitUntil: (p: Promise<unknown>) => pendentes.push(p) });
    const res = await resposta!;
    await Promise.all(pendentes);
    return res;
  };
  return { ...api, pedir, abrir, armazem };
}

const audio = (corpo: string) => new Response(corpo, { headers: { 'content-type': 'audio/webm' } });

describe('sw.js — sons', () => {
  it('guarda o pedido com ?h=, toca offline com e sem Range, e troca a versão antiga', async () => {
    let online = true;
    let corpo = '0123456789';
    const sw = montar(async () => { if (!online) throw new Error('offline'); return audio(corpo); });
    await sw.pedir(req('/sounds/tema-x.webm?h=a'));
    online = false;
    expect(await (await sw.pedir(req('/sounds/tema-x.webm'))).text()).toBe('0123456789');
    const parte = await sw.pedir(req('/sounds/tema-x.webm', 'bytes=2-4'));
    expect([parte.status, parte.headers.get('content-range'), await parte.text()]).toEqual([206, 'bytes 2-4/10', '234']);
    expect(await (await sw.pedir(req('/sounds/tema-x.webm', 'bytes=-3'))).text()).toBe('789');
    expect((await sw.pedir(req('/sounds/tema-x.webm', 'bytes=99-'))).status).toBe(416);
    online = true; corpo = 'novo';
    await sw.pedir(req('/sounds/tema-x.webm?h=b'));
    expect([...sw.armazem.get('soulmon-sounds-v1')!.keys()]).toEqual([`${O}/sounds/tema-x.webm?h=b`]);
  });
  it('sem cópia guardada, música e Range vão à rede e nada é gravado', async () => {
    const sw = montar(async () => audio('x'));
    await sw.pedir(req('/sounds/musica-x.webm'));
    await sw.pedir(req('/sounds/evolve.webm', 'bytes=0-'));
    expect([...sw.armazem.values()].reduce((s, m) => s + m.size, 0)).toBe(0);
  });
});

describe('sw.js — poda do acervo', () => {
  async function cheio(rede: (url: string) => Promise<Response>) {
    const sw = montar(rede);
    const c = await sw.abrir('soulmon-assets-v1');
    await c.put(req('/assets/atual-12345678.js'), audio(''));
    await c.put(req('/assets/velho-12345678.js'), audio(''));
    for (let i = 0; i < sw.ASSET_CACHE_MAX - 1; i++) await c.put(req(`/assets/n${i}.js`), audio(''));
    await sw.podarAcervo();
    return [...sw.armazem.get('soulmon-assets-v1')!.keys()];
  }
  it('apaga o que saiu do índice, nunca o que está nele', async () => {
    const sobrou = await cheio(async () => new Response(JSON.stringify({ essencial: [['/assets/atual-12345678.js', 1]], resto: [] })));
    expect(sobrou).toContain(`${O}/assets/atual-12345678.js`);
    expect(sobrou).not.toContain(`${O}/assets/velho-12345678.js`);
  });
  it('sem índice não apaga nada', async () => {
    const sobrou = await cheio(async () => { throw new Error('offline'); });
    expect(sobrou).toContain(`${O}/assets/velho-12345678.js`);
  });
});
