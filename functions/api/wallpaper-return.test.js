import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./_auth.js', () => ({
  authorizeSaveAccess: async (req, _env, id) => (req.headers.get('X-Dono') === id ? { ok: true } : { ok: false, status: 403, reason: 'forbidden' }),
}));
const { onRequest, RETURN_BITS, RETURNS_PER_DAY } = await import('./wallpaper-return.js');

const ID = 'c'.repeat(32);
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function envFake() {
  const store = new Map();
  return { store, DIGIAPP_SAVES: { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } } };
}
const call = (env, body, { dono = ID, method = 'POST' } = {}) => onRequest({
  request: new Request(`https://x/api/wallpaper-return?id=${ID}`, {
    method, headers: { 'Content-Type': 'application/json', 'X-Dono': dono }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  }), env,
}).then(async r => ({ status: r.status, ...(await r.json()) }));
const bitsNaCaixa = (env) => (JSON.parse(env.store.get(`mail:${ID}`) ?? '{"q":[]}').q).reduce((s, m) => s + m.bits, 0);
const TETO = RETURN_BITS * RETURNS_PER_DAY;

afterEach(() => vi.useRealTimers());

describe('/api/wallpaper-return', () => {
  it('paga por volta até o teto do dia, por carta, e recomeça no dia seguinte', async () => {
    vi.useFakeTimers(); vi.setSystemTime(Date.UTC(2027, 0, 5, 12));
    const env = envFake();
    expect(await call(env, { ids: [uuid(1)] })).toMatchObject({ status: 200, paid: RETURN_BITS, left: RETURNS_PER_DAY - 1 });
    // Uma carta por pedido: o resto fica no aparelho até o próximo; com o teto cheio, tudo é dado por visto.
    expect(await call(env, { ids: [uuid(2), uuid(3)] })).toMatchObject({ paid: RETURN_BITS, left: 0, handled: [uuid(2)] });
    expect(await call(env, { ids: [uuid(3), uuid(4), uuid(5)] })).toMatchObject({ paid: 0, left: 0, handled: [uuid(3), uuid(4), uuid(5)] });
    expect(bitsNaCaixa(env)).toBe(TETO);
    vi.setSystemTime(Date.UTC(2027, 0, 6, 12));
    expect(await call(env, { ids: [uuid(5), uuid(4)] })).toMatchObject({ paid: 0 }); // id já visto não volta no dia seguinte
    expect(await call(env, { ids: [uuid(6)] })).toMatchObject({ paid: RETURN_BITS });
  });

  it('o mesmo id nunca paga duas vezes, nem repetido no pedido', async () => {
    const env = envFake();
    await call(env, { ids: [uuid(1), uuid(1)] });
    await call(env, { ids: [uuid(1)] });
    expect(bitsNaCaixa(env)).toBe(RETURN_BITS);
  });

  it('dez pedidos ao mesmo tempo não passam do teto', async () => {
    const env = envFake();
    // O KV falso fica só com a última gravação; o que importa são as cartas que TENTARAM sair: `mid` repetido o correio recusa.
    const mids = new Set();
    const put = env.DIGIAPP_SAVES.put;
    env.DIGIAPP_SAVES.put = async (k, v) => { if (k.startsWith('mail:')) JSON.parse(v).q.forEach(m => mids.add(m.mid)); return put(k, v); };
    await Promise.all(Array.from({ length: 10 }, (_, i) => call(env, { ids: [uuid(i), uuid(100 + i), uuid(200 + i)] })));
    expect(mids.size).toBeGreaterThan(0);
    expect(mids.size).toBeLessThanOrEqual(RETURNS_PER_DAY);
  });

  it('o valor nunca vem do pedido', async () => {
    const env = envFake();
    await call(env, { ids: [uuid(1)], bits: 9999, day: '2030-01-01', n: -50 });
    expect(bitsNaCaixa(env)).toBe(RETURN_BITS);
  });

  it('recusa outro dono, outro método e lixo, sem gravar nada', async () => {
    const env = envFake();
    expect((await call(env, { ids: [uuid(1)] }, { dono: 'd'.repeat(32) })).status).toBe(403);
    expect((await call(env, null, { method: 'GET' })).status).toBe(405);
    expect((await call(env, '{')).status).toBe(400);
    expect((await call(env, { ids: 'x' })).status).toBe(400);
    expect((await call(env, { ids: Array(21).fill(uuid(1)) })).status).toBe(400);
    expect(await call(env, { ids: ['../x', 7, null] })).toMatchObject({ status: 200, paid: 0 });
    expect(bitsNaCaixa(env)).toBe(0);
  });

  it('carta que falha não deixa a mesma volta pagar no dia seguinte', async () => {
    vi.useFakeTimers(); vi.setSystemTime(Date.UTC(2027, 0, 5, 12));
    const env = envFake();
    const put = env.DIGIAPP_SAVES.put;
    env.DIGIAPP_SAVES.put = async (k, v) => { if (k.startsWith('mail:')) throw new Error('429'); return put(k, v); };
    await expect(call(env, { ids: [uuid(1)] })).rejects.toThrow('429');
    env.DIGIAPP_SAVES.put = put;
    vi.setSystemTime(Date.UTC(2027, 0, 6, 12));
    expect(await call(env, { ids: [uuid(1)] })).toMatchObject({ paid: 0, handled: [uuid(1)] });
  });

  it('KV que não lê não paga', async () => {
    const env = envFake();
    env.DIGIAPP_SAVES.get = async () => { throw new Error('kv'); };
    await expect(call(env, { ids: [uuid(1)] })).rejects.toThrow('kv');
    expect(bitsNaCaixa(env)).toBe(0);
  });
});
