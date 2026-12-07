import type { DayMarks } from './dayPlan';
import type { JourneyKeyId } from './focusJourney';
import { keyReceiptId, keysCreditedOn, type JourneyCredited } from './focusBoard';

/** SAPO (Eat the Frog) e GRILO (2 minutos): a chave que cada um paga na Oficina. */
export type MarkKind = 'frog' | 'cricket';
export const MARK_KEY: Record<MarkKind, JourneyKeyId> = { frog: 'brejo', cricket: 'relampago' };
export const MARK_KINDS: readonly MarkKind[] = ['frog', 'cricket'];
/** Flag em `grants`: o tutorial do gesto já foi visto (vale em todos os aparelhos). */
export const COACH_SAPO_GRILO = 'coach-sapo-grilo';

export const markId = (m: DayMarks, k: MarkKind): string | undefined => (k === 'frog' ? m.frogId : m.cricketId);
export const withMark = (m: DayMarks, k: MarkKind, id: string | undefined): DayMarks => ({ ...m, [k === 'frog' ? 'frogId' : 'cricketId']: id });

/** Chaves que o compromisso ainda NÃO pagou hoje (1 Brejo e 1 Relâmpago por dia, mesmo ao mover o ícone ou reabrir). */
export function newMarkKeys(marks: DayMarks, credited: JourneyCredited | undefined, day: string): JourneyKeyId[] {
  const have = keysCreditedOn(credited, day);
  return MARK_KINDS.filter(k => markId(marks, k)).map(k => MARK_KEY[k]).filter(k => !have.includes(k));
}

/** Os recibos para `applyJourneyGrants` (sem item: a chave em si vai para a Oficina). */
export const markKeyGrants = (keys: readonly JourneyKeyId[]): Record<string, never[]> => Object.fromEntries(keys.map(k => [keyReceiptId(k), []]));
