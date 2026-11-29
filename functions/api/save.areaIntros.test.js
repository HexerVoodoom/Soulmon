import { describe, it, expect, vi } from 'vitest';
import { sanitizeAreaIntrosSeen } from './_areaIntros.js';
import { sanitizeAreaIntrosSeen as doCliente } from '../../src/utils/areaIntro';

vi.mock('./_auth.js', () => ({
  requireVerifiedOwner: async () => ({ ok: true, email: 'jogador@example.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');
const ID = 'c'.repeat(32);
function env() {
  const store = new Map();
  return { DIGIAPP_SAVES: {
    get: async key => store.get(key) ?? null,
    getWithMetadata: async key => ({ value: store.get(key) ?? null, metadata: null }),
    put: async (key, value) => store.set(key, value),
  }, store };
}
const post = (e, areaIntrosSeen) => save({
  request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state: { areaIntrosSeen } }) }),
  env: e,
});
const CASOS = [['hall', 'hall', 'x'], undefined, null, 'home:ambra', 7, {}, [], ['home:ambra', 'home:ambra'], [1, null, '<x>', 'a'.repeat(61), 'home:ambra'], Array.from({ length: 80 }, (_, i) => `k${i}`)];

describe('save.js — areaIntrosSeen', () => {
  it('paridade cliente × servidor', () => {
    for (const c of CASOS) expect(sanitizeAreaIntrosSeen(c)).toEqual(doCliente(c));
  });
  it('grava a lista saneada', async () => {
    const e = env();
    await post(e, ['hall', 3, 'hall']);
    expect(JSON.parse(e.store.get(ID)).areaIntrosSeen).toEqual(['hall']);
  });
  it('lixo some, sem recusar o save', async () => {
    const e = env();
    await post(e, 'lixo');
    expect(JSON.parse(e.store.get(ID)).areaIntrosSeen).toBeUndefined();
  });
});
