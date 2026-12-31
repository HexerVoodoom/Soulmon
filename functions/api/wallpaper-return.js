// A VOLTA DA EXPLORAÇÃO do papel de parede vivo (REGISTRO §PAPEL-DE-PAREDE).
//
//   POST /api/wallpaper-return?id= { ids: [<uuid da viagem>, …] }  → { paid, left, handled }
//
// O aparelho não prova que a viagem aconteceu, então ele só PEDE: quem decide é o teto do dia, contado aqui no dia UTC do servidor.
// Cada id vale uma vez. O prêmio sai por carta do correio (`_mensageiro.js`), e a trava contra pagar em dobro é o `mid` por vaga do dia
// (`wall:<dia>:<n>`): dois pedidos ao mesmo tempo disputam a MESMA vaga e o correio só aceita uma.
// UMA carta por pedido: o KV aceita 1 escrita por segundo na mesma chave, e duas cartas seriam duas escritas em `mail:<id>`. O aparelho
// apaga só o que vem em `handled`; o resto volta no próximo pedido.
import { authorizeSaveAccess } from './_auth.js';
import { VALID_ID } from './_entitlements.js';
import { kv } from './_kv.js';
import { enqueueMail } from './_mensageiro.js';
import { clientKey, takeTokenShared, tooManyRequests } from './_rateLimit.js';

/** Os dois números da economia: 5 Bits por volta, 2 voltas pagas por dia (10 Bits/dia, contra 100 de um dia completo). */
export const RETURN_BITS = 5;
export const RETURNS_PER_DAY = 2;
/** Teto de ids por pedido: o mesmo `MAX_RETURNS` de `WallpaperStore.kt`. */
const IDS_MAX = 20;
const SEEN_MAX = 100;
const TTL_S = 86400 * 30;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const carta = (day, n, at) => ({
  mid: `wall:${day}:${n}`, bits: RETURN_BITS, at,
  titlePt: 'De volta da exploração', titleEn: 'Back from exploring',
  bodyPt: 'Seu Soulmon explorou pelo papel de parede e trouxe uns Bits para você.',
  bodyEn: 'Your Soulmon went exploring on your wallpaper and brought you a few Bits.',
});

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!VALID_ID.test(id)) return json({ error: 'invalid id' }, 400);
  const g = await takeTokenShared(env, 'wallpaper-return', clientKey(request), { limit: 20, windowMs: 60_000 });
  if (!g.ok) return tooManyRequests(g.retryAfter);
  const auth = await authorizeSaveAccess(request, env, id);
  if (!auth.ok) return json({ error: auth.reason || 'forbidden' }, auth.status || 403);
  const store = kv(env);
  if (!store) return json({ error: 'Unavailable' }, 503);
  let body = null;
  try { body = await request.json(); } catch { return json({ error: 'invalid json' }, 400); }
  if (!Array.isArray(body?.ids) || body.ids.length > IDS_MAX) return json({ error: 'invalid' }, 400);

  const now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10);
  const key = `wallret:${id}`;
  // Falha do `get` propaga (500): "não consegui ler" nunca pode virar "ainda não pagou hoje".
  const raw = await store.get(key);
  let rec = null;
  try { rec = JSON.parse(raw || 'null'); } catch { rec = null; }
  const seen = Array.isArray(rec?.seen) ? rec.seen.filter(x => typeof x === 'string') : [];
  let n = rec?.day === day && Number.isInteger(rec.n) ? rec.n : 0;
  const ids = [...new Set(body.ids.filter(x => typeof x === 'string' && UUID.test(x)))];
  const novos = ids.filter(x => !seen.includes(x));
  if (novos.length === 0) return json({ paid: 0, left: Math.max(0, RETURNS_PER_DAY - n), handled: body.ids });

  const paga = n < RETURNS_PER_DAY;
  const agora = paga ? novos.slice(0, 1) : novos;
  if (paga) n += 1;
  // O registro entra ANTES da carta: se a carta falhar, perdem-se 5 Bits; na ordem inversa, a mesma volta pagaria de novo amanhã.
  await store.put(key, JSON.stringify({ day, n, seen: [...seen, ...agora].slice(-SEEN_MAX) }), { expirationTtl: TTL_S });
  // shortcut: com a caixa cheia de prêmios pendentes (30 cartas) esta volta não paga; rever se alguém reclamar.
  const paid = paga && await enqueueMail(env, store, id, carta(day, n, now), { recusarSeCheia: true }) ? RETURN_BITS : 0;
  return json({ paid, left: RETURNS_PER_DAY - n, handled: body.ids.filter(x => !novos.includes(x) || agora.includes(x)) });
}
