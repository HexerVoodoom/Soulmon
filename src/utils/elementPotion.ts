/**
 * POÇÃO DE ELEMENTO (30/10/2026) — dono único. No Laboratório (Centro de Evolução) o jogador transforma ESSÊNCIAS em uma poção de um
 * elemento (base ou par). Criar uma BÁSICA gasta também 1 frasco de alma (30/11/2026); composta e Neutro NÃO (06/12/2026). Usar a poção desenha e equipa NA HORA uma forma
 * alternativa do estágio atual (`utils/potionForm.ts`).
 *
 * Custos: SÓ aqui (nunca literal em outro arquivo). REGRA DO DONO (08/11/2026, mais barata): base = 100 da própria essência.
 * Composto (2, 3 ou 4 componentes; o catálogo da poção só tem pares hoje) = 1 POÇÃO de cada elemento base componente + 50 essências do
 * composto. Antes (30/10): base 300; par 300+300+200; trio 200+200+150. Nada some do save de ninguém: só muda o preço de agora em diante.
 *
 * Funções PURAS. O gasto passa por `spendEssences` (`essences.ts`), que também soma `essenceSpent`: o servidor só deixa o saldo baixar
 * pelo aumento desse acumulado (`functions/api/_essences.js`). Futuro (NÃO construído): essências compráveis com moeda real no Cambista.
 *
 * Chave no inventário (`foodInventory`): `potion:<elementId>` (ids `[a-z_]{2,24}`) — uma entrada de `SPECIAL_ITEMS` por elemento.
 */
import { TEXTO_POCAO } from './formasAlternativas';
import { ALL_ELEMENT_IDS, ESSENCE_ELEMENT_IDS, BASE_ELEMENT_IDS, essenceComposition, isEssenceElement } from './elementDex';
import { essenceName, spendEssences, type EssenceDrop } from './essences';
import type { SpecialItem } from './shop';
import { readLocal, writeLocal } from './safeStorage';
import { ELEMENTO_NEUTRO_ID } from './elementoNeutro';
import { neutroPlano } from './neutroPotion';
import { POTION_COSTS, POTION_PREFIX, FLASK_KEY } from './potionCosts';
export { POTION_COSTS };


/** Quantos slots de elemento base o jogador preenche. */
export const POTION_MAX_BASES = 3;
/** Máximo de bases na composição de um elemento (o Nulo tem as 20). */
export const POTION_MAX_COMPONENTS = BASE_ELEMENT_IDS.length; // o Nulo é a mistura das 20

export { POTION_PREFIX };
/** Elementos que têm poção: os 289 do catálogo de essências E o Neutro (16/11/2026, receita própria em `neutroPotion.ts`). O Pesadelo NÃO tem (só coleta). */
export const isPotionElement = (id: unknown): id is string => isEssenceElement(id) || id === ELEMENTO_NEUTRO_ID;
export const potionKey = (elementId: string): string => POTION_PREFIX + elementId;
export const isPotionKey = (key: unknown): key is string =>
  typeof key === 'string' && key.startsWith(POTION_PREFIX) && isPotionElement(key.slice(POTION_PREFIX.length));
export const potionElementOfKey = (key: string): string | undefined => (isPotionKey(key) ? key.slice(POTION_PREFIX.length) : undefined);

/** Composição (ids dos elementos base) de um elemento do catálogo: base = ele mesmo; par = os 2 componentes. `undefined` se desconhecido. */
export function elementComposition(id: string): readonly string[] | undefined {
  return essenceComposition(id);
}

/** O custo em essências, agrupado por id. Base: 100 da própria. Composto (2+ bases distintas): 50 do composto. `[]` se o elemento não existe. */
export function potionCostFor(finalId: string, bases: readonly string[]): EssenceDrop[] {
  if (!isEssenceElement(finalId) || bases.length < 1 || bases.length > POTION_MAX_COMPONENTS) return [];
  return [{ id: finalId, qty: bases.length === 1 ? POTION_COSTS.baseOwn : POTION_COSTS.compositeFinal }];
}

export function potionCost(elementId: string): EssenceDrop[] {
  const comp = elementComposition(elementId);
  return comp ? potionCostFor(elementId, comp) : [];
}

