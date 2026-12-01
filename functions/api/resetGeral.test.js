import { describe, it, expect, afterAll, beforeAll, vi } from 'vitest';
import { onRequest } from './save.js';
import { submitScore, readBoard } from './_rankings.js';
import { periodoDoRift } from './_resetGeral.js';
import { sanitizeConquistaContagem } from './_conquistas.js';
import { grantsDeQuemNasce, RESET_GERAL_ID, rankVale, carimbarRank, aplicarResetGeral, setResetGeral, temResetGeral, RESET_GERAL_CORTE_MS } from './_resetGeral.js';

const DEPOIS = RESET_GERAL_CORTE_MS + 1;
const veterano = () => ({
  demoCharacterId: 'x', evolutionStage: 'mega-power', evolutionPoints: 90, megaPoints: 5, totalXP: 5000, talentPicks: ['a'],
  gamePoints: 700, foodInventory: { a: 2 }, essences: { fogo: 40 }, unlockedEvolutions: ['rookie', 'mega-power'], bondRewardsClaimed: ['b2'],
});

describe('reset geral 01/12', () => {
  beforeAll(() => { setResetGeral(true); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(DEPOIS); });
  afterAll(() => { setResetGeral(false); vi.useRealTimers(); });

  it('volta ao ovo e zera Vínculo e talentos; mantém formas, Bits, itens e essências', () => {
    const r = aplicarResetGeral(veterano(), undefined, DEPOIS);
    expect(r).toMatchObject({ evolutionStage: 'bb', evolutionPoints: 0, megaPoints: 0, totalXP: 0, talentPicks: [], healthPoints: 1 });
    expect(r).toMatchObject({ gamePoints: 700, foodInventory: { a: 2 }, essences: { fogo: 40 }, unlockedEvolutions: ['rookie', 'mega-power'], bondRewardsClaimed: ['b2'] });
    expect(r.conquistaBase.formas).toEqual(['rookie', 'mega-power']);
    expect(temResetGeral(r)).toBe(true);
  });

  it('uma vez só; nada antes do corte, em conta nova ou vazia', () => {
    const r = aplicarResetGeral(veterano(), undefined, DEPOIS);
    const jogou = { ...r, totalXP: 80, evolutionStage: 'rookie' };
    expect(aplicarResetGeral(jogou, undefined, DEPOIS)).toBe(jogou);
    const v = veterano();
    expect(aplicarResetGeral(v, undefined, RESET_GERAL_CORTE_MS - 1)).toBe(v);
    expect(aplicarResetGeral(v, RESET_GERAL_CORTE_MS, DEPOIS)).toBe(v);
    const vazio = { evolutionStage: 'rookie', totalXP: 0 };
    expect(aplicarResetGeral(vazio, undefined, DEPOIS)).toBe(vazio);
  });

  it('servidor: copia, reseta uma vez e recusa o aparelho antigo', async () => {
    const ID = 'c'.repeat(32);
    const store = new Map([[ID, JSON.stringify(veterano())]]);
    const meta = new Map([[ID, { t: Date.now(), f: 1_700_000_000_000, r: 4 }]]);
    const env = { DIGIAPP_SAVES: {
      get: async (k) => store.get(k) ?? null,
      getWithMetadata: async (k) => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
      put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
      delete: async (k) => { store.delete(k); },
      list: async () => ({ keys: [] }),
    } };
    const url = `https://x/api/save?id=${ID}`;
    const lido = await (await onRequest({ request: new Request(url), env })).json();
    expect(lido).toMatchObject({ revision: 5, state: { evolutionStage: 'bb', totalXP: 0 } });
    expect(JSON.parse(store.get(`prereset:${ID}`)).totalXP).toBe(5000);
    const velho = await onRequest({ env, request: new Request(url, { method: 'POST', body: JSON.stringify({ state: veterano() }) }) });
    expect(velho.status).toBe(409);
    const novo = await onRequest({ env, request: new Request(url, { method: 'POST', body: JSON.stringify({ state: { ...lido.state, totalXP: 20 }, baseRevision: 5 }) }) });
    expect(novo.status).toBe(200);
    expect((await (await onRequest({ request: new Request(url), env })).json()).state.totalXP).toBe(20);
  });

  it('ranking de dezembro: linha anterior ao reset não conta; outras seasons intactas', () => {
    expect(rankVale('2026-12', { points: 9 }, DEPOIS)).toBe(false);
    expect(rankVale('2026-12', carimbarRank('2026-12', { points: 9 }, DEPOIS), DEPOIS)).toBe(true);
    expect(rankVale('2026-11', { points: 9 }, DEPOIS)).toBe(true);
    expect(rankVale('2026-12', { points: 9 }, RESET_GERAL_CORTE_MS - 1)).toBe(true);
  });

  it('conta nova nasce marcada; demo local fica fora', () => {
    const nova = { demoCharacterId: 'x', totalXP: 10, grants: grantsDeQuemNasce(undefined, DEPOIS) };
    expect(nova.grants).toEqual({ [RESET_GERAL_ID]: true });
    expect(aplicarResetGeral(nova, RESET_GERAL_CORTE_MS - 1, DEPOIS)).toBe(nova);
    expect(grantsDeQuemNasce(undefined, RESET_GERAL_CORTE_MS - 1)).toBeUndefined();
    const demo = { ...veterano(), demoLocal: true };
    expect(aplicarResetGeral(demo, undefined, DEPOIS)).toBe(demo);
  });

  it('servidor: save sem `f` ganha data antiga e o aparelho velho continua barrado', async () => {
    const ID = 'd'.repeat(32);
    const store = new Map([[ID, JSON.stringify(veterano())]]);
    const meta = new Map([[ID, { t: 1_700_000_000_000 }]]);
    const env = { DIGIAPP_SAVES: {
      get: async (k) => store.get(k) ?? null,
      getWithMetadata: async (k) => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
      put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
      delete: async (k) => { store.delete(k); },
      list: async () => ({ keys: [] }),
    } };
    const url = `https://x/api/save?id=${ID}`;
    await onRequest({ request: new Request(url), env });
    expect(meta.get(ID).f).toBe(1_700_000_000_000);
    const velho = await onRequest({ env, request: new Request(url, { method: 'POST', body: JSON.stringify({ state: veterano() }) }) });
    expect(velho.status).toBe(409);
  });
});

