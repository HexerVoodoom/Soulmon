import { describe, it, expect } from 'vitest';
import {
  normalizeAgenda, agendaDoDia, agendaLanes, upsertItem, skipOn, removeItem, agendaSeedAction, weekdayOfDay,
  minToHHMM, hhmmToMin, type AgendaItem, type AgendaState,
} from './agendaSave';

const mk = (o: Partial<AgendaItem> = {}): AgendaItem => ({ id: 'a1', name: 'Escola', category: 'aprendizado', start: 420, end: 720, repeat: [1, 2, 3, 4, 5], ...o });
// 2026-12-07 é segunda-feira; 2026-12-06, domingo.
const SEG = '2026-12-07';
const DOM = '2026-12-06';

describe('normalizeAgenda', () => {
  it('save antigo sem o campo e lixo viram agenda vazia, sem lançar', () => {
    for (const v of [undefined, null, 4, 'x', [], { items: 'x' }]) expect(normalizeAgenda(v)).toEqual({ items: [], skips: [] });
  });
  it('descarta o inválido e mantém o válido', () => {
    const r = normalizeAgenda({ items: [mk(), mk({ id: 'b', end: 100 }), mk({ id: 'c', name: ' ' }), mk({ id: 'd', repeat: 'once' }), mk({ id: 'e', repeat: 'once', day: SEG })], skips: [{ id: 'zzz', day: SEG }] });
    expect(r.items.map(i => i.id)).toEqual(['a1', 'e']);
    expect(r.skips).toEqual([]);
  });
  it('categoria desconhecida cai em propósito; dias da semana saem ordenados e sem repetir', () => {
    const [i] = normalizeAgenda({ items: [mk({ category: 'x' as never, repeat: [3, 1, 3, 9] })] }).items;
    expect(i.category).toBe('proposito');
    expect(i.repeat).toEqual([1, 3]);
  });
});

describe('plano do dia calculado (recorrência e pulo)', () => {
  const ag: AgendaState = normalizeAgenda({ items: [mk(), mk({ id: 'h', name: 'Dentista', repeat: 'once', day: SEG, start: 480, end: 540 }), mk({ id: 'd', name: 'Missa', repeat: [0] })], skips: [] });
  it('segunda: recorrente de dia útil + só-hoje, por horário; domingo: só a de domingo', () => {
    expect(agendaDoDia(ag, SEG).map(i => i.id)).toEqual(['a1', 'h']);
    expect(agendaDoDia(ag, DOM).map(i => i.id)).toEqual(['d']);
    expect(agendaDoDia(ag, '2026-12-14').map(i => i.id)).toEqual(['a1']);
  });
  it('"só hoje" pula UMA ocorrência; a recorrência segue nos outros dias; "sempre" apaga', () => {
    const p = skipOn(ag, 'a1', SEG);
    expect(agendaDoDia(p, SEG).map(i => i.id)).toEqual(['h']);
    expect(agendaDoDia(p, '2026-12-08').map(i => i.id)).toEqual(['a1']);
    const s = removeItem(p, 'a1');
    expect(agendaDoDia(s, '2026-12-08')).toEqual([]);
    expect(s.skips).toEqual([]);
  });
  it('editar troca pelo mesmo id; não há feito/não feito no dado', () => {
    const e = upsertItem(ag, mk({ name: 'Faculdade' }));
    expect(e.items.filter(i => i.id === 'a1')).toHaveLength(1);
    expect(Object.keys(e.items.find(i => i.id === 'a1')!).sort()).toEqual(['category', 'end', 'id', 'name', 'repeat', 'start']);
  });
  it('weekdayOfDay', () => { expect(weekdayOfDay(SEG)).toBe(1); expect(weekdayOfDay(DOM)).toBe(0); });
});

describe('sobreposição: lado a lado, sem bloqueio', () => {
  it('blocos que se cruzam ganham colunas; o que vem depois volta a ocupar a largura toda', () => {
    const l = agendaLanes([mk({ id: 'x', start: 420, end: 540 }), mk({ id: 'y', start: 480, end: 600 }), mk({ id: 'z', start: 700, end: 760 })]);
    expect(l.get('x')).toEqual({ lane: 0, lanes: 2 });
    expect(l.get('y')).toEqual({ lane: 1, lanes: 2 });
    expect(l.get('z')).toEqual({ lane: 0, lanes: 1 });
  });
  it('três ao mesmo tempo = três colunas', () => {
    const l = agendaLanes([mk({ id: 'a' }), mk({ id: 'b' }), mk({ id: 'c' })]);
    expect([...l.values()].map(v => v.lane).sort()).toEqual([0, 1, 2]);
    expect([...l.values()].every(v => v.lanes === 3)).toBe(true);
  });
});

describe('hábito adotado uma vez só', () => {
  it('semeia quando não há; marca sem duplicar quando já tem; removido depois de semeado nunca volta', () => {
    expect(agendaSeedAction({ activities: [] })).toBe('add');
    expect(agendaSeedAction({ activities: [{ catalogId: 'proposito-planejar-dia' }] })).toBe('mark');
    expect(agendaSeedAction({ agendaSeeded: true, activities: [] })).toBe('none');
  });
});

describe('horas', () => {
  it('ida e volta', () => { expect(minToHHMM(425)).toBe('07:05'); expect(hhmmToMin('07:05')).toBe(425); expect(hhmmToMin('x')).toBeNull(); });
});
