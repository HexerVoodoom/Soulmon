// Frascos por Pontos de Conquista e pela assinatura (dono, 20/12/2026): uma vez por marca, entre aparelhos, reenvio e save reiniciado.
import { describe, it, expect } from 'vitest';
import { claimFrascos, frascosDaContaExcluida, mesUtc } from './_flaskShop.js';
import { ACHIEVEMENT_IDS, ACHIEVEMENT_POINTS, CONQUISTAS_EXTRAS, marcosAlcancados, pontosPagos } from './_conquistas.js';
import { ENT_PREFIX, readEntitlement } from './_entitlements.js';
import { onRequest } from './save.js';

const ID = 'a'.repeat(32);
const DIA = 86400000;
const T = Date.UTC(2026, 11, 20);
function env(save, ent) {
  const store = new Map();
  if (save) store.set(ID, JSON.stringify(save));
  if (ent) store.set(ENT_PREFIX + ID, JSON.stringify(ent));
  const meta = new Map();
  return { store, DIGIAPP_SAVES: {
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); }, list: async () => ({ keys: [] }),
  } };
}
const sub = (product, until = T + 40 * DIA) => ({ tier: 'demo', credits: 0, subs: [{ product, until, rootHash: 'r' }] });
/** 315 pontos: 2 marcos (100 frasco, 300 Bits). */
const save315 = { conquistasPagas: ['dex-all', 'dex-fused-all', 'mega-form', 'rift-depth', 'dex-fused-25', 'dex-base-all', 'tournament-champion'], conquistasNiveisPagas: ['dungeon-10@2'] };

describe('frascos por pontos', () => {
  it('1 por marco ímpar, só do que o save registrou como pago', async () => {
    expect(pontosPagos(save315)).toBe(315);
    expect(await claimFrascos(env(save315), ID, T)).toEqual({ ok: true, novos: ['frasco_pts_1'], entregues: [] });
    expect((await claimFrascos(env({ conquistaContagem: { evolucoes: 999 } }), ID, T)).novos).toEqual([]);
    expect(await claimFrascos(env(), ID, T)).toEqual({ ok: false, reason: 'no-save' });
  });
  it('os marcos são 100, 300, 600, 1000, 1500', () => {
    expect([99, 100, 299, 300, 600, 999, 1000, 1500, 2060].map(marcosAlcancados)).toEqual([0, 1, 1, 2, 3, 3, 4, 5, 5]);
  });
  it('migração: quem recebeu 1 a cada 100 não perde nada nem recebe de novo', async () => {
    const grants = { frasco_pts_1: true, frasco_pts_2: true, frasco_pts_3: true };
    const e = env({ ...save315, grants }, { frascos: { pts: 3, meses: [] } });
    expect((await claimFrascos(e, ID, T)).novos).toEqual([]);
    expect((await readEntitlement(e, ID)).frascos.pts).toBe(3);
  });
  it('resposta perdida repete as mesmas marcas; entregue não volta', async () => {
    const e = env(save315);
    const a = await claimFrascos(e, ID, T);
    expect(await claimFrascos(e, ID, T)).toEqual(a);
    e.store.set(ID, JSON.stringify({ ...save315, grants: { frasco_pts_1: true, frasco_pts_2: true } }));
    expect(await claimFrascos(e, ID, T)).toEqual({ ok: true, novos: [], entregues: ['frasco_pts_1'] });
  });
  it('reiniciar o save não reabre: o save.js repõe as marcas gravadas', async () => {
    const e = env(save315);
    const post = state => onRequest({ env: e, request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', body: JSON.stringify({ state }) }) });
    await post({ ...save315, grants: { frasco_pts_1: true, frasco_pts_2: true } });
    await post({ ...save315, grants: { outra: true } });
    expect(JSON.parse(e.store.get(ID)).grants).toEqual({ outra: true, frasco_pts_1: true, frasco_pts_2: true });
    await post({ ...save315 });
    expect((await claimFrascos(e, ID, T)).novos).toEqual([]);
  });
  it('o teto vitalício é o total de pontos que existe', async () => {
    const tudo = { conquistasPagas: [...ACHIEVEMENT_IDS, ...ACHIEVEMENT_IDS, 'lixo'], conquistasNiveisPagas: ACHIEVEMENT_IDS.flatMap(i => [`${i}@2`, `${i}@3`]), conquistasExtrasPagas: CONQUISTAS_EXTRAS.flatMap(i => [i, `${i}@2`, `${i}@3`]) };
    const total = Object.values(ACHIEVEMENT_POINTS).reduce((a, b) => a + b, 0) * 3;
    expect((await claimFrascos(env(tudo), ID, T)).novos).toHaveLength(Math.ceil(marcosAlcancados(total) / 2));
  });
  it('conta excluída e recriada não recebe de novo o que já tinha sido concedido', async () => {
    const e = env(save315, sub('soulmon_member_1m'));
    await claimFrascos(e, ID, T);
    const residuo = frascosDaContaExcluida(await readEntitlement(e, ID));
    expect((await claimFrascos(env(save315, { ...sub('soulmon_member_1m'), ...residuo }), ID, T)).novos).toEqual([]);
    expect(frascosDaContaExcluida({})).toEqual({});
  });
});

describe('frasco mensal do assinante', () => {
  const mensal = r => r.novos.filter(k => k.startsWith('frasco_mes_'));
  it('todos os planos contam, 1 por mês UTC, e o mês que passou sem pedir não acumula', async () => {
    for (const p of ['soulmon_member_1m', 'soulmon_member_3m', 'soulmon_member_6m', 'soulmon_member_12m']) {
      expect(mensal(await claimFrascos(env({}, sub(p)), ID, T)), p).toEqual(['frasco_mes_2026-12']);
    }
    const e = env({}, sub('soulmon_member_12m', T + 400 * DIA));
    await claimFrascos(e, ID, T);
    await claimFrascos(e, ID, T + DIA);
    expect((await readEntitlement(e, ID)).frascos.meses).toEqual(['2026-12']);
    expect(mensal(await claimFrascos(e, ID, Date.UTC(2027, 2, 1)))).toEqual(['frasco_mes_2026-12', 'frasco_mes_2027-03']);
    expect(mesUtc(Date.UTC(2026, 11, 31, 23, 59))).toBe('2026-12');
  });
  it('conta paga sem assinatura e assinatura vencida não ganham; beta tester é membro vitalício', async () => {
    expect(mensal(await claimFrascos(env({}, { tier: 'paid', credits: 0 }), ID, T))).toEqual([]);
    expect(mensal(await claimFrascos(env({}, sub('soulmon_member_1m', T - 1)), ID, T))).toEqual([]);
    expect(mensal(await claimFrascos(env({}), ID, T, true))).toEqual(['frasco_mes_2026-12']);
  });
});
