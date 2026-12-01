// BB exclusivo da conta completa (01/12/2026): passa da recusa de nascimento e do vitalício UMA vez; o contador do servidor trava a 2ª.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { onRequestPost } from './generate-sprite.js';
import { ENT_PREFIX } from './_entitlements.js';
import { usarTetosDeSpriteDeProducao } from '../../src/test/tetosSprite.js';

usarTetosDeSpriteDeProducao();
const SAVE = 'abcdefgh12345678';
const veterano = {
  grants: { reset_geral_2026_12: true }, evolutionStage: 'rookie', unlockedEvolutions: ['rookie'], soulmonStages: [{ stage: 'rookie' }],
  spriteLibrary: { sprites: { bb: { url: '/assets/bb-fogo-01.png' } } },
};

function fakeEnv(save = veterano, ent = { tier: 'paid', aiLifetime: { sprite: 15 } }) {
  const store = new Map([[ENT_PREFIX + SAVE, JSON.stringify(ent)], [SAVE, JSON.stringify(save)]]);
  return {
    store, GEMINI_API_KEY: 'k', SPRITE_GEMINI_IMAGE: '1',
    DIGIAPP_SAVES: {
      get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); },
      getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: null }),
    },
  };
}
const pedir = (env, extra = {}) => onRequestPost({
  env,
  request: new Request('https://soulmon.test/api/generate-sprite', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: 'bebê', id: SAVE, formId: 'bb', ...extra }),
  }),
});
const ok = () => new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'AAAA' } }] } }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
let ia;
beforeEach(() => { ia = 0; vi.stubGlobal('fetch', vi.fn(async () => { ia++; return ok(); })); });
afterEach(() => vi.unstubAllGlobals());

describe('generate-sprite: BB exclusivo do veterano', () => {
  it('gera UMA vez, mesmo com o vitalício cheio; depois cache, e sem o cache a 2ª é recusada', async () => {
    const env = fakeEnv();
    expect((await pedir(env)).status).toBe(200);
    expect(JSON.parse(env.store.get(ENT_PREFIX + SAVE))).toMatchObject({ aiForms: { bb: 1 }, aiLifetime: { sprite: 15 } });
    expect((await (await pedir(env)).json()).cached).toBe(true);
    const cache = [...env.store.keys()].filter(k => k.startsWith('sprite:img:'));
    expect(cache).toHaveLength(1);
    env.store.delete(cache[0]);
    const r = await pedir(env);
    expect(r.status).toBe(409);
    expect((await r.json()).error).toBe('sprite-form-cap');
    expect(ia).toBe(1);
  });
  it('o cliente não abre geração extra: regenerate/regenPaid recusados', async () => {
    for (const extra of [{ regenerate: true }, { regenPaid: true, opId: 'op-12345678' }]) expect((await pedir(fakeEnv(), extra)).status).toBe(409);
    expect(ia).toBe(0);
  });
  it('sem a flag do reset, ou com BB próprio no save: bb-birth-only', async () => {
    for (const save of [{ ...veterano, grants: {} }, { ...veterano, spriteLibrary: { sprites: { bb: { url: 'https://x.test/meu.png' } } } }]) {
      expect((await (await pedir(fakeEnv(save))).json()).error).toBe('bb-birth-only');
    }
    expect(ia).toBe(0);
  });
  it('conta grátis com a flag no save: 402', async () => {
    expect((await pedir(fakeEnv(veterano, { tier: 'demo' }))).status).toBe(402);
    expect(ia).toBe(0);
  });
  it('falha do provedor devolve a forma: dá para tentar de novo', async () => {
    const env = fakeEnv();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 500 })));
    expect((await pedir(env)).status).toBe(500);
    expect(JSON.parse(env.store.get(ENT_PREFIX + SAVE)).aiForms.bb).toBe(0);
  });
});
