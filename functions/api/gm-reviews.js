// FILA DE REVISOES DE SOULMON - so para o GM (dono). Painel `/gm/reviews`.
//
// `GET /api/gm-reviews?cursor=`: lista os pedidos (sprite reclamado, forma anterior, previa, depois). `POST { reportId, action }`:
//   `previa` (+ `instrucao` opcional, ate 300) desenha de novo com a forma anterior como referencia SEM tocar no jogador;
//   `aplicar` (+ `previewUrl`) troca o sprite do jogador pela previa vista; `sem-problema` responde que esta tudo certo.
// Ambos exigem `Authorization: Bearer <ID token Firebase>` com e-mail VERIFICADO em `ADMIN_EMAILS` (`verifiedAdmin`); qualquer outro
// caso e 403 `forbidden` identico.

import { kv, kvOrThrow } from './_kv.js';
import { verifiedAdmin } from './_admin.js';
import { clientKey, takeTokenShared, tooManyRequests } from './_rateLimit.js';
import { REVIEW_PREFIX, REPORT_ID_RE, readReport, referenciaDoReport, decidirReport, cleanNote, DECISOES, MAX_INSTRUCAO } from './_spriteReview.js';

const PAGE = 30;
const CURSOR_OK = /^[A-Za-z0-9_=-]{1,2048}$/;
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const forbidden = () => Response.json({ error: 'forbidden' }, { status: 403, headers });

/** O que o GM ve de um report (a nota do jogador e texto livre: a pagina a poe com textContent). */
export function gmView(r, referenceKey = null) {
  return {
    preview: r.previa ? { url: r.previa.url, instrucao: r.previa.instrucao } : null,
    motivo: r.motivo ?? null, referenceUrl: referenceKey ? `/api/sprite-image?k=${referenceKey}` : null,
    id: r.id, saveIdPrefix: String(r.saveId ?? '').slice(0, 8), formId: r.formId, soulmonId: r.soulmonId ?? null, stage: r.stage ?? null,
    element: r.element ?? null, note: r.note ?? '', status: r.status, detail: r.detail ?? null,
    verdict: r.verdict ?? null, method: r.method ?? null, chroma: r.chroma ?? null, saveSync: r.saveSync ?? null, model: r.model ?? null,
    applied: r.applied === true,
    beforeUrl: r.beforeUrl ?? (r.beforeKey ? `/api/sprite-image?k=${r.beforeKey}` : null), afterUrl: r.afterUrl ?? null,
    createdAt: r.createdAt ?? null, updatedAt: r.updatedAt ?? null,
  };
}

export async function onRequestGet({ request, env }) {
  const gate = await takeTokenShared(env, 'gm-reviews', clientKey(request), { limit: 30, windowMs: 60_000 });
  if (!gate.ok) return tooManyRequests(gate.retryAfter);
  if (!(await verifiedAdmin(env, request)).admin) return forbidden();
  if (!kv(env)) return Response.json({ error: 'Unavailable' }, { status: 503, headers });
  const cursor = new URL(request.url).searchParams.get('cursor');
  if (cursor && !CURSOR_OK.test(cursor)) return Response.json({ error: 'invalid-cursor' }, { status: 400, headers });
  const page = await kvOrThrow(env).list({ prefix: REVIEW_PREFIX, limit: PAGE, ...(cursor ? { cursor } : {}) });
  const items = [];
  for (const k of page.keys) {
    const id = k.name.slice(REVIEW_PREFIX.length);
    if (!REPORT_ID_RE.test(id)) continue;
    const r = await readReport(env, id);
    if (r) items.push(gmView(r, await referenciaDoReport(env, r)));
  }
  items.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  return Response.json({ items, cursor: page.list_complete ? null : page.cursor }, { headers });
}

export async function onRequestPost({ request, env }) {
  const gate = await takeTokenShared(env, 'gm-reviews-post', clientKey(request), { limit: 20, windowMs: 60_000 });
  if (!gate.ok) return tooManyRequests(gate.retryAfter);
  if (!(await verifiedAdmin(env, request)).admin) return forbidden();
  if (!kv(env)) return Response.json({ error: 'Unavailable' }, { status: 503, headers });
  const body = await request.json().catch(() => null);
  const instrucao = body?.instrucao ?? '';
  if (!body || typeof body.reportId !== 'string' || !REPORT_ID_RE.test(body.reportId) || !DECISOES.includes(body.action)
    || typeof instrucao !== 'string' || instrucao.length > MAX_INSTRUCAO) {
    return Response.json({ error: 'invalid-body' }, { status: 400, headers });
  }
  const out = await decidirReport(env, body.reportId, body.action, {
    origin: new URL(request.url).origin, instrucao: cleanNote(instrucao), previewUrl: body.previewUrl,
  });
  if (!out.ok) return Response.json({ error: out.error }, { status: out.status, headers });
  console.log(JSON.stringify({ event: 'gm_review_decision', action: body.action, status: out.report.status }));
  return Response.json({ item: gmView(out.report, await referenciaDoReport(env, out.report)) }, { headers });
}
