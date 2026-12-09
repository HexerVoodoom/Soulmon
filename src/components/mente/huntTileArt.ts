/**
 * HUNT: PONTO ÚNICO de troca da arte dos tiles. Contrato: webp 200×128 (25:16), topo plano, fundo transparente, em
 * `src/assets/soulmon/minigames/hunt/<nome>.webp`. Enquanto o arquivo não existe, `RedilGame` desenha o placeholder em SVG.
 * Nomes: tile-ativo, tile-inativo, tile-bloqueio (marca de cabo de cobre por cima do inativo), tile-superativo, tile-faltante,
 * tile-destaque (toque), tile-saida (overlay da borda). Basta soltar o arquivo na pasta: nada mais muda.
 */
export type HuntTile = 'ativo' | 'inativo' | 'bloqueio' | 'superativo' | 'faltante' | 'destaque' | 'saida';
export const HUNT_TILE_RATIO = 25 / 16;
const ART = import.meta.glob('../../assets/soulmon/minigames/hunt/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const huntTileArt = (t: HuntTile): string | undefined => ART[`../../assets/soulmon/minigames/hunt/tile-${t}.webp`];
