/**
 * Conquistas pagas (30/10/2026): espelho de `sanitizeConquistasPagas` (`src/utils/achievements.ts`; paridade em `conquistas.parity.test.js`).
 * Lista fechada de ids, sem repetir. Os Pontos de Conquista NÃO são gravados (derivados no cliente). Nunca recusa o save.
 */
import { sanitizeDefeatedElements } from './_elementDex.js';

export const ACHIEVEMENT_IDS = [
  'perfect-day', 'habit-7', 'habit-21', 'habit-66', 'first-evolution', 'mega-form', 'dungeon-10', 'tournament-champion', 'dias-completos-30',
  'dex-base-all', 'dex-fused-25', 'dex-fused-50', 'dex-fused-100', 'dex-fused-all', 'dex-all',
  'rift-depth', 'rift-kills', 'forms', 'puzzles', 'fair-regular', 'clan-shop', 'focus-prep', 'rest-nights',
];

/** As de 20/12/2026: pagas em `conquistasExtrasPagas` (os 3 niveis juntos), porque app e servidor antigos apagam id desconhecido das outras listas. */
export const CONQUISTAS_EXTRAS = [
  'wild-drive', 'dreams', 'rank-climb', 'soul-barrage', 'obstacle-run', 'rps-wins', 'dungeon-floors', 'soulsmith', 'bond-level', 'boss-shards', 'hex-collector', 'decorator', 'tournament-regular',
];

/** Pontos de Conquista por NIVEL aberto. Fonte unica (o app importa daqui). */
export const ACHIEVEMENT_POINTS = {
  'perfect-day': 5, 'habit-7': 5, 'first-evolution': 10, 'habit-21': 10, 'dungeon-10': 15,
  'habit-66': 25, 'mega-form': 25, 'dias-completos-30': 25, 'tournament-champion': 30,
  'dex-base-all': 20, 'dex-fused-25': 15, 'dex-fused-50': 25, 'dex-fused-100': 40, 'dex-fused-all': 80, 'dex-all': 100,
  'rift-depth': 30, 'rift-kills': 25, 'forms': 20, 'puzzles': 20, 'fair-regular': 15, 'clan-shop': 15, 'focus-prep': 15, 'rest-nights': 15,
  'wild-drive': 25, 'dreams': 20, 'rank-climb': 30, 'soul-barrage': 20, 'obstacle-run': 15, 'rps-wins': 15, 'dungeon-floors': 25, 'soulsmith': 25, 'bond-level': 25, 'boss-shards': 20, 'hex-collector': 15, 'decorator': 15, 'tournament-regular': 20,
};
/** Marcos da conquista "Pontos de Conquista" (dono, 22/12/2026): 100, 300, 600, 1000, 1500... o intervalo cresce 100 a cada um. */
export const marcoDePontos = (n) => 50 * n * (n + 1);
/** As recompensas alternam: marco impar da frasco, par da Bits (`conquistaCosmeticos.ts`). */
export const marcoDaFrasco = (n) => n % 2 === 1;
/** Quantos marcos `pontos` ja alcancou. @param {number} pontos */
export const marcosAlcancados = (pontos) => { let n = 0; while (pontos >= marcoDePontos(n + 1)) n++; return n; };

/** @param {unknown} raw */
export function sanitizeConquistasPagas(raw) {
  if (!Array.isArray(raw)) return undefined;
  return ACHIEVEMENT_IDS.filter((id) => raw.includes(id));
}

// Níveis 2 e 3 (§P5-CONQUISTAS-3N): o app importa estes três daqui (fonte única). Os pagos ficam FORA de `conquistasPagas`,
// que o app antigo sanitiza e apagaria os ids com `@`.
const ehObjeto = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const inteiro = (v) => (Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), 1e6) : 0);

/** @param {unknown} raw */
export function sanitizeConquistasNiveisPagas(raw) {
  if (!Array.isArray(raw)) return undefined;
  return ACHIEVEMENT_IDS.flatMap((id) => [`${id}@2`, `${id}@3`]).filter((k) => raw.includes(k));
}

/** @param {unknown} raw */
export function sanitizeConquistasExtrasPagas(raw) {
  if (!Array.isArray(raw)) return undefined;
  return CONQUISTAS_EXTRAS.flatMap((id) => [id, `${id}@2`, `${id}@3`]).filter((k) => raw.includes(k));
}

/** Pontos do que o save ja registrou como PAGO nas tres listas. So cresce: o reset geral nao mexe nelas. @param {any} s */
export function pontosPagos(s) {
  const chaves = [...(sanitizeConquistasPagas(s?.conquistasPagas) ?? []), ...(sanitizeConquistasNiveisPagas(s?.conquistasNiveisPagas) ?? []), ...(sanitizeConquistasExtrasPagas(s?.conquistasExtrasPagas) ?? [])];
  return chaves.reduce((n, k) => n + ACHIEVEMENT_POINTS[k.split('@')[0]], 0);
}

/** A foto do reset geral (`_resetGeral.js`). @param {any} raw */
export function sanitizeConquistaBase(raw) {
  if (!ehObjeto(raw)) return undefined;
  const habitos = Object.entries(ehObjeto(raw.habitos) ? raw.habitos : {}).slice(0, 500);
  return {
    diasCompletos: inteiro(raw.diasCompletos),
    fendas: inteiro(raw.fendas),
    formas: (Array.isArray(raw.formas) ? raw.formas : []).filter((f) => typeof f === 'string').slice(0, 100),
    campeoes: inteiro(raw.campeoes),
    habitos: Object.fromEntries(habitos.map(([id, n]) => [id, inteiro(n)])),
  };
}

/** O que só dá para contar na hora: evoluções, chegadas à mega e elementos vencidos desde o reset. @param {any} raw */
export function sanitizeConquistaContagem(raw) {
  if (!ehObjeto(raw)) return undefined;
  return { evolucoes: inteiro(raw.evolucoes), megas: inteiro(raw.megas), elementos: sanitizeDefeatedElements(raw.elementos) ?? [] };
}
