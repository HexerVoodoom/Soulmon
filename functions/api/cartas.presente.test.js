import { describe, it, expect } from 'vitest';
import { onRequest } from './community.js';
import { ackMail, claimMail, deleteMail, enqueueMail, readMail, sanitizeMail, MAIL_TTL_MS } from './_mensageiro.js';
import { CARTAS_GLOBAIS } from './_cartasGlobais.js';
import { auditRefunds, readEntitlement, writeEntitlement } from './_entitlements.js';

// Carta-presente de 50 Créditos (dono, 29/11/2026). É dinheiro: valor fixo no servidor, uma vez por conta, janela no servidor.

const A = 'a'.repeat(32);
const B = 'b'.repeat(32);
const MID = 'global:presente-50-creditos-2026-11';
const DESDE = Date.UTC(2026, 10, 29, 3, 0);
const ATE = Date.UTC(2026, 11, 1, 3, 0);
const DIA = 86400_000;
const NA_JANELA = DESDE + 3600_000;

/** KV e D1 com latência, para os pedidos paralelos se intercalarem de verdade. */
function mundo({ comD1 = true, projeto = 'soulmon-app' } = {}) {
  const store = new Map(); const rows = new Map();
  const tick = () => new Promise(r => setTimeout(r, 2));
  const kv = {
    store,
    get: async k => { await tick(); return store.get(k) ?? null; },
    put: async (k, v) => { await tick(); store.set(k, String(v)); },
    delete: async k => { store.delete(k); },
    list: async () => ({ keys: [], list_complete: true }),
  };
  const DB = { prepare: sql => ({ bind: (...a) => ({ async run() {
    await tick();
    if (/^INSERT/i.test(sql)) { if (rows.has(a[0])) throw new Error('UNIQUE constraint failed: order_claims.order_id'); rows.set(a[0], { save: a[1], at: a[2], exp: a[3] }); }
    if (/^DELETE/i.test(sql)) {
      const r = rows.get(a[0]);
      if (/expires_at <= \?/.test(sql)) { if (r && r.exp <= a[1]) rows.delete(a[0]); }
      else rows.delete(a[0]);
    }
    return { success: true };
  } }) }) };
  const env = { DIGIAPP_SAVES: kv, ...(comD1 ? { DB } : {}), ...(projeto ? { FIREBASE_PROJECT_ID: projeto } : {}) };
  return { env, kv, rows };
}
const presentes = l => l.filter(m => m.mid === MID);
const saldo = async (env, id = A) => (await readEntitlement(env, id)).credits;
const resgatar = (w, now = NA_JANELA + 1000, id = A, mids = [MID]) => claimMail(w.kv, id, mids, now, w.env.DB, w.env);

describe('carta-presente: conteúdo e janela', () => {
  it('a campanha: janela, texto do dono e 50 Créditos derivados no servidor', async () => {
    const g = CARTAS_GLOBAIS.find(x => `global:${x.id}` === MID);
    expect(g).toMatchObject({ ativa: true, desde: DESDE, ate: ATE, creditos: 50 });
    expect(g.carta.bodyPt).toBe('Um presente para você: obrigado por jogar! Aqui vão 50 diamantes para o seu Soulmon.');
    expect(g.carta.bodyEn).toContain('50 diamonds');
    const w = mundo();
    const [c] = presentes(await readMail(w.env, w.kv, A, NA_JANELA));
    expect(c).toMatchObject({ credits: 50, bits: 0, emblems: 0, claimedAt: 0, kind: 'global', npc: 'mensageiro' });
  });

  it('só é entregue dentro da janela', async () => {
    for (const [now, n] of [[DESDE - 1, 0], [DESDE, 1], [ATE - 1, 1], [ATE, 0]]) {
      const w = mundo();
      expect(presentes(await readMail(w.env, w.kv, A, now))).toHaveLength(n);
    }
  });

  it('sem D1 ou sem login verificado no servidor não entrega nem paga (fail-closed)', async () => {
    for (const w of [mundo({ comD1: false }), mundo({ projeto: '' })]) {
      expect(presentes(await readMail(w.env, w.kv, A, NA_JANELA))).toEqual([]);
      await enqueueMail(w.env, w.kv, A, { ...CARTAS_GLOBAIS.at(-1).carta, mid: MID, kind: 'global', at: NA_JANELA });
      expect(await resgatar(w)).toEqual([]);
      expect(await saldo(w.env)).toBe(0);
    }
  });
});

