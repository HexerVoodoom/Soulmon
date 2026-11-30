/** Early access no POST real do save: resposta, concessão, idempotência e forja. */
import { describe, it, expect, vi, afterEach } from 'vitest';

const adminState = vi.hoisted(() => ({ admin: false }));
vi.mock('./_admin.js', async (importOriginal) => {
  const orig = /** @type {any} */ (await importOriginal());
  return { ...orig, verifiedAdmin: vi.fn(async () => ({ admin: adminState.admin })) };
});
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
const req = (e, qs, body) => save({
  request: new Request(`https://x/api/save?id=${ID}${qs}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  env: e,
});
const post = (e, state) => req(e, '', { state });
const gravado = (e) => JSON.parse(e.store.get(ID));
afterEach(() => vi.useRealTimers());

describe('POST /api/save — early access', () => {
  it('antes de 01/12 a resposta não muda', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-11-30T12:00:00Z'));
    const r = await (await post(env(), { gamePoints: 1 })).json();
    expect(r).toEqual({ ok: true, revision: 1 });
  });
  it('3º dia: concede o fundo, devolve na resposta e repetir não duplica', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const e = env(); const log = []; let r;
    for (const d of [1, 2, 4]) {
      vi.setSystemTime(new Date(Date.UTC(2026, 11, d, 16)));
      log.push(new Date(Date.UTC(2026, 11, d, 15)).toISOString());
      r = await (await post(e, { activityLog: [...log] })).json();
    }
    expect(r.earlyAccess).toEqual({ dias: ['2026-12-01', '2026-12-02', '2026-12-04'], premios: ['ea-fundo'] });
    await post(e, { activityLog: [...log] });
    expect(gravado(e).ownedBackgrounds).toEqual(['ea-fundo']);
    expect(gravado(e).eaPremios).toEqual(['ea-fundo']);
  });
  it('posse forjada sai do save', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
    const e = env();
    await post(e, { eaPremios: ['ea-moldura'], ownedFrames: ['ea-moldura', 'founder-moldura'], widgetFramesOwned: ['ea_dezembro'] });
    expect(gravado(e).ownedFrames).toEqual(['founder-moldura']);
    expect(gravado(e).widgetFramesOwned).toEqual([]);
  });
  it('a skin escolhida sobrevive ao saneamento do save', async () => {
    const e = env();
    await post(e, { widgetFrame: 'ea_dezembro' });
    expect(gravado(e).widgetFrame).toBe('ea_dezembro');
  });
});
