import { describe, it, expect } from 'vitest';
import { claimMemberPack, goldenConcedidos, MEMBER_PACK_PERIOD_MS } from './_memberPack.js';
import { ENT_PREFIX, readEntitlement } from './_entitlements.js';
import { onRequest } from './save.js';

const ID = 'a'.repeat(32);
const DAY = 86400000;
function env(ent) {
  const store = new Map(ent ? [[ENT_PREFIX + ID, JSON.stringify(ent)]] : []);
  const meta = new Map();
  return { store, DIGIAPP_SAVES: {
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); },
    list: async () => ({ keys: [] }),
  } };
}
const membro = (agora) => ({ tier: 'demo', credits: 0, consumedOrders: [], subs: [{ product: 'soulmon_member_1m', until: agora + 400 * DAY, rootHash: 'r' }], sub: { product: 'soulmon_member_1m', until: agora + 400 * DAY, rootHash: 'r' } });

describe('pacote mensal da assinatura', () => {
  it('só membro; um por 30 dias; repetir devolve o mesmo número', async () => {
    const t = Date.now();
    expect(await claimMemberPack(env(), ID, t)).toEqual({ ok: false, reason: 'not-member' });
    // Beta tester: membro vitalício sem assinatura no `ent` (dono, 07/12/2026).
    expect(await claimMemberPack(env(), ID, t, true)).toMatchObject({ ok: true, n: 1, replay: false });
    const e = env(membro(t));
    expect(await claimMemberPack(e, ID, t)).toMatchObject({ ok: true, n: 1, replay: false });
    expect(await claimMemberPack(e, ID, t + 29 * DAY)).toMatchObject({ n: 1, replay: true });
    expect(await claimMemberPack(e, ID, t + MEMBER_PACK_PERIOD_MS)).toMatchObject({ n: 2, replay: false });
    expect(goldenConcedidos(await readEntitlement(e, ID))).toBe(2);
  });

  it('o save guarda no máximo os Golden concedidos menos os usados', async () => {
    const t = Date.now();
    const e = env(membro(t));
    await claimMemberPack(e, ID, t);
    await claimMemberPack(e, ID, t + MEMBER_PACK_PERIOD_MS);
    const url = `https://x/api/save?id=${ID}`;
    const post = async (state) => {
      await onRequest({ env: e, request: new Request(url, { method: 'POST', body: JSON.stringify({ state }) }) });
      return JSON.parse(e.store.get(ID));
    };
    expect((await post({ foodInventory: { '🌟': 9 } })).foodInventory['🌟']).toBe(2);
    expect((await post({ foodInventory: { '🌟': 2 }, goldenGlitchtamaUsadoEm: t })).foodInventory['🌟']).toBe(1);
    expect((await post({ foodInventory: { '🌟': 2 }, goldenGlitchtamaUsadoEm: t })).foodInventory['🌟']).toBe(1);
    expect((await post({ foodInventory: { '🌟': 1 }, goldenGlitchtamaUsadoEm: t + 1000 })).foodInventory['🌟']).toBeUndefined();
  });

  it('um save recusado (409) não gasta o Golden', async () => {
    const t = Date.now();
    const e = env(membro(t));
    await claimMemberPack(e, ID, t);
    const url = `https://x/api/save?id=${ID}`;
    const post = (body) => onRequest({ env: e, request: new Request(url, { method: 'POST', body: JSON.stringify(body) }) });
    await post({ state: { foodInventory: { '🌟': 1 }, n: 1 } });
    const velho = await post({ state: { foodInventory: {}, goldenGlitchtamaUsadoEm: t }, baseRevision: 0 });
    expect(velho.status).toBe(409);
    expect((await readEntitlement(e, ID)).goldenUsed).toBeUndefined();
    await post({ state: { foodInventory: { '🌟': 1 }, n: 2 }, baseRevision: 1 });
    expect(JSON.parse(e.store.get(ID)).foodInventory['🌟']).toBe(1);
  });

  it('conta recriada no mesmo período não recebe o pacote de novo', async () => {
    const t = Date.now();
    const e = env({ ...membro(t), memberPack: { n: 1, at: t, gasto: true } });
    expect(await claimMemberPack(e, ID, t + DAY)).toEqual({ ok: false, reason: 'spent' });
    expect(await claimMemberPack(e, ID, t + MEMBER_PACK_PERIOD_MS)).toMatchObject({ ok: true, n: 2 });
    expect((await readEntitlement(e, ID)).memberPack.gasto).toBeUndefined();
  });
});

