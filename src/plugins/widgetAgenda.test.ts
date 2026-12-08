import { describe, it, expect } from 'vitest';
import type { GameState } from '../contexts/GameStateContext';
import { widgetAgendaDay, widgetAgendaList, widgetTaskList } from './SoulmonWidgetPlugin';
import { applyWidgetEvents } from '../utils/widgetEvents';
import { isDone, type AgendaState } from '../utils/agendaSave';

// 2026-12-08 é terça (dow 2).
const now = new Date(2026, 11, 8, 12, 0);
const agenda: AgendaState = {
  items: [
    { id: 'b', name: 'Reunião', category: 'proposito', start: 840, end: 900, repeat: 'once', day: '2026-12-08' },
    { id: 'a', name: 'Dentista', category: 'proposito', start: 630, end: 690, repeat: [2] },
    { id: 'c', name: 'Amanhã', category: 'proposito', start: 600, end: 660, repeat: 'once', day: '2026-12-09' },
  ],
  skips: [], done: [{ id: 'a', day: '2026-12-08' }, { id: 'a', day: '2026-12-01' }],
};

describe('widgetAgendaList', () => {
  it('só hoje, por horário, com o check do dia', () => {
    expect(widgetAgendaList({ agenda }, now)).toEqual([
      { id: 'a', name: 'Dentista', start: 630, end: 690, done: true },
      { id: 'b', name: 'Reunião', start: 840, end: 900, done: false },
    ]);
  });
  it('recorrente nasce desmarcado no outro dia; sem agenda = vazio', () => {
    expect(widgetAgendaList({ agenda }, new Date(2026, 11, 15, 9))[0].done).toBe(false);
    expect(widgetAgendaList({}, now)).toEqual([]);
  });
});

describe('drenagem appt_done/appt_undone', () => {
  const base = { agenda, activities: [], tasks: [] } as unknown as GameState;
  const ev = (eid: string, kind: string, ref: string, dayKey = '2026-12-08') => ({ eid: eid.padEnd(8, '0'), kind, ref, dayKey });
  it('marca e desmarca no dia do toque, sem pagar', () => {
    const r = applyWidgetEvents(base, [ev('e1', 'appt_done', 'b'), ev('e2', 'appt_undone', 'a')], [], now);
    expect(isDone(r.state.agenda!, 'b', '2026-12-08')).toBe(true);
    expect(isDone(r.state.agenda!, 'a', '2026-12-08')).toBe(false);
    expect(isDone(r.state.agenda!, 'a', '2026-12-01')).toBe(true);
    expect(r.paid).toEqual([]);
    expect(r.handled).toHaveLength(2);
  });
  it('já no estado pedido ou item inexistente = mesma referência', () => {
    const r = applyWidgetEvents(base, [ev('e3', 'appt_done', 'a'), ev('e4', 'appt_undone', 'b'), ev('e5', 'appt_done', 'zz')], [], now);
    expect(r.state).toBe(base);
  });
});

describe('widgetTaskList: seção Hábitos', () => {
  it('hábito leva section habits; tarefa não', () => {
    const s = {
      tasks: [{ id: 't1', name: 'Conta', completed: false }],
      activities: [{ id: 'h1', name: 'Journal', steps: [] }],
    } as never;
    const out = widgetTaskList(s, now);
    expect(out.find(i => i.id === 't1')?.section).toBeUndefined();
    const h = out.find(i => i.id === 'h1');
    expect(h?.section).toBe('habits');
  });
});

describe('extras do wireframe', () => {
  it('hábito com etapas leva o progresso [feitas, total]', () => {
    const s = { tasks: [], activities: [{ id: 'h2', name: 'Treino', steps: [{ completed: true }, { completed: false }, { completed: false }] }] } as never;
    expect(widgetTaskList(s, now).find(i => i.id === 'h2')?.steps).toEqual([1, 3]);
  });
  it('agendaDay = dia do jogador (sem âncora, o do aparelho)', () => {
    expect(widgetAgendaDay({}, now)).toBe('2026-12-08');
  });
});
