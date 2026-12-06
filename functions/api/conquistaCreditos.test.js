// Créditos por conquista (06/12/2026): só o servidor concede, idempotente por chave, teto fixo, fora do extrato de compra.
import { describe, it, expect } from 'vitest';
import { ENT_PREFIX, readEntitlement } from './_entitlements.js';
import { claimConquistaCreditos, driveDegrausAbertos, CONQUISTA_CREDITOS, CONQUISTA_CREDITOS_TETO, DRIVE_DEGRAUS } from './_conquistaCreditos.js';
import { DRIVE_BASE, DRIVE_DUPLOS } from './_driveElements.js';
import { grantConquista } from './_entitlements.js';

const SAVE = 'c'.repeat(32);
/** KV lento e D1 de mentira que respeita as condições do WHERE (mesmo desenho de `entitlements.trava.qa4.test.js`): é isto que serializa a trava do `ent`. */
function envCom(defeated, ent) {
  const store = new Map();
  if (defeated !== undefined) store.set(SAVE, JSON.stringify({ defeatedElements: defeated }));
  if (ent) store.set(ENT_PREFIX + SAVE, JSON.stringify(ent));
  const tick = () => new Promise(r => setTimeout(r, 3));
  const kv = { store, get: async k => { await tick(); return store.get(k) ?? null; }, put: async (k, v) => { await tick(); store.set(k, String(v)); }, delete: async k => { store.delete(k); } };
  const rows = new Map();
  const DB = {
    prepare: sql => ({
      bind: (...a) => ({
        async run() {
          await tick();
          if (/^INSERT/i.test(sql)) {
            if (rows.has(a[0])) throw new Error('UNIQUE constraint failed: order_claims.order_id');
            rows.set(a[0], { save: a[1], claimed: a[2], expires: a[3] });
          } else if (/^DELETE/i.test(sql)) {
            const r = rows.get(a[0]);
            if (!r) return { success: true };
            if (/expires_at <=/.test(sql)) { if (r.expires != null && r.expires <= a[1]) rows.delete(a[0]); }
            else if (/claimed_at = \?/.test(sql)) { if (r.claimed === a[1] && r.expires === a[2]) rows.delete(a[0]); }
            else rows.delete(a[0]);
          }
          return { success: true };
        },
        async first() { await tick(); const r = rows.get(a[0]); return r ? { save_id: r.save } : null; },
      }),
    }),
  };
  return { SOULMON_SAVES: kv, DB };
}