describe('carta-presente: o valor é do servidor', () => {
  it('quantia vinda de fora é ignorada; carta que não é a campanha não leva Créditos', () => {
    const base = { bodyPt: 'x', bodyEn: 'x' };
    expect(sanitizeMail({ ...base, mid: MID, kind: 'global', credits: 99999 }).credits).toBe(50);
    expect(sanitizeMail({ ...base, mid: 'comp-1', credits: 50 }).credits).toBeUndefined();
    expect(sanitizeMail({ ...base, mid: 'global:outra', kind: 'global', credits: 50 }).credits).toBeUndefined();
    expect(sanitizeMail({ ...base, mid: MID, credits: 50 }).credits).toBeUndefined();
  });

  it('registro adulterado no KV ainda paga 50', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    const rec = JSON.parse(w.kv.store.get(`mail:${A}`));
    rec.q.find(m => m.mid === MID).credits = 5000;
    w.kv.store.set(`mail:${A}`, JSON.stringify(rec));
    expect(await resgatar(w)).toEqual([expect.objectContaining({ mid: MID, credits: 50 })]);
    expect(await saldo(w.env)).toBe(50);
  });
});

describe('carta-presente: uma vez só', () => {
  it('paga pela via das compras (consumedOrders/orderDetails + linha grant: no D1)', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    await resgatar(w);
    const ent = await readEntitlement(w.env, A);
    const orderId = `gift:presente-50-creditos-2026-11:${A}`;
    expect(ent).toMatchObject({ credits: 50, tier: 'demo' });
    expect(ent.consumedOrders).toContain(orderId);
    expect(ent.orderDetails).toContainEqual(expect.objectContaining({ orderId, provider: 'gift', grantCredits: 50, grantTier: null }));
    expect(w.rows.has(`grant:${orderId}`)).toBe(true);
  });

  it('resgate duplo em sequência: o segundo devolve vazio', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    expect(await resgatar(w)).toHaveLength(1);
    expect(await resgatar(w)).toEqual([]);
    expect(await resgatar(w, NA_JANELA + 2000, A, null)).toEqual([]);
    expect(await saldo(w.env)).toBe(50);
  });

  it('corrida: 8 pedidos paralelos (abas/aparelhos), um e "tudo", pagam uma vez', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    const rs = await Promise.all(Array.from({ length: 8 }, (_, i) => resgatar(w, NA_JANELA + 1000, A, i % 2 ? null : [MID])));
    expect(rs.flat()).toHaveLength(1);
    expect(await saldo(w.env)).toBe(50);
  }, 20000);

  it('caixa restaurada para antes do resgate (KV velho) não paga de novo', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    const antes = w.kv.store.get(`mail:${A}`);
    await resgatar(w);
    w.kv.store.set(`mail:${A}`, antes);
    expect(await resgatar(w)).toEqual([]);
    expect(await saldo(w.env)).toBe(50);
  });

  it('caixa inteira perdida: a carta renasce na janela, mas não paga de novo', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    await resgatar(w);
    w.kv.store.delete(`mail:${A}`);
    expect(presentes(await readMail(w.env, w.kv, A, NA_JANELA + 5000))).toHaveLength(1);
    expect(await resgatar(w, NA_JANELA + 6000)).toEqual([]);
    expect(await saldo(w.env)).toBe(50);
  });

  it('ent apagado mas linha do D1 viva: não paga de novo', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    await resgatar(w);
    w.kv.store.delete(`ent:${A}`);
    w.kv.store.delete(`mail:${A}`);
    await readMail(w.env, w.kv, A, NA_JANELA + 5000);
    expect(await resgatar(w, NA_JANELA + 6000)).toEqual([]);
    expect(await saldo(w.env)).toBe(0);
  });

  it('apagar sem force é bloqueado; apagada com force não volta nem paga; apagada depois do resgate não volta', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    expect(await deleteMail(w.kv, A, [MID])).toMatchObject({ removed: 0, blocked: [MID] });
    await deleteMail(w.kv, A, [MID], true);
    expect(presentes(await readMail(w.env, w.kv, A, NA_JANELA + 1000))).toEqual([]);
    expect(await resgatar(w)).toEqual([]);
    expect(await saldo(w.env)).toBe(0);

    const v = mundo();
    await readMail(v.env, v.kv, A, NA_JANELA);
    await resgatar(v);
    await deleteMail(v.kv, A, [MID]);
    expect(presentes(await readMail(v.env, v.kv, A, NA_JANELA + 2000))).toEqual([]);
    expect(await saldo(v.env)).toBe(50);
  });

  it('mailAck do cliente antigo tira a carta sem creditar', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    await ackMail(w.kv, A, [MID]);
    expect(await saldo(w.env)).toBe(0);
  });

  it('cada conta (nova inclusive) recebe a sua', async () => {
    const w = mundo();
    for (const id of [A, B]) { await readMail(w.env, w.kv, id, ATE - 1000); await resgatar(w, ATE, id); }
    expect([await saldo(w.env, A), await saldo(w.env, B)]).toEqual([50, 50]);
  });

  it('falha ao gravar o crédito: nada é marcado e o retry paga', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    const put = w.kv.put; let falhar = true;
    w.kv.put = async (k, v, o) => { if (falhar && k === `ent:${A}`) { falhar = false; throw new Error('kv'); } return put(k, v, o); };
    await expect(resgatar(w)).rejects.toThrow('kv');
    expect(await resgatar(w)).toHaveLength(1);
    expect(await saldo(w.env)).toBe(50);
  });

  it('a conferência de reembolso não pergunta à loja sobre o presente', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    await resgatar(w);
    const perguntados = [];
    await auditRefunds(w.env, A, async o => { perguntados.push(o); return true; });
    expect(perguntados).toEqual([]);
    expect(await saldo(w.env)).toBe(50);
  });

  it('o saldo soma ao que a conta já tinha', async () => {
    const w = mundo();
    await writeEntitlement(w.env, A, { ...(await readEntitlement(w.env, A)), credits: 7 });
    await readMail(w.env, w.kv, A, NA_JANELA);
    await resgatar(w);
    expect(await saldo(w.env)).toBe(57);
  });
});

