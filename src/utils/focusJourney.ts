/**
 * A JORNADA DO FOCO (§247, plano `D:/Soulmon/planos/focus-jornada.md`): dono único da regra pura da jornada.
 * Espelho no servidor: `functions/api/_focusJourney.js` (paridade em `focusJourney.parity.test.ts`). O servidor é a autoridade
 * do relógio e do pagamento; aqui mora o desenho (trilha), a mesma lista de baús pela seed e os tetos.
 * Puro: sem React, sem storage, `now` por parâmetro.
 */
import { FOCUS_ENVIRONMENTS, type FocusEnvironmentId } from './focusExpedition';
import type { MaterialId } from './buildingQuests';
import { ESSENCE_ELEMENT_IDS, essenceComposition } from './elementDex';

/** As 6 chaves, uma por técnica de preparo (a etapa antiga de `focoSessao.ts`). */
export const JOURNEY_KEYS = ['bancada', 'relampago', 'quadrantes', 'brejo', 'elo', 'pena'] as const;
export type JourneyKeyId = typeof JOURNEY_KEYS[number];
export const KEY_OF_STEP: Record<JourneyKeyId, 'preparar' | 'dois-minutos' | 'eisenhower' | 'sapo' | 'se-entao' | 'esvaziar'> = {
  bancada: 'preparar', relampago: 'dois-minutos', quadrantes: 'eisenhower', brejo: 'sapo', elo: 'se-entao', pena: 'esvaziar',
};
export const isJourneyKey = (v: unknown): v is JourneyKeyId => (JOURNEY_KEYS as readonly unknown[]).includes(v);

/** Baús por ritmo: nenhuma faixa paga mais baú por minuto que a 25/5 (0,24/min): 15/5 = 0,20, 50/10 = 0,20, 90/20 = 0,17. */
export const JOURNEY_MODES = { p15: { focusMin: 15, chests: 3 }, p25: { focusMin: 25, chests: 6 }, p50: { focusMin: 50, chests: 10 }, p90: { focusMin: 90, chests: 15 } } as const;
export type JourneyMode = keyof typeof JOURNEY_MODES;
export const SPECIAL_CHANCE = 0.4;

/** Tetos diários (D-6, dono 08/11/2026). */
export const JOURNEY_ITEMS_DAILY_CAP = 28;
export const JOURNEY_ESSENCES_DAILY_CAP = 24;
/** Essência por sessão (dono, 29/11/2026): cada jornada dá até 8. */
export const JOURNEY_SESSION_ESSENCES_CAP = 8;
/** Teto de itens por sessão (dono, 22/11/2026): 1 item por baú, então = nº de baús. Essência tem teto próprio (diário). */
export const JOURNEY_SESSION_ITEMS_CAP = { p15: 3, p25: 6, p50: 10, p90: 15 } as const;
/** Essência por nº de elementos do cenário (1..4): chance no baú comum e qty no baú especial de essência (dono, 22/11/2026). */
export const ESSENCE_BY_ELEMENTS: Record<1 | 2 | 3 | 4, { common: number; special: number }> = {
  1: { common: 0.10, special: 1 }, 2: { common: 0.15, special: 1 }, 3: { common: 0.20, special: 2 }, 4: { common: 0.25, special: 2 },
};
export const JOURNEY_COMPLETIONS_REWARDED = 4;
/** Focos extras por dia (depois dos 4 recompensados) que ainda dão um item simples (§302). */
export const JOURNEY_EXTRA_COMPLETIONS = 3;
/** Pausas por foco (D-4). */
export const JOURNEY_MAX_PAUSES = 3;
export const JOURNEY_MAX_PAUSED_MS = 30 * 60_000;

