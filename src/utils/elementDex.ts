/**
 * DEX DE ELEMENTOS (27/10/2026, decisão do dono) — dono único de "quais elementos o jogador já derrotou".
 *
 * `GameState.defeatedElements` é a lista de ids (20 base + 190 derivados) de elementos de inimigos IDENTIFICADOS que o jogador
 * já venceu (Fenda/Masmorra, Elemental Fusion, Arena, Torneio). Começa VAZIA para todos (sem retroativo), só cresce, e é
 * idempotente. Vencer um inimigo COMPOSTO libera só o id do composto, nunca as bases dele.
 * A forma é espelhada no servidor (`functions/api/_elementDex.js`, teste de paridade `elementDex.parity.test.js`).
 */
import { CLASS_ELEMENT_ORDER } from './soulProfile/types';
import { DERIVED_ELEMENT_PAIRS } from './soulProfile/derivedElements';
import { CURATED_ELEMENT_IDS, ELEMENTOS_CURADOS, isCuratedElement, curatedComponents } from './elementosCurados';

/** Teto da lista no save (20 base + 190 derivados + 50 curados + neutro = 261; 01/11/2026; + 6 do lote 4 + 3 promovidos = 270, 05/11/2026; + 4 do lote 5 = 274, 23/11/2026; + 16 promovidos = 290, 26/12/2026). */
export const ELEMENT_DEX_MAX = 290;

export const BASE_ELEMENT_IDS: readonly string[] = CLASS_ELEMENT_ORDER;
export const DERIVED_ELEMENT_IDS: readonly string[] = DERIVED_ELEMENT_PAIRS.map(d => d.id);
/** Todos os elementos do dex, na ordem: 20 base e depois os derivados. */
export const ALL_ELEMENT_IDS: readonly string[] = [...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS];

const KNOWN: ReadonlySet<string> = new Set(ALL_ELEMENT_IDS);
const PAIR_ID = new Map<string, string>(DERIVED_ELEMENT_PAIRS.map(d => [[...d.componentes].sort().join('+'), d.id]));
const COMPONENTS = new Map<string, readonly [string, string]>(DERIVED_ELEMENT_PAIRS.map(d => [d.id, d.componentes]));

export const isDexElement = (id: unknown): id is string => typeof id === 'string' && KNOWN.has(id);

/**
 * O que a aba Elemento da BIBLIOTECA mostra (01/11/2026): o catálogo acima + os 50 curados (212–261) + neutro
 * (`elementosCurados.ts`). `ALL_ELEMENT_IDS`/`isDexElement` continuam sendo o catálogo da Loja/Poção.
 */
export const LIBRARY_ELEMENT_IDS: readonly string[] = [...ALL_ELEMENT_IDS, ...CURATED_ELEMENT_IDS];
/**
 * Elementos que têm ESSÊNCIA e POÇÃO (08/11/2026, dono: curados "funcionam iguais aos equivalentes"): os 210 do catálogo + os 63 curados
 * (sem o `neutro`, que é do corvo). `ALL_ELEMENT_IDS` segue fixo em 210 (Forja Hex, arte de item, paridade da Loja).
 */
export const ESSENCE_ELEMENT_IDS: readonly string[] = [...ALL_ELEMENT_IDS, ...ELEMENTOS_CURADOS.map(e => e.id)];
const ESSENCE_KNOWN: ReadonlySet<string> = new Set(ESSENCE_ELEMENT_IDS);
export const isEssenceElement = (id: unknown): id is string => typeof id === 'string' && ESSENCE_KNOWN.has(id);
/** Bases distintas de um elemento com essência: base = ele mesmo; par = 2; curado = 3–4. `undefined` se não tem essência. */
export function essenceComposition(id: string): readonly string[] | undefined {
  if (!isEssenceElement(id)) return undefined;
  const comp = elementComponents(id) ?? curatedComponents(id);
  return comp ? [...new Set(comp)] : [id];
}

export const isLibraryElement = (id: unknown): id is string => isDexElement(id) || isCuratedElement(id);

/**
 * Tudo o que vencer um inimigo destranca na Biblioteca: o id de `elementIdOfFoe(elements)` (como sempre) e, se o elemento do
 * SPRITE for curado/neutro, ele também (Geyzor destranca `vapor` como antes E `geiser`; o corvo destranca `neutro`).
 */
export function dexIdsOfFoe(foe: { elements?: readonly (string | undefined | null)[] | null; element?: string | null } | undefined | null): string[] {
  if (!foe) return [];
  const out: string[] = [];
  const a = elementIdOfFoe(foe.elements);
  if (a) out.push(a);
  if (isCuratedElement(foe.element) && !out.includes(foe.element)) out.push(foe.element);
  return out;
}

/** Os dois componentes de um derivado; `undefined` para base/desconhecido. */
export const elementComponents = (id: string): readonly [string, string] | undefined => COMPONENTS.get(id);

/**
 * O id de elemento de um inimigo a partir dos elementos dele: 1 elemento (ou 2 iguais) → o base; 2 diferentes → o id do derivado
 * (só ele, nunca as bases). Desconhecido → `undefined` (inimigo não identificado não desbloqueia nada).
 */
export function elementIdOfFoe(elements: readonly (string | undefined | null)[] | undefined | null): string | undefined {
  const els = (elements ?? []).filter((e): e is string => typeof e === 'string');
  if (els.length === 0) return undefined;
  const [a, b] = els;
  if (els.length === 1 || a === b) return isDexElement(a) ? a : undefined;
  return PAIR_ID.get([a, b].sort().join('+'));
}

/** Forma segura da lista (sem a regra do catálogo, para o servidor espelhar igual): strings `[a-z_]{2,24}`, sem repetir, teto 290. */
export function sanitizeDefeatedElements(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const v of raw) {
    if (typeof v === 'string' && /^[a-z_]{2,24}$/.test(v) && !out.includes(v)) out.push(v);
    if (out.length >= ELEMENT_DEX_MAX) break;
  }
  return out;
}

/** Os ids que contam no dex da Biblioteca (catálogo + curados), deduplicados. */
export const dexUnlockedSet = (list: readonly string[] | undefined): Set<string> =>
  new Set((list ?? []).filter(isLibraryElement));

type ComDex = { defeatedElements?: string[]; conquistaBase?: unknown; conquistaContagem?: { evolucoes: number; megas: number; elementos: string[] } };

/** Adiciona elementos vencidos. IDEMPOTENTE: nada novo → devolve o MESMO objeto. Ignora o que não é do catálogo. */
export function applyElementsDefeated<T extends ComDex>(prev: T, ids: readonly (string | undefined)[]): T {
  const have = prev.defeatedElements ?? [];
  const faltam = (lista: readonly string[]) => [...new Set(ids)].filter((id): id is string => isLibraryElement(id) && !lista.includes(id));
  const novos = faltam(have);
  // Depois do reset geral, as conquistas do dex contam o que for vencido DE NOVO (o dex em si não zera).
  const contados = prev.conquistaContagem?.elementos ?? [];
  const recontar = prev.conquistaBase ? faltam(contados) : [];
  if (novos.length === 0 && recontar.length === 0) return prev;
  return {
    ...prev,
    ...(novos.length ? { defeatedElements: [...have, ...novos] } : null),
    ...(recontar.length ? { conquistaContagem: { evolucoes: 0, megas: 0, ...prev.conquistaContagem, elementos: [...contados, ...recontar] } } : null),
  };
}
