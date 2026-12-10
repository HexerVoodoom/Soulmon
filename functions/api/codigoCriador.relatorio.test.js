/** D-102, critério 5: relatório de usos por código, do endpoint admin ao `scripts/codigos-criador.mjs relatorio`. */
import { describe, it, expect } from 'vitest';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from './community.js';
import * as ind from './_indicacao.js';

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
// Página de 1 chave: o relatório tem que seguir o cursor.
const kv = () => {
  const store = new Map();
  return { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); },
    list: async ({ prefix, cursor = 0 }) => {
      const keys = [...store.keys()].filter((k) => k.startsWith(prefix));
      const i = Number(cursor);
      return { keys: keys.slice(i, i + 1).map((name) => ({ name })), list_complete: i + 1 >= keys.length, cursor: String(i + 1) };
    } };
};

async function mundo() {
  const env = { DIGIAPP_SAVES: kv(), DB: d1(), FREE_ROOKIE_SECRET: 's', SEASON_ADMIN_KEY: 'chave-admin' };
  await ind.criarCodigosCriador(env, [{ codigo: 'SOULMON-AAA' }, { codigo: 'SOULMON-BBB' }, { codigo: 'SOULMON-CCC' }]);
  const usos = [['SOULMON-AAA', 1], ['SOULMON-BBB', 2], ['SOULMON-BBB', 3]];
  for (const [codigo, n] of usos) {
    const r = await ind.usarCodigo(env, String(n).padStart(32, 'a'), codigo, `ip-${n}`, Date.parse('2026-12-10T12:00:00Z'), async () => ({ email: `f${n}@gmail.com`, provider: 'password' }));
    expect(r.ok).toBe(true);
  }
  return env;
}
const pedir = (env, adminKey) => onRequest({ env, request: new Request('https://x/api/community?action=criadorRelatorio', { method: 'POST', body: JSON.stringify({ adminKey }) }) });

describe('relatório de usos (D-102)', () => {
  it('sem a chave: 401; com a chave: usos de cada código, inclusive o zerado', async () => {
    const env = await mundo();
    expect((await pedir(env, 'errada')).status).toBe(401);
    const r = await pedir(env, 'chave-admin');
    expect(r.status).toBe(200);
    const { codigos } = await r.json();
    expect(codigos.sort((a, b) => a.codigo.localeCompare(b.codigo))).toEqual([
      { codigo: 'SOULMONAAA', usos: 1, limite: 30 },
      { codigo: 'SOULMONBBB', usos: 2, limite: 30 },
      { codigo: 'SOULMONCCC', usos: 0, limite: 30 },
    ]);
  });

  it('o script `relatorio` imprime a tabela ordenada por usos', async () => {
    const env = await mundo();
    const server = createServer(async (req, res) => {
      let body = '';
      for await (const c of req) body += c;
      const r = await onRequest({ env, request: new Request(`https://x${req.url}`, { method: 'POST', body }) });
      res.writeHead(r.status).end(await r.text());
    });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    try {
      const { stdout } = await promisify(execFile)(process.execPath, ['scripts/codigos-criador.mjs', 'relatorio'],
        { env: { ...process.env, SOULMON_API: `http://127.0.0.1:${server.address().port}`, SEASON_ADMIN_KEY: 'chave-admin' } });
      const ordem = ['SOULMONBBB', 'SOULMONAAA', 'SOULMONCCC'].map((c) => stdout.indexOf(c));
      expect(ordem.every((i) => i >= 0)).toBe(true);
      expect(ordem).toEqual([...ordem].sort((a, b) => a - b));
    } finally {
      server.close();
    }
  });
});
