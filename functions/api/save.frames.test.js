import { describe, it, expect, vi } from 'vitest';

// Molduras de avatar (R8, 04/10/2026) — cosmética no save. O servidor só garante a FORMA do que o
// cliente manda (`equippedFrame`: id ou null; `ownedFrames`: lista de ids sem repetição, teto 200).
vi.mock('./_auth.js', () => ({
  requireVerifiedOwner: async () => ({ ok: true, email: 'quem@exemplo.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');

import { COUNTER_RING as COUNTER_ALL } from './_elementoBase.js';

// Fora da janela do presente de Natal (19 a 25/12), que acrescenta `natal-moldura` ao save.
vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2026, 11, 10, 15) });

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

describe('save.js — molduras', () => {
  it('ids bem formados passam intactos', async () => {
    const e = mk();
    expect((await post(e, { equippedFrame: 'rank-ouro', ownedFrames: ['loja-brasa', 'evento-lua-colheita'] })).status).toBe(200);
    expect(lido(e)).toMatchObject({ equippedFrame: 'rank-ouro', ownedFrames: ['loja-brasa', 'evento-lua-colheita'] });
  });

  it('lixo é descartado: equipada vira null, posse perde inválidos e repetidos', async () => {
    const e = mk();
    await post(e, { equippedFrame: '<img onerror=x>', ownedFrames: ['ok-1', 'ok-1', 'Maiuscula', 5, null, { a: 1 }, 'x'.repeat(41)] });
    expect(lido(e).equippedFrame).toBeNull();
    expect(lido(e).ownedFrames).toEqual(['ok-1']);
  });

  it('posse que não é lista vira lista vazia; teto de 200', async () => {
    const e = mk();
    await post(e, { ownedFrames: 'loja-brasa' });
    expect(lido(e).ownedFrames).toEqual([]);
    await post(e, { ownedFrames: Array.from({ length: 260 }, (_, i) => `f-${i}`) });
    expect(lido(e).ownedFrames.length).toBe(200);
  });

  it('save sem os campos não ganha campo nenhum (save antigo segue igual)', async () => {
    const e = mk();
    await post(e, { petName: 'Bolha' });
    expect('equippedFrame' in lido(e)).toBe(false);
    expect('ownedFrames' in lido(e)).toBe(false);
  });
});

describe('save.js — molduras do WIDGET V-Pet (o SERVIDOR decide a posse)', () => {
  const evoluido = { unlockedEvolutions: ['rookie', 'champion-power'], demoCharacterId: 'meteoro' }; // inicial 'meteoro' -> fogo

  it('save forjado NÃO libera moldura: a lista do cliente é descartada', async () => {
    const e = mk();
    await post(e, { widgetFramesOwned: COUNTER_ALL, widgetFrame: 'luz' });
    expect(lido(e).widgetFramesOwned).toEqual([]);
  });

  it('quem evoluiu ganha SÓ a moldura do elemento do próprio pet, mesmo pedindo todas', async () => {
    const e = mk();
    await post(e, { ...evoluido, widgetFramesOwned: COUNTER_ALL });
    expect(lido(e).widgetFramesOwned).toEqual(['fogo']);
  });

  it('quem não evoluiu (só o rookie) não ganha nada', async () => {
    const e = mk();
    await post(e, { unlockedEvolutions: ['rookie'], demoCharacterId: 'meteoro', widgetFramesOwned: ['fogo'] });
    expect(lido(e).widgetFramesOwned).toEqual([]);
  });

  it('moldura JÁ gravada (legítima) não some, e o cliente não consegue somar nada a ela', async () => {
    const e = mk();
    await post(e, { ...evoluido, widgetFramesOwned: [] });
    // pet trocou de elemento depois (potion): a antiga fica, a nova entra, o resto do pedido é ignorado
    await post(e, { unlockedEvolutions: ['rookie', 'champion-power'], demoCharacterId: 'vida', widgetFramesOwned: ['luz', 'sombra'] });
    expect(lido(e).widgetFramesOwned.sort()).toEqual(['fogo', 'vida']);
    // reenviar lista vazia não apaga
    await post(e, { ...evoluido, widgetFramesOwned: [] });
    expect(lido(e).widgetFramesOwned).toContain('fogo');
  });

  it('moldura comprada vive só no entitlement: ids de pagas no save não viram posse', async () => {
    const e = mk();
    await post(e, { widgetFramesOwned: ['agua'], ownedFrames: ['loja-cristal'] });
    expect(lido(e).widgetFramesOwned).toEqual([]);
  });

  it('a escolhida fora do catálogo vira null; no catálogo passa (a posse é resolvida no cliente)', async () => {
    const e = mk();
    await post(e, { widgetFramesOwned: [], widgetFrame: 'vapor' });
    expect(lido(e).widgetFrame).toBeNull();
    await post(e, { widgetFramesOwned: [], widgetFrame: 'luz' });
    expect(lido(e).widgetFrame).toBe('luz');
  });

  it('lista que não é lista vira vazia; save antigo não ganha campo', async () => {
    const e = mk();
    await post(e, { widgetFramesOwned: 'fogo' });
    expect(lido(e).widgetFramesOwned).toEqual([]);
    const e2 = mk();
    await post(e2, { petName: 'Bolha' });
    expect('widgetFramesOwned' in lido(e2)).toBe(false);
    expect('widgetFrame' in lido(e2)).toBe(false);
  });
});
