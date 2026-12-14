// Lê um CSS e devolve o texto com os tokens --sv-* expandidos de volta para url(...),
// para os guards de contrato continuarem enxergando a arte de cada regra.
import { readFileSync } from 'node:fs';

export function expandirTokens(css: string): string {
  const ini = css.indexOf('/* sv:tokens:inicio');
  const fim = css.indexOf('/* sv:tokens:fim */');
  if (ini < 0 || fim < 0) return css;
  const bloco = css.slice(ini, fim);
  const raiz = bloco.split('html[data-servidor')[0];
  const mapa = new Map<string, string>();
  for (const m of raiz.matchAll(/(--sv-[\w-]+):\s*(url\([^)]*\));/g)) mapa.set(m[1], m[2]);
  return css.slice(0, ini).replace(/var\((--sv-[\w-]+)\)/g, (t, n) => mapa.get(n) ?? t);
}

export const lerCss = (caminho: string): string => expandirTokens(readFileSync(caminho, 'utf8'));
