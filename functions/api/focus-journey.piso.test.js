import { describe, it, expect, vi, afterEach } from 'vitest';

// PISO DO BAÚ (dono, 02/12/2026): o baú — e a conclusão da sessão — NUNCA vêm vazios, nem com o teto diário estourado nem no 8º foco do dia.
vi.mock('./_auth.js', () => ({
  authorizeSaveAccess: async (req, _env, id) => (req.headers.get('X-Dono') === id ? { ok: true } : { ok: false, status: 403, reason: 'forbidden' }),
}));
const { onRequest } = await import('./focus-journey.js');
const { journeyChests, floorLoot, JOURNEY_ITEMS_DAILY_CAP, JOURNEY_FOODS } = await import('./_focusJourney.js');
import * as C from '../../src/utils/focusJourney';

const ID = 'c'.repeat(32);
const DIA = '2026-12-02';
const T0 = Date.UTC(2026, 11, 2, 12);
function envFake() {
  const store = new Map();
  return { store, DIGIAPP_SAVES: { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } } };
}
const call = (env, body) => onRequest({
  request: new Request(`https://x/api/focus-journey?id=${ID}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Dono': ID }, ...(body ? { body: JSON.stringify(body) } : {}) }),
  env,
}).then(r => r.json().then(j => ({ status: r.status, ...j })));
const at = (min) => vi.setSystemTime(T0 + min * 60_000);
afterEach(() => vi.useRealTimers());

describe('piso do baú', () => {
  it('floorLoot: 1 comida, determinística, igual no cliente', () => {
    for (let seed = 0; seed < 40; seed++) for (const k of [0, 3, 999]) {
      const a = floorLoot(seed, k);
      expect(a).toHaveLength(1);
      expect(a[0].kind).toBe('food');
      expect(JOURNEY_FOODS).toContain(a[0].id);
      expect(C.floorLoot(seed, k)).toEqual(a);
    }
  });
  it('teto diário estourado e já 7 focos no dia: TODO baú e a conclusão (8º foco) trazem algo', async () => {
    vi.useFakeTimers(); at(0);
    const env = envFake();
    env.store.set(`fjd:${ID}:${DIA}`, JSON.stringify({ day: DIA, items: JOURNEY_ITEMS_DAILY_CAP, ess: 24, done: 7, claims: [], grants: {} }));
    const { active } = await call(env, { action: 'start', mode: 'p25', env: 'forest', keys: [], day: DIA });
    at(30);
    const r = await call(env, { action: 'claim' });
    expect(r.active).toBeNull(); // terminou
    const baus = journeyChests(active.seed, 'p25');
    for (const ch of baus) expect(r.grants[`${active.sid}:${ch.k}`]?.length, `baú ${ch.k}`).toBeGreaterThan(0);
    expect(r.grants[`${active.sid}:done`]?.length).toBeGreaterThan(0); // a conclusão (8º foco paga [] nos tetos) vem com o piso
    expect(r.ledger.items).toBe(JOURNEY_ITEMS_DAILY_CAP); // o piso fica FORA dos tetos
  });
  it('encerrar (end) no meio paga o piso dos baús já alcançados; dia comum segue pagando o normal', async () => {
    vi.useFakeTimers(); at(0);
    const env = envFake();
    const { active } = await call(env, { action: 'start', mode: 'p25', env: 'forest', keys: [], day: DIA });
    at(30);
    const r = await call(env, { action: 'claim' });
    const doneItens = r.grants[`${active.sid}:done`];
    expect(doneItens.length).toBeGreaterThan(0); // 1ª conclusão do dia: baú comum de verdade
    expect(r.ledger.items).toBeGreaterThan(0);
  });
});
