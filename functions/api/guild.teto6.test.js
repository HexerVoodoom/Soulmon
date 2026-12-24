import { describe, it, expect } from 'vitest';
import { onRequest } from './guild.js';
import { COOP_MAX_MEMBERS, coopKey, lerGrupo, marcarTeto, tetoDoCla, ritmoDaSeiva } from './_coop.js';
import { BUFF_PRECO, precoDoBuff, vistaDosBuffs, comprarBuff, lerBuffs } from './_buffsCla.js';
import { lerCasa, totalDaCasa, bitsDaCasa, pontosDeMissao } from './_casa.js';
import { sincronizarDiretorio, listarDiretorio } from './_claDiretorio.js';

/**
 * O CLÃ ACEITA ATÉ 6 (dono, 29/11/2026). Números LITERAIS de propósito: este arquivo guarda a decisão, não a constante.
 * Clã que já tinha 7+ (o teto era 12) segue com teto 12 para sempre.
 */
function fakeKV() {
  const store = new Map();
  return {
    store,
    get: async k => store.get(k) ?? null,
    put: async (k, v) => { store.set(k, v); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '', limit = 1000 }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).slice(0, limit).map(name => ({ name })), list_complete: true }),
  };
}
const sid = r => r.padEnd(32, '0');
const gente = Array.from({ length: 12 }, (_, i) => sid(`p${i}x`));
const novoEnv = () => {
  const e = { DIGIAPP_SAVES: fakeKV() };
  gente.forEach((m, i) => {
    e.DIGIAPP_SAVES.store.set(`profile:${m}`, JSON.stringify({ name: `P${i}`, pid: `P${String(i).padStart(3, '0')}${'q'.repeat(20)}`, stage: 'rookie' }));
    e.DIGIAPP_SAVES.store.set(m, JSON.stringify({ gamePoints: 10_000 })); // R2-01: doar exige saldo gravado
  });
  return e;
};
const chamar = async (e, action, body) => {
  const r = await onRequest({
    request: new Request(`https://x.dev/api/guild?action=${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    env: e,
  });
  return { status: r.status, body: await r.json() };
};
const criar = async e => (await chamar(e, 'guildCreate', { id: gente[0], name: 'Roda' })).body.guild;
const entrar = (e, i, code) => chamar(e, 'guildJoin', { id: gente[i], code });

describe('teto do clã = 6', () => {
  it('o 6º entra e o 7º é recusado no servidor (409 guild full), sem escrever nada dele', async () => {
    const e = novoEnv();
    const g = await criar(e);
    for (let i = 1; i < 5; i++) expect((await entrar(e, i, g.code)).status).toBe(200);
    const sexto = await entrar(e, 5, g.code);
    expect(sexto.status).toBe(200);
    expect(sexto.body.guild).toMatchObject({ size: 6, full: true });
    const setimo = await entrar(e, 6, g.code);
    expect(setimo.status).toBe(409);
    expect(setimo.body.error).toBe('guild full');
    expect((await lerGrupo(e, g.id)).members).toHaveLength(6);
    expect(e.DIGIAPP_SAVES.store.has(`coopOf:${gente[6]}`)).toBe(false);
    expect(COOP_MAX_MEMBERS).toBe(6);
  });

  it('duas entradas ao mesmo tempo na 6ª vaga nunca passam de 6', async () => {
    const e = novoEnv();
    const g = await criar(e);
    for (let i = 1; i < 5; i++) await entrar(e, i, g.code);
    const rs = await Promise.all([entrar(e, 5, g.code), entrar(e, 6, g.code)]);
    expect((await lerGrupo(e, g.id)).members).toHaveLength(6);
    expect(rs.filter(r => r.status === 200).length).toBeGreaterThanOrEqual(1);
  });

  /** Um clã de `n` pessoas gravado como ANTES da mudança (sem a marca). */
  const antigo = async (e, n) => {
    const g = await criar(e);
    const blob = JSON.parse(e.DIGIAPP_SAVES.store.get(coopKey(g.id)));
    blob.members = gente.slice(0, n);
    e.DIGIAPP_SAVES.store.set(coopKey(g.id), JSON.stringify(blob));
    for (const m of blob.members) e.DIGIAPP_SAVES.store.set(`coopOf:${m}`, g.id);
    return g;
  };
  const gravado = (e, gid) => JSON.parse(e.DIGIAPP_SAVES.store.get(coopKey(gid)));

  it('clã com 7+ hoje segue com teto 12: entra até 12, recusa o 13º', async () => {
    const e = novoEnv();
    e.DIGIAPP_SAVES.store.set(`profile:${sid('extra')}`, JSON.stringify({ name: 'X', pid: `Pxtr${'q'.repeat(20)}`, stage: 'rookie' }));
    const g = await antigo(e, 7);
    for (let i = 7; i < 12; i++) expect((await entrar(e, i, g.code)).status).toBe(200);
    expect((await chamar(e, 'guildJoin', { id: sid('extra'), code: g.code })).status).toBe(409);
    expect(gravado(e, g.id)).toMatchObject({ teto: 12 });
    expect(gravado(e, g.id).members).toHaveLength(12);
  });

  it('a marca fica no registro: cair abaixo de 7 (até 3) não baixa o teto', async () => {
    const e = novoEnv();
    const g = await antigo(e, 7);
    for (const i of [6, 5, 4, 3]) await chamar(e, 'guildLeave', { id: gente[i] });
    expect(gravado(e, g.id)).toMatchObject({ teto: 12 });
    for (let i = 3; i < 12; i++) expect((await entrar(e, i, g.code)).status).toBe(200);
    expect(gravado(e, g.id).members).toHaveLength(12);
  });

  it('clã com exatamente 6 hoje fica no teto 6 e não ganha a marca', async () => {
    const e = novoEnv();
    const g = await antigo(e, 6);
    expect((await entrar(e, 6, g.code)).status).toBe(409);
    await chamar(e, 'guildLeave', { id: gente[5] });
    expect(gravado(e, g.id).teto).toBeUndefined();
  });

  it('marcar é idempotente', () => {
    const g = { members: gente.slice(0, 8) };
    marcarTeto(marcarTeto(g));
    g.members = gente.slice(0, 2);
    expect([tetoDoCla(g), tetoDoCla(g), g.teto]).toEqual([12, 12, 12]);
  });

  it('Buff: 3780 no teto 6 e 7560 no teto 12 (vista e cobrança)', async () => {
    expect([precoDoBuff(6), precoDoBuff(12), BUFF_PRECO]).toEqual([3780, 7560, 3780]);
    for (const [n, preco] of [[6, 3780], [9, 7560]]) {
      const e = novoEnv();
      const g = await lerGrupo(e, (await antigo(e, n)).id);
      const cartoes = { [gente[0]]: { casa: { pts: { doacao: 800 } } } };
      expect((await vistaDosBuffs(e, g, cartoes)).preco).toBe(preco);
      expect((await comprarBuff(e, g, cartoes, 'gauge', 'op-teste-0001')).ok).toBe(true);
      expect((await lerBuffs(e, g.id)).gasto).toBe(preco);
    }
  });

  it('Casa: o clã de 6 cheio rende a mesma seiva do de 12 cheio (doação e missão), sem dobrar o tesouro', async () => {
    expect(ritmoDaSeiva({ members: gente.slice(0, 6) })).toBe(2);
    expect(ritmoDaSeiva({ members: gente.slice(0, 12) })).toBe(1);
    for (const p of [1, 3, 5]) expect(6 * 2 * pontosDeMissao(p, 2 * 6)).toBe(12 * pontosDeMissao(p, 12));
    const totais = [];
    for (const n of [6, 12]) {
      const e = novoEnv();
      const g = await antigo(e, n);
      for (let i = 0; i < n; i++) expect((await chamar(e, 'guildDonate', { id: gente[i], bits: 100 })).status).toBe(200);
      const blob = await lerGrupo(e, g.id);
      const cartoes = Object.fromEntries(await Promise.all(blob.members.map(async m => [m, { casa: await lerCasa(e, g.id, m) }])));
      totais.push([totalDaCasa(blob, cartoes), bitsDaCasa(blob, cartoes)]);
    }
    expect(totais).toEqual([[120, 600], [120, 1200]]);
  });

  it('Casa: progresso já acumulado não muda', () => {
    const g = { members: ['a'], casaLegado: 50 };
    expect(totalDaCasa(g, { a: { casa: { pts: { doacao: 10, missao: 7, guerra: 8 } } } })).toBe(75);
  });

  it('diretório: cada clã mostra o próprio teto, também a entrada gravada antes da mudança', async () => {
    const e = novoEnv();
    await sincronizarDiretorio(e, { id: 'a'.repeat(16), name: 'Antigo', members: gente.slice(0, 9), teto: 12 }, 12);
    await sincronizarDiretorio(e, { id: 'b'.repeat(16), name: 'Caiu', members: gente.slice(0, 3), teto: 12 }, 12);
    // Gravada com o teto 12 de antes: 6 pessoas no prefixo dos com vaga.
    await sincronizarDiretorio(e, { id: 'c'.repeat(16), name: 'Seis', members: gente.slice(0, 6) }, 12);
    const lista = await listarDiretorio(e, 6, 12);
    expect(lista.map(c => [c.name, c.size, c.max, c.full === true])).toEqual([['Antigo', 9, 12, false], ['Caiu', 3, 12, false], ['Seis', 6, 6, true]]);
  });
});
