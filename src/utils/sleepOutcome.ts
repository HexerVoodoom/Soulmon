/**
 * SONHO OU PESADELO (S48, dono 06/12/2026): ao acordar, UMA função decide o que vem, por SEMENTE (sem `Math.random`, sem reroll ao
 * reabrir). Base 50%; quanto MAIS da meta do dia que acabou a pessoa cumpriu, maior a chance de SONHO; quanto MENOS, maior a de
 * PESADELO. Nunca é certo: a chance fica em [`DREAM_MIN`, `DREAM_MAX`]. Substitui o ciclo "1 sonho bom a cada 6 pesadelos" (§15/10/2026).
 * Tom: convite, nunca veredito sobre o dia (veto #12 da Janela de Descanso). Módulo PURO; o `App` só delega.
 * Spec: `docs/design/SONHOS-TELA-CHEIA.md`.
 */
import { hashDayKey, type NightmareState } from './nightmares';

/** Inclinação: f=1 → 0,90 (limitado a 0,85); f=0,5 → 0,5; f=0 → 0,10 (limitado a 0,15). */
export const DREAM_K = 0.8;
export const DREAM_MIN = 0.15;
export const DREAM_MAX = 0.85;
/** Quantas noites decididas o save guarda (higiene; só a de hoje importa). */
export const MAX_OUTCOMES = 14;

export type SleepOutcome = 'dream' | 'nightmare';

/** A fração da meta do dia que acabou (0..1). Sem meta (nada cadastrado) = 0,5, neutro. Mesma unidade de esforço da regra de coração. */
export function goalFraction(done: number, goal: number): number {
  if (!Number.isFinite(done) || !Number.isFinite(goal) || goal <= 0) return 0.5;
  return Math.min(1, Math.max(0, done / goal));
}

/** p(sonho) para uma fração da meta. Monótona crescente e limitada. */
export function dreamChance(fraction: number): number {
  const f = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0.5;
  return Math.min(DREAM_MAX, Math.max(DREAM_MIN, 0.5 + DREAM_K * (f - 0.5)));
}

/** A semente da noite: o dia do jogador (o da manhã) + o saveId. Mesma noite, mesma semente. */
export const outcomeSeed = (dayKey: string, saveId: string): number => hashDayKey(`${dayKey}|${saveId}`);

/** Decide a noite. `seed` = inteiro de 32 bits (`outcomeSeed`). */
export function sleepOutcome(seed: number, fraction: number): SleepOutcome {
  const u = (seed >>> 0) / 4294967296; // [0, 1)
  return u < dreamChance(fraction) ? 'dream' : 'nightmare';
}

const entry = (dayKey: string, kind: SleepOutcome) => `${dayKey}|${kind}`;

/** O que já foi decidido para esta noite, se foi. */
export function recordedOutcome(nm: NightmareState | undefined, dayKey: string): SleepOutcome | undefined {
  const list = nm?.outcomes ?? [];
  if (list.includes(entry(dayKey, 'dream'))) return 'dream';
  if (list.includes(entry(dayKey, 'nightmare'))) return 'nightmare';
  return undefined;
}

/** Grava a decisão UMA vez por noite. Idempotente: noite já decidida devolve a MESMA referência (StrictMode/2x não troca o resultado). */
export function recordOutcome(nm: NightmareState, dayKey: string, kind: SleepOutcome): NightmareState {
  if (!dayKey || recordedOutcome(nm, dayKey)) return nm;
  return { ...nm, outcomes: [...(nm.outcomes ?? []), entry(dayKey, kind)].slice(-MAX_OUTCOMES) };
}
