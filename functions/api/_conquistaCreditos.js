// CRÉDITOS POR CONQUISTA (dono, 06/12/2026). Os Créditos são a moeda do dinheiro real; esta é a ÚNICA porta que os concede de graça
// por jogar, e por isso é estreita: o servidor decide TUDO (o cliente só manda a chave da conquista), a concessão é idempotente por
// chave (nunca duplica), o total vitalício é pequeno e fixo, e fica registrada à parte da compra (`ent.conquistas`, nunca em
// `orderDetails`: reembolso e Play Billing não a enxergam nem a desfazem).
//
// Quem abriu a conquista é decidido LENDO O SAVE GRAVADO (`defeatedElements`), nunca o corpo do pedido. O save é do cliente e, portanto,
// forjável: o teto total (`CONQUISTA_CREDITOS_TETO`) é o que limita o dano de quem forjar o dex.
import { kvOrThrow } from './_kv.js';
import { sanitizeDefeatedElements } from './_elementDex.js';
import { DRIVE_BASE, DRIVE_DUPLOS, DRIVE_TRIPLOS, DRIVE_QUADRUPLOS } from './_driveElements.js';
import { grantConquista, readEntitlement } from './_entitlements.js';

/** Degraus do Drive (S45): 1 simples, 2 duplos, 3 triplos, 4 todos. Só 1 e 2 pagam Créditos (3 e 4 pagam cosmético, noutro PR). */
export const DRIVE_DEGRAUS = [
  { n: 1, key: 'drive-1', ids: DRIVE_BASE, creditos: 10 },
  { n: 2, key: 'drive-2', ids: DRIVE_DUPLOS, creditos: 15 },
  { n: 3, key: 'drive-3', ids: DRIVE_TRIPLOS, creditos: 0 },
  { n: 4, key: 'drive-4', ids: [...DRIVE_BASE, ...DRIVE_DUPLOS, ...DRIVE_TRIPLOS, ...DRIVE_QUADRUPLOS], creditos: 0 },
];

/** O que as conquistas pagam, por chave. Fonte única do valor: o cliente nunca manda quantia. */
export const CONQUISTA_CREDITOS = Object.freeze(Object.fromEntries(DRIVE_DEGRAUS.filter(g => g.creditos > 0).map(g => [g.key, g.creditos])));
/** Total vitalício máximo de Créditos por conquista, por conta. Subir isto é decisão de economia do dono. */
export const CONQUISTA_CREDITOS_TETO = Object.values(CONQUISTA_CREDITOS).reduce((a, b) => a + b, 0);

const SAVE_MAX_CHARS = 1_500_000;

/** Degraus abertos (1..4) segundo a lista de elementos vencidos. */
export function driveDegrausAbertos(defeated) {
  const set = new Set(sanitizeDefeatedElements(defeated) ?? []);
  return DRIVE_DEGRAUS.filter(g => g.ids.every(id => set.has(id))).map(g => g.n);
}

async function lerDefeated(env, saveId) {
  const raw = await kvOrThrow(env).get(saveId);
  if (typeof raw === 'string' && raw.length > SAVE_MAX_CHARS) console.warn('conquista.save-too-big', { saveIdPrefix: String(saveId).slice(0, 8), chars: raw.length });
  if (typeof raw !== 'string' || raw.length > SAVE_MAX_CHARS) return undefined;
  try { return JSON.parse(raw)?.defeatedElements; } catch { return undefined; }
}

/**
 * Paga a conquista `key` se (e só se) o save gravado a abriu. Idempotente: a segunda chamada devolve `duplicate`.
 * @returns {Promise<{ ok: true, granted: boolean, duplicate?: boolean, amount: number, ent: object } | { ok: false, reason: string, status: number }>}
 */
export async function claimConquistaCreditos(env, saveId, key) {
  if (typeof key !== 'string' || !Object.hasOwn(CONQUISTA_CREDITOS, key)) return { ok: false, reason: 'unknown-key', status: 400 };
  const grau = DRIVE_DEGRAUS.find(g => g.key === key);
  // Já pago? Responde pelo `ent` (barato) sem ler o save inteiro.
  const pago = (await readEntitlement(env, saveId)).conquistas;
  if (Array.isArray(pago) && pago.some(r => r?.k === key)) return { ok: true, granted: false, duplicate: true, amount: 0, ent: await readEntitlement(env, saveId) };
  const abertos = driveDegrausAbertos(await lerDefeated(env, saveId));
  if (!grau || !abertos.includes(grau.n)) return { ok: false, reason: 'not-unlocked', status: 409 };
  const amount = CONQUISTA_CREDITOS[key];
  const r = await grantConquista(env, saveId, amount, key, CONQUISTA_CREDITOS_TETO);
  if (r.refused) return { ok: false, reason: r.refused, status: r.refused === 'deleted' ? 403 : 409 };
  return { ok: true, granted: r.granted, ...(r.duplicate ? { duplicate: true } : {}), amount: r.granted ? amount : 0, ent: r.ent };
}
