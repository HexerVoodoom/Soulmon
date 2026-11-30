/**
 * LOADING SAZONAL (dono, 29/11/2026): a arte das telas de carregamento troca por MÊS, na MESMA virada UTC da temporada
 * da Arena (`arenaSeasonKey`). Nomes em `assets/brand/sazonal/`: `loading-MM.webp` (abertura) e `loading-dicas-MM.webp`
 * (fundo das dicas, 720x1280, área de texto entre 22% e 70% da altura). Mês sem arte = indefinido; quem desenha cai no
 * quadro da marca. Arte nova entra só soltando o arquivo na pasta.
 */
import { arenaSeasonKey } from './arenaLadder';

export interface ArteDoMes { abertura?: string; dicas?: string }

export function indexarArtes(arquivos: Record<string, string>): Record<string, ArteDoMes> {
  const mapa: Record<string, ArteDoMes> = {};
  for (const [caminho, url] of Object.entries(arquivos)) {
    const m = /loading(-dicas)?-(\d{2})\.webp$/.exec(caminho);
    if (m) (mapa[m[2]] ??= {})[m[1] ? 'dicas' : 'abertura'] = url;
  }
  return mapa;
}

export const ARTES_SAZONAIS = indexarArtes(
  import.meta.glob('../assets/brand/sazonal/loading-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>,
);

export const mesDaTemporada = (agora: Date | number = Date.now()): string => arenaSeasonKey(agora).slice(5, 7);

/** ESTREIA (dono, 29/11/2026): o Natal entra já na publicação. Chave "AAAA-MM": vale só para aquele mês daquele ano. */
const ESTREIA: Record<string, string> = { '2026-11': '12' };

export function arteDoMes(agora: Date | number = Date.now(), mapa: Record<string, ArteDoMes> = ARTES_SAZONAIS): ArteDoMes {
  const a = mapa[ESTREIA[arenaSeasonKey(agora)] ?? mesDaTemporada(agora)];
  return { abertura: a?.abertura, dicas: a?.dicas };
}

/**
 * Pede as artes do mês enquanto há rede (durante o vídeo): o service worker guarda `/assets/` com hash, então a tela
 * de dicas de um combate offline depois já tem o fundo. Não é precache do SW (o nome tem hash). Falha em silêncio.
 */
export function aquecerArtesDoMes(): void {
  if (typeof Image === 'undefined') return;
  for (const url of Object.values(arteDoMes())) if (url) new Image().src = url;
}
