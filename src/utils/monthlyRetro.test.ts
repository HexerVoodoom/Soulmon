import { describe, it, expect } from 'vitest';
import { monthlyRetro, needsMonthlyRetro, type MonthlyRetroState } from './monthlyRetro';
import { emptyRhythm } from './habitRhythm';

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);
const key = (y: number, m: number, d: number) => day(y, m, d).toDateString();
const state: MonthlyRetroState = {
  activities: [{ id: 'a', name: 'Ler' }, { id: 'b', name: 'Água' }],
  habitRhythms: {
    a: { ...emptyRhythm(), done: [key(2026, 11, 2), key(2026, 10, 30), key(2026, 12, 1)] },
    b: { ...emptyRhythm(), done: [key(2026, 11, 2), key(2026, 11, 3)], shielded: [key(2026, 11, 4)] },
  },
  completedTasks: [{ id: 't', completedAt: day(2026, 11, 5).toISOString() }, { id: 'u', completedAt: day(2026, 12, 1).toISOString() }],
};

describe('retrospectiva mensal', () => {
  it('conta só o mês anterior; escudo soma em hábitos, não em dias', () => {
    expect(monthlyRetro(state, day(2026, 12, 2))).toEqual({ month: '2026-11', habitsDone: 4, tasksDone: 1, activeDays: 3, top: { name: 'Água', done: 2 } });
  });
  it('janeiro conta dezembro do ano anterior', () => {
    expect(monthlyRetro(state, day(2027, 1, 3)).month).toBe('2026-12');
  });
  it('abre dias 1 a 7, uma vez por mês, só com algo a dizer', () => {
    expect(needsMonthlyRetro(state, day(2026, 12, 2))).toBe(true);
    expect(needsMonthlyRetro(state, day(2026, 12, 9))).toBe(false);
    expect(needsMonthlyRetro(state, day(2026, 12, 8))).toBe(true); // 07/12/2026 é segunda
    expect(needsMonthlyRetro(state, day(2026, 11, 8))).toBe(false);
    expect(needsMonthlyRetro({ ...state, lastMonthlyRetro: '2026-11' }, day(2026, 12, 2))).toBe(false);
    expect(needsMonthlyRetro({}, day(2026, 12, 2))).toBe(false);
  });
  it('a semanal tem a frente: na segunda dela a mensal espera o dia seguinte', () => {
    const seg = day(2026, 12, 7); // segunda
    const s = { ...state, habitRhythms: { a: { ...emptyRhythm(), done: [key(2026, 11, 30)] } } };
    expect(needsMonthlyRetro(s, seg)).toBe(false);
    expect(needsMonthlyRetro({ ...s, lastWeeklyRetroDate: seg.toDateString() }, seg)).toBe(false);
  });
});
