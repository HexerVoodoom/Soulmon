import { describe, it, expect, vi, afterEach } from 'vitest';

// O token é de outra régua (`_auth.test.js`): aqui o dono já está provado.
vi.mock('./_auth.js', async (original) => ({
  ...(await original()),
  authorizeSaveAccess: async () => ({ ok: true, enforced: true, email: 'ana@example.com', authTime: 0 }),
  requireVerifiedOwner: async () => ({ ok: true, email: 'ana@example.com' }),
}));

const { onRequest: saveRoute } = await import('./save.js');
const { onRequestGet: entRoute } = await import('./entitlements.js');
const { onRequest: account } = await import('./account.js');
const { CORTE_DA_CONTA, garantirVitalicio } = await import('./_betaTester.js');
const { applyVerifiedPurchase, auditRefunds, paidProviderOf, publicView, readEntitlement } = await import('./_entitlements.js');

// Acesso vitalício do beta tester (dono, 29/11/2026): a versão completa (`tier: 'paid'`, o mesmo que `soulmon.unlock.full`
// concede), sem Créditos, para toda conta usada antes do corte; só a exclusão da conta tira.

const A = 'a'.repeat(32);
const ORDEM = `gift:beta-lifetime:${A}`;
const DIA = 86400_000;
const ANTES = CORTE_DA_CONTA - 5 * DIA;
const DEPOIS = CORTE_DA_CONTA + 100 * DIA;

function mundo({ comD1 = true, projeto = 'soulmon-app' } = {}) {
  const store = new Map(); const metas = new Map(); const rows = new Map();
  const tick = () => new Promise(r => setTimeout(r, 1));
  const kv = {
    store, metas,
    get: async k => { await tick(); return store.get(k) ?? null; },
    getWithMetadata: async k => { await tick(); return { value: store.get(k) ?? null, metadata: metas.get(k) ?? null }; },
    put: async (k, v, o) => { await tick(); store.set(k, String(v)); metas.set(k, o?.metadata ?? null); },
    delete: async k => { store.delete(k); metas.delete(k); },
    list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
  };
  const DB = { prepare: sql => ({ bind: (...a) => ({
    async run() {
      await tick();
      if (/^INSERT/i.test(sql)) { if (rows.has(a[0])) throw new Error('UNIQUE constraint failed: order_claims.order_id'); rows.set(a[0], { save: a[1], at: a[2], exp: a[3] }); }
      if (/^DELETE/i.test(sql)) {
        const r = rows.get(a[0]);
        if (/expires_at <= \?/.test(sql)) { if (r && r.exp <= a[1]) rows.delete(a[0]); }
        else rows.delete(a[0]);
      }
      return { success: true };
    },
    async first() { return rows.get(a[0]) ? { save_id: rows.get(a[0]).save } : null; },
  }) }) };
  const env = { DIGIAPP_SAVES: kv, ...(comD1 ? { DB } : {}), ...(projeto ? { FIREBASE_PROJECT_ID: projeto } : {}) };
  return { env, kv, rows };
}
const comSave = (w, metadata, state = {}) => { w.kv.store.set(A, JSON.stringify(state)); w.kv.metas.set(A, metadata); return w; };
const ent = w => readEntitlement(w.env, A);
const getSave = async w => (await saveRoute({ env: w.env, request: new Request(`https://x/api/save?id=${A}`) })).json();
const getEnt = async w => (await entRoute({ env: w.env, request: new Request(`https://x/api/entitlements?id=${A}`) })).json();

afterEach(() => { vi.useRealTimers(); });
const em = ms => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(ms); };

describe('vitalício do beta: quem ganha', () => {
  it('conta usada antes do corte vira completa, sem Créditos, com o pedido na via das compras', async () => {
    const w = mundo();
    await garantirVitalicio(w.env, A, ANTES);
    const e = await ent(w);
    expect(e).toMatchObject({ tier: 'paid', credits: 0 });
    expect(e.consumedOrders).toEqual([ORDEM]);
    expect(e.orderDetails).toEqual([expect.objectContaining({ orderId: ORDEM, provider: 'gift', grantTier: 'paid', grantCredits: 0 })]);
    expect(w.rows.has(`grant:${ORDEM}`)).toBe(true);
  });

  it('o direito não expira em 31/01: elegível por prova do servidor ganha meses depois', async () => {
    const w = comSave(mundo(), { t: DEPOIS, f: ANTES });
    await garantirVitalicio(w.env, A, DEPOIS);
    expect((await ent(w)).tier).toBe('paid');
  });

  it('conta nova depois do corte não ganha, nem forjando o save', async () => {
    const w = comSave(mundo(), { t: DEPOIS, f: DEPOIS }, { f: ANTES, accountTier: 'paid', betaTester: true });
    await garantirVitalicio(w.env, A, DEPOIS);
    expect((await ent(w)).tier).toBe('demo');
  });

  it('sem D1, sem login verificado ou simulado: nada (fail-closed)', async () => {
    for (const w of [mundo({ comD1: false }), mundo({ projeto: '' })]) {
      await garantirVitalicio(w.env, A, ANTES);
      expect((await ent(w)).tier).toBe('demo');
    }
    const w = mundo();
    await garantirVitalicio(w.env, 'sim_0001', ANTES);
    expect(w.kv.store.has('ent:sim_0001')).toBe(false);
  });

  it('pedidos paralelos e repetidos concedem uma vez', async () => {
    const w = mundo();
    await Promise.all([1, 2, 3, 4].map(() => garantirVitalicio(w.env, A, ANTES)));
    await garantirVitalicio(w.env, A, ANTES + DIA);
    expect((await ent(w)).orderDetails).toHaveLength(1);
  });
});

