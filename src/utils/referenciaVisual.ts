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
