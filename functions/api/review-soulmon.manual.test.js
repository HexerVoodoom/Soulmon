// Revisao MANUAL (dono, 29/11/2026): nenhum veredito automatico. O pedido fica em analise ate o dono decidir em /gm/reviews.
// Nenhuma API real e chamada: todo fetch e mockado.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { encodePng } from './_png.js';
import { createReport, sanitizeReportBody, advanceReport, readReport, saveReport, formaAnteriorDoSave, STATUS } from './_spriteReview.js';
import { onRequestPost, onRequestGet } from './review-soulmon.js';
import { onRequestGet as gmGet, onRequestPost as gmPost } from './gm-reviews.js';
import { __setHfPollMs } from './generate-sprite.js';
import { ADMIN, OTHER, installJwks, token, envWith, reqWith } from './admin.testkit.js';
import { urlDaFormaAnterior } from '../../src/utils/referenciaVisual';

const SAVE = 'abcdefgh12345678abcdefgh';
const FORM = 'champion-power';
const tok = c => c.repeat(32);
const url = c => `https://x.test/api/sprite-image?k=${tok(c)}`;
const PROMPT = 'Retro virtual-pet sprite, on a solid flat pure #00FF00 chroma-green background (uniform), the creature itself contains no green and no green fringe: a violet fox';