describe('vitalício do beta: no login, sem resgatar carta', () => {
  it('GET do save entrega o tier pago já na mesma resposta', async () => {
    em(ANTES);
    const w = comSave(mundo(), { t: ANTES, f: ANTES });
    expect((await getSave(w)).state.accountTier).toBe('paid');
  });

  it('save antigo sem `f` ganha no 1º GET depois do corte (antes de a renovação reescrever o `t`)', async () => {
    em(DEPOIS);
    const w = comSave(mundo(), { t: ANTES });
    expect((await getSave(w)).state.accountTier).toBe('paid');
  });

  it('GET do entitlement também concede', async () => {
    em(ANTES);
    expect(await getEnt(mundo())).toMatchObject({ tier: 'paid', credits: 0 });
  });

  it('falha na concessão não derruba o login', async () => {
    em(ANTES);
    const w = comSave(mundo(), { t: ANTES, f: ANTES });
    w.env.DB = { prepare: () => { throw new Error('D1 fora'); } };
    expect((await getSave(w)).state.accountTier).toBe('demo');
  });
});

describe('vitalício do beta: reembolso e quem já pagou', () => {
  const compra = (w, orderId = 'GPA.1') => applyVerifiedPurchase(w.env, A, { orderId, grantTier: 'paid', grantCredits: 0, provider: 'play', productId: 'soulmon.unlock.full', purchaseToken: 't' });

  it('a auditoria de reembolso não toca no vitalício', async () => {
    const w = mundo();
    await garantirVitalicio(w.env, A, ANTES);
    const r = await auditRefunds(w.env, A, async () => true, DEPOIS);
    expect(r.revoked).toEqual([]);
    expect((await ent(w)).tier).toBe('paid');
  });

  it('quem já pagou segue pago e continua aparecendo como compra; reembolsar a compra não rebaixa o beta tester', async () => {
    const w = mundo();
    await compra(w);
    await garantirVitalicio(w.env, A, ANTES);
    expect(publicView(await ent(w))).toMatchObject({ tier: 'paid', provider: 'play' });
    await auditRefunds(w.env, A, async () => true, DEPOIS);
    const e = await ent(w);
    expect(e.tier).toBe('paid');
    expect(paidProviderOf(e)).toBe('gift');
  });
});

describe('vitalício do beta: só a exclusão da conta tira', () => {
  const post = async (w, action, body = {}) => (await account({ env: w.env, request: new Request(`https://x/api/account?action=${action}&id=${A}`, { method: 'POST', body: JSON.stringify({ id: A, ...body }) }) })).json();

  it('excluir a conta tira o vitalício e recriar (ainda antes do corte) não devolve', async () => {
    em(ANTES);
    const w = comSave(mundo(), { t: ANTES, f: ANTES });
    expect(await getEnt(w)).toMatchObject({ tier: 'paid' });
    const { confirmToken } = await post(w, 'delete-request');
    expect(await post(w, 'delete-confirm', { confirmToken })).toMatchObject({ ok: true });
    expect((await ent(w)).tier).toBe('demo');
    expect(await getEnt(w)).toMatchObject({ tier: 'demo' });
  });

  it('resíduo de conta excluída nunca recebe de novo, mesmo recriada antes do corte', async () => {
    // O formato do resíduo é o de `account.js` (travado em `account.test.js`): demo, pedidos `gift:` e `accountDeletedAt`.
    for (const consumedOrders of [[ORDEM], []]) {
      const w = mundo();
      w.kv.store.set(`ent:${A}`, JSON.stringify({ tier: 'demo', credits: 0, consumedOrders, orderDetails: [], accountDeletedAt: ANTES }));
      await garantirVitalicio(w.env, A, ANTES + DIA);
      expect((await ent(w)).tier).toBe('demo');
    }
  });

  it('só com o pedido consumido (D1 e lista) também não volta', async () => {
    const w = mundo();
    await garantirVitalicio(w.env, A, ANTES);
    w.kv.store.set(`ent:${A}`, JSON.stringify({ tier: 'demo', credits: 0, consumedOrders: [], orderDetails: [] }));
    await garantirVitalicio(w.env, A, ANTES + DIA);
    expect((await ent(w)).tier).toBe('demo');
  });
});
