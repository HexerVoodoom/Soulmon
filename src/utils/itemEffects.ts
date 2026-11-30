/**
 * O QUE UM ITEM DÁ — para o card de usar e o aviso depois do uso. NENHUM número mora aqui: o efeito é medido rodando a MESMA regra do
 * uso (`careUpdaters.applyFeed` / `specialItemUse.applySpecialItem`) e comparando o estado antes e depois. `nominalEffect` roda sobre
 * um bicho "vazio" (nada trava no teto); `applyItem` roda sobre o save real (o que de fato entra). Puro: `now` por parâmetro.
 */
import { applyFeed, type CareCapsState } from './careUpdaters';
import { applySpecialItem, type SpecialItemState } from './specialItemUse';
import { HUNGER_MAX, hungerAt, maxEnergyOf, settleEnergy, type HungerState } from './hunger';
import { SPECIAL_ITEMS } from './shop';
import { FOOD_BY_CATEGORY } from '../constants/labels';
import { dishById } from './restaurantMenu';
import { dishIdOfKey, dishKey } from './dishItems';
import { effectText } from './dishEffectText';
import { ATTR_LABEL, type AttributePoints } from '../types/attributes';

export interface ItemEffect { points: AttributePoints; hunger: number; energy: number; heal: number }
export type ItemState = CareCapsState & SpecialItemState;
export interface ItemPreview { key: string; nominal: ItemEffect; applied: ItemEffect; refused?: string }

/** Itens com efeito mensurável. buff semanal, poção e zerador têm só o texto próprio. */
const MEASURABLE = new Set(['chip', 'heart', 'premium', 'spark', 'dish']);
export function hasItemEffect(key: string): boolean {
  const k = SPECIAL_ITEMS[key]?.kind;
  return k ? MEASURABLE.has(k) : Object.values(FOOD_BY_CATEGORY).some(f => f.emoji === key);
}

function diff(a: ItemState, b: ItemState, now: number): ItemEffect {
  // a energia que o relógio já tinha regenerado até agora não é ganho do item
  const before = settleEnergy(a as ItemState & HungerState, now);
  const d = (x: number | undefined, y: number | undefined) => (y ?? 0) - (x ?? 0);
  return {
    points: {
      power: d(a.powerPoints, b.powerPoints),
      harmony: d(a.harmonyPoints, b.harmonyPoints),
      benevolence: d(a.benevolencePoints, b.benevolencePoints),
    },
    hunger: Math.round(hungerAt((b as HungerState).hunger, now) - hungerAt((a as HungerState).hunger, now)),
    energy: d(before.energyPoints, (b as HungerState).energyPoints),
    heal: d(a.healthPoints, b.healthPoints),
  };
}

const NONE: ItemEffect = { points: { power: 0, harmony: 0, benevolence: 0 }, hunger: 0, energy: 0, heal: 0 };

/** Aplica o item pela regra do jogo e devolve o que ENTROU (zeros se recusado; `null` = item sem efeito mensurável). */
export function applyItem(state: ItemState, key: string, now: number): { effect: ItemEffect | null; refused?: string } {
  if (!hasItemEffect(key)) return { effect: null };
  const r = SPECIAL_ITEMS[key] ? applySpecialItem(state, key, new Date(now)) : applyFeed(state, key, now);
  return { effect: r.refused ? NONE : diff(state, r.state as ItemState, now), refused: r.refused };
}

/** O que o item dá, sem nenhum teto no caminho. O traço do pet (Guloso) entra, porque muda o ganho. */
export function nominalEffect(key: string, petPassive?: ItemState['petPassive'], now = Date.now()): ItemEffect | null {
  // estágio com o MAIOR teto de energia, para o ganho nominal não ser cortado
  const stage = 'mega';
  const blank = {
    foodInventory: { [key]: 1 }, petPassive, evolutionStage: stage,
    healthPoints: 0, maxHealthPoints: maxEnergyOf({ evolutionStage: stage }) * 10,
    energyPoints: 0, hunger: { v: 0, at: now }, energyClock: { at: now, carry: 0 },
    perfectDays: 0, totalXP: 0, powerPoints: 999, harmonyPoints: 999, benevolencePoints: 999,
    attributesSinceLastEvolution: { power: 999, harmony: 999, benevolence: 999 },
  } as unknown as ItemState;
  return applyItem(blank, key, now).effect;
}

/** Nominal + o que entraria AGORA neste save. */
export function previewItem(state: ItemState, key: string, now: number): ItemPreview | null {
  const nominal = nominalEffect(key, state.petPassive, now);
  if (!nominal) return null;
  const { effect, refused } = applyItem(state, key, now);
  return { key, nominal, applied: effect ?? NONE, refused };
}

const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

/** Marca o lugar do ícone de fome no texto: a tela troca pela arte (`HungerText`), superfície só de texto troca pela palavra. */
export const HUNGER_TOKEN = '{fome}';
export const hungerWords = (s: string, isPt: boolean) => s.split(HUNGER_TOKEN).join(isPt ? 'Fome' : 'Hunger');

