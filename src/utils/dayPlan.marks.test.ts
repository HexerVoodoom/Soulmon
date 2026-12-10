import { describe, it, expect } from 'vitest';
import { sanitizeDayPlan, confirmDayPlan, showDayPlan, addToDayPlan, marksOfToday, markInDayPlan } from './dayPlan';
import { applyJourneyGrants, keysCreditedOn, keyReceiptId } from './focusBoard';

const D = '2026-12-06';
const plan = { day: D, offered: ['a', 'b'], picked: ['a', 'b'], confirmed: true };

describe('sapo e grilo no dayPlan', () => {
  it('clamp: id em picked; sapo OU até 3 grilos (o sapo ganha); formato antigo vira lista; lixo cai', () => {
    expect(sanitizeDayPlan({ ...plan, frogId: 'a', cricketId: 'a' })).toEqual({ ...plan, frogId: 'a' });
    expect(sanitizeDayPlan({ ...plan, cricketId: 'a' })).toEqual({ ...plan, cricketIds: ['a'] });
    const quatro = { ...plan, offered: ['a', 'b', 'c', 'd'], picked: ['a', 'b', 'c', 'd'], cricketIds: ['a', 'b', 'c', 'd'] };
    expect(sanitizeDayPlan(quatro)!.cricketIds).toEqual(['a', 'b', 'c']);
    const c = sanitizeDayPlan({ ...plan, picked: ['a'], frogId: 'b', cricketIds: 'a' })!;
    expect(c.frogId).toBeUndefined();
    expect(c.cricketIds).toBeUndefined();
  });
  it('save antigo (sem os campos) = sem marcador', () => {
    expect(marksOfToday(sanitizeDayPlan(plan), D)).toEqual({ frogId: undefined, cricketIds: undefined });
  });
  it('confirmar grava; desmarcar o item derruba o marcador; acrescentar preserva; outro dia não herda', () => {
    const p = confirmDayPlan(undefined, D, ['a', 'b'], { cricketIds: ['a', 'b'] });
    expect(p.cricketIds).toEqual(['a', 'b']);
    expect(confirmDayPlan(p, D, ['b'], { cricketIds: ['a', 'b'] }).cricketIds).toEqual(['b']);
    expect(addToDayPlan(p, D, ['c']).cricketIds).toEqual(['a', 'b']);
    expect(showDayPlan(p, D, []).cricketIds).toEqual(['a', 'b']);
    expect(showDayPlan(p, '2026-12-07', []).cricketIds).toBeUndefined();
    expect(marksOfToday(p, '2026-12-07')).toEqual({});
  });
});

describe('D-84: escolha na Oficina grava o marcador', () => {
  it('item fora do plano entra em picked sem confirmar o dia; a Oficina não troca o tipo já escolhido', () => {
    const p0 = confirmDayPlan(undefined, D, ['a'], { cricketIds: ['a'] });
    const p1 = markInDayPlan({ ...p0, confirmed: false }, D, 'frog', 'z');
    expect(p1.picked).toEqual(['a', 'z']);
    expect(p1.confirmed).toBe(false);
    expect(marksOfToday(p1, D)).toEqual({ cricketIds: ['a'] });
    expect(markInDayPlan(p1, D, 'cricket', 'z').cricketIds).toEqual(['a', 'z']);
    expect(sanitizeDayPlan(JSON.parse(JSON.stringify(p1)))).toEqual(p1);
  });
  it('plano de outro dia não herda: nasce o de hoje só com o escolhido', () => {
    const p = markInDayPlan(confirmDayPlan(undefined, '2026-12-01', ['a'], { frogId: 'a' }), D, 'cricket', 'b');
    expect(marksOfToday(p, D)).toEqual({ cricketIds: ['b'] });
  });
});
