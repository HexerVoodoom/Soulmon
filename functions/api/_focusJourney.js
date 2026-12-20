// A JORNADA DO FOCO no servidor (§247): espelho de `src/utils/focusJourney.ts` só no que paga (baús pela seed, relógio, loot, tetos).
// Paridade em `src/utils/focusJourney.parity.test.ts`. O desenho da trilha é só do cliente.
import { ESSENCE_COMBOS } from './_essenceCombos.js';

export const JOURNEY_KEYS = ['bancada', 'relampago', 'quadrantes', 'brejo', 'elo', 'pena'];
export const JOURNEY_MODES = { p15: { focusMin: 15, chests: 3 }, p25: { focusMin: 25, chests: 6 }, p50: { focusMin: 50, chests: 10 }, p90: { focusMin: 90, chests: 15 } };
export const SPECIAL_CHANCE = 0.4;
export const JOURNEY_ITEMS_DAILY_CAP = 28;
export const JOURNEY_ESSENCES_DAILY_CAP = 24;
export const JOURNEY_SESSION_ESSENCES_CAP = 8;
export const JOURNEY_SESSION_ITEMS_CAP = { p15: 3, p25: 6, p50: 10, p90: 15 };
export const ESSENCE_BY_ELEMENTS = {
  1: { common: 0.10, special: 1 }, 2: { common: 0.15, special: 1 }, 3: { common: 0.20, special: 2 }, 4: { common: 0.25, special: 2 },
};
export const JOURNEY_COMPLETIONS_REWARDED = 4;
/** Focos extras por dia (depois dos 4 recompensados) que ainda dão um item simples (§302). */
export const JOURNEY_EXTRA_COMPLETIONS = 3;
export const JOURNEY_MAX_PAUSES = 3;
export const JOURNEY_MAX_PAUSED_MS = 30 * 60_000;
export const ENV_ELEMENTS = {
  forest: ['planta', 'vida', 'vigor', 'ar'], shore: ['agua', 'eletricidade', 'som'], cavern: ['terra', 'fogo', 'sombra', 'morte'],
  garden: ['fada', 'luz', 'arcano'], workshop: ['industrial', 'marcial', 'vileza'], observatory: ['espaco', 'tempo', 'gravidade'],
};
/** Espelho de `ESSENCE_SIZE_ODDS`/`essenceCombos`/`pickEssence` (`src/utils/focusJourney.ts`); a tabela vem do catálogo. */
export const ESSENCE_SIZE_ODDS = [0.6, 0.25, 0.1, 0.05];
export const essenceCombos = (base) => [[base], ...(ESSENCE_COMBOS[base] ?? ['', '', '']).map(s => (s ? s.split(' ') : []))];
export function pickEssence(env, rng) {
  const a = ENV_ELEMENTS[env];
  const base = a[Math.min(a.length - 1, Math.floor(rng() * a.length))];
  const r = rng();
  let n = 0;
  for (let acc = ESSENCE_SIZE_ODDS[0]; n < 3 && r >= acc; acc += ESSENCE_SIZE_ODDS[++n]);
  const combos = essenceCombos(base);
  while (n > 0 && !combos[n].length) n--;
  const lista = combos[n];
  const q = rng();
  return lista[Math.min(lista.length - 1, Math.floor(q * lista.length))];
}
/** Espelho de `FOCUS_ENVIRONMENTS[].materials` (`src/utils/focusExpedition.ts`). */
export const ENV_MATERIALS = {
  forest: ['moss', 'laurel', 'down', 'fang'], shore: ['pebble', 'prism', 'essence', 'keepsake'], cavern: ['ore', 'spark', 'cipher', 'crest'],
  garden: ['moss', 'essence', 'page', 'prism'], workshop: ['gear', 'ink', 'spark', 'ribbon'], observatory: ['cipher', 'down', 'page', 'laurel'],
};
/** Espelho de `FOOD_BY_CATEGORY` (`src/constants/labels.ts`), na mesma ordem. */
export const JOURNEY_FOODS = ['🥩', '🥗', '🍎', '☕', '🧃', '🍚', '🍕', '🍭'];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function journeyChests(seed, mode) {
  const n = JOURNEY_MODES[mode].chests;
  const rng = mulberry(seed ^ 0x51ed);
  const out = [];
  for (let k = 0; k < n; k++) {
    const jitter = (rng() - 0.5) * (0.5 / n);
    const special = rng() < SPECIAL_CHANCE;
    const type = special ? JOURNEY_KEYS[Math.min(JOURNEY_KEYS.length - 1, Math.floor(rng() * JOURNEY_KEYS.length))] : 'common';
    out.push({ k, at: Math.round(((k + 0.5) / n + jitter) * 1e6) / 1e6, type });
  }
  return out;
}

