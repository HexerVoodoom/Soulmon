/**
 * Geração GRÁTIS do rookie por e-mail (Onboarding Velado D6/D20; plano §5/§12).
 *
 * Chave `freeGen:<saveId>` (saveId já é hash de e-mail, nada pessoal). NUNCA é apagada com a conta
 * (a exclusão não toca neste prefixo): apagar e recriar devolve o MESMO sprite e não dá outra geração.
 * Idempotente: a 2ª chamada devolve a mesma imagem. Sem imagem do BB como referência (D20).
 *
 * Falha do provedor não gasta a vaga, mas cada chamada a ele conta: no máximo `FREEGEN_MAX_TENTATIVAS` (linhas
 * permanentes `freetry:<HMAC>:<n>`). Recusa ANTES do provedor (`semTentativa`: cota, teto, lock) não conta.
 *
 * UMA geração por conta: antes de chamar o provedor, reserva a linha `freegen:<HMAC do e-mail>` em `order_claims`
 * (PRIMARY KEY do D1 = atômico; a KV não é). Falha devolve a reserva; sucesso a torna permanente.
 */
import { ehViolacaoDeChave } from './_entitlements.js';
import { kvOrThrow } from './_kv.js';
import { CRIADOR, SEM_CONTA, inserirSeHaVaga, limiteDeVagas } from './_freeSlot.js';

export const FREEGEN_PREFIX = 'freeGen:';
export const freeGenKey = saveId => `${FREEGEN_PREFIX}${saveId}`;
/** Reserva órfã (worker morto no meio) vence sozinha. Folga sobre o poll do provedor (~80 s, duas tentativas). */
export const FREEGEN_LEASE_MS = 10 * 60_000;

export const FREEGEN_MAX_TENTATIVAS = 3;
export const freeTryRow = (chave, n) => `freetry:${chave}:${n}`;

const FALLBACK = /** @type {const} */ ({ image: null, fallback: true });

/** Devolve `{ soltar, fixar }` ou `null` (já reservada). Sem D1 não há trava atômica: recusa (a rota gasta dinheiro). */
async function reservar(env, chave, dono) {
  if (!env.DB) { console.error('free-rookie: sem D1, geração recusada'); return null; }
  const row = `freegen:${chave}`;
  const agora = Date.now();
  await env.DB.prepare('DELETE FROM order_claims WHERE order_id = ? AND expires_at IS NOT NULL AND expires_at <= ?').bind(row, agora).run();
  try {
    // Vaga de código de criador (D-102): gera fora do teto do brinde, com o dono `CRIADOR` (o teto só conta `SEM_CONTA`).
    const deCriador = dono === SEM_CONTA
      && (await env.DB.prepare('SELECT save_id FROM order_claims WHERE order_id = ?').bind(`freeslot:${chave}`).first())?.save_id === CRIADOR;
    if (deCriador || dono !== SEM_CONTA) {
      await env.DB.prepare('INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) VALUES (?, ?, ?, ?)')
        .bind(row, deCriador ? CRIADOR : dono, agora, agora + FREEGEN_LEASE_MS).run();
    } else if (!(await inserirSeHaVaga(env, row, agora + FREEGEN_LEASE_MS, limiteDeVagas(env)))) {
      return null; // brinde esgotado: os N primeiros rookies já foram gerados (ou estão sendo)
    }
  } catch (err) {
    if (!ehViolacaoDeChave(err)) throw err;
    return null;
  }
  return {
    soltar: () => env.DB.prepare('DELETE FROM order_claims WHERE order_id = ?').bind(row).run(),
    fixar: () => env.DB.prepare('UPDATE order_claims SET expires_at = ? WHERE order_id = ?').bind(null, row).run(),
  };
}

/** Ocupa a próxima tentativa livre (PRIMARY KEY = atômico). Devolve `{ devolver }` ou `null` (esgotadas). */
async function tentativa(env, chave, dono) {
  for (let n = 1; n <= FREEGEN_MAX_TENTATIVAS; n++) {
    const row = freeTryRow(chave, n);
    try {
      await env.DB.prepare('INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) VALUES (?, ?, ?, ?)')
        .bind(row, dono, Date.now(), null).run();
    } catch (err) {
      if (!ehViolacaoDeChave(err)) throw err;
      continue;
    }
    return { devolver: () => env.DB.prepare('DELETE FROM order_claims WHERE order_id = ?').bind(row).run() };
  }
  return null;
}

/**
 * @param {object} env  KV (`kvOrThrow`) + D1 (`DB`)
 * @param {string} saveId
 * @param {() => Promise<{image?: string, provider?: string, semTentativa?: boolean} | null>} generate gera SEM referência; null/lança = falhou
 * @param {string} [hash] HMAC do e-mail (`_freeSlot.js`): a geração vale 1x por e-mail, mesmo com a conta excluída
 * @returns {Promise<{image: string, cached: boolean} | {image: null, fallback: true}>}
 */
export async function freeRookie(env, saveId, generate, hash) {
  const store = kvOrThrow(env);
  const k = freeGenKey(saveId);
  const pronta = async () => {
    const raw = await store.get(k);
    if (!raw) return null;
    try { const g = JSON.parse(raw); return g?.image ? { image: g.image, cached: true } : null; } catch { return null; }
  };
  const antes = await pronta();
  if (antes) return antes;
  const reserva = await reservar(env, hash ?? saveId, hash ? SEM_CONTA : saveId);
  if (!reserva) return (await pronta()) ?? FALLBACK; // outra chamada está gerando (ou já gerou)
  let entregue = false;
  try {
    const vez = await tentativa(env, hash ?? saveId, hash ? SEM_CONTA : saveId);
    if (!vez) return FALLBACK;
    let r = null;
    try { r = await generate(); } catch { r = null; }
    if (r?.semTentativa) await vez.devolver();
    if (!r?.image) return FALLBACK; // cliente usa o inicial pronto; nada gravado, tenta de novo depois
    await store.put(k, JSON.stringify({ image: r.image, provider: r.provider ?? null, at: Date.now() })); // sem TTL
    entregue = true;
    try { await reserva.fixar(); } catch (err) { console.error('free-rookie: reserva não fixada', err?.message); }
    return { image: r.image, cached: false };
  } finally {
    if (!entregue) {
      try { await reserva.soltar(); } catch (err) { console.error('free-rookie: reserva não devolvida (vence sozinha)', err?.message); }
    }
  }
}
