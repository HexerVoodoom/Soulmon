// @vitest-environment jsdom
/** Bug do dono (06/12/2026): a tarefa criada no Stroll aparece na lista de tarefas da Home, de realização única. */
import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DailyRituals } from './DailyRituals';
import { CROSSINGS_EMPTY } from '../types/travessias';
import { strollHomeTask } from '../utils/strollHomeTask';

const noop = () => {};
const now = new Date('2026-12-06T12:00:00');
const crossings = { ...CROSSINGS_EMPTY, active: { region: 'floresta' as const, challenge: 'trv-c-floresta-1' }, pickDay: '2026-12-06', pickAt: now.getTime() - 1000 };

function mount(isPt: boolean, onToggleTask = noop, onEditTask = noop, dayPlan?: { view: { hideAll: boolean; hidden: ReadonlySet<string> } }, done = false) {
  const t0 = strollHomeTask({ crossings, todayKey: '2026-12-06', now, isPt, title: isPt ? 'Um Jeito Novo de Se Mexer' : 'A New Way to Move' })!;
  const t = { ...t0, completed: done };
  return renderWithCss(
    <DailyRituals tasks={[t]} activities={[]} completedTasks={[]} language={isPt ? 'pt-BR' : 'en-US'} now={now}
      expanded={{}} onExpand={noop} onToggleTask={onToggleTask} onEditTask={onEditTask} onPostponeNudge={noop} onEditActivity={noop}
      onToggleActivity={noop} onUpdateStep={noop} onRestoreTask={noop} onCreate={noop} ctaLabel="Add" emptyMessage="empty" variant="home" dayPlan={dayPlan} />,
  );
}

describe('Tarefa do Stroll na Home', () => {
  it('EN: a linha "Stroll · …" aparece e o toque conclui pelo id derivado', () => {
    const onToggle = vi.fn();
    const { container, getByLabelText } = mount(false, onToggle);
    expect(container.textContent).toContain('Stroll · A New Way to Move');
    fireEvent.click(getByLabelText(/Mark task as completed: Stroll/));
    expect(onToggle).toHaveBeenCalledWith(expect.stringMatching(/^stroll:/));
  });
  it('PT: "Passeio · …" na lista', () => {
    expect(mount(true).container.textContent).toContain('Passeio · Um Jeito Novo de Se Mexer');
  });
  it('D-85: plano do dia de ONTEM (hideAll) não esconde o Stroll recém-escolhido', () => {
    const { container } = mount(false, noop, noop, { view: { hideAll: true, hidden: new Set() } });
    expect(container.textContent).toContain('Stroll · A New Way to Move');
  });
  it('D-85: concluído + plano de ontem (hideAll) continua visível', () => {
    const { container } = mount(false, noop, noop, { view: { hideAll: true, hidden: new Set() } }, true);
    expect(container.textContent).toContain('Stroll · A New Way to Move');
  });
});
