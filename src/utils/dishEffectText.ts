/** O efeito de um prato em texto (folha sem a cadeia de `restaurant.ts`: o desktop também lê, via `itemEffects.ts`). */
import type { DishEffect } from './restaurantMenu';
import { MEAL_BUFF_HOURS } from './restaurantState';
import { MARK_BUFF_HOURS } from './dayMarks';

export function effectText(e: DishEffect, isPt: boolean): string {
  const h = MEAL_BUFF_HOURS;
  switch (e.kind) {
    case 'bondxp': return isPt ? `+${e.value}% de XP de Vínculo nas tarefas não marcadas por ${MARK_BUFF_HOURS} h` : `+${e.value}% Bond XP on unmarked tasks for ${MARK_BUFF_HOURS}h`;
    case 'markregen': return isPt ? `Energia volta ${e.value}% mais rápido por ${MARK_BUFF_HOURS} h` : `Energy refills ${e.value}% faster for ${MARK_BUFF_HOURS}h`;
    case 'energy': return isPt ? `+${e.value} de energia agora` : `+${e.value} energy now`;
    case 'regen': return isPt ? `Energia volta ${e.value}% mais rápido por ${h} h` : `Energy refills ${e.value}% faster for ${h}h`;
    case 'atk': return isPt ? `+${e.value}% de ataque por ${h} h` : `+${e.value}% attack for ${h}h`;
    case 'def': return isPt ? `+${e.value}% de defesa por ${h} h` : `+${e.value}% defense for ${h}h`;
    case 'spd': return isPt ? `+${e.value}% de velocidade por ${h} h` : `+${e.value}% speed for ${h}h`;
  }
}