describe('carta-presente: prazo de 7 dias', () => {
  it('resgata até o último instante dos 7 dias da entrega', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    expect(await resgatar(w, NA_JANELA + 7 * DIA - 1)).toHaveLength(1);
  });

  it('vencida não paga e some da caixa sem renascer', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    expect(await resgatar(w, NA_JANELA + 7 * DIA)).toEqual([]);
    expect(await saldo(w.env)).toBe(0);
    expect(presentes(await readMail(w.env, w.kv, A, NA_JANELA + 7 * DIA))).toEqual([]);
    expect(JSON.parse(w.kv.store.get(`mail:${A}`)).done).toContain(MID);
  });

  it('sem resgate não some pelos 3 dias das cartas comuns', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    expect(presentes(await readMail(w.env, w.kv, A, NA_JANELA + MAIL_TTL_MS + DIA))).toHaveLength(1);
  });

  it('carta com data adulterada não passa do fim da campanha + 7 dias', async () => {
    const w = mundo();
    await enqueueMail(w.env, w.kv, A, { ...CARTAS_GLOBAIS.at(-1).carta, mid: MID, kind: 'global', at: ATE + 30 * DIA });
    expect(await resgatar(w, ATE + 7 * DIA)).toEqual([]);
    expect(await saldo(w.env)).toBe(0);
  });
});

describe('carta-presente: a rota', () => {
  it('sem token do dono, ninguém resgata', async () => {
    const w = mundo();
    await readMail(w.env, w.kv, A, NA_JANELA);
    const r = await onRequest({ request: new Request('https://x.dev/api/community?action=mailClaim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: A, all: true, credits: 999 }) }), env: w.env });
    expect(r.status).toBe(401);
    expect(await saldo(w.env)).toBe(0);
  });
});
