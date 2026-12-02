import { describe, it, expect, vi } from 'vitest';

// Skins da Home (§P5-SKIN-HOME) — cosmética no save. O servidor só garante a FORMA do que o cliente manda
// (`equippedHomeSkin`: id no formato ou null; `ownedHomeSkins`: lista de ids no formato, sem repetição, teto 64).
vi.mock('./_auth.js', () => ({
  requireVerifiedOwner: async () => ({ ok: true, email: 'quem@exemplo.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');

const ID = 'b'.repeat(32);
function fakeKV() {
  const store = new Map();
  return {
    store,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: null }),
    put: async (k, v) => { store.set(k, v); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '' }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
  };
}
const mk = () => ({ DIGIAPP_SAVES: fakeKV(), FIREBASE_PROJECT_ID: 'soulmon-test' });
const post = (e, state) => save({
  request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }) }),
  env: e,
});
const lido = e => JSON.parse(e.DIGIAPP_SAVES.store.get(ID));

describe('save.js — skins da Home', () => {
  it('ids bem formados passam intactos', async () => {
    const e = mk();
    expect((await post(e, { equippedHomeSkin: 'floresta', ownedHomeSkins: ['kawaii', 'pc-bege'] })).status).toBe(200);
    expect(lido(e)).toMatchObject({ equippedHomeSkin: 'floresta', ownedHomeSkins: ['kawaii', 'pc-bege'] });
  });
  it('lixo é descartado: equipada vira null, posse perde inválidos e repetidos', async () => {
    const e = mk();
    await post(e, { equippedHomeSkin: '<img onerror=x>', ownedHomeSkins: ['ok-1', 'ok-1', 'Maiuscula', 5, null, { a: 1 }, 'x'.repeat(40)] });
    expect(lido(e).equippedHomeSkin).toBeNull();
    expect(lido(e).ownedHomeSkins).toEqual(['ok-1']);
  });
  it('posse que não é lista vira lista vazia; teto de 64', async () => {
    const e = mk();
    await post(e, { ownedHomeSkins: 'kawaii' });
    expect(lido(e).ownedHomeSkins).toEqual([]);
    await post(e, { ownedHomeSkins: Array.from({ length: 90 }, (_, i) => `s-${i}`) });
    expect(lido(e).ownedHomeSkins.length).toBe(64);
  });
  it('save sem os campos não ganha campo nenhum (save antigo segue igual)', async () => {
    const e = mk();
    await post(e, { petName: 'Bolha' });
    expect('equippedHomeSkin' in lido(e)).toBe(false);
    expect('ownedHomeSkins' in lido(e)).toBe(false);
  });
});
