// Previa da regeneracao (dono, 29/11/2026): o desenho novo so chega ao jogador depois que o dono o ve e aplica. Provedor mockado.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { encodePng } from './_png.js';
import { createReport, sanitizeReportBody, readReport, saveReport, STATUS } from './_spriteReview.js';
import { onRequestGet as gmGet, onRequestPost as gmPost } from './gm-reviews.js';
import { onRequestGet as jogadorGet } from './review-soulmon.js';
import { __setHfPollMs } from './generate-sprite.js';
import { ADMIN, OTHER, installJwks, token, envWith, reqWith } from './admin.testkit.js';

const SAVE = 'abcdefgh12345678abcdefgh';
const FORM = 'champion-power';
const tok = c => c.repeat(32);
const url = c => `https://x.test/api/sprite-image?k=${tok(c)}`;
const PROMPT = 'Retro virtual-pet sprite, on a solid flat pure #00FF00 chroma-green background (uniform), the creature itself contains no green and no green fringe: a violet fox';
const IMG = `sprite:img:${SAVE}:${FORM}`;
const URL_GM = 'https://x.test/api/gm-reviews';

function kvFake(seed) {
  const store = new Map(Object.entries(seed)); const meta = new Map();
  return { store, meta,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) };
}

async function cenario({ semCredito = false } = {}) {
  const pedidos = [];
  await installJwks(async (u, init) => {
    if (init?.method === 'POST') {
      pedidos.push(JSON.parse(init.body));
      return semCredito ? new Response('sem credito', { status: 402 }) : Response.json({ request_id: 'r1' });
    }
    if (String(u).endsWith('/status')) return Response.json({ status: 'completed', images: [{ url: 'https://cdn.test/n.png' }] });
    const d = new Uint8Array(64 * 64 * 4);
    for (let i = 0; i < 64 * 64; i++) d.set([0, 255, 0, 255], i * 4);
    for (let y = 12; y < 52; y++) for (let x = 12; x < 52; x++) d.set([120, 40, 160, 255], (y * 64 + x) * 4);
    return new Response(encodePng(64, 64, d));
  });
  __setHfPollMs(0);
  const sprites = { rookie: { url: url('d'), formId: 'rookie', at: 1 }, [FORM]: { url: url('a'), formId: FORM, at: 1 } };
  const env = envWith({ HF_CREDENTIALS: 'id:segredo', SOULMON_SAVES: kvFake({
    [IMG]: JSON.stringify({ image: url('a'), provider: 'higgsfield', at: 1, prompt: PROMPT }),
    [`sprite:raw:${SAVE}:${FORM}`]: new ArrayBuffer(4),
    [SAVE]: JSON.stringify({ spriteLibrary: { sprites, failures: {}, reverted: [] } }),
  }) });
  const { report } = await createReport(env, sanitizeReportBody({ id: SAVE, formId: FORM, spriteUrl: url('a') }));
  const kv = env.SOULMON_SAVES.store;
  const spriteDoJogador = () => JSON.parse(kv.get(SAVE)).spriteLibrary.sprites[FORM].url;
  const intocado = () => { expect(spriteDoJogador()).toBe(url('a')); expect(JSON.parse(kv.get(IMG)).image).toBe(url('a')); expect(kv.has(`sprite:raw:${SAVE}:${FORM}`)).toBe(true); };
  const decidir = async (body, quem = ADMIN) => {
    const res = await gmPost({ request: reqWith(quem ? await token(quem) : null, URL_GM, { method: 'POST', body: JSON.stringify({ reportId: report.id, ...body }) }), env });
    return { status: res.status, body: await res.json() };
  };
  return { env, kv, report, pedidos, decidir, spriteDoJogador, intocado };
}

afterEach(() => vi.unstubAllGlobals());

