// @vitest-environment jsdom
/**
 * REGISTRO §66 — a lista de Hoje só mostra o que a pessoa reafirmou; o não marcado some, o concluído sempre aparece e o
 * convite discreto abre o modal.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DailyRituals } from './DailyRituals';
import { dayPlanView } from '../utils/dayPlan';
import type { Activity, Task } from '../contexts/GameStateContext';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) });
});
afterEach(cleanup);

const TERCA = new Date(2026, 9, 13, 10, 0, 0);
const noop = () => {};
const base = { category: 'health', emoji: 'x', steps: [] as never[] };
const todos = [0, 1, 2, 3, 4, 5, 6];
const agua = { ...base, id: 'a1', name: 'Beber água', weekDays: todos, schedule: { kind: 'weekdays', days: todos } } as unknown as Activity;
const alongar = { ...base, id: 'a2', name: 'Alongar', weekDays: todos, schedule: { kind: 'weekdays', days: todos } } as unknown as Activity;
const conta = { id: 't1', name: 'Pagar conta', category: 'work', completed: false, effort: 1 } as unknown as Task;
const ISO = '2026-10-13';

function mount(dayPlan?: Parameters<typeof DailyRituals>[0]['dayPlan'], over: Partial<Parameters<typeof DailyRituals>[0]> = {}) {
  return renderWithCss(
    <DailyRituals
      tasks={[conta]} activities={[agua, alongar]} completedTasks={[]} language="pt-BR" now={TERCA}
      expanded={{}} onExpand={noop} onToggleTask={noop} onEditTask={noop} onPostponeNudge={noop} onEditActivity={noop}
      onToggleActivity={noop} onUpdateStep={noop} onRestoreTask={noop} onCreate={noop}
      ctaLabel="Add" emptyMessage="vazio" variant="home" goal={3} dayPlan={dayPlan} {...over}
    />,
  );
}

describe('Hoje com o dia reafirmado', () => {
  it('sem plano (ou tudo marcado): aparece tudo, sem convite', () => {
    mount({ view: dayPlanView(undefined, ISO, true), invite: false });
    for (const n of ['Beber água', 'Alongar', 'Pagar conta']) expect(screen.getByText(n)).toBeTruthy();
    expect(document.querySelector('[data-day-plan-invite]')).toBeNull();
  });

  it('só o marcado aparece; o que ficou de fora some da lista (e não entra na contagem)', () => {
    const view = dayPlanView({ day: ISO, offered: ['a1', 'a2', 't1'], picked: ['a2'], confirmed: true }, ISO, true);
    mount({ view, invite: false });
    expect(screen.getByText('Alongar')).toBeTruthy();
    expect(screen.queryByText('Beber água')).toBeNull();
    expect(screen.queryByText('Pagar conta')).toBeNull();
  });

  it('dia sem reafirmação (plano de outro dia): lista vazia + convite discreto que abre o modal', () => {
    const onInvite = vi.fn();
    const view = dayPlanView({ day: '2026-10-12', offered: [], picked: [], confirmed: true }, ISO, true);
    mount({ view, invite: true, onInvite });
    expect(screen.queryByText('Beber água')).toBeNull();
    const convite = screen.getByRole('button', { name: 'Comprometer-se com o dia' });
    fireEvent.click(convite);
    expect(onInvite).toHaveBeenCalledTimes(1);
  });

  it('o concluído hoje sempre aparece, mesmo fora do marcado', () => {
    const feita = { ...agua, completedToday: true, lastCompletedDate: TERCA.toDateString() } as unknown as Activity;
    const view = dayPlanView({ day: ISO, offered: ['a1'], picked: [], confirmed: true }, ISO, true);
    mount({ view, invite: false }, { activities: [feita, alongar] });
    expect(screen.getByText('Beber água')).toBeTruthy();
  });
});

describe('1ª abertura do dia', () => {
  it('startDay: o convite diz "Começar o dia" e continua chamando onInvite', () => {
    const onInvite = vi.fn();
    const view = dayPlanView({ day: '2026-10-12', offered: [], picked: [], confirmed: true }, ISO, true);
    mount({ view, invite: true, onInvite, startDay: true });
    expect(screen.queryByRole('button', { name: 'Comprometer-se com o dia' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Começar o dia' }));
    expect(onInvite).toHaveBeenCalledTimes(1);
  });
});

describe('Sapo e grilo na linha do Hoje', () => {
  it('mostra o ícone certo na tarefa e no hábito, com nome acessível; sem marcador, nada', () => {
    const view = dayPlanView({ day: ISO, offered: ['a1', 't1'], picked: ['a1', 't1'], confirmed: true }, ISO, true);
    mount({ view, invite: false, marks: { frogId: 't1', cricketIds: ['a1'] } });
    const sapo = document.querySelector('[data-ritual-mark="frog"]') as HTMLElement;
    const grilo = document.querySelector('[data-ritual-mark="cricket"]') as HTMLElement;
    expect(sapo.getAttribute('aria-label')).toBe('Sapo: a mais difícil, faça primeiro');
    expect(grilo.getAttribute('aria-label')).toBe('Grilo: leva 2 minutos');
    expect(sapo.closest('li')!.textContent).toContain('Pagar conta');
    expect(grilo.closest('li')!.textContent).toContain('Beber água');
    // D-39: na Home o ícone é 32px (2x os 16 de antes)
    for (const m of [sapo, grilo]) expect(m.querySelector('[data-mark-icon]')!.getAttribute('width')).toBe('32');
    cleanup();
    mount({ view, invite: false });
    expect(document.querySelector('[data-ritual-mark]')).toBeNull();
  });

  it('D-98: concluída troca o ícone do sapo/grilo pelo de depois', () => {
    const view = dayPlanView({ day: ISO, offered: ['a1', 't1'], picked: ['a1', 't1'], confirmed: true }, ISO, true);
    const src = (k: string) => (document.querySelector(`[data-ritual-mark="${k}"] [data-mark-icon]`) as HTMLImageElement);
    mount({ view, invite: false, marks: { frogId: 't1', cricketIds: ['a1'] } });
    const antes = src('frog').getAttribute('src');
    expect(src('frog').hasAttribute('data-mark-done')).toBe(false);
    cleanup();
    mount({ view, invite: false, marks: { frogId: 't1', cricketIds: ['a1'] } }, { tasks: [{ ...conta, completed: true }] });
    expect(src('frog').hasAttribute('data-mark-done')).toBe(true);
    expect(src('frog').getAttribute('src')).not.toBe(antes);
    cleanup();
    const feita = { ...agua, completedToday: true, lastCompletedDate: TERCA.toDateString() } as unknown as Activity;
    mount({ view, invite: false, marks: { frogId: 't1', cricketIds: ['a1'] } }, { activities: [feita, alongar] });
    expect(src('cricket').hasAttribute('data-mark-done')).toBe(true);
  });
});
