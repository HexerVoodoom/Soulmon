import { describe, it, expect, vi, afterEach } from 'vitest';

// RITMOS 15/5 e 90/20 (20/12/2026): o servidor é o relógio dos novos modos; o app antigo (só p25/p50) segue igual.
vi.mock('./_auth.js', () => ({
  authorizeSaveAccess: async (req, _env, id) => (req.headers.get('X-Dono') === id ? { ok: true } : { ok: false, status: 403, reason: 'forbidden' }),
}));
const { onRequest } = await import('./focus-journey.js');
const { journeyChests } = await import('./_focusJourney.js');

const ID = 'd'.repeat(32);
const DIA = '2026-12-20';
const T0 = Date.UTC(2026, 11, 20, 12);
const envFake = () => { const store = new Map(); return { DIGIAPP_SAVES: { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } } }; };
const call = (env, body) => onRequest({
  request: new Request(`https://x/api/focus-journey?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dono': ID }, body: JSON.stringify(body) }),
  env,
}).then(r => r.json().then(j => ({ status: r.status, ...j })));
const at = (min) => vi.setSystemTime(T0 + min * 60_000);
afterEach(() => vi.useRealTimers());

describe('ritmos no servidor', () => {
  it('aceita p15, p25, p50 e p90; recusa o resto (inclusive nomes herdados do Object)', async () => {
    vi.useFakeTimers(); at(0);
    for (const mode of ['p15', 'p25', 'p50', 'p90']) {
      const r = await call(envFake(), { action: 'start', mode, env: 'forest', keys: [], day: DIA });
      expect(r.status, mode).toBe(200);
      expect(r.active.mode).toBe(mode);
    }
    for (const mode of ['p60', 'constructor', 'toString', 15, null, undefined]) {
      const r = await call(envFake(), { action: 'start', mode, env: 'forest', keys: [], day: DIA });
      expect(r.status, String(mode)).toBe(400);
    }
  });
  it('p15: o relógio do servidor fecha a jornada aos 15 min e paga os 3 baús; aos 7 min ainda não concluiu', async () => {
    vi.useFakeTimers(); at(0);
    const env = envFake();
    const { active } = await call(env, { action: 'start', mode: 'p15', env: 'forest', keys: [], day: DIA });
    expect(journeyChests(active.seed, 'p15')).toHaveLength(3);
    at(7);
    const meio = await call(env, { action: 'claim' });
    expect(meio.active).not.toBeNull();
    expect(meio.grants[`${active.sid}:done`]).toBeUndefined();
    at(15);
    const fim = await call(env, { action: 'claim' });
    expect(fim.active).toBeNull();
    for (let k = 0; k < 3; k++) expect(fim.grants[`${active.sid}:${k}`]?.length).toBeGreaterThan(0);
    expect(fim.grants[`${active.sid}:3`]).toBeUndefined();
  });
  it('p90: 15 baús e só conclui aos 90 min; aos 25 min NÃO conclui', async () => {
    vi.useFakeTimers(); at(0);
    const env = envFake();
    const { active } = await call(env, { action: 'start', mode: 'p90', env: 'forest', keys: [], day: DIA });
    expect(journeyChests(active.seed, 'p90')).toHaveLength(15);
    at(25);
    const r = await call(env, { action: 'claim' });
    expect(r.active).not.toBeNull();
    expect(r.grants[`${active.sid}:done`]).toBeUndefined();
    at(90);
    expect((await call(env, { action: 'claim' })).active).toBeNull();
  });
  it('app antigo: p25 e p50 pagam como antes (6 e 10 baús)', async () => {
    vi.useFakeTimers(); at(0);
    const a = await call(envFake(), { action: 'start', mode: 'p25', env: 'forest', keys: [], day: DIA });
    const b = await call(envFake(), { action: 'start', mode: 'p50', env: 'forest', keys: [], day: DIA });
    expect(journeyChests(a.active.seed, 'p25')).toHaveLength(6);
    expect(journeyChests(b.active.seed, 'p50')).toHaveLength(10);
  });
});
