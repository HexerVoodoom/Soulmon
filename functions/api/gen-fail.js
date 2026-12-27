// FALHA DE GERAÇÃO: o cliente avisa que a forma do cristal está demorando (`POST`, dono do save) e o GM consulta (`GET`, admin).
// Desenho e porquê: `docs/design/PROTOCOLO-FALHA-GERACAO.md` (aprovado 06/12/2026). Nunca cobra nada nem bloqueia o jogo.
//
//   POST /api/gen-fail { id, forma, estagio, tipo, falhas, versaoApp, plataforma }   grava/atualiza (1 escrita/9 min/conta)
//   POST /api/gen-fail { id, forma, ok: true }                                        a forma chegou: apaga o registro
//   GET  /api/gen-fail                                                                lista (ADMIN_EMAILS), mais antigo primeiro

import { requireVerifiedOwner } from './_auth.js';
import { verifiedAdmin } from './_admin.js';
import { alertAdmin } from './_adminAlert.js';
import { kv, kvOrThrow } from './_kv.js';
import { VALID_ID } from './_entitlements.js';
import { clientKey, takeTokenShared, tooManyRequests } from './_rateLimit.js';
import {
  ALERT_ACCOUNTS, GENFAIL_PREFIX, GENFAIL_TTL, GENFAIL_WRITE_GAP_S, MAX_BODY, deveAlertarConta, genFailKey, genFailView, mergeGenFail, sanitizeGenFail,
} from './_genFail.js';

const PROVEDOR_MAX_LEITURAS = 40;
const JANELA_PROVEDOR_MS = 24 * 3_600_000;
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const json = (body, status = 200) => Response.json(body, { status, headers });

async function lerRegistro(store, key) {
  try { return JSON.parse((await store.get(key)) || 'null'); } catch { return null; }
}

/** 3+ contas com o mesmo tipo de falha ATIVAS (última falha nas últimas 24 h) = provedor fora. Poucas leituras, em paralelo (limite de subrequests). */
async function provedorFora(env, tipo, now) {
  const page = await kvOrThrow(env).list({ prefix: GENFAIL_PREFIX, limit: PROVEDOR_MAX_LEITURAS });
  const lidos = await Promise.all(page.keys.map(async k => [k.name, await lerRegistro(kv(env), k.name)]));
  const contas = new Set();
  for (const [nome, r] of lidos) {
    if (r?.tipo === tipo && typeof r.ultimaEm === 'number' && now - r.ultimaEm <= JANELA_PROVEDOR_MS) contas.add(nome.slice(GENFAIL_PREFIX.length).split(':')[0]);
  }
  return contas.size >= ALERT_ACCOUNTS;
}

async function onGet({ request, env }) {
  const gate = await takeTokenShared(env, 'gen-fail-get', clientKey(request), { limit: 30, windowMs: 60_000 });
  if (!gate.ok) return tooManyRequests(gate.retryAfter);
  if (!(await verifiedAdmin(env, request)).admin) return json({ error: 'forbidden' }, 403);
  const store = kv(env);
  if (!store) return json({ error: 'Unavailable' }, 503);
  const now = Date.now();
  const page = await kvOrThrow(env).list({ prefix: GENFAIL_PREFIX, limit: 200 });
  const itens = [];
  for (const k of page.keys) {
    const r = await lerRegistro(store, k.name);
    if (r && typeof r.primeiraEm === 'number') itens.push(genFailView(k.name, r, now));
  }
  itens.sort((a, b) => a.primeiraEm - b.primeiraEm);
  return json({ itens, truncado: !page.list_complete, now });
}

async function onPost({ request, env }) {
  const gate = await takeTokenShared(env, 'gen-fail', clientKey(request), { limit: 20, windowMs: 60_000 });
  if (!gate.ok) return tooManyRequests(gate.retryAfter);
  const raw = await request.text().catch(() => '');
  if (raw.length > MAX_BODY) return json({ error: 'too-large' }, 413);
  let body = null;
  try { body = JSON.parse(raw); } catch { return json({ error: 'invalid-body' }, 400); }
  const id = body?.id;
  if (typeof id !== 'string' || !VALID_ID.test(id)) return json({ error: 'invalid-id' }, 400);
  const relato = sanitizeGenFail(body);
  if (!relato) return json({ error: 'invalid-body' }, 400);
  // FAIL-CLOSED (QA 06/12): sem FIREBASE_PROJECT_ID ninguém prova ser dono do save; melhor perder o relato que aceitar escrita anônima.
  const auth = await requireVerifiedOwner(request, env, id);
  if (!auth.ok) return json({ error: auth.reason || 'forbidden' }, auth.status || 403);
  const store = kv(env);
  if (!store) return json({ error: 'Unavailable' }, 503);
  const key = genFailKey(id, String(relato.forma));

  if (relato.ok) {
    await store.delete(key);
    return json({ ok: true, cleared: true });
  }

  // Teto de escrita por conta: o cliente repete a cada 10 min; mais que isso é laço ou abuso.
  const rlKey = `genfail-rl:${id}`;
  if (await store.get(rlKey)) return json({ ok: true, skipped: 'rate' });
  await store.put(rlKey, '1', { expirationTtl: GENFAIL_WRITE_GAP_S });

  const now = Date.now();
  const rec = mergeGenFail(await lerRegistro(store, key), relato, now);
  await store.put(key, JSON.stringify(rec), { expirationTtl: GENFAIL_TTL });

  // Alertas nunca derrubam o relato (alertAdmin já engole o erro; a contagem é à parte).
  try {
    if (deveAlertarConta(rec)) await alertAdmin(env, `genfail-${id.slice(0, 8)}`, `forma ${rec.forma} esperando: ${rec.falhas} falhas (${rec.tipo})`);
    if (rec.falhas === 2 && await provedorFora(env, rec.tipo, now)) await alertAdmin(env, `genfail-provedor-${rec.tipo}`, `${ALERT_ACCOUNTS}+ contas falhando por ${rec.tipo}`);
  } catch (err) { console.warn('[gen-fail] alerta falhou', err?.message); }
  return json({ ok: true });
}

export async function onRequest(ctx) {
  const m = ctx.request.method;
  if (m === 'GET') return onGet(ctx);
  if (m === 'POST') return onPost(ctx);
  return json({ error: 'method' }, 405);
}
