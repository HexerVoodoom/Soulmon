/**
 * O SONHO LENDÁRIO DÁ A DECORAÇÃO (dono, 20/12/2026; antes, em 01/10/2026, seis cenas davam sempre a decoração gêmea da loja).
 * Regra e tabela em `dreamItems.ts`: só o lendário, só na PRIMEIRA vez que ele é sonhado (a coleção `rest.dreams` já registra isso, sem campo novo no save).
 * Funções PURAS: quem grava e quem equipa é o App. Idempotente: repetir não duplica.
 */
import type { SlotId } from './petStage';
import { ALL_SHOP_ITEMS, type ShopItem } from './shop';
import { DREAM_DECOR } from './dreamItems';

export interface DreamTwin {
  decorId: string;
  slot: SlotId;
  item: ShopItem;
}

/** A decoração do sonho lendário, ou `null` (sem sonho, sonho comum/raro, decoração fora do catálogo). */
export function dreamTwin(dreamId: string | null | undefined): DreamTwin | null {
  const d = dreamId ? DREAM_DECOR[dreamId] : undefined;
  if (!d) return null;
  const item = ALL_SHOP_ITEMS.find(i => i.id === d.id);
  return item && item.kind === 'furniture' ? { decorId: d.id, slot: d.slot, item } : null;
}

/** A posse depois do sonho: com o lendário na 1ª vez, a lista com a decoração; senão a MESMA referência. */
export function grantDreamTwin(
  ownedFurniture: string[] | undefined,
  dreamId: string | null | undefined,
  primeiraVez: boolean,
): string[] | undefined {
  const twin = primeiraVez ? dreamTwin(dreamId) : null;
  if (!twin) return ownedFurniture;
  const owned: readonly string[] = ownedFurniture ?? [];
  if (owned.includes(twin.decorId)) return ownedFurniture;
  return [...owned, twin.decorId];
}
