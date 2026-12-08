/**
 * VAGA do rookie exclusivo grátis (dono, 30/11/2026; REGISTRO §P-ONB-SOUL-LINK).
 *
 * Limitada aos N primeiros rookies GERADOS (dono, 07/12/2026; antes contava a reserva), 1x por e-mail, mesmo com a conta excluída. O limite vem SÓ do secret `FREE_ROOKIE_SLOTS` (nunca no
 * repositório nem na resposta ao cliente). Guardado: o HMAC (secret `FREE_ROOKIE_SECRET`) do e-mail normalizado,
 * em `order_claims`; nunca o e-mail nem o saveId, e a exclusão de conta não alcança essas linhas.
 * Vaga NOVA só com login Google ou provedor conhecido (`podeGanharVaga`); quem já tem a sua não perde.
 * Fail-closed: sem os dois secrets, sem D1 ou sem e-mail verificado, não há vaga.
 */
import { ehViolacaoDeChave } from './_entitlements.js';
import { kvOrThrow } from './_kv.js';
import { takeIpQuota } from './_ipHash.js';
import { FREEGEN_MAX_TENTATIVAS, freeGenKey, freeTryRow } from './_freeGen.js';

const SLOT = 'freeslot:';
/** `save_id` das linhas daqui: constante, para a linha não apontar para conta nenhuma. */
export const SEM_CONTA = 'free-rookie';
/** `save_id` da vaga dada por código de criador (D-102): fora do teto `FREE_ROOKIE_SLOTS`. */
export const CRIADOR = 'criador';

/** Uma caixa de entrada = uma pessoa: sem o `+rótulo`; no Gmail, os pontos também não contam. */
export function emailCanonico(email) {
  const [local, dominio, ...resto] = String(email ?? '').trim().toLowerCase().split('@');
  if (!local || !dominio || resto.length) return '';
  const d = dominio === 'googlemail.com' ? 'gmail.com' : dominio;
  const l = local.split('+')[0];
  return `${d === 'gmail.com' ? l.replaceAll('.', '') : l}@${d}`;
}

/** Provedores de caixa conhecidos (dono, 01/12/2026): fora deles, só login Google ganha vaga nova. */
export const DOMINIOS_COM_VAGA = new Set([
  'gmail.com', 'outlook.com', 'outlook.com.br', 'hotmail.com', 'hotmail.com.br', 'live.com', 'msn.com',
  'yahoo.com', 'yahoo.com.br', 'icloud.com', 'me.com', 'mac.com', 'proton.me', 'protonmail.com',
  'uol.com.br', 'bol.com.br', 'terra.com.br', 'ig.com.br',
]);

/** `provider` = `firebase.sign_in_provider` do token verificado (nunca do corpo do pedido). */
export function podeGanharVaga(email, provider) {
  const dominio = emailCanonico(email).split('@')[1];
  return !!dominio && (provider === 'google.com' || DOMINIOS_COM_VAGA.has(dominio));
}

/** HMAC-SHA256 do e-mail; `null` sem secret ou sem e-mail. */
export async function emailHmac(env, email) {
  const segredo = env?.FREE_ROOKIE_SECRET;
  const e = emailCanonico(email);
  if (!segredo || !e) return null;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(segredo)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`free-rookie:${e}`));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const existe = async (env, orderId) => !!(await env.DB.prepare('SELECT save_id FROM order_claims WHERE order_id = ?').bind(orderId).first());

/** Quanto uma reserva sem geração segura vaga para os outros (depois disso só a geração disputa o teto). */
const PROMESSA_MS = 24 * 3600_000;

/** Rookies gerados com vaga + em geração (lease vigente); binds: SEM_CONTA, agora. */
const GERADOS = "(SELECT COUNT(*) FROM order_claims WHERE order_id >= 'freegen:' AND order_id < 'freegen;' AND save_id = ? AND (expires_at IS NULL OR expires_at > ?))";

/** Teto do brinde (secret `FREE_ROOKIE_SLOTS`); 0 = desligado. */
export const limiteDeVagas = env => { const n = Math.floor(Number(env?.FREE_ROOKIE_SLOTS)); return n > 0 ? n : 0; };

/**
 * Insere `orderId` só enquanto os rookies GERADOS com vaga, mais os em geração agora (lease vigente), ficam abaixo
 * do `limite` (dono, 07/12/2026). Uma instrução só: o D1 serializa escritas, então não estoura. Lança na chave
 * repetida; `false` = esgotou.
 */
export async function inserirSeHaVaga(env, orderId, expiresAt, limite) {
  const agora = Date.now();
  const r = await env.DB.prepare(
    `INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) SELECT ?, ?, ?, ? WHERE ${GERADOS} < ?`,
  ).bind(orderId, SEM_CONTA, agora, expiresAt, SEM_CONTA, agora, limite).run();
  return (r?.meta?.changes ?? 0) === 1;
}

/** O hash de quem TEM vaga; `null` para os demais. */
export async function vagaDe(env, email) {
  const h = await emailHmac(env, email);
  return h && env.DB && await existe(env, SLOT + h) ? h : null;
}

/**
 * Reserva (idempotente) a vaga deste e-mail. `true` só quando o rookie exclusivo AINDA pode ser prometido: vaga
 * existente ou recém-criada com tentativa sobrando, ou rookie dela já desenhado e guardado (conta recriada recebe o
 * MESMO). Geração pela regra antiga (sem vaga) não vira promessa.
 */
export async function reservarVaga(env, request, email, saveId, provider) {
  const h = await emailHmac(env, email);
  if (!h || !env.DB) return false;
  if (await kvOrThrow(env).get(freeGenKey(saveId))) return await existe(env, SLOT + h);
  if (await existe(env, `freegen:${h}`) || await existe(env, `freegen:${saveId}`)) return false;
  if (await existe(env, freeTryRow(h, FREEGEN_MAX_TENTATIVAS))) return false;
  if (await existe(env, SLOT + h)) return true;
  if (!podeGanharVaga(email, provider)) return false; // antes da cota de IP: não gasta nada
  const limite = limiteDeVagas(env);
  if (!limite) return false;
  if (!(await takeIpQuota(env, request, 'freeSlot')).ok) return false;
  try {
    // Promete só com sobra (dono, 07/12/2026, opção b): gerados/em geração + reservas pendentes recentes < limite.
    // Uma instrução só (o D1 serializa escritas). Pendente = `freeslot:<h>` sem `freegen:<h>` há menos de 24 h.
    const agora = Date.now();
    const r = await env.DB.prepare(
      `INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) SELECT ?, ?, ?, NULL WHERE ${GERADOS} + (SELECT COUNT(*) FROM order_claims AS pendentes WHERE order_id >= 'freeslot:' AND order_id < 'freeslot;' AND pendentes.save_id = '${SEM_CONTA}' AND claimed_at > ? AND NOT EXISTS (SELECT 1 FROM order_claims g WHERE g.order_id = 'freegen:' || substr(pendentes.order_id, 10) AND (g.expires_at IS NULL OR g.expires_at > ?))) < ?`,
    ).bind(SLOT + h, SEM_CONTA, agora, SEM_CONTA, agora, agora - PROMESSA_MS, agora, limite).run();
    return (r?.meta?.changes ?? 0) === 1;
  } catch (err) {
    if (!ehViolacaoDeChave(err)) throw err;
    return true; // duas chamadas do mesmo e-mail: a outra criou
  }
}
