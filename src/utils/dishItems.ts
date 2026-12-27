/**
 * 🍽️ O PRATO COMO ITEM DA PASTINHA (16/11/2026, pedido do dono: "faz um item no Restaurante, ele NÃO é usado na hora: vai para a
 * pastinha junto com os comidos"). Folha com pouca dependência: o catálogo de uso (`shop.ts › SPECIAL_ITEMS`) importa DAQUI.
 *
 * Chave no inventário (`foodInventory`): `dish:<dishId>` — um item por prato. COZINHAR (`restaurant.ts › applyCook`) só põe o prato
 * aqui; USAR da pastinha (`specialItemUse.ts › applySpecialItem`, a porta única de uso) chama `serveDish`: fome cheia + o efeito
 * do prato (energia na hora, ou o buff de 24 h que substitui o anterior). `serveDish` também serve a Feira (`applyFeiraDish`).
 */
import { eat, HUNGER_MAX, setEnergy, type HungerState } from './hunger';
import { MEAL_BUFF_MS, type RestaurantState } from './restaurantState';
import { ALL_DISHES, dishById, type Dish } from './restaurantMenu';
import { grantMarkBuff, type MarkKitchen } from './markKitchen';
import type { SpecialItem } from './shop';
import { FOOD_BY_CATEGORY } from '../constants/labels';
import { GULOSO_BONUS_ATTR } from './passives';
import { CATEGORY_ATTRIBUTES, type AttributePoints } from '../types/attributes';

/** D-71: atributo de cada essência/material do cardápio (+1 por unidade). Tabela aprovada pelo dono em 08/12/2026. */
const EXTRA_ATTR: Readonly<Record<string, keyof AttributePoints>> = {
  planta: 'harmony', agua: 'harmony', arcano: 'harmony', vida: 'benevolence', luz: 'benevolence', eletricidade: 'power',
  fang: 'power', ore: 'power', crest: 'benevolence', ink: 'benevolence', spark: 'harmony', cipher: 'harmony',
};

/**
 * D-71 (dono, 08/12/2026): pontos de um prato = (comidas × qtd + essência/material × qtd) ÷ 2, arredondado PARA CIMA, por atributo.
 * A comida usa o mesmo lookup de `careRules.feedFood` (🍚 cai em `casa`, a primeira entrada). Guloso: +1 no atributo dominante
 * (empate: Poder, depois Harmonia, como em `feedFood`).
 */
export function dishPoints(d: Dish, guloso = false): AttributePoints {
  const sum: AttributePoints = { power: 0, harmony: 0, benevolence: 0 };
  for (const [emoji, qty] of Object.entries(d.foods)) {
    const food = Object.values(FOOD_BY_CATEGORY).find(f => f.emoji === emoji);
    if (!food) continue;
    const a = CATEGORY_ATTRIBUTES[food.category];
    sum.power += a.power * qty; sum.harmony += a.harmony * qty; sum.benevolence += a.benevolence * qty;
  }
  const extraAttr = EXTRA_ATTR[d.extra.id];
  // O material vale +1 fosse qual fosse a quantidade: ela subiu na fusão (20/12/2026), os pontos aprovados do prato não.
  if (extraAttr) sum[extraAttr] += d.extra.type === 'material' ? 1 : d.extra.qty;
  const out: AttributePoints = { power: Math.ceil(sum.power / 2), harmony: Math.ceil(sum.harmony / 2), benevolence: Math.ceil(sum.benevolence / 2) };
  if (guloso) {
    const top = Math.max(out.power, out.harmony, out.benevolence);
    out[out.power === top ? 'power' : out.harmony === top ? 'harmony' : 'benevolence'] += GULOSO_BONUS_ATTR;
  }
  return out;
}

export const DISH_PREFIX = 'dish:';
export const dishKey = (dishId: string): string => DISH_PREFIX + dishId;
export const isDishKey = (key: unknown): key is string => typeof key === 'string' && key.startsWith(DISH_PREFIX) && !!dishById(key.slice(DISH_PREFIX.length));
export const dishIdOfKey = (key: string): string | undefined => (isDishKey(key) ? key.slice(DISH_PREFIX.length) : undefined);

/** Uma entrada de `SPECIAL_ITEMS` por prato (kind `dish`). Nome e descrição no idioma; a arte vem de `itemArt.ts`. */
export const DISH_SPECIAL_ITEMS: Record<string, SpecialItem> = Object.fromEntries(
  ALL_DISHES.map(d => {
    const key = dishKey(d.id);
    const item: SpecialItem = {
      emoji: key, kind: 'dish',
      namePt: d.namePt, nameEn: d.nameEn,
      descPt: 'Prato do Restaurante. Dê ao Soulmon: enche a fome e dá o reforço do prato.',
      descEn: 'A Restaurant dish. Give it to your Soulmon: it fills hunger and gives the dish boost.',
    };
    return [key, item];
  }),
);

/** O que o prato FAZ ao ser servido: fome cheia + efeito. Pura; `now` por parâmetro. Buff novo substitui o anterior.
 *  Guloso (D-71): +1 no valor do efeito (+1 de energia ou +1 ponto no buff). */
export function serveDish<T extends HungerState & { restaurant?: RestaurantState; markKitchen?: MarkKitchen }>(prev: T, d: Dish, now: number, guloso = false): T {
  let s: T = eat(prev, now, HUNGER_MAX);
  const restaurant: RestaurantState = { ...(s.restaurant ?? {}) };
  // D-115: reforços do sapo/grilo vivem à parte (coexistem entre si e com o prato de 24 h); o Guloso não os aumenta.
  if (d.effect.kind === 'bondxp' || d.effect.kind === 'markregen') return grantMarkBuff(s, d.effect.kind === 'bondxp' ? 'xp' : 'regen', now);
  if (d.effect.kind === 'energy') {
    const value = d.effect.value + (guloso ? GULOSO_BONUS_ATTR : 0);
    s = setEnergy(s, now, cur => cur + value);
  } else {
    restaurant.buff = { dish: d.id, kind: d.effect.kind, value: d.effect.value + (guloso ? GULOSO_BONUS_ATTR : 0), from: now, until: now + MEAL_BUFF_MS };
  }
  return { ...s, restaurant };
}
