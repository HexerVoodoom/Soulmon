import type { DayMarks } from './dayPlan';
import type { JourneyKeyId } from './focusJourney';

/** SAPO (Eat the Frog) e GRILO (2 minutos): a chave que cada um paga na Oficina. */
export type MarkKind = 'frog' | 'cricket';
export const MARK_KEY: Record<MarkKind, JourneyKeyId> = { frog: 'brejo', cricket: 'relampago' };
export const MARK_KINDS: readonly MarkKind[] = ['frog', 'cricket'];
/** Flag em `grants`: o tutorial do gesto já foi visto (vale em todos os aparelhos). */
export const COACH_SAPO_GRILO = 'coach-sapo-grilo';

/** D-115: no dia vale 1 sapo OU até 3 grilos (um ou outro). */
export const MAX_CRICKETS = 3;
/** D-115: duração e tamanho dos reforços dos pratos de sapo e grilo (nada de combate). */
export const MARK_BUFF_HOURS = 12;
export const FROG_XP_PCT = 5;
export const CRICKET_REGEN_PCT = 5;

export const markIds = (m: DayMarks, k: MarkKind): readonly string[] => (k === 'frog' ? (m.frogId ? [m.frogId] : []) : (m.cricketIds ?? []));
export const hasMark = (m: DayMarks, k: MarkKind, id: string): boolean => markIds(m, k).includes(id);
/** Marcar um tipo tira o outro; o 4º grilo é ignorado. */
export function addMark(m: DayMarks, k: MarkKind, id: string): DayMarks {
  if (k === 'frog') return { frogId: id };
  const ids = m.cricketIds ?? [];
  if (ids.includes(id)) return m;
  return ids.length >= MAX_CRICKETS ? m : { cricketIds: [...ids, id] };
}
export function removeMark(m: DayMarks, k: MarkKind, id: string): DayMarks {
  if (k === 'frog') return m.frogId === id ? {} : m;
  if (!m.cricketIds?.includes(id)) return m;
  const ids = m.cricketIds.filter(x => x !== id);
  return ids.length ? { cricketIds: ids } : {};
}
