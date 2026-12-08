import { describe, it, expect } from 'vitest';
import { sanitizeDayPlan, confirmDayPlan, showDayPlan, addToDayPlan, marksOfToday, markInDayPlan } from './dayPlan';
import { applyJourneyGrants, keysCreditedOn, keyReceiptId } from './focusBoard';

const D = '2026-12-06';
const plan = { day: D, offered: ['a', 'b'], picked: ['a', 'b'], confirmed: true };

describe('sapo e grilo no dayPlan', () => {
  it('clamp: o id precisa estar em picked; 1 de cada; mesma tarefa pode ter os dois; lixo cai', () => {
    expect(sanitizeDayPlan({ ...plan, frogId: 'a', cricketId: 'a' })).toMatchObject({ frogId: 'a', cricketId: 'a' });
    const c = sanitizeDayPlan({ ...plan, picked: ['a'], frogId: 'b', cricketId: ['a'] })!;
    expect(c.frogId).toBeUndefined();
    expect(c.cricketId).toBeUndefined();
  });
  it('save antigo (sem os campos) = sem marcador', () => {
    expect(marksOfToday(sanitizeDayPlan(plan), D)).toEqual({ frogId: undefined, cricketId: undefined });
  });
  it('confirmar grava; desmarcar o item derruba o marcador; acrescentar preserva; outro dia não herda', () => {
    const p = confirmDayPlan(undefined, D, ['a', 'b'], { frogId: 'a', cricketId: 'b' });
    expect(p).toMatchObject({ frogId: 'a', cricketId: 'b' });
    expect(confirmDayPlan(p, D, ['b'], { frogId: 'a', cricketId: 'b' }).frogId).toBeUndefined();
    expect(addToDayPlan(p, D, ['c'])).toMatchObject({ frogId: 'a', cricketId: 'b' });
    expect(showDayPlan(p, D, []).frogId).toBe('a');
    const amanha = showDayPlan(p, '2026-12-07', []);
    expect(amanha.frogId).toBeUndefined();
    expect(marksOfToday(p, '2026-12-07')).toEqual({});
  });
});

describe('D-84: escolha na Oficina grava o marcador', () => {
  it('item fora do plano entra em picked sem confirmar o dia; o outro marcador fica', () => {
    const p0 = confirmDayPlan(undefined, D, ['a'], { cricketId: 'a' });
    const p1 = markInDayPlan({ ...p0, confirmed: false }, D, 'frog', 'z');
    expect(p1.picked).toEqual(['a', 'z']);
    expect(p1.confirmed).toBe(false);
    expect(marksOfToday(p1, D)).toEqual({ frogId: 'z', cricketId: 'a' });
    expect(sanitizeDayPlan(JSON.parse(JSON.stringify(p1)))).toEqual(p1);
  });
  it('plano de outro dia não herda: nasce o de hoje só com o escolhido', () => {
    const p = markInDayPlan(confirmDayPlan(undefined, '2026-12-01', ['a'], { frogId: 'a' }), D, 'cricket', 'b');
    expect(marksOfToday(p, D)).toEqual({ cricketId: 'b' });
  });
});