/** As poções que o composto consome: 1 de cada elemento base componente (ids únicos). Base = nada. */
export function potionIngredients(elementId: string): EssenceDrop[] {
  const comp = elementComposition(elementId);
  if (!comp || comp.length < 2) return [];
  return [...new Set(comp)].map(id => ({ id, qty: 1 }));
}

type Inventory = Record<string, number> | undefined;

export const hasFlask = (inventory: Record<string, number> | undefined): boolean => (inventory?.[FLASK_KEY] ?? 0) >= 1;

/** Só a poção BÁSICA (1 elemento base) consome o Frasco de Alma (dono, 06/12/2026). Composta (2–4) e Neutro gastam poções-base + essências, sem frasco. */
export const needsFlask = (elementId: string): boolean => elementId !== ELEMENTO_NEUTRO_ID && (essenceComposition(elementId)?.length ?? 0) === 1;
const flaskOk = (elementId: string, inventory: Inventory): boolean => !needsFlask(elementId) || hasFlask(inventory);

export function canAffordPotion(essences: Record<string, number> | undefined, elementId: string, inventory?: Inventory): boolean {
  if (!flaskOk(elementId, inventory)) return false;
  if (elementId === ELEMENTO_NEUTRO_ID) return neutroPlano(essences, inventory) !== null;
  const cost = potionCost(elementId);
  return cost.length > 0
    && cost.every(c => (essences?.[c.id] ?? 0) >= c.qty)
    && potionIngredients(elementId).every(i => (inventory?.[potionKey(i.id)] ?? 0) >= i.qty);
}

/** Quantas essências do PRÓPRIO elemento liberam a oferta da Vesca (16/11/2026): base 100; composto (2–4 bases) e Neutro 50. `undefined` = sem poção. */
export function limiarDaPocao(id: string): number | undefined {
  if (id === ELEMENTO_NEUTRO_ID) return POTION_COSTS.compositeFinal;
  if (!isEssenceElement(id)) return undefined;
  return (essenceComposition(id)?.length ?? 1) > 1 ? POTION_COSTS.compositeFinal : POTION_COSTS.baseOwn;
}

/** Os elementos que têm poção, na ordem do catálogo (o Neutro por último). */
export const POTION_ELEMENT_IDS: readonly string[] = [...ESSENCE_ELEMENT_IDS, ELEMENTO_NEUTRO_ID];

/** A Vesca só oferece poção de elemento BASE (dono 17/11/2026); composto e Neutro seguem pelo Centro de Evolução. */
export const VESCA_OFFER_ELEMENT_IDS: readonly string[] = POTION_ELEMENT_IDS.filter(id => BASE_ELEMENT_IDS.includes(id));

/** Elementos BASE cuja essência CRUZOU o limiar da poção (`limiarDaPocao`) de `prev` para `next` (estava abaixo, agora tem). Dispara 1x por cruzamento. */
export function essenceThresholdCrossings(prev: Record<string, number> | undefined, next: Record<string, number> | undefined): string[] {
  return VESCA_OFFER_ELEMENT_IDS.filter(id => { const t = limiarDaPocao(id) ?? Infinity; return (prev?.[id] ?? 0) < t && (next?.[id] ?? 0) >= t; });
}