/** Elementos de cada cenário (ids de `CLASS_ELEMENT_ORDER`): os 20 base, cada um em UM cenário só (dono aprovou, 23/11/2026). A essência parte de um deles (uniforme) e pode combiná-lo com outros (`pickEssence`). */
export const ENV_ELEMENTS: Record<FocusEnvironmentId, readonly string[]> = {
  forest: ['planta', 'vida', 'vigor', 'ar'], shore: ['agua', 'eletricidade', 'som'], cavern: ['terra', 'fogo', 'sombra', 'morte'],
  garden: ['fada', 'luz', 'arcano'], workshop: ['industrial', 'marcial', 'vileza'], observatory: ['espaco', 'tempo', 'gravidade'],
};
/** Chance da 2ª essência extra de cada baú da trilha. */
export const ESSENCE_SECOND_CHANCE = 0.6;
/** Essência com 1, 2, 3 ou 4 elementos (dono, 29/11/2026, spec 15.5). */
export const ESSENCE_SIZE_ODDS: readonly number[] = [0.6, 0.25, 0.1, 0.05];
const combosCache = new Map<string, string[][]>();
/** As essências que contêm o elemento `base`, por nº de elementos (índice 0 = só ele). Espelho literal no servidor. */
export function essenceCombos(base: string): string[][] {
  let c = combosCache.get(base);
  if (!c) {
    c = [[], [], [], []];
    for (const id of ESSENCE_ELEMENT_IDS) {
      const comp = essenceComposition(id);
      // 5+ componentes (Primordial, Nulo) caem no degrau de 4; as chances por degrau não mudam.
      if (comp?.includes(base)) c[Math.min(4, comp.length) - 1].push(id);
    }
    combosCache.set(base, c);
  }
  return c;
}
/** Sorteia a essência do cenário: um elemento do cenário (uniforme), o tamanho e a combinação. Sem combinação do tamanho, desce um. */
export function pickEssence(env: FocusEnvironmentId, rng: () => number): string {
  const a = ENV_ELEMENTS[env];
  const base = a[Math.min(a.length - 1, Math.floor(rng() * a.length))];
  const r = rng();
  let n = 0;
  for (let acc = ESSENCE_SIZE_ODDS[0]; n < 3 && r >= acc; acc += ESSENCE_SIZE_ODDS[++n]);
  const combos = essenceCombos(base);
  while (n > 0 && !combos[n].length) n--;
  const lista = combos[n];
  const q = rng();
  return lista[Math.min(lista.length - 1, Math.floor(q * lista.length))];
}
// Ordem FIXA e igual à do servidor (functions/api/_focusJourney.js): a ordem alimenta o sorteio, então não derivar de UNIQUE_FOODS (que segue a ordem das categorias).
export const JOURNEY_FOODS: readonly string[] = ['🥩', '🥗', '🍎', '☕', '🧃', '🍚', '🍕', '🍭'];

export function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface JourneyChest { k: number; at: number; type: 'common' | JourneyKeyId }

/** Os baús da jornada: posição `at` (0..1 do foco) e tipo, só pela seed. */
export function journeyChests(seed: number, mode: JourneyMode): JourneyChest[] {
  const n = JOURNEY_MODES[mode].chests;
  const rng = mulberry(seed ^ 0x51ed);
  const out: JourneyChest[] = [];
  for (let k = 0; k < n; k++) {
    const jitter = (rng() - 0.5) * (0.5 / n);
    const special = rng() < SPECIAL_CHANCE;
    const type = special ? JOURNEY_KEYS[Math.min(JOURNEY_KEYS.length - 1, Math.floor(rng() * JOURNEY_KEYS.length))] : 'common';
    out.push({ k, at: Math.round(((k + 0.5) / n + jitter) * 1e6) / 1e6, type });
  }
  return out;
}

export interface JourneyClock { startAt: number; pausedMs: number; pausedAt: number | null; mode: JourneyMode }

/** Tempo de foco decorrido (sem as pausas; parado além de 30 min volta a contar, D-4). */
export function focusElapsed(c: JourneyClock, now: number): number {
  const parado = Math.min(JOURNEY_MAX_PAUSED_MS, c.pausedMs + (c.pausedAt !== null ? Math.max(0, now - c.pausedAt) : 0));
  return Math.max(0, now - c.startAt - parado);
}
/** Instante (relógio do servidor) em que o foco acaba, ou `null` em pausa (o fim anda enquanto pausado). Dono do aviso "hora do descanso". */
export function focusEndAt(c: JourneyClock): number | null {
  if (c.pausedAt !== null) return null;
  return c.startAt + JOURNEY_MODES[c.mode].focusMin * 60_000 + Math.min(JOURNEY_MAX_PAUSED_MS, c.pausedMs);
}
/** Progresso 0..1 do foco. */
export function journeyProgress(c: JourneyClock, now: number): number {
  return Math.min(1, focusElapsed(c, now) / (JOURNEY_MODES[c.mode].focusMin * 60_000));
}

