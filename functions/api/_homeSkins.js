// SKINS DE INTERFACE DA HOME (§P5-SKIN-HOME): COSMÉTICA. O servidor só garante a FORMA (id no formato, lista sem repetição, com teto), como as molduras
// de avatar: skin nova entra só no catálogo do cliente (`src/utils/homeSkin.ts`), sem mexer aqui. Não confundir com a "pele" arte/minimal (`uiSkin.ts`)
// nem com a skin do widget V-Pet.
export const HOME_SKIN_ID_RE = /^[a-z0-9][a-z0-9-]{1,31}$/;
/** Teto da lista de posse (folga larga para o catálogo crescer). */
export const HOME_SKINS_MAX = 64;

/** O id, se tem o formato de uma skin; senão `null`. */
export const homeSkinIdOrNull = (v) => (typeof v === 'string' && HOME_SKIN_ID_RE.test(v) ? v : null);

/** Lista de posse: só ids no formato, sem repetição, até o teto. */
export function clampOwnedHomeSkins(v) {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x) => homeSkinIdOrNull(x) !== null))].slice(0, HOME_SKINS_MAX);
}
