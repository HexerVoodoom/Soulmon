// Miniaturas das skins da Home (96 px de largura, derivadas das 10 artes de 02/12/2026). Fronteira de arte: `homeSkin.ts` fica puro.
const modulos = import.meta.glob('../assets/home-skins/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
export const HOME_SKIN_THUMBS: Record<string, string> = {};
for (const [caminho, url] of Object.entries(modulos)) {
  const m = /\/([a-z0-9-]+)\.webp$/.exec(caminho);
  if (m) HOME_SKIN_THUMBS[m[1]] = url;
}
