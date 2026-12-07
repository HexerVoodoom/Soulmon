import { describe, it, expect } from 'vitest';
import { sanitizeDayPlan, confirmDayPlan, showDayPlan, addToDayPlan, marksOfToday } from './dayPlan';
import { newMarkKeys, markKeyGrants } from './dayMarks';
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

describe('chaves do compromisso: crédito único por dia', () => {
  const base = { foodInventory: {}, journeyCredited: undefined as undefined | { day: string; ids: string[] } };
  it('salvar paga uma vez; mover o ícone e reabrir não paga de novo; no dia seguinte paga', () => {
    const marks = { frogId: 'a', cricketId: 'b' };
    const novas = newMarkKeys(marks, base.journeyCredited, D);
    expect(novas).toEqual(['brejo', 'relampago']);
    const s1 = applyJourneyGrants(base, D, markKeyGrants(novas));
    expect(keysCreditedOn(s1.journeyCredited, D)).toEqual(['brejo', 'relampago']);
    expect(newMarkKeys({ frogId: 'b', cricketId: 'a' }, s1.journeyCredited, D)).toEqual([]);
    expect(applyJourneyGrants(s1, D, markKeyGrants([]))).toBe(s1);
    expect(newMarkKeys({ frogId: 'a' }, s1.journeyCredited, '2026-12-07')).toEqual(['brejo']);
  });
  it('só o sapo salvo primeiro; o grilo depois paga só o que falta', () => {
    const s1 = applyJourneyGrants(base, D, markKeyGrants(newMarkKeys({ frogId: 'a' }, undefined, D)));
    expect(newMarkKeys({ frogId: 'a', cricketId: 'b' }, s1.journeyCredited, D)).toEqual(['relampago']);
  });
});

describe('recibo do dia nos dois caminhos', () => {
  it('Oficina primeiro (recibo gravado ao ganhar) → compromisso não paga a mesma chave de novo', () => {
    const base = { foodInventory: {} as Record<string, number>, journeyCredited: undefined as undefined | { day: string; ids: string[] } };
    const aposOficina = applyJourneyGrants(base, D, { [keyReceiptId('brejo')]: [] });
    expect(newMarkKeys({ frogId: 'a', cricketId: 'b' }, aposOficina.journeyCredited, D)).toEqual(['relampago']);
  });
});
