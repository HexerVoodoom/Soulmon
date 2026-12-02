// SKINS DE INTERFACE DA HOME (§P5-SKIN-HOME): COSMÉTICA. O servidor só garante a FORMA (id de catálogo fechado, lista sem repetição, com teto);
// quem vale é o cliente (`src/utils/homeSkin.ts`, paridade testada). Não confundir com a "pele" arte/minimal (`uiSkin.ts`) nem com a skin do widget V-Pet.
export const HOME_SKIN_IDS = ['rosa', 'win98', 'cobre', 'vitral', 'cristal-neon', 'floresta', 'pixel-retro', 'origami', 'pedra-runica', 'aquario', 'noite-estrelada', 'minimal'];
const SET = new Set(HOME_SKIN_IDS);
export const HOME_SKINS_MAX = HOME_SKIN_IDS.length;

/** O id, se é do catálogo; senão `null`. */
export const homeSkinIdOrNull = (v) => (typeof v === 'string' && SET.has(v) ? v : null);

/** Lista de posse: só ids do catálogo, sem repetição, até o teto. */
export function clampOwnedHomeSkins(v) {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x) => typeof x === 'string' && SET.has(x)))].slice(0, HOME_SKINS_MAX);
}