function kvFake(seed) {
  const store = new Map(Object.entries(seed)); const meta = new Map();
  return { store, meta,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
}
function png() {
  const d = new Uint8Array(48 * 48 * 4);
  for (let y = 12; y < 36; y++) for (let x = 12; x < 36; x++) d.set([120, 40, 160, 255], (y * 48 + x) * 4);
  return encodePng(48, 48, d);
}
const LIB = { sprites: { rookie: { url: url('d'), formId: 'rookie', at: 1 }, [FORM]: { url: url('a'), formId: FORM, at: 1 } }, failures: {}, reverted: [] };
const seed = () => ({
  [`sprite:blob:${tok('a')}`]: png().buffer,
  [`sprite:img:${SAVE}:${FORM}`]: JSON.stringify({ image: url('a'), provider: 'higgsfield', at: 1, prompt: PROMPT }),
  [SAVE]: JSON.stringify({ spriteLibrary: LIB }),
});
const corpo = (over = {}) => ({ id: SAVE, formId: FORM, spriteUrl: url('a'), motivo: 'estilo', ...over });
const post = (env, body) => onRequestPost({ request: new Request('https://x.test/api/review-soulmon', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), env });
const mk = extra => ({ SOULMON_SAVES: kvFake(seed()), ANTHROPIC_API_KEY: 'k', ...extra });
const DIA = 24 * 60 * 60_000;

afterEach(() => vi.unstubAllGlobals());

describe('pedido de revisao: nunca responde sozinho', () => {
  it.each(['estilo', 'recorte', undefined])('motivo %s: fica aguardando a equipe, sem IA e sem provedor, e avisa por e-mail', async motivo => {
    const env = mk({ RESEND_API_KEY: 'r', HF_CREDENTIALS: 'a:b' });
    const f = vi.fn(async () => Response.json({}));
    vi.stubGlobal('fetch', f);
    const j = await (await post(env, corpo({ motivo }))).json();
    expect(j.report.status).toBe(STATUS.EQUIPE);
    expect(f.mock.calls.map(c => String(c[0]))).toEqual(['https://api.resend.com/emails']);
    const mail = JSON.parse(f.mock.calls[0][1].body);
    expect(mail.text).toContain('https://x.test/gm/reviews');
    expect(mail.text).toContain(`Forma anterior: ${url('d')}`);
    expect(mail.text).not.toContain(SAVE);
  });
  it('nao vira "falhou" por tempo: continua em analise depois de dias', async () => {
    const env = mk();
    const { report } = await createReport(env, sanitizeReportBody(corpo()), Date.now() - 5 * DIA);
    expect((await readReport(env, report.id)).status).toBe(STATUS.EQUIPE);
  });
  it('pedido antigo ainda na esteira automatica: o "continue" do app manda para a equipe, sem gerar', async () => {
    const env = mk({ REVIEW_AUTO: '1' });
    const { report } = await createReport(env, sanitizeReportBody(corpo()));
    report.status = STATUS.REGENERAR; await saveReport(env, report);
    delete env.REVIEW_AUTO;
    const generate = vi.fn();
    const r = await advanceReport(env, report.id, { generate });
    expect(r.status).toBe(STATUS.EQUIPE);
    expect(generate).not.toHaveBeenCalled();
    const lido = await onRequestGet({ request: new Request(`https://x.test/api/review-soulmon?id=${SAVE}`), env });
    expect((await lido.json()).reports[0].status).toBe(STATUS.EQUIPE);
  });
});

describe('decisao do dono (/api/gm-reviews)', () => {
  /** Provedor mockado (criacao, status, download). `pedidos` guarda o corpo da criacao. */
  async function cenario({ semCredito = false } = {}) {
    const pedidos = [];
    await installJwks(async (u, init) => {
      const s = String(u);
      if (init?.method === 'POST') {
        pedidos.push(JSON.parse(init.body));
        return semCredito ? new Response('sem credito', { status: 402 }) : Response.json({ request_id: 'r1' });
      }
      if (s.endsWith('/status')) return Response.json({ status: 'completed', images: [{ url: 'https://cdn.test/n.png' }] });
      const d = new Uint8Array(64 * 64 * 4);
      for (let i = 0; i < 64 * 64; i++) d.set([0, 255, 0, 255], i * 4);
      for (let y = 12; y < 52; y++) for (let x = 12; x < 52; x++) d.set([120, 40, 160, 255], (y * 64 + x) * 4);
      return new Response(encodePng(64, 64, d));
    });
    __setHfPollMs(0);
    const env = envWith({ SOULMON_SAVES: kvFake(seed()), HF_CREDENTIALS: 'id:segredo' });
    const { report } = await createReport(env, sanitizeReportBody(corpo()), Date.now() - 3 * DIA);
    return { env, report, pedidos };
  }
  const URL_GM = 'https://x.test/api/gm-reviews';
  const decidir = async (env, quem, body) => gmPost({ request: reqWith(quem ? await token(quem) : null, URL_GM, { method: 'POST', body: JSON.stringify(body) }), env });

  it('so admin decide', async () => {
    const { env, report, pedidos } = await cenario();
    for (const quem of [null, OTHER]) expect((await decidir(env, quem, { reportId: report.id, action: 'previa' })).status).toBe(403);
    expect((await readReport(env, report.id)).status).toBe(STATUS.EQUIPE);
    expect(pedidos).toEqual([]);
  });
  it('corpo invalido e recusado', async () => {
    const { env, report } = await cenario();
    expect((await decidir(env, ADMIN, { reportId: report.id, action: 'apagar' })).status).toBe(400);
    expect((await decidir(env, ADMIN, { reportId: 'x', action: 'previa' })).status).toBe(400);
    expect((await decidir(env, ADMIN, { reportId: tok('f'), action: 'previa' })).status).toBe(404);
  });
  it('"esta tudo certo" e uma decisao humana e o app ainda vai avisar', async () => {
    const { env, report } = await cenario();
    expect((await decidir(env, ADMIN, { reportId: report.id, action: 'sem-problema' })).status).toBe(200);
    expect(await readReport(env, report.id)).toMatchObject({ status: STATUS.SEM_PROBLEMA, applied: false });
  });
  it('a fila mostra a forma anterior; a previa a manda ao provedor e, aplicada, troca o sprite, tambem para quem ja ouviu "tudo certo"', async () => {
    const { env, report, pedidos } = await cenario();
    report.status = STATUS.SEM_PROBLEMA; report.applied = true; delete report.manual; await saveReport(env, report);
    const lista = await (await gmGet({ request: reqWith(await token(ADMIN), URL_GM), env })).json();
    expect(lista.items[0].referenceUrl).toBe(`/api/sprite-image?k=${tok('d')}`);
    expect((await decidir(env, ADMIN, { reportId: report.id, action: 'previa' })).status).toBe(200);
    expect(pedidos[0].image_urls).toEqual([url('d')]);
    const { previa } = await readReport(env, report.id);
    expect((await decidir(env, ADMIN, { reportId: report.id, action: 'aplicar', previewUrl: previa.url })).status).toBe(200);
    expect(await readReport(env, report.id)).toMatchObject({ status: STATUS.CONSERTADO, applied: false });
    expect(JSON.parse(env.SOULMON_SAVES.store.get(SAVE)).spriteLibrary.sprites[FORM].url).not.toBe(url('a'));
  });
  it('provedor falhou: o pedido volta para a fila (o jogador segue em analise)', async () => {
    const { env, report } = await cenario({ semCredito: true });
    await decidir(env, ADMIN, { reportId: report.id, action: 'previa' });
    const r = await readReport(env, report.id);
    expect(r.status).toBe(STATUS.EQUIPE);
    expect(r.detail).toContain('regen-');
  });
});

describe('forma anterior no servidor = a mesma regra do app', () => {
  const sp = (...ks) => Object.fromEntries(ks.map((k, i) => [k, { url: url('abcdef'[i]), formId: k, at: 1 }]));
  const casos = [
    ['champion-power', { sprites: sp('rookie', 'champion-power') }, {}],
    ['rookie', { sprites: sp('bb', 'rookie') }, {}],
    ['bb', { sprites: sp('bb') }, {}],
    ['ultimate-power', { sprites: sp('champion-power', 'champion-power@fogo') }, { formasAlt: { 'champion-power': ['agua', 'fogo'] }, formaAltEquipada: { 'champion-power': 'fogo' } }],
    ['ultimate-power', { sprites: sp('champion-harmony') }, { unlockedEvolutions: ['rookie', 'champion-harmony'] }],
    ['ultra', { sprites: sp('mega-benevolence') }, { currentBranch: 'benevolence' }],
    ['champion-power@fogo', { sprites: sp('rookie'), reverted: ['rookie'], previousSprites: { rookie: { url: url('9'), formId: 'rookie', at: 0 } } }, {}],
    ['mega-power', { sprites: sp('rookie') }, {}],
  ];
  it.each(casos)('%s', async (formId, lib, estado) => {
    const library = { failures: {}, reverted: [], ...lib };
    const env = { SOULMON_SAVES: kvFake({ [SAVE]: JSON.stringify({ spriteLibrary: library, ...estado }) }) };
    const doApp = urlDaFormaAnterior(library, formId, { branch: estado.currentBranch, unlocked: estado.unlockedEvolutions, formasAlt: estado.formasAlt, formaAltEquipada: estado.formaAltEquipada });
    expect(await formaAnteriorDoSave(env, SAVE, formId)).toBe(doApp ? new URL(doApp).searchParams.get('k') : null);
  });
});
