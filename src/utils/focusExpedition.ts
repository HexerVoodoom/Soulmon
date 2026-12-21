import { UNIQUE_FOODS } from '../constants/labels';
import { addMaterial, materialCapOf, stockOf, type BuildingQuestState, type MaterialId } from './buildingQuests';
import { MATERIAL_COPY } from './materialCopy';

export const FOCUS_ENVIRONMENTS = [
  { id: 'forest', pt: 'Floresta', en: 'Forest', icon: 'park', materials: ['fang', 'cipher'] },
  { id: 'shore', pt: 'Costa', en: 'Shore', icon: 'water_drop', materials: ['ore', 'fang'] },
  { id: 'cavern', pt: 'Caverna', en: 'Cavern', icon: 'diamond', materials: ['ore', 'crest'] },
  { id: 'garden', pt: 'Jardim', en: 'Garden', icon: 'eco', materials: ['cipher', 'spark'] },
  { id: 'workshop', pt: 'Oficina', en: 'Workshop', icon: 'tune', materials: ['ink', 'spark'] },
  { id: 'observatory', pt: 'Observatório', en: 'Observatory', icon: 'visibility', materials: ['cipher', 'crest'] },
] as const satisfies ReadonlyArray<{ id: string; pt: string; en: string; icon: string; materials: readonly MaterialId[] }>;

export type FocusEnvironmentId = typeof FOCUS_ENVIRONMENTS[number]['id'];
export type FocusLootLedger = { day: string; items: number; claims: string[] };
export type FocusLootState = {
  foodInventory: Record<string, number>;
  buildingQuests?: BuildingQuestState;
  focusLoot?: FocusLootLedger;
};
export type FocusLootItem = { kind: 'material' | 'food'; id: string; icon: string; namePt: string; nameEn: string };
export type FocusLootRoll = { primary: FocusLootItem; extra?: FocusLootItem; chancePercent: number };
export type FocusLootRequest = { day: string; environment: FocusEnvironmentId; sessionId: string; eventId: string };

export const FOCUS_LOOT_DAILY_CAP = 8;
/** Concluir o PROCESSO de planejamento (Oficina, 10/10/2026): 1 item, no máximo 2 por dia, dentro do teto de 8.
 *  O recibo é `plan:<sessionId>` — uma sessão paga uma vez. Nunca olha contagem de tarefas. */
export const FOCUS_PLAN_DAILY_CAP = 2;
export const FOCUS_PLAN_EVENT_PREFIX = 'plan:';
export const FOCUS_EXTRA_BASE_CHANCE = 0.05;
export const FOCUS_EXTRA_CHANCE_PER_CYCLE = 0.05;
export const FOCUS_EXTRA_MAX_CHANCE = 0.25;

const FOOD_ITEMS: FocusLootItem[] = UNIQUE_FOODS.map(food => ({
  kind: 'food', id: food.emoji, icon: food.emoji,
  namePt: ({ '🥩': 'Proteína', '🥗': 'Salada', '🍎': 'Maçã', '☕': 'Café', '🧃': 'Suco', '🍚': 'Arroz', '🍕': 'Pizza', '🍭': 'Doce', '🥜': 'Castanhas', '🍯': 'Mel' } as Record<string, string>)[food.emoji] ?? food.name,
  nameEn: food.name,
}));

export function isFocusEnvironmentId(value: unknown): value is FocusEnvironmentId {
  return FOCUS_ENVIRONMENTS.some(environment => environment.id === value);
}

export function focusExtraChance(completedCycles: number): number {
  return Math.min(FOCUS_EXTRA_MAX_CHANCE, FOCUS_EXTRA_BASE_CHANCE + Math.max(0, Math.floor(completedCycles)) * FOCUS_EXTRA_CHANCE_PER_CYCLE);
}

