/** D-35 pelo POST real: clamp, reenvio idempotente e as isenções (restore, gravado sem evolutionPoints). */
import { describe, it, expect } from 'vitest';
import { onRequest } from './save.js';

const ID = 'd'.repeat(32);
function fakeKV() {
  const store = new Map(), meta = new Map();
  return {
    store,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata !== undefined) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); },
    list: async () => ({ keys: [] }),
  };
}
const post = (env, state, { query = '', ...extra } = {}) => onRequest({
  request: new Request(`https://x/api/save?id=${ID}${query}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state, ...extra }) }),
  env,
});
const gravado = env => JSON.parse(env.DIGIAPP_SAVES.store.get(ID));
const comBase = async (inicial) => {
  const env = { DIGIAPP_SAVES: fakeKV() };
  expect((await post(env, inicial, { baseRevision: 0 })).status).toBe(200);
  return env;
};
const GORDO = { totalXP: 100, evolutionPoints: 500, foodInventory: { '🍎': 100 } };

describe('D-35: teto de crédito no POST /api/save', () => {
  it('corta em gravado+teto; o reenvio do mesmo pedido é duplicate, não 409', async () => {
    const env = await comBase({ totalXP: 100, evolutionPoints: 1, foodInventory: {} });
    expect((await post(env, GORDO, { baseRevision: 1 })).status).toBe(200);
    expect(gravado(env)).toMatchObject({ evolutionPoints: 31, foodInventory: { '🍎': 40 } });
    const r = await post(env, GORDO, { baseRevision: 1 });
    expect(r.status).toBe(200);
    expect((await r.json()).duplicate).toBe(true);
  });
  it('restore de backup passa inteiro', async () => {
    const env = await comBase({ totalXP: 100, evolutionPoints: 1, foodInventory: {} });
    expect((await post(env, GORDO, { baseRevision: 1, query: '&allowRegression=restore' })).status).toBe(200);
    expect(gravado(env)).toMatchObject({ evolutionPoints: 500, foodInventory: { '🍎': 100 } });
  });
  it('gravado sem evolutionPoints (migração) passa inteiro', async () => {
    const env = await comBase({ totalXP: 100 });
    expect((await post(env, GORDO, { baseRevision: 1 })).status).toBe(200);
    expect(gravado(env)).toMatchObject({ evolutionPoints: 500, foodInventory: { '🍎': 100 } });
  });
});