export type JourneyItem = { kind: 'material'; id: MaterialId; qty: number } | { kind: 'food'; id: string; qty: number } | { kind: 'essence'; id: string; qty: number };

/** O que um baú dá. Especial sem a chave dá o comum (D-2). Determinístico pela seed e pelo índice. */
export function chestLoot(seed: number, chest: JourneyChest, keys: readonly string[], env: FocusEnvironmentId, elems = ENV_ELEMENTS[env].length, /** Baú da trilha leva as essências extras; o prêmio de conclusão não. */ extra = true): JourneyItem[] {
  const tier = ESSENCE_BY_ELEMENTS[Math.max(1, Math.min(4, Math.floor(elems) || 1)) as 1 | 2 | 3 | 4];
  const rng = mulberry((seed ^ Math.imul(chest.k + 1, 0x9e3779b1)) >>> 0);
  const mats = FOCUS_ENVIRONMENTS.find(e => e.id === env)!.materials as readonly MaterialId[];
  const pick = <T,>(a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(rng() * a.length))];
  const mat = (): JourneyItem => ({ kind: 'material', id: pick(mats), qty: 1 });
  const food = (): JourneyItem => ({ kind: 'food', id: pick(JOURNEY_FOODS), qty: 1 });
  const ess = (qty: number): JourneyItem => ({ kind: 'essence', id: pickEssence(env, rng), qty });
  const common = (): JourneyItem[] => (rng() < tier.common ? [ess(1)] : [Math.floor(rng() * 5) < 4 ? mat() : food()]);
  const especial = (type: JourneyKeyId): JourneyItem[] => {
    switch (type) {
      case 'bancada': return [food()];
      case 'relampago': return [mat()];
      case 'quadrantes': return [mat()];
      case 'brejo': return [ess(tier.special)];
      case 'elo': return [mat()];
      case 'pena': return [mat()];
    }
  };
  /* Baú especial paga 1 item raro (teto por sessão = 1 item/baú). */
  const base = chest.type === 'common' || !keys.includes(chest.type) ? common() : especial(chest.type);
  if (!extra) return base;
  /* Dono, 29/11/2026: a jornada rende perto do teto de 8 essências — 1 certa por baú e a 2ª em 60%, sorteadas depois do conteúdo. */
  const bonus = [ess(1)];
  if (rng() < ESSENCE_SECOND_CHANCE) bonus.push(ess(1));
  return [...base, ...bonus];
}

/** Prêmio de concluir a n-ésima sessão do dia (1-based). A 1ª dá a chave da masmorra (fora daqui) + um baú comum. */
export function completionLoot(seed: number, nth: number, env: FocusEnvironmentId): JourneyItem[] {
  if (nth === 1) return chestLoot(seed, { k: 999, at: 1, type: 'common' }, [], env, undefined, false);
  if (nth <= JOURNEY_COMPLETIONS_REWARDED) {
    const rng = mulberry((seed ^ 0xc0ffee) >>> 0);
    return [{ kind: 'essence', id: pickEssence(env, rng), qty: 1 }, { kind: 'food', id: JOURNEY_FOODS[Math.min(JOURNEY_FOODS.length - 1, Math.floor(rng() * JOURNEY_FOODS.length))], qty: 1 }];
  }
  /* Ciclos extras do Pomodoro (§302): do 5º ao 7º foco do dia, UM item simples (baú comum), sem Bits; depois disso nada. */
  if (nth <= JOURNEY_COMPLETIONS_REWARDED + JOURNEY_EXTRA_COMPLETIONS) return chestLoot(seed, { k: 998, at: 1, type: 'common' }, [], env, undefined, false);
  return [];
}

