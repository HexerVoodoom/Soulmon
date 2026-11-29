/** Forma segura de `areaIntrosSeen` (espelho de src/utils/areaIntro.ts › sanitizeAreaIntrosSeen). */
export const AREA_IDS = ['mercado', 'jogos', 'arena', 'exploracao', 'forja', 'laboratorio', 'hall'];

export function sanitizeAreaIntrosSeen(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((x) => typeof x === 'string' && AREA_IDS.includes(x)))];
}