/** 4/5 material (dos dois do ambiente), 1/5 comida sorteada: a mesma chance de antes da fusão (20/12/2026). */
export function rollFocusLoot(environmentId: FocusEnvironmentId, completedCycles: number, random: () => number = Math.random): FocusLootRoll {
  const environment = FOCUS_ENVIRONMENTS.find(item => item.id === environmentId)!;
  const availableMaterials = environment.materials.map(id => {
    const copy = MATERIAL_COPY[id];
    return { kind: 'material' as const, id, icon: copy.icon, namePt: copy.namePt, nameEn: copy.nameEn };
  });
  const pool = [...availableMaterials, ...availableMaterials, null];
  const pick = () => {
    const index = Math.min(pool.length - 1, Math.floor(Math.max(0, Math.min(0.999999999, random())) * pool.length));
    if (pool[index]) return pool[index]!;
    const foodIndex = Math.min(FOOD_ITEMS.length - 1, Math.floor(Math.max(0, Math.min(0.999999999, random())) * FOOD_ITEMS.length));
    return FOOD_ITEMS[foodIndex];
  };
  const chance = focusExtraChance(completedCycles);
  return { primary: pick(), ...(random() < chance ? { extra: pick() } : {}), chancePercent: Math.round(chance * 100) };
}

/** O prêmio de concluir uma sessão: só o item garantido (sem extra), mesmo pool do ambiente. */
export function rollPlanLoot(environmentId: FocusEnvironmentId, random: () => number = Math.random): FocusLootRoll {
  const { primary } = rollFocusLoot(environmentId, 0, random);
  return { primary, chancePercent: 0 };
}

export function sanitizeFocusLoot(raw: unknown): FocusLootLedger | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.day)) return undefined;
  const items = typeof r.items === 'number' && Number.isFinite(r.items) ? Math.floor(r.items) : -1;
  if (items < 0 || items > FOCUS_LOOT_DAILY_CAP || !Array.isArray(r.claims)) return undefined;
  const claims = [...new Set(r.claims.filter((id): id is string => typeof id === 'string' && /^[\w:-]{1,120}$/.test(id)))].slice(0, FOCUS_LOOT_DAILY_CAP);
  return { day: r.day, items, claims };
}

export function applyFocusLoot(state: FocusLootState, request: FocusLootRequest, roll: FocusLootRoll): { state: FocusLootState; accepted: boolean; items: FocusLootItem[] } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(request.day) || !isFocusEnvironmentId(request.environment) || !request.sessionId || !request.eventId) {
    return { state, accepted: false, items: [] };
  }
  const current = state.focusLoot?.day === request.day ? sanitizeFocusLoot(state.focusLoot) : undefined;
  const ledger = current ?? { day: request.day, items: 0, claims: [] };
  if (ledger.claims.includes(request.eventId) || ledger.items >= FOCUS_LOOT_DAILY_CAP) return { state, accepted: false, items: [] };
  if (request.eventId.startsWith(FOCUS_PLAN_EVENT_PREFIX) && ledger.claims.filter(c => c.startsWith(FOCUS_PLAN_EVENT_PREFIX)).length >= FOCUS_PLAN_DAILY_CAP) return { state, accepted: false, items: [] };
  const remaining = FOCUS_LOOT_DAILY_CAP - ledger.items;
  const allowedMaterials = FOCUS_ENVIRONMENTS.find(environment => environment.id === request.environment)?.materials as readonly MaterialId[];
  const items = [roll.primary, ...(roll.extra ? [roll.extra] : [])].slice(0, remaining).map(item => {
    if (item.kind !== 'material') return item;
    const id = item.id as MaterialId;
    if (!allowedMaterials.includes(id) || stockOf(state.buildingQuests, id) >= materialCapOf(id)) return FOOD_ITEMS[0];
    return item;
  });
  if (!items.length) return { state, accepted: false, items: [] };
  let materials = state.buildingQuests?.materials ?? {};
  const foodInventory = { ...state.foodInventory };
  for (const item of items) {
    if (item.kind === 'material') {
      materials = addMaterial(materials, item.id as MaterialId, 1);
    } else if (item.kind === 'food' && FOOD_ITEMS.some(food => food.id === item.id)) {
      foodInventory[item.id] = (foodInventory[item.id] ?? 0) + 1;
    }
  }
  const newState: FocusLootState = {
    ...state,
    foodInventory,
    buildingQuests: { ...(state.buildingQuests ?? { day: request.day, visited: [], claimed: [], materials: {} }), materials },
    focusLoot: { day: request.day, items: ledger.items + items.length, claims: [...ledger.claims, request.eventId].slice(-FOCUS_LOOT_DAILY_CAP) },
  };
  return { state: newState, accepted: true, items };
}