describe('previa', () => {
  it('gera com a forma anterior e a instrucao do dono, mostra a previa e NAO toca no jogador', async () => {
    const c = await cenario();
    const r = await c.decidir({ action: 'previa', instrucao: '  move the tail behind the body  ' });
    expect(r.status).toBe(200);
    expect(c.pedidos[0].image_urls).toEqual([url('d')]);
    expect(c.pedidos[0].prompt.startsWith(PROMPT)).toBe(true);
    expect(c.pedidos[0].prompt).toContain('Reviewer correction (follow it): move the tail behind the body');
    expect(r.body.item.preview).toMatchObject({ instrucao: 'move the tail behind the body' });
    expect(r.body.item.preview.url).toContain('/api/sprite-image?k=');
    expect(r.body.item.status).toBe(STATUS.EQUIPE);
    c.intocado();
    const meu = await (await jogadorGet({ request: new Request(`https://x.test/api/review-soulmon?id=${SAVE}`), env: { ...c.env, FIREBASE_PROJECT_ID: undefined } })).json();
    expect(JSON.stringify(meu)).not.toContain(r.body.item.preview.url);
    const lista = await (await gmGet({ request: reqWith(await token(ADMIN), URL_GM), env: c.env })).json();
    expect(lista.items[0].preview.url).toBe(r.body.item.preview.url);
  });
  it('sem instrucao o prompt vai como era', async () => {
    const c = await cenario();
    await c.decidir({ action: 'previa' });
    expect(c.pedidos[0].prompt).toBe(PROMPT);
  });
  it('instrucao invalida e acao antiga sao recusadas sem gerar', async () => {
    const c = await cenario();
    for (const body of [{ action: 'previa', instrucao: 'x'.repeat(301) }, { action: 'previa', instrucao: 7 }, { action: 'regenerar' }]) {
      expect((await c.decidir(body)).status).toBe(400);
    }
    expect(c.pedidos).toEqual([]);
  });
  it('so admin gera e aplica', async () => {
    const c = await cenario();
    for (const quem of [null, OTHER]) {
      expect((await c.decidir({ action: 'previa' }, quem)).status).toBe(403);
      expect((await c.decidir({ action: 'aplicar', previewUrl: url('a') }, quem)).status).toBe(403);
    }
    expect(c.pedidos).toEqual([]);
  });
  it('provedor falhou: pedido segue na fila, jogador intocado', async () => {
    const c = await cenario({ semCredito: true });
    const r = await c.decidir({ action: 'previa' });
    expect(r.body.item.status).toBe(STATUS.EQUIPE);
    expect(r.body.item.detail).toContain('regen-');
    expect(r.body.item.preview).toBeNull();
    c.intocado();
  });
  it('previa sobre um pedido ja respondido nao muda o que o jogador ve', async () => {
    const c = await cenario();
    const rep = await readReport(c.env, c.report.id);
    rep.status = STATUS.SEM_PROBLEMA; rep.applied = true; await saveReport(c.env, rep);
    await c.decidir({ action: 'previa' });
    expect(await readReport(c.env, c.report.id)).toMatchObject({ status: STATUS.SEM_PROBLEMA, applied: true });
    c.intocado();
  });
});

describe('aplicar', () => {
  it('aplica exatamente a previa vista, sem gerar de novo', async () => {
    const c = await cenario();
    const { body } = await c.decidir({ action: 'previa', instrucao: 'tail behind' });
    const nova = body.item.preview.url;
    const r = await c.decidir({ action: 'aplicar', previewUrl: nova });
    expect(r.status).toBe(200);
    expect(c.pedidos).toHaveLength(1);
    expect(r.body.item).toMatchObject({ status: STATUS.CONSERTADO, preview: null, applied: false });
    expect(c.spriteDoJogador()).toContain(nova);
    const registro = JSON.parse(c.kv.get(IMG));
    expect(registro.image).toContain(nova);
    expect(registro.prompt).toBe(PROMPT); // a correcao nao se acumula no prompt guardado
    expect(registro.refs).toEqual([url('d')]);
    expect(c.kv.has(`sprite:raw:${SAVE}:${FORM}`)).toBe(false); // a fonte crua era do desenho antigo
  });
  it('sem previa, ou com outra URL, nao aplica', async () => {
    const c = await cenario();
    expect((await c.decidir({ action: 'aplicar', previewUrl: url('a') })).status).toBe(409);
    await c.decidir({ action: 'previa' });
    expect((await c.decidir({ action: 'aplicar', previewUrl: url('f') })).status).toBe(409);
    c.intocado();
  });
  it('o desenho do jogador mudou depois da previa: recusa em vez de passar por cima', async () => {
    const c = await cenario();
    const { body } = await c.decidir({ action: 'previa' });
    c.kv.set(IMG, JSON.stringify({ image: url('e'), prompt: PROMPT, at: 2 }));
    const r = await c.decidir({ action: 'aplicar', previewUrl: body.item.preview.url });
    expect(r).toMatchObject({ status: 409, body: { error: 'sprite-mudou' } });
    expect(c.spriteDoJogador()).toBe(url('a'));
  });
  it('"esta tudo certo" descarta a previa', async () => {
    const c = await cenario();
    await c.decidir({ action: 'previa' });
    const r = await c.decidir({ action: 'sem-problema' });
    expect(r.body.item).toMatchObject({ status: STATUS.SEM_PROBLEMA, preview: null });
    c.intocado();
  });
});