/** Fome na unidade da barra (0..3, o "N/3" da Home), com 1 casa; ganho pequeno nunca vira "+0". */
function hungerUnits(h: number, isPt: boolean): string {
  const r = Math.round((h * 30) / HUNGER_MAX) / 10;
  const u = h > 0 ? Math.max(0.1, r) : r;
  return `${HUNGER_TOKEN} ${u < 0 ? '−' : '+'}${String(Math.abs(u)).replace('.', isPt ? ',' : '.')}`;
}

/** Linhas de fome, energia, vida e reforço. Com `applied` = o que entrou de verdade (e diz quando o teto cortou). */
export function effectLines(key: string, nominal: ItemEffect, isPt: boolean, applied?: ItemEffect): string[] {
  const out: string[] = [];
  const line = (nom: number, got: number, text: (v: number) => string, full: string) => {
    if (!nom) return;
    if (!applied) out.push(text(nom));
    else if (got <= 0) out.push(full);
    else out.push(text(got) + (got < nom ? (isPt ? ' (encheu)' : ' (now full)') : ''));
  };
  line(nominal.hunger, applied?.hunger ?? 0, v => hungerUnits(v, isPt),
    isPt ? 'Fome já estava cheia' : 'Hunger was already full');
  line(nominal.energy, applied?.energy ?? 0, v => (isPt ? `Energia ${signed(v)}` : `Energy ${signed(v)}`),
    isPt ? 'Energia já estava cheia' : 'Energy was already full');
  line(nominal.heal, applied?.heal ?? 0, v => (isPt ? `Vida ${signed(v)}` : `Health ${signed(v)}`),
    isPt ? 'Vida já estava cheia' : 'Health was already full');
  const dish = dishById(dishIdOfKey(key) ?? '');
  if (dish && dish.effect.kind !== 'energy') out.push(effectText(dish.effect, isPt));
  return out;
}

/** Card de usar: o que NÃO entraria agora (teto de fome, energia, limite). */
export function effectNotes(p: ItemPreview, isPt: boolean): string[] {
  if (p.refused === 'hourly-limit') return [isPt ? 'Barriga cheia: o limite de comidas da última hora foi atingido.' : 'Full belly: the food limit for the last hour was reached.'];
  if (p.refused === 'daily-cap') return [isPt ? 'A comida premium de hoje já foi usada. Esta fica guardada.' : "Today's premium food was already used. This one is kept."];
  if (p.refused === 'already-full') {
    if (p.nominal.heal) return [isPt ? 'A vida já está cheia. O item fica guardado.' : 'Health is already full. The item is kept.'];
    if (p.nominal.hunger) return [isPt ? 'A fome está quase cheia. O item fica guardado.' : 'Hunger is almost full. The item is kept.'];
    return [isPt ? 'A energia já está cheia. O item fica guardado.' : 'Energy is already full. The item is kept.'];
  }
  if (p.refused) return [];
  const out: string[] = [];
  const cut = (nom: number, got: number, full: string, part: string) => { if (nom > 0 && got < nom) out.push(got > 0 ? part : full); };
  cut(p.nominal.hunger, p.applied.hunger,
    isPt ? 'Agora: a fome já está cheia.' : 'Right now: hunger is already full.',
    isPt ? `Agora: enche só ${hungerUnits(p.applied.hunger, true)}.` : `Right now: only fills ${hungerUnits(p.applied.hunger, false)}.`);
  cut(p.nominal.energy, p.applied.energy,
    isPt ? 'Agora: a energia já está cheia.' : 'Right now: energy is already full.',
    isPt ? `Agora: entra só +${p.applied.energy} de energia.` : `Right now: only +${p.applied.energy} energy fits.`);
  return out;
}

/** Prato antes de usar (Restaurante, "Prato feito", Feira): quanto a fome enche + o efeito do prato. */
export function dishGivesText(dishId: string, isPt: boolean): string {
  const key = dishKey(dishId);
  const nominal = nominalEffect(key);
  const dish = dishById(dishId);
  if (!nominal || !dish) return '';
  const [fome] = effectLines(key, { ...nominal, energy: 0, heal: 0 }, isPt);
  return `${fome} · ${effectText(dish.effect, isPt)}`;
}

/** O que entrou, em uma frase (superfícies só de texto, como o overlay do desktop). */
export function effectSummary(key: string, nominal: ItemEffect, applied: ItemEffect, isPt: boolean): string {
  const nomes = (['power', 'harmony', 'benevolence'] as const)
    .filter(a => applied.points[a] !== 0)
    .map(a => `${isPt ? ATTR_LABEL[a].pt : ATTR_LABEL[a].en} ${signed(applied.points[a])}`);
  return hungerWords([...nomes, ...effectLines(key, nominal, isPt, applied)].join(' · '), isPt);
}
