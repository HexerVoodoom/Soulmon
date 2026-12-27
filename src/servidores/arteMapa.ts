/** Fundos do mapa e das áreas por servidor. O servidor vem do `data-servidor` do <html>, que o app já põe a partir da skin equipada. */
const nome = (caminho: string) => caminho.replace(/^.*\/(?:cc-)?/, '').replace(/\.\w+$/, '');
const originais = import.meta.glob(['../assets/soulmon/areas/bg-*.png', '../assets/soulmon/mapa/bg-*.png'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const cottonCandy = import.meta.glob('../assets/servidores/cotton-candy/mapa/cc-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const PROPRIA = new Map(Object.entries(cottonCandy).map(([k, url]) => [nome(k), url]));
const POR_ORIGINAL = new Map(Object.entries(originais).map(([k, url]) => [url, PROPRIA.get(nome(k))]));

/** URL do fundo no servidor atual; sem arte própria = o original (Soul Flame). */
export function fundoDoServidor(original: string): string {
  const servidor = typeof document === 'undefined' ? undefined : document.documentElement.dataset.servidor;
  return (servidor === 'cotton-candy' && POR_ORIGINAL.get(original)) || original;
}
