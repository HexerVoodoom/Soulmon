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
});
