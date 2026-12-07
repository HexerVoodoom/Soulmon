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
