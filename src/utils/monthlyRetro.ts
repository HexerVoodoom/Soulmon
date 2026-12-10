/**
 * RETROSPECTIVA MENSAL — dona única da regra (decisão do dono em modal, 09/12/2026).
 *  · conta o MÊS ANTERIOR (dia local); abre na Home entre os dias 1 e 7, uma vez por mês, só com algo a dizer;
 *  · mostra hábitos cumpridos, tarefas pontuais, dias com algo feito e o hábito mais constante; nada em zero (§13.4);
 *  · sem bônus, sem comparação; a semanal tem a frente: no dia em que ela aparece, a mensal espera o dia seguinte.
 */
import { parseDayKeyLocal } from './dayKeyParse';
import { mondayOf, needsWeeklyRetro, type RetroState } from './weeklyRetro';

export const MONTHLY_RETRO_LAST_DAY = 7;

export interface MonthlyRetroState extends RetroState { lastMonthlyRetro?: string }

export interface MonthlyRetro {
  /** Mês contado, `YYYY-MM`. */
  month: string;
  /** Dias de hábito cumpridos (escudo conta como feito, como na semanal). */
  habitsDone: number;
  tasksDone: number;
  /** Dias do mês com pelo menos um hábito feito ou tarefa concluída. */
  activeDays: number;
  top: { name: string; done: number } | null;
}

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// shortcut: `completedTasks` guarda 200 itens, um mês acima disso conta a menos; trocar por contador no save se acontecer.
export function monthlyRetro(state: MonthlyRetroState, now: Date): MonthlyRetro {
  const month = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const days = new Set<string>();
  const inMonth = (d: Date | null): d is Date => !!d && monthKey(d) === month;
  let habitsDone = 0;
  let top: MonthlyRetro['top'] = null;
  for (const a of state.activities ?? []) {
    const r = state.habitRhythms?.[a.id];
    if (!r) continue;
    const done = r.done.map(parseDayKeyLocal).filter(inMonth);
    done.forEach(d => days.add(d.toDateString()));
    const n = done.length + r.shielded.map(parseDayKeyLocal).filter(inMonth).length;
    habitsDone += n;
    if (done.length > (top?.done ?? 0)) top = { name: a.name ?? '', done: done.length };
  }
  let tasksDone = 0;
  for (const t of state.completedTasks ?? []) {
    const at = t.completedAt ? new Date(t.completedAt) : null;
    if (!at || !inMonth(at)) continue;
    tasksDone++;
    days.add(at.toDateString());
  }
  return { month, habitsDone, tasksDone, activeDays: days.size, top };
}

export function needsMonthlyRetro(state: MonthlyRetroState, now: Date): boolean {
  // Dia 7 numa segunda é da semanal: a janela ganha o dia 8 para a mensal não se perder.
  const extra = new Date(now.getFullYear(), now.getMonth(), MONTHLY_RETRO_LAST_DAY).getDay() === 1 ? 1 : 0;
  if (now.getDate() > MONTHLY_RETRO_LAST_DAY + extra) return false;
  if (needsWeeklyRetro(state, now)) return false;
  // Semanal já fechada HOJE (segunda): a mensal fica para amanhã.
  if (now.getDay() === 1 && state.lastWeeklyRetroDate === mondayOf(now).toDateString()) return false;
  const r = monthlyRetro(state, now);
  if (state.lastMonthlyRetro === r.month) return false;
  return r.habitsDone > 0 || r.tasksDone > 0;
}