const VESCA_OFFERED_KEY = 'soulmon:vescaOffered';
/** Elementos que a Vesca já ofereceu (por aparelho; evita repetir o modal para veterano a cada abertura). Sem storage = vazio. */
export function readVescaOffered(): Set<string> {
  try {
    const raw = JSON.parse(readLocal(VESCA_OFFERED_KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : []);
  } catch { return new Set(); }
}
export function writeVescaOffered(ids: ReadonlySet<string>): void {
  writeLocal(VESCA_OFFERED_KEY, JSON.stringify([...ids]));
}

/** Filtro E: elementos cuja composição contém TODAS as bases escolhidas (sem escolha = todos). Ordem do catálogo (padrão: os 210 do dex/Forja Hex; Cambista e Poção passam `ESSENCE_ELEMENT_IDS`, com os curados). */
export function elementsMatchingBases(selected: readonly (string | null | undefined)[], catalog: readonly string[] = ALL_ELEMENT_IDS): string[] {
  return catalog.filter(id => compositionHasBases(elementComposition(id), selected));
}

/** Bases válidas escolhidas no filtro (sem repetição, sem vazio). */
export function selectedBases(selected: readonly (string | null | undefined)[]): string[] {
  return [...new Set(selected.filter((s): s is string => typeof s === 'string' && BASE_ELEMENT_IDS.includes(s)))];
}

/** Regra única do filtro por bases (E): a composição contém TODAS as bases escolhidas. Sem escolha = passa tudo; composição desconhecida só passa sem escolha. */
export function compositionHasBases(comp: readonly string[] | undefined, selected: readonly (string | null | undefined)[]): boolean {
  const sel = selectedBases(selected);
  if (sel.length === 0) return true;
  return !!comp && sel.every(s => comp.includes(s));
}

/** O mesmo filtro aplicado a um id de elemento qualquer (Drive, Essências). `pesadelo`/curados sem composição saem quando há filtro. */
export function elementMatchesBases(id: string | null | undefined, selected: readonly (string | null | undefined)[]): boolean {
  if (selectedBases(selected).length === 0) return true;
  return !!id && compositionHasBases(elementComposition(id), selected);
}

/** Os que cabem no filtro E o jogador consegue pagar. */
export function affordablePotionElements(essences: Record<string, number> | undefined, selected: readonly (string | null | undefined)[], inventory?: Inventory): string[] {
  return elementsMatchingBases(selected, ESSENCE_ELEMENT_IDS).filter(id => canAffordPotion(essences, id, inventory));
}

export interface PotionRecipeRow { id: string; have: number; need: number }
export interface PotionRecipe {
  id: string;
  /** Essências do custo: quanto o jogador TEM de quanto PRECISA. */
  essences: PotionRecipeRow[];
  /** Poções-base que o composto consome (vazio em base). */
  potions: PotionRecipeRow[];
  enoughEssences: boolean;
  canCraft: boolean;
}

/** Receita de UMA poção com o progresso do jogador por ingrediente (dados reais de custo: `potionCost`/`potionIngredients`). */
export function potionRecipe(id: string, essences: Record<string, number> | undefined, inventory?: Inventory): PotionRecipe {
  const ess = potionCost(id).map(c => ({ id: c.id, have: essences?.[c.id] ?? 0, need: c.qty }));
  const pots = potionIngredients(id).map(c => ({ id: c.id, have: inventory?.[potionKey(c.id)] ?? 0, need: c.qty }));
  const enoughEssences = ess.length > 0 && ess.every(r => r.have >= r.need);
  return { id, essences: ess, potions: pots, enoughEssences, canCraft: enoughEssences && flaskOk(id, inventory) && pots.every(r => r.have >= r.need) };
}

/**
 * A LISTA COMPLETA (todas as poções do catálogo), filtrada pelas bases escolhidas (E); as que o jogador já consegue
 * criar vêm primeiro (ordem do catálogo dentro de cada grupo). O Neutro não entra aqui: a tela o põe no fim, como as demais.
 */
export function potionListFor(essences: Record<string, number> | undefined, inventory: Inventory, selected: readonly (string | null | undefined)[], unlocked?: readonly string[]): PotionRecipe[] {
  const rows = elementsMatchingBases(selected, ESSENCE_ELEMENT_IDS).map(id => potionRecipe(id, essences, inventory));
  const ok = (r: PotionRecipe) => (r.canCraft && isPotionUnlocked(r.id, unlocked) ? 0 : 1);
  return rows.map((r, i) => ({ r, i })).sort((a, b) => ok(a.r) - ok(b.r) || a.i - b.i).map(x => x.r);
}

type PotionState = {
  defeatedElements?: string[];
  essences?: Record<string, number>;
  essenceSpent?: Record<string, number>;
  foodInventory: Record<string, number>;
};

/** O elemento já foi desbloqueado na Biblioteca (dex de elementos vencidos)? Sem isso a poção não aparece com nome nem pode ser criada. */
export const isPotionUnlocked = (elementId: string, defeated: readonly string[] | undefined): boolean =>
  (defeated ?? []).includes(elementId);

/** Cria UMA poção: reconfere o saldo sobre o `prev` (toque duplo no mesmo lote) e consome exatamente o custo. Sem saldo = o MESMO objeto. */
export function craftPotion<T extends PotionState>(prev: T, elementId: string): T {
  if (!isPotionUnlocked(elementId, prev.defeatedElements) || !canAffordPotion(prev.essences, elementId, prev.foodInventory)) return prev;
  const plano = elementId === ELEMENTO_NEUTRO_ID ? neutroPlano(prev.essences, prev.foodInventory) : null;
  const gasto = spendEssences(prev, plano ? plano.essences : potionCost(elementId));
  if (!gasto) return prev;
  const inv = { ...prev.foodInventory };
  for (const i of plano ? plano.potions : potionIngredients(elementId)) {
    const pk = potionKey(i.id);
    inv[pk] = (inv[pk] ?? 0) - i.qty;
    if (inv[pk] <= 0) delete inv[pk];
  }
  if (needsFlask(elementId)) {
    inv[FLASK_KEY] -= 1;
    if (inv[FLASK_KEY] <= 0) delete inv[FLASK_KEY];
  }
  const k = potionKey(elementId);
  return { ...gasto, foodInventory: { ...inv, [k]: (inv[k] ?? 0) + 1 } };
}

/** Leitura tolerante do save: só ids do catálogo. */
export const sanitizeElementId = (raw: unknown): string | undefined => (isPotionElement(raw) ? raw : undefined);

/** Na evolução o elemento de poção da forma anterior não passa adiante (volta ao da jornada). Sem nada ativo = o MESMO objeto. */
export function limparPocaoAoEvoluir<T extends { potionElement?: string }>(prev: T): T {
  return prev.potionElement === undefined ? prev : { ...prev, potionElement: undefined };
}

/**
 * Save com poção PENDENTE do modelo antigo (`evolutionPotion`, até 30/11/2026): ela volta ao inventário (sem gastar frasco) e o campo
 * some. O cristal em curso perde a chave congelada com esse elemento, para a arte nascer na forma normal. Idempotente.
 */
export function devolverPocaoPendente<T extends { foodInventory: Record<string, number>; evolutionCrystal?: { to: string; key?: string } }>(s: T): T {
  const { evolutionPotion, ...resto } = s as T & { evolutionPotion?: unknown };
  if (evolutionPotion === undefined) return s;
  const out = resto as unknown as T;
  const id = sanitizeElementId(evolutionPotion);
  if (!id) return out;
  const k = potionKey(id);
  const c = out.evolutionCrystal;
  return {
    ...out,
    foodInventory: { ...out.foodInventory, [k]: (out.foodInventory[k] ?? 0) + 1 },
    ...(c && c.key === `${c.to}@${id}` ? { evolutionCrystal: { ...c, key: undefined } } : {}),
  };
}

/**
 * Migração tolerante (10/11/2026): `potionElement` persistido que NÃO é da forma atual é lixo de versão antiga (a poção sobrevivia a
 * queda e a troca de forma). Ela só é legítima se o elemento equipado da forma atual é ela; sem equipado (save muito antigo) é mantida.
 */
export function curarPocaoOrfa(potion: string | undefined, evolutionStage: string | undefined, equip: Record<string, string> | undefined): string | undefined {
  if (!potion) return undefined;
  const equipado = evolutionStage ? equip?.[evolutionStage] : undefined;
  // `original` equipada: a poção viva é o elemento BASE posto por `forcarOriginal` (`formaSnapshot.ts`) — legítima, não órfã.
  return equipado && equipado !== 'original' && equipado !== potion ? undefined : potion;
}

/** Entradas de `SPECIAL_ITEMS`, uma por elemento do catálogo. */
export const POTION_SPECIAL_ITEMS: Record<string, SpecialItem> = Object.fromEntries(
  [...ESSENCE_ELEMENT_IDS, ELEMENTO_NEUTRO_ID].map(id => {
    const key = potionKey(id);
    const item: SpecialItem = {
      emoji: key, kind: 'potion',
      namePt: `Poção de ${essenceName(id, true).replace(/^Essência de /, '')}`, nameEn: `${essenceName(id, false).replace(/ Essence$/, '')} Potion`,
      descPt: TEXTO_POCAO.pt,
      descEn: TEXTO_POCAO.en,
    };
    return [key, item];
  }),
);