describe('conquistaContagem no servidor', () => {
  it('lixo é descartado e a contagem válida passa', () => {
    const boa = { evolucoes: 2, megas: 1, elementos: ['fire'] };
    expect(sanitizeConquistaContagem(boa)).toMatchObject({ evolucoes: 2, megas: 1 });
    expect(sanitizeConquistaContagem('x')).toBeUndefined();
  });
});

describe('reset geral: Endless Rift', () => {
  beforeAll(() => { setResetGeral(true); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(DEPOIS); });
  afterAll(() => { setResetGeral(false); vi.useRealTimers(); });

  it('o save volta ao início do Rift; Bits, Fragmentos e poções ficam', () => {
    const r = aplicarResetGeral({ ...veterano(), dungeonDepthRecord: 40, dungeonResumeLayer: 39, riftPortalsSeen: 4, riftMonth: { m: '2026-12', best: 40, claimed: 2 }, bossShards: 7, dungeonPotions: { a: 1 } }, undefined, DEPOIS);
    expect([r.dungeonDepthRecord, r.dungeonResumeLayer, r.riftMonth, r.riftPortalsSeen]).toEqual([undefined, undefined, undefined, undefined]);
    expect(r).toMatchObject({ bossShards: 7, dungeonPotions: { a: 1 }, gamePoints: 700 });
  });

  it('o placar de dezembro começa vazio e o antigo fica guardado; novembro não muda', async () => {
    expect(periodoDoRift('2026-12', DEPOIS)).toBe('2026-12r');
    expect(periodoDoRift('2026-11', DEPOIS)).toBe('2026-11');
    const antiga = 'rk:endless-rift:2026-12:x:' + 'e'.repeat(32);
    const store = new Map([[antiga, ''], ['rkme:endless-rift:2026-12:' + 'e'.repeat(32), '90']]);
    const env = { DIGIAPP_SAVES: {
      get: async (k) => store.get(k) ?? null,
      put: async (k, v) => { store.set(k, v); },
      delete: async (k) => { store.delete(k); },
      list: async ({ prefix }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
    } };
    const id = 'e'.repeat(32);
    expect((await readBoard(env, { game: 'endless-rift', period: 'monthly', saveId: id })).top).toEqual([]);
    expect(await submitScore(env, { game: 'endless-rift', period: 'monthly', saveId: id, score: 3 })).toEqual({ improved: true, best: 3 });
    expect(store.has(antiga)).toBe(true);
  });
});
