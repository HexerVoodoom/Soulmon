import { describe, it, expect } from 'vitest';
import type { GameState } from '../contexts/GameStateContext';
import { widgetListaList } from './SoulmonWidgetPlugin';
import { applyWidgetEvents } from '../utils/widgetEvents';

const now = new Date(2026, 11, 13, 12, 0);
const base = { activities: [], tasks: [], lista: [{ id: 'a', name: 'Leite', done: false }, { id: 'b', name: 'Pão', done: true }] } as unknown as GameState;
const ev = (eid: string, kind: string, ref: string) => ({ eid: eid.padEnd(8, '0'), kind, ref, dayKey: '2026-12-13' });

describe('aba List do widget (D-134)', () => {
  it('listaJson leva só id, nome e check, na ordem do jogo', () => {
    expect(widgetListaList(base)).toEqual([{ id: 'a', name: 'Leite', done: false }, { id: 'b', name: 'Pão', done: true }]);
    expect(widgetListaList({})).toEqual([]);
  });
  it('list_done risca e list_undone desmarca, sem pagar; qualquer dia vale', () => {
    const r = applyWidgetEvents(base, [ev('e1', 'list_done', 'a'), ev('e2', 'list_undone', 'b')], [], now);
    expect(r.state.lista).toEqual([{ id: 'a', name: 'Leite', done: true }, { id: 'b', name: 'Pão', done: false }]);
    expect(r.paid).toEqual([]);
    expect(r.handled).toHaveLength(2);
  });
  it('já no estado pedido ou item removido no jogo = mesma referência', () => {
    const r = applyWidgetEvents(base, [ev('e3', 'list_done', 'b'), ev('e4', 'list_undone', 'a'), ev('e5', 'list_done', 'zz')], [], now);
    expect(r.state).toBe(base);
  });
});
