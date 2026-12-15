import type { ActivityCategory } from '../types/attributes';

export interface FoodItem {
  name: string;
  emoji: string;
  category: ActivityCategory;
}

export const FOOD_BY_CATEGORY: Record<ActivityCategory, FoodItem> = {
  sono:         { name: 'Juice',    emoji: '🧃', category: 'sono' },
  corpo:        { name: 'Protein',  emoji: '🥩', category: 'corpo' },
  mente:        { name: 'Salad',    emoji: '🥗', category: 'mente' },
  foco:         { name: 'Coffee',   emoji: '☕', category: 'foco' },
  aprendizado:  { name: 'Apple',    emoji: '🍎', category: 'aprendizado' },
  relacoes:     { name: 'Pizza',    emoji: '🍕', category: 'relacoes' },
  casa:         { name: 'Rice',     emoji: '🍚', category: 'casa' },
  financas:     { name: 'Nuts',     emoji: '🥜', category: 'financas' },
  proposito:    { name: 'Honey',    emoji: '🍯', category: 'proposito' },
  criatividade: { name: 'Candy',    emoji: '🍭', category: 'criatividade' },
};

/**
 * D-33 (SPEC-v5 §4.3): a comida NEUTRA do dia atípico. Sem categoria e sem atributo (fora de `FOOD_BY_CATEGORY`,
 * então `feedFood` dá zeros); sobe só a fome, como qualquer comida. Chave do `foodInventory`.
 */
export const NEUTRAL_FOOD_EMOJI = '🥖';

/**
 * Os FRUTOS das árvores do Grove (dono, 14/12/2026): comida da Mochila, fora de `FOOD_BY_CATEGORY` (não vêm de tarefa nem da Feira).
 * Comer é uma refeição (mesma fome e mesmo teto por hora) e ainda devolve `tier` de energia. Chave: `fruit:<especie>:t<1..3>`.
 */
export const FRUIT_FOOD = {
  cerejeira: { pt: 'Cereja', en: 'Cherry', attrs: { power: 0, harmony: 3, benevolence: 0 } },
  cacto: { pt: 'Figo-da-índia', en: 'Prickly Pear', attrs: { power: 3, harmony: 0, benevolence: 0 } },
  abobora: { pt: 'Abóbora', en: 'Pumpkin', attrs: { power: 0, harmony: 0, benevolence: 3 } },
  pinheiro: { pt: 'Pinhão', en: 'Pine Nut', attrs: { power: 1, harmony: 1, benevolence: 1 } },
} as const;
export type FruitSpecies = keyof typeof FRUIT_FOOD;
export const fruitKey = (especie: FruitSpecies, tier: number): string => `fruit:${especie}:t${Math.min(3, Math.max(1, Math.floor(tier) || 1))}`;
export function fruitOfKey(key: string) {
  const m = /^fruit:(cerejeira|cacto|abobora|pinheiro):t([123])$/.exec(key);
  if (!m) return undefined;
  const especie = m[1] as FruitSpecies;
  return { especie, energy: Number(m[2]), ...FRUIT_FOOD[especie] };
}

/** As 10 comidas distintas, uma por categoria (D-119). A Jornada de foco (`JOURNEY_FOODS`) segue sorteando só as 8 antigas. */
export const UNIQUE_FOODS: FoodItem[] = Object.values(FOOD_BY_CATEGORY).filter((f, i, a) => a.findIndex(g => g.emoji === f.emoji) === i);

export const CATEGORY_EMOJIS: Record<ActivityCategory, string> = {
  sono: '🌙', corpo: '💪', mente: '🧘', foco: '🎯', aprendizado: '📚',
  relacoes: '👥', casa: '🏠', financas: '💼', proposito: '🧭', criatividade: '🎨',
};

export const AI_CATEGORY_MAP: Record<string, ActivityCategory> = {
  Physical: 'corpo',
  Mental: 'aprendizado',
  Social: 'relacoes',
  Creative: 'criatividade',
};