describe('Créditos por conquista (Drive)', () => {
  it('a tabela é 10 + 15 e o teto total é 25', () => {
    expect(CONQUISTA_CREDITOS).toEqual({ 'drive-1': 10, 'drive-2': 15 });
    expect(CONQUISTA_CREDITOS_TETO).toBe(25);
  });

  it('degraus abertos vêm do save: simples abre o 1; simples+duplos abre o 1 e o 2; faltando um elemento não abre', () => {
    expect(driveDegrausAbertos(DRIVE_BASE)).toEqual([1]);
    expect(driveDegrausAbertos(DRIVE_BASE.slice(1))).toEqual([]);
    expect(driveDegrausAbertos([...DRIVE_BASE, ...DRIVE_DUPLOS])).toEqual([1, 2]);
    expect(driveDegrausAbertos(undefined)).toEqual([]);
    expect(DRIVE_DEGRAUS.map(g => g.ids.length)).toEqual([20, 190, 44, 273]);
  });

  it('paga uma vez (+10), a repetição é duplicata e não credita; o extrato é próprio', async () => {
    const env = envCom(DRIVE_BASE, { tier: 'demo', credits: 5 });
    const a = await claimConquistaCreditos(env, SAVE, 'drive-1');
    expect(a).toMatchObject({ ok: true, granted: true, amount: 10 });
    const b = await claimConquistaCreditos(env, SAVE, 'drive-1');
    expect(b).toMatchObject({ ok: true, granted: false, duplicate: true, amount: 0 });
    const ent = await readEntitlement(env, SAVE);
    expect(ent.credits).toBe(15);
    expect(ent.conquistas).toHaveLength(1);
    expect(ent.conquistas[0]).toMatchObject({ k: 'drive-1', n: 10 });
    expect(ent.orderDetails).toEqual([]); // nada na trilha de compra/reembolso
    expect(ent.consumedOrders).toEqual([]);
  });

  it('chamadas concorrentes não duplicam (uma só concessão)', async () => {
    const env = envCom(DRIVE_BASE);
    const rs = await Promise.all([1, 2, 3, 4].map(() => claimConquistaCreditos(env, SAVE, 'drive-1')));
    expect(rs.filter(r => r.granted)).toHaveLength(1);
    expect((await readEntitlement(env, SAVE)).credits).toBe(10);
  });

  it('não paga o que o save não abriu, nem chave inventada, nem degrau sem pagamento em Créditos', async () => {
    const env = envCom(DRIVE_BASE);
    expect(await claimConquistaCreditos(env, SAVE, 'drive-2')).toMatchObject({ ok: false, reason: 'not-unlocked', status: 409 });
    expect(await claimConquistaCreditos(env, SAVE, 'drive-3')).toMatchObject({ ok: false, reason: 'unknown-key' });
    expect(await claimConquistaCreditos(env, SAVE, '__proto__')).toMatchObject({ ok: false, reason: 'unknown-key' });
    expect(await claimConquistaCreditos(envCom(undefined), SAVE, 'drive-1')).toMatchObject({ ok: false, reason: 'not-unlocked' });
    expect((await readEntitlement(env, SAVE)).credits).toBe(0);
  });

  it('o teto vitalício corta mesmo se alguém chamar o motor com quantia maior', async () => {
    const env = envCom(DRIVE_BASE, { tier: 'demo', credits: 0, conquistas: [{ k: 'drive-1', n: 10, at: 1 }] });
    expect(await grantConquista(env, SAVE, 20, 'x-novo', 25)).toMatchObject({ granted: false, refused: 'cap' });
    expect(await grantConquista(env, SAVE, 15, 'drive-2', 25)).toMatchObject({ granted: true });
    expect((await readEntitlement(env, SAVE)).credits).toBe(15);
    expect(await grantConquista(env, SAVE, 1, 'outra', 25)).toMatchObject({ granted: false, refused: 'cap' });
  });

  it('o motor recusa quantia, chave ou teto inválidos', async () => {
    const env = envCom(DRIVE_BASE);
    for (const args of [[0, 'k', 25], [-5, 'k', 25], [1.5, 'k', 25], [5, '', 25], [5, 'A B', 25], [5, 'k', 0], [5, 7, 25]]) {
      expect(await grantConquista(env, SAVE, ...args)).toMatchObject({ granted: false, refused: 'invalid' });
    }
  });
});

describe('endurecimento da revisão de segurança', () => {
  it('chave já paga responde duplicata sem ler o save', async () => {
    const env = envCom(DRIVE_BASE, { tier: 'demo', credits: 10, conquistas: [{ k: 'drive-1', n: 10, at: 1 }] });
    const lidos = [];
    const get = env.SOULMON_SAVES.get;
    env.SOULMON_SAVES.get = async k => { lidos.push(k); return get(k); };
    expect(await claimConquistaCreditos(env, SAVE, 'drive-1')).toMatchObject({ ok: true, granted: false, duplicate: true });
    expect(lidos).not.toContain(SAVE);
  });
  it('registro cheio recusa em vez de descartar a entrada mais antiga', async () => {
    const reg = Array.from({ length: 64 }, (_, i) => ({ k: `k${i}`, n: 0, at: i }));
    const env = envCom(DRIVE_BASE, { tier: 'demo', credits: 0, conquistas: reg });
    expect(await grantConquista(env, SAVE, 1, 'novo', 25)).toMatchObject({ granted: false, refused: 'cap' });
    expect((await readEntitlement(env, SAVE)).conquistas).toHaveLength(64);
  });
});