export interface JourneyLedger { day: string; items: number; ess: number; done: number; claims: string[] }
export const emptyLedger = (day: string): JourneyLedger => ({ day, items: 0, ess: 0, done: 0, claims: [] });

/** O que o servidor já pagou no dia, por recibo (o cliente credita o que ainda não está no save). */
export type JourneyGrants = Record<string, JourneyItem[]>;

/** O teto diário de itens já foi usado? Daí em diante os baús abrem vazios (`capLoot` corta em silêncio): a UI avisa em vez de mostrar baú vazio. */
export const journeyItemsCapReached = (ledger: Pick<JourneyLedger, 'items'> | null | undefined): boolean => !!ledger && ledger.items >= JOURNEY_ITEMS_DAILY_CAP;

/** PISO do baú (dono, 02/12/2026): baú/conclusão NUNCA vem vazio. Passou do teto (ou o foco do dia não paga mais)? Vem 1 comida, FORA dos tetos. Espelho: `functions/api/_focusJourney.js`. */
export function floorLoot(seed: number, k: number): JourneyItem[] {
  const n = JOURNEY_FOODS.length;
  return [{ kind: 'food', id: JOURNEY_FOODS[(((seed ^ Math.imul(k + 7, 0x9e3779b1)) >>> 0) % n)], qty: 1 }];
}

/** Aplica os tetos do dia: corta o que passa e devolve o que entrou + o razão novo. Idempotente por `claimId`. */
export function capLoot(ledger: JourneyLedger, claimId: string, items: readonly JourneyItem[], /** Essência que ESTA jornada já recebeu. */ essRun = 0): { granted: JourneyItem[]; ledger: JourneyLedger } {
  if (ledger.claims.includes(claimId)) return { granted: [], ledger };
  let { items: it, ess } = ledger;
  const granted: JourneyItem[] = [];
  for (const x of items) {
    if (x.kind === 'essence') { const q = Math.min(x.qty, JOURNEY_ESSENCES_DAILY_CAP - ess, JOURNEY_SESSION_ESSENCES_CAP - essRun); if (q > 0) { granted.push({ ...x, qty: q }); ess += q; essRun += q; } }
    else { const q = Math.min(x.qty, JOURNEY_ITEMS_DAILY_CAP - it); if (q > 0) { granted.push({ ...x, qty: q }); it += q; } }
  }
  return { granted, ledger: { ...ledger, items: it, ess, claims: [...ledger.claims, claimId].slice(-80) } };
}

// ── Desenho da trilha (só cliente) ───────────────────────────────────────────
export interface TrailPoint { x: number; y: number }
/** Espinha da trilha em coordenadas 0..1 (x) e 0..blocos (y, de baixo para cima). */
export function trailSpine(seed: number, mode: JourneyMode, blocks: number = JOURNEY_MODES[mode].chests): TrailPoint[] {
  const rng = mulberry(seed ^ 0x7a11);
  const pts: TrailPoint[] = [];
  let x = 0.5;
  for (let i = 0; i <= blocks * 8; i++) {
    pts.push({ x, y: i / 8 });
    const g = (rng() + rng() + rng() - 1.5) * 0.24;
    x = Math.min(0.8, Math.max(0.2, x + g));
  }
  return pts;
}
/** Ponto da espinha na fração `f` (0..1) do comprimento, por interpolação linear entre pontos (o traçado suaviza no render). */
export function trailAt(spine: readonly TrailPoint[], f: number): TrailPoint {
  const seg: number[] = [0];
  for (let i = 1; i < spine.length; i++) seg.push(seg[i - 1] + Math.hypot(spine[i].x - spine[i - 1].x, spine[i].y - spine[i - 1].y));
  const total = seg[seg.length - 1];
  const s = Math.min(1, Math.max(0, f)) * total;
  let i = 1;
  while (i < seg.length - 1 && seg[i] < s) i++;
  const t = seg[i] === seg[i - 1] ? 0 : (s - seg[i - 1]) / (seg[i] - seg[i - 1]);
  return { x: spine[i - 1].x + (spine[i].x - spine[i - 1].x) * t, y: spine[i - 1].y + (spine[i].y - spine[i - 1].y) * t };
}
