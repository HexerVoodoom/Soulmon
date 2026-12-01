/**
 * VAGA do rookie exclusivo grátis (dono, 30/11/2026; REGISTRO §P-ONB-SOUL-LINK).
 *
 * Limitada, 1x por e-mail, mesmo com a conta excluída. O limite vem SÓ do secret `FREE_ROOKIE_SLOTS` (nunca no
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
  const limite = Math.floor(Number(env.FREE_ROOKIE_SLOTS));
  if (!(limite > 0)) return false;
  if (!(await takeIpQuota(env, request, 'freeSlot')).ok) return false;
  try {
    // Uma instrução só: contagem e inserção não se separam (o D1 serializa escritas), então não estoura o limite.
    const r = await env.DB.prepare(
      'INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) SELECT ?, ?, ?, NULL WHERE (SELECT COUNT(*) FROM order_claims WHERE order_id >= ? AND order_id < ?) < ?',
    ).bind(SLOT + h, SEM_CONTA, Date.now(), SLOT, 'freeslot;', limite).run();
    return (r?.meta?.changes ?? 0) === 1;
  } catch (err) {
    if (!ehViolacaoDeChave(err)) throw err;
    return true; // duas chamadas do mesmo e-mail: a outra criou
  }
}
