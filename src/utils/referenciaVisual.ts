/**
 * REFERÊNCIA VISUAL de um redesenho: a arte da forma ANTERIOR à que vai ser desenhada de novo (nunca a própria, senão o
 * provedor copia o desenho que a pessoa quer trocar). Vale para "Gerar de novo" e "Tentar de novo". Função pura.
 */
import { getStageLevel } from '../types/progression';
import { getPreviousForm } from './dailyReset';
import { baseFormOfKey, chaveDaFormaEquipada, type FormaAltEquipada, type FormasAlt } from './formasAlternativas';
import { displaySprite, type SpriteLibrary } from './spriteLibrary';

export interface Linhagem {
  /** Galho atual do jogo (só desempata o ultra, que não tem galho no id). */
  branch?: string;
  unlocked?: readonly string[];
  formasAlt?: FormasAlt;
  formaAltEquipada?: FormaAltEquipada;
}

export function urlDaFormaAnterior(lib: SpriteLibrary, chave: string, linhagem: Linhagem = {}): string | undefined {
  const forma = baseFormOfKey(chave);
  if (forma === 'bb') return undefined;
  let candidatas = ['bb'];
  if (forma !== 'rookie') {
    const daLinha = getPreviousForm(forma, linhagem.branch as Parameters<typeof getPreviousForm>[1]);
    const nivel = getStageLevel(daLinha);
    // Quem trocou de galho no caminho não tem arte na forma "da linha": vale a do mesmo nível que a pessoa viveu (a mais recente).
    const vividas = (linhagem.unlocked ?? []).filter(id => id !== 'bb' && getStageLevel(id) === nivel).reverse();
    candidatas = [daLinha, ...vividas];
  }
  for (const id of candidatas) {
    for (const k of [chaveDaFormaEquipada(id, linhagem.formasAlt, linhagem.formaAltEquipada), id]) {
      const arte = displaySprite(lib, k) ?? lib.sprites[k];
      if (arte) return arte.url;
    }
  }
  return undefined;
}

/** Só o blob que o servidor republica passa em `referenciasSeguras` (`generate-sprite.js`); o resto (asset do app, CDN, `data:`) ele descarta. */
function aceitaComoReferencia(url: string): boolean {
  try {
    const u = new URL(url, 'https://relativo.invalid');
    return u.protocol === 'https:' && u.pathname === '/api/sprite-image' && /^[0-9a-f]{32}$/.test(u.searchParams.get('k') ?? '');
  } catch { return false; }
}

const NIVEIS = ['bb', 'rookie', 'champion', 'ultimate', 'mega', 'ultra'];
const nivelDaChave = (k: string) => (baseFormOfKey(k) === 'bb' ? 0 : NIVEIS.indexOf(getStageLevel(baseFormOfKey(k))));

/**
 * Referência da POÇÃO (30/11/2026, dono: "nunca sem referência"), em cadeia: forma anterior equipada → arte própria do estágio
 * anterior (qualquer galho/alternativa) → a mais próxima abaixo, até o bb → a arte atual do próprio Soulmon (a equipada, o mesmo
 * estágio e, por fim, o que houver acima). Dentro de cada degrau vale a mais recente. `undefined` só sem nenhuma arte aceita.
 */
export function referenciaDaPocao(lib: SpriteLibrary, chave: string, linhagem: Linhagem = {}): string | undefined {
  const alvo = nivelDaChave(chave);
  const equipada = chaveDaFormaEquipada(baseFormOfKey(chave), linhagem.formasAlt, linhagem.formaAltEquipada);
  // Abaixo do alvo primeiro (do mais perto ao bb); depois o estágio atual e os de cima.
  const ordem = (k: string) => {
    const n = nivelDaChave(k);
    return n < alvo ? alvo - n : NIVEIS.length + (n - alvo) + (k === equipada ? 0 : 0.5);
  };
  const artes = [...Object.entries(lib.sprites), ...Object.entries(lib.previousSprites ?? {})]
    .sort(([ka, a], [kb, b]) => ordem(ka) - ordem(kb) || b.at - a.at);
  return [urlDaFormaAnterior(lib, chave, linhagem), ...artes.map(([, e]) => e.url)]
    .find((u): u is string => !!u && aceitaComoReferencia(u));
}
