/** Códigos de criador (D-102): limite de 30 no D1, 1 código por pessoa, prêmio fora do teto do brinde, força bruta e admin. */
import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import * as ind from './_indicacao.js';
import { freeRookie } from './_freeGen.js';
import { reservarVaga, vagaDe } from './_freeSlot.js';

/** D1 de verdade (SQLite em memória) com a mesma tabela das migrações. */
function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE order_claims (order_id TEXT PRIMARY KEY, save_id TEXT NOT NULL, claimed_at INTEGER NOT NULL, expires_at INTEGER)');
  const stmt = (sql, a = []) => ({
    bind: (...b) => stmt(sql, b),
    first: async () => db.prepare(sql).get(...a) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...a) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...a).changes) } }),
    _sync: () => ({ meta: { changes: Number(db.prepare(sql).run(...a).changes) } }),
  });
  return {
    prepare: (sql) => stmt(sql),
    batch: async (lista) => {
      db.exec('BEGIN');
      try { const r = lista.map((s) => s._sync()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
const kv = () => {
  const store = new Map();
  return { store, get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); },
    list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) };
};
const mundo = () => ({ DIGIAPP_SAVES: kv(), DB: d1(), FREE_ROOKIE_SECRET: 's', FREE_ROOKIE_SLOTS: '1' });
const sid = (n) => String(n).padStart(32, 'a');
const conta = (email, provider = 'password') => async () => ({ email, provider });
const AGORA = Date.parse('2026-12-10T12:00:00Z');
const usar = (env, n, code = 'soulmon-nookrium', ip = `ip-${n}`) => ind.usarCodigo(env, sid(n), code, ip, AGORA, conta(`f${n}@gmail.com`));

describe('código de criador', () => {
  it('vale 30 usos; o 31º é recusado e não ganha vaga', async () => {
    const env = mundo();
    expect((await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-NOOKRIUM', nome: 'Nookrium' }])).criados).toEqual(['SOULMONNOOKRIUM']);
    for (let n = 1; n <= 30; n++) expect(await usar(env, n)).toEqual({ ok: true, promo: false, criador: true, nome: 'Nookrium' });
    expect(await usar(env, 31)).toMatchObject({ ok: false, reason: 'exhausted' });
    expect(await vagaDe(env, 'f31@gmail.com')).toBeNull();
    expect(await ind.relatorioCriador(env)).toEqual([{ codigo: 'SOULMONNOOKRIUM', usos: 30, limite: 30 }]);
  });
  it('30 em paralelo + extras: nunca passa do limite', async () => {
    const env = mundo();
    await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-X1' }]);
    const rs = await Promise.all(Array.from({ length: 40 }, (_, n) => usar(env, n, 'SOULMON-X1')));
    expect(rs.filter((r) => r.ok)).toHaveLength(30);
  });
  it('mesma pessoa não usa dois códigos, nem recriando a conta', async () => {
    const env = mundo();
    await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-AAA' }, { codigo: 'SOULMON-BBB' }]);
    expect((await usar(env, 1, 'SOULMON-AAA')).ok).toBe(true);
    expect(await usar(env, 1, 'SOULMON-BBB')).toMatchObject({ ok: false, reason: 'already-used' });
    // conta nova (outro saveId), mesmo e-mail canônico: a vaga já existe, recusa sem gastar uso
    expect(await ind.usarCodigo(env, sid(2), 'SOULMON-BBB', 'ip-2', AGORA, conta('f.1+x@gmail.com'))).toMatchObject({ ok: false, reason: 'not-eligible' });
    expect((await ind.relatorioCriador(env)).find((c) => c.codigo === 'SOULMONBBB').usos).toBe(0);
  });
  it('prêmio: rookie grátis fora do teto do brinde (que não perde vaga)', async () => {
    const env = mundo();
    await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-AAA' }]);
    const req = new Request('https://x');
    expect(await reservarVaga(env, req, 'normal@gmail.com', 'n')).toBe(true); // brinde com 1 vaga, ocupada
    expect((await usar(env, 1, 'SOULMON-AAA')).ok).toBe(true);
    expect(await reservarVaga(env, req, 'f1@gmail.com', sid(1))).toBe(true);
    const gen = async () => ({ image: 'img' });
    expect((await freeRookie(env, sid(1), gen, await vagaDe(env, 'f1@gmail.com'))).image).toBe('img');
    expect((await freeRookie(env, 'n', gen, await vagaDe(env, 'normal@gmail.com'))).image).toBe('img');
  });
  it('recusa: sem IP, inválido, provedor desconhecido; força bruta trava em 10 por IP/dia', async () => {
    const env = mundo();
    await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-AAA' }]);
    expect(await usar(env, 1, 'SOULMON-AAA', null)).toMatchObject({ reason: 'no-network-id' });
    expect(await ind.usarCodigo(env, sid(1), 'SOULMON-AAA', 'ip-1', AGORA, conta('x@empresa.xyz'))).toMatchObject({ reason: 'not-allowed' });
    for (let i = 0; i < 8; i++) expect(await usar(env, 2, `SOULMON-CHUTE${i}`, 'ip-mau')).toMatchObject({ reason: 'invalid-code' });
    expect(await usar(env, 2, 'SOULMON-CHUTE9', 'ip-mau')).toMatchObject({ reason: 'invalid-code' }); // 9ª
    expect(await usar(env, 2, 'SOULMON-CHUTEA', 'ip-mau')).toMatchObject({ reason: 'invalid-code' }); // 10ª
    expect(await usar(env, 2, 'SOULMON-AAA', 'ip-mau')).toMatchObject({ reason: 'ip-limit', status: 429 });
  });
  it('admin: não sobrescreve, recusa formato inválido', async () => {
    const env = mundo();
    await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-AAA', nome: 'A' }]);
    expect(await ind.criarCodigosCriador(env, [{ codigo: 'soulmon-aaa', nome: 'B' }, { codigo: 'SOULMON' }, { codigo: 'XYZ-1' }]))
      .toEqual({ criados: [], existentes: ['SOULMONAAA'], invalidos: ['SOULMON', 'XYZ-1'], limite: 30 });
  });
});
