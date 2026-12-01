/**
 * CONTRATO: o instante do 🌟 Golden Glitchtama (Membership) só anda para a frente no servidor — apagar o save local ou voltar o relógio
 * não reabre a janela de 30 dias. Mesmo espelho monotônico do 🌀 (`enforceGlitchtamaUsadoEm`).
 */
import { describe, it, expect, vi } from 'vitest';
import { ENT_PREFIX } from './_entitlements.js';

vi.mock('./_auth.js', () => ({
  requireVerifiedOwner: async () => ({ ok: true, email: 'jogador@example.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');
const ID = 'f'.repeat(32);
function env() {
  const store = new Map();
  const meta = new Map();
  return { DIGIAPP_SAVES: {
    get: async (key) => store.get(key) ?? null,
    getWithMetadata: async (key) => ({ value: store.get(key) ?? null, metadata: meta.get(key) ?? null }),
    put: async (key, value, opts) => { store.set(key, value); meta.set(key, opts?.metadata ?? null); },
  }, store };
}
const post = (e, state) => save({
  request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }) }),
  env: e,
});
const gravado = (e) => JSON.parse(e.store.get(ID));

describe('🌟 no save: só com a concessão do servidor, no máximo 1', () => {
  const inv = n => ({ gamePoints: 1, foodInventory: { '🌟': n } });
  it('sem ent.bbDourado zera', async () => {
    const e = env();
    await post(e, inv(3));
    expect(gravado(e).foodInventory['🌟']).toBeUndefined();
  });
  it('com a concessão limita a 1; depois de usado não volta', async () => {
    const e = env();
    await e.DIGIAPP_SAVES.put(ENT_PREFIX + ID, JSON.stringify({ tier: 'paid', bbDourado: true }));
    await post(e, inv(5));
    expect(gravado(e).foodInventory['🌟']).toBe(1);
    await post(e, { gamePoints: 1, foodInventory: {}, goldenGlitchtamaUsadoEm: Date.now() });
    await post(e, inv(1));
    expect(gravado(e).foodInventory['🌟']).toBeUndefined();
  });
});

describe('bbGenerico: monotônico no servidor', () => {
  it('aparelho sem o campo (ou com false) não apaga a escolha gravada', async () => {
    const e = env();
    expect((await post(e, { gamePoints: 1, bbGenerico: true })).status).toBe(200);
    for (const extra of [{}, { bbGenerico: false }]) {
      await post(e, { gamePoints: 2, ...extra });
      expect(gravado(e).bbGenerico).toBe(true);
    }
  });
});

describe('goldenGlitchtamaUsadoEm: monotônico no servidor', () => {
  it('grava o primeiro uso', async () => {
    const e = env();
    const t = Date.now() - 1000;
    expect((await post(e, { gamePoints: 1, goldenGlitchtamaUsadoEm: t })).status).toBe(200);
    expect(gravado(e).goldenGlitchtamaUsadoEm).toBe(t);
  });
  it('um save "limpo" ou com instante mais velho NÃO reabre a janela', async () => {
    const e = env();
    const t = Date.now() - 1000;
    await post(e, { gamePoints: 1, goldenGlitchtamaUsadoEm: t });
    await post(e, { gamePoints: 1 });
    expect(gravado(e).goldenGlitchtamaUsadoEm).toBe(t);
    await post(e, { gamePoints: 1, goldenGlitchtamaUsadoEm: t - 5 * 86_400_000 });
    expect(gravado(e).goldenGlitchtamaUsadoEm).toBe(t);
  });
  it('instante mais de 1 dia no futuro é recusado', async () => {
    const e = env();
    await post(e, { gamePoints: 1, goldenGlitchtamaUsadoEm: Date.now() + 10 * 86_400_000 });
    expect(gravado(e).goldenGlitchtamaUsadoEm).toBeUndefined();
  });
});
