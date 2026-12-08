import type { DayMarks } from './dayPlan';
import type { JourneyKeyId } from './focusJourney';

/** SAPO (Eat the Frog) e GRILO (2 minutos): a chave que cada um paga na Oficina. */
export type MarkKind = 'frog' | 'cricket';
export const MARK_KEY: Record<MarkKind, JourneyKeyId> = { frog: 'brejo', cricket: 'relampago' };
export const MARK_KINDS: readonly MarkKind[] = ['frog', 'cricket'];
/** Flag em `grants`: o tutorial do gesto já foi visto (vale em todos os aparelhos). */
export const COACH_SAPO_GRILO = 'coach-sapo-grilo';

export const markId = (m: DayMarks, k: MarkKind): string | undefined => (k === 'frog' ? m.frogId : m.cricketId);
export const withMark = (m: DayMarks, k: MarkKind, id: string | undefined): DayMarks => ({ ...m, [k === 'frog' ? 'frogId' : 'cricketId']: id });
