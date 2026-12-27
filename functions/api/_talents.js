/**
 * Espelho de `src/utils/talents.ts`, so a parte que o SERVIDOR usa: validar o vetor `talentPicks` do save e dar o valor de cada talento.
 * Pages Functions nao importam de `src/`: o catalogo e copiado e travado por `talents.parity.test.js`.
 * Malformado e DESCARTADO (`[]`); so violar pre-requisito poda (sanitize); o servidor nunca confia no cliente.
 */

import { bondLevelFor } from './_bond.js';
import { kvOrThrow } from './_kv.js';

export const TALENT_POINTS_MAX = 48;

/** @param {string} id @param {number} [rank] */
const req = (id, rank = 1) => ({ id, rank });

/**
 * id -> grau maximo e efeito (`perRank` x grau).
 * @type {Readonly<Record<string, { maxRank: number, kind: string, perRank: number, requires?: readonly { id: string, rank: number }[], requiresAny?: readonly { id: string, rank: number }[] }>>}
 */
export const PICKABLE = {
  'com-ataque': { maxRank: 2, kind: 'atk', perRank: 0.005 },
  'com-defesa': { maxRank: 2, kind: 'def', perRank: 0.005, requires: [req('com-ataque')] },
  'com-veloc': { maxRank: 2, kind: 'spd', perRank: 0.005, requires: [req('com-ataque')] },
  'com-energia': { maxRank: 3, kind: 'startEnergy', perRank: 3, requires: [req('com-veloc')] },
  'com-cura': { maxRank: 3, kind: 'healBoost', perRank: 0.005, requires: [req('com-defesa')] },
  'com-resist': { maxRank: 3, kind: 'dotResist', perRank: 0.06, requiresAny: [req('com-defesa', 2), req('com-veloc', 2)] },
  'com-escudo': { maxRank: 1, kind: 'startShield', perRank: 0.01, requires: [req('com-cura'), req('com-resist')] },
  'tar-xp': { maxRank: 2, kind: 'taskXp', perRank: 0.1 },
  'tar-bits': { maxRank: 3, kind: 'dayBits', perRank: 5, requires: [req('tar-xp')] },
  'tar-presente': { maxRank: 3, kind: 'giftBits', perRank: 2, requires: [req('tar-xp')] },
  'tar-energia': { maxRank: 3, kind: 'energyRegen', perRank: 0.04, requires: [req('tar-bits')] },
  'tar-seiva': { maxRank: 2, kind: 'clanSap', perRank: 1, requires: [req('tar-presente')] },
  'tar-honra': { maxRank: 1, kind: 'honorLoss', perRank: 1, requiresAny: [req('tar-energia'), req('tar-seiva')] },
  'tar-dia': { maxRank: 2, kind: 'dayXp', perRank: 5, requires: [req('tar-honra')] },
  'sor-desconto': { maxRank: 3, kind: 'bitsDiscount', perRank: 0.04 },
  'sor-coracao': { maxRank: 1, kind: 'heartChance', perRank: 0.03, requires: [req('sor-desconto')] },
  'sor-essencia': { maxRank: 3, kind: 'essence', perRank: 1, requires: [req('sor-desconto')] },
  'sor-chefe': { maxRank: 3, kind: 'bossChance', perRank: 0.01, requires: [req('sor-coracao')] },
  'sor-material': { maxRank: 2, kind: 'dailyMaterial', perRank: 1, requires: [req('sor-essencia')] },
  'sor-teto': { maxRank: 3, kind: 'riftBitsCap', perRank: 10, requiresAny: [req('sor-chefe'), req('sor-material')] },
  'sor-tesouro': { maxRank: 1, kind: 'heartCap', perRank: 1, requires: [req('sor-teto'), req('sor-coracao')] },
};

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** @param {unknown} bondLevel */
export function talentPointsFor(bondLevel) {
  const lvl = typeof bondLevel === 'number' && Number.isFinite(bondLevel) ? Math.max(1, Math.floor(bondLevel)) : 1;
  return Math.min(TALENT_POINTS_MAX, lvl);
}

/** @param {{ id: string, rank: number }} r @param {Record<string, number>} ranks */
const reqOk = (r, ranks) => (ranks[r.id] ?? 0) >= r.rank;

/**
 * Pre-requisitos do no atendidos? `requires` = TODOS; `requiresAny` = pelo menos UM (espelha `prereqsMet`).
 * @param {string} id @param {Record<string, number>} ranks
 */
function prereqsMet(id, ranks) {
  const n = PICKABLE[id];
  if (n.requires && !n.requires.every((r) => reqOk(r, ranks))) return false;
  if (n.requiresAny && !n.requiresAny.some((r) => reqOk(r, ranks))) return false;
  return true;
}

