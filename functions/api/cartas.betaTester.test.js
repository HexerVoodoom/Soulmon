import { describe, it, expect, vi } from 'vitest';
import { onRequest as saveRoute } from './save.js';
import { onRequest as community } from './community.js';
import { claimMail, deleteMail, readMail, sanitizeMail } from './_mensageiro.js';
import { CARTAS_GLOBAIS } from './_cartasGlobais.js';
import { BETA_AVATAR_FRAME, BETA_WIDGET_FRAME, CORTE_DA_CONTA } from './_betaTester.js';
import { publicView, readEntitlement } from './_entitlements.js';
import { BETA_AVATAR_FRAME_ID } from '../../src/utils/betaTester';
import { BETA_WIDGET_FRAME_ID } from '../../src/utils/widgetFrames';

// Fora da janela do presente de Natal (19 a 25/12), que acrescenta `natal-moldura` ao save.
vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2026, 11, 10, 15) });

// Carta de pré-lançamento (dono, 29/11/2026): skin de widget e moldura de beta tester para toda conta com login usada
// antes de 01/12 00:00 BRT. Janela, elegibilidade e posse são decididas SÓ no servidor.

const A = 'a'.repeat(32);
const MID = 'global:pre-lancamento-2026-11';
const DESDE = Date.UTC(2026, 10, 30, 15, 0); // 30/11 12:00 BRT
const CORTE = Date.UTC(2026, 11, 1, 3, 0); // 01/12 00:00 BRT
const ATE = Date.UTC(2027, 1, 1, 3, 0); // 31/01/2027 23:59 BRT
const DIA = 86400_000;
const ANTES = Date.UTC(2026, 10, 25);

