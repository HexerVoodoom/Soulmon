// BB exclusivo da conta completa (01/12/2026): passa da recusa de nascimento e do vitalício UMA vez; o contador do servidor trava a 2ª.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { onRequestPost } from './generate-sprite.js';
import { onRequestPost as entPost } from './entitlements.js';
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
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('generate-sprite: BB exclusivo do veterano', () => {
  it('mesmo com o vitalício cheio; depois cache; sem o cache há UMA reposição, nunca a 3ª', async () => {
    const env = fakeEnv();
    expect((await pedir(env)).status).toBe(200);
    expect(JSON.parse(env.store.get(ENT_PREFIX + SAVE))).toMatchObject({ aiForms: { bb: 1 }, aiLifetime: { sprite: 15 } });
    expect((await (await pedir(env)).json()).cached).toBe(true);
    const cache = [...env.store.keys()].filter(k => k.startsWith('sprite:img:'));
    expect(cache).toHaveLength(1);
    env.store.delete(cache[0]);
    expect((await pedir(env)).status).toBe(200); // arte perdida: UMA reposição
    env.store.delete(cache[0]);
    const r = await pedir(env);
    expect(r.status).toBe(409);
    expect((await r.json()).error).toBe('sprite-form-cap');
    expect(ia).toBe(2);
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
  const entDe = env => JSON.parse(env.store.get(ENT_PREFIX + SAVE));
  const recusa = () => new Response(JSON.stringify({ promptFeedback: { blockReason: 'PROHIBITED_CONTENT' } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const falhas = {
    'provedor 500': async () => new Response('x', { status: 500 }),
    'timeout': async () => { throw new DOMException('timeout', 'TimeoutError'); },
    'recusa sem fallback': async () => recusa(),
    'recusa nas duas': async () => recusa(),
    'fallback falha': (() => { let n = 0; return async () => (n++ % 2 === 0 ? recusa() : new Response('x', { status: 500 })); })(),
  };
  for (const [nome, impl] of Object.entries(falhas)) {
    it(`${nome}: devolve a forma; 3/dia até 9, depois 1/dia, sem travar`, async () => {
      const env = fakeEnv(veterano, { tier: 'paid', aiLifetime: { sprite: 15 } });
      vi.stubGlobal('fetch', vi.fn(impl));
      const extra = nome === 'recusa sem fallback' || nome.startsWith('timeout') || nome === 'provedor 500' ? {} : { promptFallback: 'outro' };
      vi.useFakeTimers({ toFake: ['Date'] });
      const porDia = [];
      for (let d = 0; d < 8; d++) {
        vi.setSystemTime(new Date(Date.UTC(2026, 11, 2 + d, 12)));
        let r;
        for (let i = 0; i < 6; i++) {
          r = await pedir(env, extra);
          if (r.status === 429 && (await r.clone().json()).error === 'sprite-bb-daily') break;
        }
        expect((await r.json()).error).toBe('sprite-bb-daily');
        porDia.push(entDe(env).bbDia.n);
        expect(entDe(env)).toMatchObject({ aiForms: { bb: 0 }, aiLifetime: { sprite: 15 } });
      }
      expect(Math.max(...porDia)).toBeLessThanOrEqual(3);
      expect(porDia.slice(-3)).toEqual([1, 1, 1]);
      expect(entDe(env).bbTries).toBeLessThanOrEqual(9 + 8);
      // provedor chamado = o teto GLOBAL do mês fica debitado, uma unidade por tentativa
      expect(Number(env.store.get('ai:sprite:@all:2026-12'))).toBe(entDe(env).bbTries);
    });
  }
  it('republicação 502: forma volta, tentativa conta, diário fica debitado', async () => {
    const env = fakeEnv();
    const put = env.DIGIAPP_SAVES.put;
    env.DIGIAPP_SAVES.put = async (k, v, o) => { if (k.startsWith('sprite:') && !k.startsWith('sprite:img') && !k.includes('lock')) throw new Error('kv'); return put(k, v, o); };
    expect((await pedir(env)).status).toBe(502);
    expect(entDe(env)).toMatchObject({ aiForms: { bb: 0 }, bbTries: 1 });
    expect([...env.store.entries()].find(([k]) => k.startsWith(`ai:sprite:${SAVE}:`))[1]).toBe('1');
  });
  it('worker morto (forma gasta, sem cache nem trava): tenta de novo; conta antiga sem contador e sem cache também sai', async () => {
    const morto = fakeEnv(veterano, { tier: 'paid', aiForms: { bb: 1 }, bbTries: 1 });
    expect((await pedir(morto)).status).toBe(200);
    expect(entDe(morto)).toMatchObject({ bbDone: true, bbTries: 2 });
    const antiga = fakeEnv(veterano, { tier: 'paid', aiForms: { bb: 1 } });
    expect((await pedir(antiga)).status).toBe(200);
    expect(entDe(antiga)).toMatchObject({ bbTries: 1, bbEntregas: 1 });
    expect(ia).toBe(2);
  });
  it('entregue e depois sem cache (exclusão e recriação): uma reposição, nunca a 3a', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', aiForms: {}, bbTries: 1, bbDone: true });
    expect((await pedir(env)).status).toBe(200);
    for (const k of [...env.store.keys()]) if (k.startsWith('sprite:img:')) env.store.delete(k);
    expect((await pedir(env)).status).toBe(409);
    expect(ia).toBe(1);
  });
  it('quem ficou com o genérico não ganha o exclusivo, nem pelo cache', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbGenerico: 1 });
    env.store.set(`sprite:img:${SAVE}:bb`, JSON.stringify({ image: 'https://x.test/a.png' }));
    const r = await pedir(env);
    expect(r.status).toBe(409);
    expect((await r.json()).error).toBe('sprite-bb-generic');
    expect(ia).toBe(0);
  });
  const escolher = env => entPost({
    env,
    request: new Request('https://soulmon.test/api/entitlements?action=bb-generic', { method: 'POST', body: JSON.stringify({ id: SAVE }) }),
  });
  it('genérico: Golden concedido uma vez; repetir (resposta perdida) devolve o mesmo', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbTries: 1 });
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
    expect(entDe(env)).toMatchObject({ bbDourado: true });
  });
  it('genérico: sem falha nem espera não abre; 1ª ainda em voo só depois de 180 s', async () => {
    for (const ent of [{ tier: 'paid' }, { tier: 'paid', bbTries: 1, bbEmVoo: Date.now(), bbDesde: Date.now() - 1000 }]) {
      const env = fakeEnv(veterano, ent);
      const r = await escolher(env);
      expect(r.status).toBe(409);
      expect((await r.json()).reason).toBe('bb-not-yet');
      expect(entDe(env).bbGenerico).toBeUndefined();
    }
    const env = fakeEnv(veterano, { tier: 'paid', bbTries: 1, bbEmVoo: Date.now() - 200_000, bbDesde: Date.now() - 200_000 });
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
  });
  it('escolha com o desenho em voo: a imagem não é cacheada nem entregue', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbTries: 1 });
    vi.stubGlobal('fetch', vi.fn(async () => {
      expect((await (await escolher(env)).json()).ok).toBe(true); // a anterior terminou sem entrega
      return ok();
    }));
    const r = await pedir(env);
    expect(r.status).toBe(409);
    expect((await r.json()).error).toBe('sprite-bb-generic');
    expect([...env.store.keys()].some(k => k.startsWith('sprite:img:'))).toBe(false);
    expect(entDe(env).bbDone).toBeUndefined();
    expect(entDe(env).bbEmVoo).toBeUndefined();
  });
  it('duas entregas gastas e arte perdida: genérico liberado, com Golden', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbTries: 2, bbDone: true, bbEntregas: 2 });
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
  });
  it('recusa sem tentativa (teto global) conta como falha: abre a escolha e dá o Golden', async () => {
    const env = fakeEnv();
    env.store.set(`ai:sprite:@all:${new Date().toISOString().slice(0, 7)}`, '800');
    expect((await pedir(env)).status).toBe(503);
    expect(entDe(env).bbTries).toBeUndefined();
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
  });
  it('escrita falhou: nada muda e dá para tentar de novo', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbTries: 1 });
    const put = env.DIGIAPP_SAVES.put;
    env.DIGIAPP_SAVES.put = async (k, v, o) => { if (k === ENT_PREFIX + SAVE) throw new Error('kv'); return put(k, v, o); };
    await escolher(env).then(r => expect(r.status).toBeGreaterThanOrEqual(500), () => {});
    expect(entDe(env).bbGenerico).toBeUndefined();
    expect(entDe(env).bbDourado).toBeUndefined();
    env.DIGIAPP_SAVES.put = put;
    expect(await (await escolher(env)).json()).toMatchObject({ ok: true, dourado: true });
  });
  it('genérico negado para conta grátis e para quem já recebeu o exclusivo', async () => {
    const gratis = fakeEnv(veterano, { tier: 'demo', bbTries: 1 });
    expect((await escolher(gratis)).status).toBe(402);
    expect(entDe(gratis).bbDourado).toBeUndefined();
    const entregue = fakeEnv(veterano, { tier: 'paid', bbTries: 1, bbDone: true });
    entregue.store.set(`sprite:img:${SAVE}:bb`, '{"image":"https://x.test/a.png"}');
    expect((await escolher(entregue)).status).toBe(409);
    expect(entDe(entregue).bbGenerico).toBeUndefined();
  });
  it('pedido em curso: o paralelo recebe 202 sem gerar; worker morto destrava depois do prazo', async () => {
    const emCurso = fakeEnv(veterano, { tier: 'paid', aiForms: { bb: 1 }, bbTries: 1, bbEmVoo: Date.now() - 60_000 });
    const r = await pedir(emCurso);
    expect(r.status).toBe(202);
    expect((await r.json()).error).toBe('sprite-bb-pending');
    expect(ia).toBe(0);
    const morto = fakeEnv(veterano, { tier: 'paid', aiForms: { bb: 1 }, bbTries: 1, bbEmVoo: Date.now() - 6 * 60_000 });
    expect((await pedir(morto)).status).toBe(200);
    expect(entDe(morto).bbEmVoo).toBeUndefined();
  });
  it('provedor não configurado não consome tentativa nem prende a conta', async () => {
    const env = fakeEnv();
    delete env.GEMINI_API_KEY;
    for (let i = 0; i < 4; i++) expect((await (await pedir(env)).json()).error).toBe('sprite-provider-not-configured');
    expect(entDe(env)).toMatchObject({ aiForms: { bb: 0 }, bbTries: 0, bbDia: { n: 0 } });
    expect(entDe(env).bbEmVoo).toBeUndefined();
  });
});
describe('Golden depois da exclusão da conta', () => {
  it('marcado como gasto: não é entregue de novo', async () => {
    const env = fakeEnv(veterano, { tier: 'paid', bbGenerico: 1, bbDourado: 'gasto' });
    const r = await entPost({ env, request: new Request('https://soulmon.test/api/entitlements?action=bb-generic', { method: 'POST', body: JSON.stringify({ id: SAVE }) }) });
    expect(await r.json()).toMatchObject({ ok: true, dourado: false });
  });
});