export function focusElapsed(c, now) {
  const parado = Math.min(JOURNEY_MAX_PAUSED_MS, c.pausedMs + (c.pausedAt !== null ? Math.max(0, now - c.pausedAt) : 0));
  return Math.max(0, now - c.startAt - parado);
}
export function journeyProgress(c, now) {
  return Math.min(1, focusElapsed(c, now) / (JOURNEY_MODES[c.mode].focusMin * 60_000));
}

export const ESSENCE_SECOND_CHANCE = 0.6;
export function chestLoot(seed, chest, keys, env, elems = ENV_ELEMENTS[env].length, extra = true) {
  const tier = ESSENCE_BY_ELEMENTS[Math.max(1, Math.min(4, Math.floor(elems) || 1))];
  const rng = mulberry((seed ^ Math.imul(chest.k + 1, 0x9e3779b1)) >>> 0);
  const mats = ENV_MATERIALS[env];
  const pick = (a) => a[Math.min(a.length - 1, Math.floor(rng() * a.length))];
  const mat = () => ({ kind: 'material', id: pick(mats), qty: 1 });
  const food = () => ({ kind: 'food', id: pick(JOURNEY_FOODS), qty: 1 });
  const ess = (qty) => ({ kind: 'essence', id: pickEssence(env, rng), qty });
  const common = () => (rng() < tier.common ? [ess(1)] : [Math.floor(rng() * 5) < 4 ? mat() : food()]);
  const especial = (type) => {
    switch (type) {
      case 'bancada': return [food()];
      case 'relampago': return [mat()];
      case 'quadrantes': return [mat()];
      case 'brejo': return [ess(tier.special)];
      case 'elo': return [mat()];
      case 'pena': return [mat()];
      default: return common();
    }
  };
  const base = chest.type === 'common' || !keys.includes(chest.type) ? common() : especial(chest.type);
  if (!extra) return base;
  const bonus = [ess(1)];
  if (rng() < ESSENCE_SECOND_CHANCE) bonus.push(ess(1));
  return [...base, ...bonus];
}

export function completionLoot(seed, nth, env) {
  if (nth === 1) return chestLoot(seed, { k: 999, at: 1, type: 'common' }, [], env, undefined, false);
  if (nth <= JOURNEY_COMPLETIONS_REWARDED) {
    const rng = mulberry((seed ^ 0xc0ffee) >>> 0);
    return [{ kind: 'essence', id: pickEssence(env, rng), qty: 1 }, { kind: 'food', id: JOURNEY_FOODS[Math.min(JOURNEY_FOODS.length - 1, Math.floor(rng() * JOURNEY_FOODS.length))], qty: 1 }];
  }
  /* Ciclos extras do Pomodoro (§302): do 5º ao 7º foco do dia, UM item simples (baú comum), sem Bits; depois disso nada. */
  if (nth <= JOURNEY_COMPLETIONS_REWARDED + JOURNEY_EXTRA_COMPLETIONS) return chestLoot(seed, { k: 998, at: 1, type: 'common' }, [], env, undefined, false);
  return [];
}

export const emptyLedger = (day) => ({ day, items: 0, ess: 0, done: 0, claims: [] });

/** PISO do baú (dono, 02/12/2026): baú/conclusão NUNCA vem vazio. Passou do teto (ou o foco do dia não paga mais)? Vem 1 comida, FORA dos tetos. Determinístico. */
export function floorLoot(seed, k) {
  const n = JOURNEY_FOODS.length;
  return [{ kind: 'food', id: JOURNEY_FOODS[(((seed ^ Math.imul(k + 7, 0x9e3779b1)) >>> 0) % n)], qty: 1 }];
}

export function capLoot(ledger, claimId, items, essRun = 0) {
  if (ledger.claims.includes(claimId)) return { granted: [], ledger };
  let it = ledger.items;
  let ess = ledger.ess;
  const granted = [];
  for (const x of items) {
    if (x.kind === 'essence') { const q = Math.min(x.qty, JOURNEY_ESSENCES_DAILY_CAP - ess, JOURNEY_SESSION_ESSENCES_CAP - essRun); if (q > 0) { granted.push({ ...x, qty: q }); ess += q; essRun += q; } }
    else { const q = Math.min(x.qty, JOURNEY_ITEMS_DAILY_CAP - it); if (q > 0) { granted.push({ ...x, qty: q }); it += q; } }
  }
  return { granted, ledger: { ...ledger, items: it, ess, claims: [...ledger.claims, claimId].slice(-80) } };
}
