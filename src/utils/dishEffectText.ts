/** O efeito de um prato em texto (folha sem a cadeia de `restaurant.ts`: o desktop também lê, via `itemEffects.ts`). */
import type { DishEffect } from './restaurantMenu';
import { MEAL_BUFF_HOURS } from './restaurantState';

export function effectText(e: DishEffect, isPt: boolean): string {
  const h = MEAL_BUFF_HOURS;
  switch (e.kind) {
    case 'energy': return isPt ? `+${e.value} de energia agora` : `+${e.value} energy now`;
    case 'regen': return isPt ? `Energia volta ${e.value}% mais rápido por ${h} h` : `Energy refills ${e.value}% faster for ${h}h`;
    case 'atk': return isPt ? `+${e.value}% de ataque por ${h} h` : `+${e.value}% attack for ${h}h`;
    case 'def': return isPt ? `+${e.value}% de defesa por ${h} h` : `+${e.value}% defense for ${h}h`;
    case 'spd': return isPt ? `+${e.value}% de velocidade por ${h} h` : `+${e.value}% speed for ${h}h`;
  }
}