/** Dados bem formados (ids pegaveis, grau maximo, pontos do Vinculo), sem olhar pre-requisito. @param {unknown} raw @param {unknown} bondLevel @returns {raw is string[]} */
function isWellFormed(raw, bondLevel) {
  if (!Array.isArray(raw)) return false;
  if (raw.length > talentPointsFor(bondLevel)) return false;
  /** @type {Record<string, number>} */
  const counts = Object.create(null);
  for (const id of raw) {
    if (typeof id !== 'string' || !has(PICKABLE, id)) return false;
    counts[id] = (counts[id] ?? 0) + 1;
    if (counts[id] > PICKABLE[id].maxRank) return false;
  }
  return true;
}

/**
 * Reproduz a compra na ordem em que os pre-requisitos vao sendo atendidos (ponto fixo): o que cabe e o que sobra.
 * @param {string[]} picks
 */
function replay(picks) {
  /** @type {string[]} */ const kept = [];
  /** @type {Record<string, number>} */ const ranks = Object.create(null);
  let rest = [...picks];
  for (let moved = true; moved && rest.length > 0;) {
    moved = false;
    /** @type {string[]} */ const next = [];
    for (const id of rest) {
      if (prereqsMet(id, ranks)) { kept.push(id); ranks[id] = (ranks[id] ?? 0) + 1; moved = true; } else next.push(id);
    }
    rest = next;
  }
  return { kept, dropped: rest };
}

/** Vetor VALIDO: bem formado E com todos os pre-requisitos atendidos (§2.37). @param {unknown} raw @param {unknown} bondLevel @returns {raw is string[]} */
export function isValidPicks(raw, bondLevel) {
  return isWellFormed(raw, bondLevel) && replay(raw).dropped.length === 0;
}

/**
 * Malformado (id inventado, grau/pontos a mais, tipo errado) e DESCARTADO (`[]`), nunca corrigido. Quem so viola PRE-REQUISITO
 * (save de antes da arvore com ramos) fica com os graus que se conseguem comprar e perde os outros (os pontos voltam, sem cobrar respec).
 * @param {unknown} rawIn @param {unknown} bondLevel @returns {string[]}
 */
export function sanitizeTalentPicks(rawIn, bondLevel) {
  // No aposentado (a arvore de antes de 27/12/2026): o ponto volta, o resto do vetor fica.
  const raw = Array.isArray(rawIn) ? rawIn.filter((id) => !(typeof id === 'string' && /^tal-(pvp|pve|com)-0\d$/.test(id))) : rawIn;
  if (!isWellFormed(raw, bondLevel)) return [];
  const { kept, dropped } = replay(raw);
  return dropped.length === 0 ? [...raw] : kept;
}

/**
 * O valor do talento `kind`: `perRank` x grau. Vetor invalido para o Vinculo = 0. @param {unknown} picks @param {unknown} bondLevel @param {string} kind
 */
export function talentValue(picks, bondLevel, kind) {
  if (!isValidPicks(picks, bondLevel)) return 0;
  const hit = Object.entries(PICKABLE).find(([, n]) => n.kind === kind);
  return hit ? hit[1].perRank * picks.filter((id) => id === hit[0]).length : 0;
}

/** O mesmo, lido do save. @param {{ talentPicks?: unknown, totalXP?: unknown } | null | undefined} state @param {string} kind */
export const talentOf = (state, kind) => talentValue(state?.talentPicks, bondLevelFor(state?.totalXP), kind);

/**
 * A parcela do talento em cada canal de combate (fracoes). Quem soma e corta nos 5% e `combinedAttrBonus` (`_combate.js`).
 * @param {unknown} picks @param {unknown} bondLevel @returns {{ atk: number, def: number, spd: number }}
 */
export const talentAttrBonus = (picks, bondLevel) => ({
  atk: talentValue(picks, bondLevel, 'atk'), def: talentValue(picks, bondLevel, 'def'), spd: talentValue(picks, bondLevel, 'spd'),
});

/**
 * O valor de um talento da conta `saveId`, lido do save na KV. Save ausente ou ilegivel = 0 (o talento nunca derruba a acao).
 * @param {{ SOULMON_SAVES?: KVNamespace, DIGIAPP_SAVES?: KVNamespace }} env @param {string} saveId @param {string} kind
 */
export async function talentoDe(env, saveId, kind) {
  try { return talentOf(JSON.parse((await kvOrThrow(env).get(saveId)) ?? 'null'), kind); } catch { return 0; }
}
