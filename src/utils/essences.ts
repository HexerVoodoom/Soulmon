/**
 * ESSÊNCIAS DOS ELEMENTOS (28/10/2026, REGISTRO §183) — dono único. Todo inimigo de PvE derrotado dropa a essência do PRÓPRIO
 * elemento (composto = o id do composto; Pesadelo = `pesadelo`). Só COLETA: não há uso ainda. Drop ADICIONAL (não toca Bits/itens).
 *
 * `GameState.essences: Record<elementId, number>` (só cresce) e `GameState.essenceAway {day,count}` (quanto a descida AUTOMÁTICA da
 * Fenda já rendeu no dia do jogador — essa tem teto diário `ESSENCE_AWAY_DAILY_CAP`; a luta ativa NÃO tem teto).
 * A forma é espelhada no servidor (`functions/api/_essences.js`, `_dayCounters.js`; paridade em `essences.parity.test.js`).
 */
import { BASE_ELEMENT_IDS, elementIdOfFoe, isEssenceElement } from './elementDex';
import { ELEMENTO_NEUTRO_ID } from './elementoNeutro';
import { NIGHTMARE_ELEMENT } from './nightmareElement';
import { elementLabel } from './elementLabels';
import { elementoNomeDe } from './soulProfile/ficha/elementoNome';
import { bumpDailyIn } from './dailyMissions';

/** Teto por elemento no save (sanidade, não regra de jogo). */
export const ESSENCE_MAX_PER_ELEMENT = 1_000_000;
/** Sanidade: cabe o catálogo inteiro (210 + curados) + `pesadelo` + `neutro`, com folga (régua em `focusEssencia.test.ts`). */
export const ESSENCE_MAX_KEYS = 306;
/** Teto diário da descida AUTOMÁTICA (jogador fora / relatório de volta). Constante ÚNICA (o servidor limita o contador a 999). */
export const ESSENCE_AWAY_DAILY_CAP = 30;

/** Quantidade por estágio do inimigo: rookie 1, champion 2, ultimate/mega 3. Desconhecido = 1. */
export const ESSENCE_BY_STAGE: Readonly<Record<string, number>> = { rookie: 1, champion: 2, ultimate: 3, mega: 3 };
export const essenceQtyOfStage = (stage: string | undefined | null): number => ESSENCE_BY_STAGE[stage ?? ''] ?? 1;
/** Chefe da Feira: 5 + 1 a cada 5 níveis do evento (nível 1..20 → 5..9). Espelhado em `_feira.js` (`essenceDoChefe`). */
export const essenceQtyOfBoss = (level: number): number => 5 + Math.floor(Math.max(1, Math.min(20, Math.floor(level) || 1)) / 5);

export interface EssenceDrop { id: string; qty: number }

/** Quem deixa essência ao cair: os 289 do catálogo e o `neutro` do Corvo (o Pesadelo vem do próprio caminho dele). */
export const ehEssenciaColetavel = (id: unknown): id is string => isEssenceElement(id) || id === ELEMENTO_NEUTRO_ID;

/** Só a FORMA (a mesma do servidor): os chefes da Feira têm elemento próprio, fora dos 210 do dex, e dropam a essência dele. */
const isEssenceId = (id: unknown): id is string => typeof id === 'string' && /^[a-z_]{2,24}$/.test(id);

/** O drop de um inimigo a partir dos elementos e do estágio dele; `undefined` se o elemento não é identificável. */
export function essenceDropOfFoe(elements: readonly (string | undefined | null)[] | undefined | null, stage?: string | null): EssenceDrop | undefined {
  const id = elementIdOfFoe(elements);
  return id ? { id, qty: essenceQtyOfStage(stage) } : undefined;
}

/**
 * Os drops de um inimigo (08/11/2026): a essência do elemento dele (como sempre) E, se o elemento do SPRITE for um curado, a do
 * curado também ("equivalentes aos demais"). Mesmo critério de `dexIdsOfFoe`.
 */
export function essenceDropsOfFoe(foe: { elements?: readonly (string | undefined | null)[] | null; element?: string | null } | undefined | null, stage?: string | null): EssenceDrop[] {
  if (!foe) return [];
  const qty = essenceQtyOfStage(stage);
  const ids = new Set<string>();
  const a = elementIdOfFoe(foe.elements);
  if (a) ids.add(a);
  // 16/11/2026 (dono): o Neutro (o Corvo) também deixa essência, por isso `ehEssenciaColetavel` (ele continua FORA de `ESSENCE_ELEMENT_IDS`: sem preço no Cambista).
  if (ehEssenciaColetavel(foe.element)) ids.add(foe.element);
  return [...ids].map(id => ({ id, qty }));
}

/**
 * D-90 (dono, 08/12/2026): na AVENTURA do Match Tree cada inimigo DERROTADO (hp <= 0) deixa 1 essência, vencendo ou não.
 * `dropsOf` = os drops normais do inimigo; vale só UM, com qty 1: o do elemento que a tela mostra (`e.element`; no curado, o 1º drop é o do par), senão o primeiro.
 */
export function essenceOnePerDefeated<T extends { hp: number; element?: string }>(enemies: readonly T[], dropsOf: (e: T) => readonly EssenceDrop[]): EssenceDrop[] {
  return enemies.flatMap(e => {
    const drops = e.hp <= 0 ? dropsOf(e) : [];
    const drop = drops.find(d => d.id === e.element) ?? drops[0];
    return drop ? [{ id: drop.id, qty: 1 }] : [];
  });
}

