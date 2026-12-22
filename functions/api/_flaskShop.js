/**
 * FRASCO DE ALMA (30/11/2026, dono) — dono único do PREÇO e do PRESENTE no servidor. Espelho: `src/utils/potionCosts.ts`.
 * Créditos são dinheiro real: preço e quantidade nunca vêm do cliente. Limite honesto: o frasco em si mora no save (`foodInventory`).
 */
import { kvOrThrow } from './_kv.js';
import { readEntitlement, writeEntitlement, comTravaDoEnt, isMemberActive } from './_entitlements.js';
import { marcoDaFrasco, marcosAlcancados, pontosPagos } from './_conquistas.js';

export const FLASK_PRICE = 60;
export const FLASK_GIFT = 3;

/**
 * Presente único por conta, gravado no `ent:` (apagar o save não repete). Repetir o MESMO `opId` (resposta perdida) responde igual;
 * outro `opId` depois disso é `already`.
 * @returns {Promise<{ ok: boolean, reason?: string, qty?: number }>}
 */
export async function claimFlaskGift(env, saveId, opId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.flaskGiftOp) return ent.flaskGiftOp === opId ? { ok: true, qty: FLASK_GIFT } : { ok: false, reason: 'already' };
    ent.flaskGiftOp = opId;
    await writeEntitlement(env, saveId, ent);
    return { ok: true, qty: FLASK_GIFT };
  });
}

/*
 * FRASCOS POR PONTOS E POR ASSINATURA (dono, 20/12/2026): 1 nos marcos impares de Pontos de Conquista (`marcoDePontos`; retroativo) e 1 por mes de assinatura ativa.
 *
 * O que foi CONCEDIDO mora no `ent:` (`ent.frascos = { pts, meses }`): `pts` e o maior numero de marcos ja visto (antes de 22/12/2026: centenas; as marcas ja entregues contam, entao nada se repete), `meses` os meses UTC em
 * que a pessoa, assinante, pediu. O que foi ENTREGUE mora no save, uma marca por frasco em `grants` (`frasco_pts_7`, `frasco_mes_2026-12`),
 * gravada pelo app JUNTO com o frasco. Por isso nao ha `opId`: resposta perdida se repete e o save so aceita cada marca uma vez; dois
 * aparelhos se acertam no 409 do save. `save.js` nunca deixa uma marca gravada sumir, entao apagar ou reiniciar o save nao reabre nada.
 * Limite honesto: os pontos vem do save, que o cliente escreve; o teto vitalicio e o total de pontos que existe.
 */
export const FRASCO_PREFIXO = 'frasco_';
export const chaveFrascoPontos = (n) => `${FRASCO_PREFIXO}pts_${n}`;
export const chaveFrascoMes = (mes) => `${FRASCO_PREFIXO}mes_${mes}`;
/** Mes do servidor, em UTC. @param {number} agora */
export const mesUtc = (agora) => new Date(agora).toISOString().slice(0, 7);
const MESES_GUARDADOS = 24;

/**
 * @returns {Promise<{ ok: true, novos: string[], entregues: string[] } | { ok: false, reason: 'no-save' }>}
 */
export async function claimFrascos(env, saveId, agora = Date.now(), betaFull = false) {
  const bruto = await kvOrThrow(env).get(saveId);
  let save;
  try { save = typeof bruto === 'string' ? JSON.parse(bruto) : undefined; } catch { save = undefined; }
  if (!save || typeof save !== 'object') return { ok: false, reason: 'no-save' };
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    const antes = ent.frascos ?? {};
    const pts = Math.max(Number(antes.pts) || 0, marcosAlcancados(pontosPagos(save)));
    const jaMeses = Array.isArray(antes.meses) ? antes.meses : [];
    const mes = mesUtc(agora);
    const ganhaMes = (betaFull || isMemberActive(ent, agora)) && !jaMeses.includes(mes);
    const meses = ganhaMes ? [...jaMeses, mes].slice(-MESES_GUARDADOS) : jaMeses;
    // `legado`: centenas concedidas na regra antiga (todas dao frasco); dali em diante so os marcos impares.
    const legado = antes.v === 2 ? Number(antes.legado) || 0 : Number(antes.pts) || 0;
    if (ganhaMes || pts !== (Number(antes.pts) || 0)) {
      ent.frascos = { ...antes, v: 2, legado, pts, meses };
      await writeEntitlement(env, saveId, ent);
    }
    const gastos = new Set([
      ...Array.from({ length: Number(antes.gastoPts) || 0 }, (_, i) => chaveFrascoPontos(i + 1)),
      ...(Array.isArray(antes.gastoMeses) ? antes.gastoMeses : []).map(chaveFrascoMes),
    ]);
    const marcos = Array.from({ length: pts }, (_, i) => i + 1).filter((n) => n <= legado || marcoDaFrasco(n));
    const todas = [...marcos.map(chaveFrascoPontos), ...meses.map(chaveFrascoMes)];
    const entregue = (k) => gastos.has(k) || save.grants?.[k] === true;
    return { ok: true, novos: todas.filter((k) => !entregue(k)), entregues: todas.filter(entregue) };
  });
}

/** Marcas de frasco ja gravadas que o save novo esqueceu (conta reiniciada, copia antiga). @param {any} gravado @param {any} novo */
export function manterMarcasDeFrasco(gravado, novo) {
  const faltam = Object.keys(gravado?.grants ?? {}).filter((k) => (k.startsWith(FRASCO_PREFIXO) || k.startsWith('pontos_bits_')) && gravado.grants[k] === true && novo.grants?.[k] !== true);
  if (faltam.length) novo.grants = { ...(novo.grants ?? {}), ...Object.fromEntries(faltam.map((k) => [k, true])) };
}

/** O que sobra no residuo da conta excluida: tudo o que ja foi concedido conta como gasto. @param {any} ent */
export const frascosDaContaExcluida = (ent) => (ent?.frascos
  ? { frascos: { v: ent.frascos.v, legado: ent.frascos.legado, pts: ent.frascos.pts, meses: ent.frascos.meses, gastoPts: ent.frascos.pts, gastoMeses: ent.frascos.meses } } : {});