function mundo({ comD1 = true, projeto = 'soulmon-app' } = {}) {
  const store = new Map(); const metas = new Map(); const rows = new Map();
  const tick = () => new Promise(r => setTimeout(r, 1));
  const kv = {
    store, metas,
    get: async k => { await tick(); return store.get(k) ?? null; },
    getWithMetadata: async k => { await tick(); return { value: store.get(k) ?? null, metadata: metas.get(k) ?? null }; },
    put: async (k, v, o) => { await tick(); store.set(k, String(v)); metas.set(k, o?.metadata ?? null); },
    delete: async k => { store.delete(k); metas.delete(k); },
    list: async () => ({ keys: [], list_complete: true }),
  };
  const DB = { prepare: sql => ({ bind: (...a) => ({ async run() {
    await tick();
    if (/^INSERT/i.test(sql)) { if (rows.has(a[0])) throw new Error('UNIQUE constraint failed: order_claims.order_id'); rows.set(a[0], { at: a[2], exp: a[3] }); }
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
const comSave = (w, metadata, id = A, state = {}) => { w.kv.store.set(id, JSON.stringify(state)); w.kv.metas.set(id, metadata); return w; };
const cartas = l => l.filter(m => m.mid === MID);
const ler = async (w, now, id = A) => cartas(await readMail(w.env, w.kv, id, now));
const resgatar = (w, now, id = A) => claimMail(w.kv, id, [MID], now, w.env.DB, w.env);

describe('pré-lançamento: conteúdo e janela', () => {
  it('a campanha: janela, corte e texto PT/EN', () => {
    const g = CARTAS_GLOBAIS.find(x => `global:${x.id}` === MID);
    expect(g).toMatchObject({ ativa: true, desde: DESDE, ate: ATE, betaTester: true });
    expect(CORTE_DA_CONTA).toBe(CORTE);
    for (const t of ['01/12', 'early access', '01/01/2027', '31/01/2027', 'acesso vitalício', 'não deletem a conta']) expect(g.carta.bodyPt).toContain(t);
    for (const t of ['December 1', 'early access', 'January 1, 2027', 'January 31, 2027', 'lifetime access', 'do not delete their account']) expect(g.carta.bodyEn).toContain(t);
    for (const t of [g.carta.bodyPt, g.carta.bodyEn]) expect(t.length).toBeLessThanOrEqual(400);
    for (const t of [g.carta.titlePt, g.carta.titleEn]) expect(t.length).toBeLessThanOrEqual(60);
  });

  it('ids iguais aos do cliente', () => {
    expect([BETA_WIDGET_FRAME, BETA_AVATAR_FRAME]).toEqual([BETA_WIDGET_FRAME_ID, BETA_AVATAR_FRAME_ID]);
  });

  it('só aparece a partir de 30/11 12:00 BRT e é entregue até o fim de 31/01/2027', async () => {
    for (const [now, n] of [[DESDE - 1, 0], [DESDE, 1], [CORTE - 1, 1], [CORTE + 20 * DIA, 1], [ATE - 1, 1], [ATE, 0]]) {
      const w = comSave(mundo(), { t: ANTES, f: ANTES });
      expect(await ler(w, now), String(now)).toHaveLength(n);
    }
  });

  it('o corpo gravado inteiro sobrevive ao saneamento, com os dois cosméticos derivados do código', async () => {
    const [c] = await ler(mundo(), DESDE);
    const g = CARTAS_GLOBAIS.find(x => `global:${x.id}` === MID);
    expect(c).toMatchObject({ bodyPt: g.carta.bodyPt, bodyEn: g.carta.bodyEn, widgetFrame: BETA_WIDGET_FRAME, avatarFrame: BETA_AVATAR_FRAME, claimedAt: 0 });
    const base = { bodyPt: 'x', bodyEn: 'x', widgetFrame: BETA_WIDGET_FRAME, avatarFrame: BETA_AVATAR_FRAME };
    for (const m of [{ ...base, mid: 'comp-1' }, { ...base, mid: 'global:outra', kind: 'global' }, { ...base, mid: MID }]) {
      expect(sanitizeMail(m).widgetFrame).toBeUndefined();
      expect(sanitizeMail(m).avatarFrame).toBeUndefined();
    }
  });
});

describe('pré-lançamento: elegibilidade pelo servidor', () => {
  it('antes do corte, quem lê a própria caixa está usando o beta (conta nova inclusa)', async () => {
    expect(await ler(mundo(), CORTE - 1)).toHaveLength(1);
  });

  it('depois do corte: só com prova gravada pelo servidor antes de 01/12 00:00 BRT', async () => {
    const dez = CORTE + 5 * DIA;
    const casos = [
      ['sem nada', w => w, 0],
      ['save nascido antes (f)', w => comSave(w, { t: dez, f: CORTE - 1 }), 1],
      ['save sem f, gravado antes (t)', w => comSave(w, { t: ANTES }), 1],
      ['save nascido no corte', w => comSave(w, { t: CORTE, f: CORTE }), 0],
      ['save sem metadata', w => comSave(w, null), 0],
      ['perfil criado antes', w => { w.kv.store.set(`profile:${A}`, JSON.stringify({ id: A, createdAt: ANTES, lastLoginAt: dez })); return w; }, 1],
      ['perfil criado depois', w => { w.kv.store.set(`profile:${A}`, JSON.stringify({ id: A, createdAt: dez })); return w; }, 0],
    ];
    for (const [nome, prepara, n] of casos) expect(await ler(prepara(mundo()), dez), nome).toHaveLength(n);
  });

  it('prova ilegível não quebra a caixa: não entrega agora e entrega na leitura seguinte', async () => {
    const dez = CORTE + DIA;
    for (const quebra of ['get', 'getWithMetadata']) {
      const w = comSave(mundo(), { t: dez, f: ANTES });
      if (quebra === 'get') { w.kv.metas.set(A, { t: dez }); w.kv.store.set(`profile:${A}`, JSON.stringify({ id: A, createdAt: ANTES })); }
      const original = w.kv[quebra];
      w.kv[quebra] = async k => { if (quebra === 'getWithMetadata' || k === `profile:${A}`) throw new Error('KV fora'); return original(k); };
      const caixa = await readMail(w.env, w.kv, A, dez);
      expect(cartas(caixa), quebra).toEqual([]);
      expect(caixa.length, quebra).toBeGreaterThan(0);
      w.kv[quebra] = original;
      expect(await ler(w, dez + 1), quebra).toHaveLength(1);
    }
  });

  it('o que o cliente escreve no save não prova nada', async () => {
    const dez = CORTE + DIA;
    const w = comSave(mundo(), { t: dez, f: dez }, A, { createdAt: ANTES, f: ANTES, t: ANTES, betaTester: true });
    expect(await ler(w, dez)).toEqual([]);
  });

  it('sem D1 ou sem login verificado no servidor não entrega nem concede', async () => {
    for (const w of [mundo({ comD1: false }), mundo({ projeto: '' })]) {
      expect(await ler(w, DESDE)).toEqual([]);
    }
  });

  it('simulado não recebe', async () => {
    expect(await ler(mundo(), DESDE, 'sim_0001')).toEqual([]);
  });
});

describe('pré-lançamento: resgate', () => {
  it('concede os dois cosméticos no entitlement, sem Créditos nem tier', async () => {
    const w = mundo();
    await ler(w, DESDE);
    expect(await resgatar(w, DESDE + 1)).toEqual([expect.objectContaining({ mid: MID, widgetFrame: BETA_WIDGET_FRAME, avatarFrame: BETA_AVATAR_FRAME })]);
    const ent = await readEntitlement(w.env, A);
    expect(ent.frames).toEqual([BETA_WIDGET_FRAME]);
    expect(ent.avatarFrames).toEqual([BETA_AVATAR_FRAME]);
    expect(ent).toMatchObject({ tier: 'demo', credits: 0 });
    expect(publicView(ent).frames).toEqual([BETA_WIDGET_FRAME]);
  });

  it('pedidos paralelos e repetidos concedem uma vez', async () => {
    const w = mundo();
    await ler(w, DESDE);
    const r = await Promise.all([resgatar(w, DESDE + 1), resgatar(w, DESDE + 1), resgatar(w, DESDE + 1)]);
    expect(await resgatar(w, DESDE + 2)).toEqual([]);
    expect(r.flat().length).toBeGreaterThanOrEqual(1);
    const ent = await readEntitlement(w.env, A);
    expect(ent.frames).toEqual([BETA_WIDGET_FRAME]);
    expect(ent.avatarFrames).toEqual([BETA_AVATAR_FRAME]);
    expect(ent.consumedOrders).toEqual([`gift:pre-lancamento-2026-11:${A}`]);
  });

  it('apagada depois do resgate não renasce', async () => {
    const w = mundo();
    await ler(w, DESDE);
    await resgatar(w, DESDE + 1);
    await deleteMail(w.kv, A, [MID]);
    expect(await ler(w, DESDE + DIA / 2)).toEqual([]);
  });

  it('vale até 31/01/2027 mesmo sem expirar em 3 ou 7 dias; depois não paga', async () => {
    const w = mundo();
    await ler(w, DESDE);
    expect(await ler(w, ATE - 1)).toHaveLength(1);
    expect(await resgatar(w, ATE - 1)).toHaveLength(1);
    const tarde = mundo();
    await ler(tarde, DESDE);
    expect(await resgatar(tarde, ATE)).toEqual([]);
    expect((await readEntitlement(tarde.env, A)).avatarFrames).toBeUndefined();
    expect(await ler(tarde, ATE)).toEqual([]);
  });
});

describe('pré-lançamento: o save e o perfil não forjam a posse', () => {
  const env = () => { const w = mundo({ projeto: '' }); return w; };
  const post = (w, state) => saveRoute({ env: w.env, request: new Request(`https://x/api/save?id=${A}`, { method: 'POST', body: JSON.stringify({ state }) }) });
  const gravado = w => JSON.parse(w.kv.store.get(A));
  const forjado = { ownedFrames: ['loja-brasa', BETA_AVATAR_FRAME], equippedFrame: BETA_AVATAR_FRAME, widgetFrame: BETA_WIDGET_FRAME, widgetFramesOwned: [BETA_WIDGET_FRAME] };
  const posse = w => w.kv.store.set(`ent:${A}`, JSON.stringify({ frames: [BETA_WIDGET_FRAME], avatarFrames: [BETA_AVATAR_FRAME] }));

  it('POST sem posse: a moldura de beta sai da lista e da equipada', async () => {
    const w = env();
    expect((await post(w, forjado)).status).toBe(200);
    expect(gravado(w).ownedFrames).toEqual(['loja-brasa']);
    expect(gravado(w).equippedFrame).toBeNull();
    expect(gravado(w).widgetFramesOwned).toEqual([]);
  });

  it('POST com posse: fica, e a skin escolhida do widget também', async () => {
    const w = env(); posse(w);
    await post(w, forjado);
    expect(gravado(w)).toMatchObject({ ownedFrames: ['loja-brasa', BETA_AVATAR_FRAME], equippedFrame: BETA_AVATAR_FRAME, widgetFrame: BETA_WIDGET_FRAME, widgetFramesOwned: [] });
  });

  it('GET devolve a moldura a quem tem posse, mesmo com o save sem ela (outro aparelho, renascimento)', async () => {
    const w = env(); posse(w);
    comSave(w, { t: Date.now() }, A, { ownedFrames: [] });
    const r = await (await saveRoute({ env: w.env, request: new Request(`https://x/api/save?id=${A}`) })).json();
    expect(r.state.ownedFrames).toEqual([BETA_AVATAR_FRAME]);
  });

  it('perfil público: sem posse não mostra a moldura de beta', async () => {
    for (const [dono, esperado] of [[false, null], [true, BETA_AVATAR_FRAME]]) {
      const w = env(); if (dono) posse(w);
      const res = await community({ env: w.env, request: new Request('https://x/api/community?action=profile', { method: 'POST', body: JSON.stringify({ id: A, name: 'Ana', frameId: BETA_AVATAR_FRAME }) }) });
      expect(res.status).toBe(200);
      expect(JSON.parse(w.kv.store.get(`profile:${A}`)).frameId).toBe(esperado);
    }
  });
});