/** Forma segura (espelho exato de `sanitizeEssences` do servidor): chaves `[a-z_]{2,24}`, valores inteiros 1..teto, no máx. ESSENCE_MAX_KEYS chaves. */
export function sanitizeEssences(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-z_]{2,24}$/.test(k) || typeof v !== 'number' || !Number.isFinite(v)) continue;
    const q = Math.min(ESSENCE_MAX_PER_ELEMENT, Math.floor(v));
    if (q < 1) continue;
    out[k] = q;
    if (++n >= ESSENCE_MAX_KEYS) break;
  }
  return out;
}

/** Teto do acumulado GASTO por elemento (sanidade). Monotônico no servidor: é o que permite o saldo `essences` baixar sem reabrir o furo. */
export const ESSENCE_SPENT_MAX_PER_ELEMENT = 1_000_000_000;

/** `GameState.essenceSpent`: quanto de cada essência já foi GASTO na vida (só cresce). Mesma forma de `essences`, teto próprio. Espelho: `_essences.js`. */
export function sanitizeEssenceSpent(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-z_]{2,24}$/.test(k) || typeof v !== 'number' || !Number.isFinite(v)) continue;
    const q = Math.min(ESSENCE_SPENT_MAX_PER_ELEMENT, Math.floor(v));
    if (q < 1) continue;
    out[k] = q;
    if (++n >= ESSENCE_MAX_KEYS) break;
  }
  return out;
}

export interface EssenceAway { day: string; count: number }
export function sanitizeEssenceAway(raw: unknown): EssenceAway | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as { day?: unknown; count?: unknown };
  if (typeof r.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.day) || typeof r.count !== 'number' || !Number.isFinite(r.count)) return undefined;
  return { day: r.day, count: Math.min(999, Math.max(0, Math.floor(r.count))) };
}

type EssenceState = { essences?: Record<string, number>; essenceAway?: EssenceAway; essenceSpent?: Record<string, number> };

/** Soma drops (ids fora do catálogo e qty<1 são ignorados). Nada novo → o MESMO objeto. */
export function applyEssences<T extends EssenceState>(prev: T, drops: readonly (EssenceDrop | undefined)[]): T {
  const have = prev.essences ?? {};
  let next: Record<string, number> | null = null;
  let ganhas = 0;
  for (const d of drops) {
    if (!d || !isEssenceId(d.id) || !(d.qty >= 1)) continue;
    next ??= { ...have };
    next[d.id] = Math.min(ESSENCE_MAX_PER_ELEMENT, (next[d.id] ?? 0) + Math.floor(d.qty));
    ganhas += Math.floor(d.qty);
  }
  // Missão da Vesca (12/11/2026, REGISTRO §314): "coletar 30 essências" conta tudo que ENTROU (drop, Cambista, chefe da Feira, Pesadelo).
  return next ? bumpDailyIn({ ...prev, essences: next }, 'essencia', ganhas) : prev;
}

/** A versão da descida AUTOMÁTICA: corta o que passar do teto do dia (`dayKey` = dia do jogador) e conta o que entrou. */
export function applyEssencesAway<T extends EssenceState>(prev: T, dropOrDrops: EssenceDrop | readonly (EssenceDrop | undefined)[] | undefined, dayKey: string, extraCap = 0): T {
  const drops = Array.isArray(dropOrDrops) ? dropOrDrops : [dropOrDrops as EssenceDrop | undefined];
  let cur: T = prev;
  for (const drop of drops) {
    if (!drop || !isEssenceId(drop.id) || !(drop.qty >= 1)) continue;
    const away = sanitizeEssenceAway(cur.essenceAway);
    const used = away && away.day === dayKey ? away.count : 0;
    const room = ESSENCE_AWAY_DAILY_CAP + extraCap - used;
    if (room <= 0) break;
    const qty = Math.min(room, Math.floor(drop.qty));
    cur = { ...applyEssences(cur, [{ id: drop.id, qty }]), essenceAway: { day: dayKey, count: used + qty } };
  }
  return cur;
}

/** Nome da essência (EN/PT): o do elemento; `pesadelo` tem o seu. */
export function essenceName(id: string, isPt: boolean): string {
  if (id === NIGHTMARE_ELEMENT) return isPt ? 'Essência de Pesadelo' : 'Nightmare Essence';
  const el = BASE_ELEMENT_IDS.includes(id) ? elementLabel(id, isPt) : (isPt ? elementoNomeDe(id).pt : elementoNomeDe(id).en);
  return isPt ? `Essência de ${el}` : `${el} Essence`;
}

/**
 * GASTAR essências (30/10/2026, Poção de Elemento): desconta do saldo e soma ao acumulado `essenceSpent`. Tudo-ou-nada: se qualquer
 * custo passa do saldo, devolve `null` (quem chama decide). O servidor deixa o saldo baixar SÓ pelo aumento de `essenceSpent`.
 */
export function spendEssences<T extends EssenceState>(prev: T, cost: readonly EssenceDrop[]): T | null {
  const have = { ...(prev.essences ?? {}) };
  const spent = { ...(prev.essenceSpent ?? {}) };
  for (const c of cost) {
    if (!isEssenceId(c.id) || !(c.qty >= 1)) continue;
    const q = Math.floor(c.qty);
    if ((have[c.id] ?? 0) < q) return null;
    have[c.id] -= q;
    if (have[c.id] <= 0) delete have[c.id];
    spent[c.id] = Math.min(ESSENCE_SPENT_MAX_PER_ELEMENT, (spent[c.id] ?? 0) + q);
  }
  return { ...prev, essences: have, essenceSpent: spent };
}
