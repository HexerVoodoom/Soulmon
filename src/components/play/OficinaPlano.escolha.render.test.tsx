// @vitest-environment jsdom
/** D-84: sapo e grilo são tela de ESCOLHA ÚNICA (tarefa ou hábito), sem marcar nada como feito. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { OficinaPlano } from './OficinaPlano';
import { emptyDraft, type PlanTask, type SessionDraft } from '../../utils/focoSessao';

afterEach(cleanup);

const tasks: PlanTask[] = [
  { id: 'habit:h', name: 'Beber água', completed: false, kind: 'habit' },
  { id: 't1', name: 'Relatório', completed: false },
  { id: 't2', name: 'Já feita', completed: true },
];

describe.each([
  ['sapo', '[data-oficina-frog]', (d: SessionDraft) => [d.frog]],
  ['dois-minutos', '[data-oficina-two-min]', (d: SessionDraft) => d.twoMin],
] as const)('Oficina, passo %s', (step, seletor, escolhido) => {
  it('escolhe UM item (hábito ou tarefa) e não conclui nada', () => {
    const onKey = vi.fn((_d: SessionDraft) => true);
    const onCompleteTask = vi.fn();
    render(<OficinaPlano language="pt-BR" tasks={tasks} initial={emptyDraft()} onSave={vi.fn()} onCancel={vi.fn()}
      onCompleteTask={onCompleteTask} only={{ step, onKey }} />);
    const grupo = document.querySelector(seletor) as HTMLElement;
    expect(grupo.getAttribute('role')).toBe('radiogroup');
    expect(grupo.querySelectorAll('[role="radio"]')).toHaveLength(2); // concluída fica fora
    expect(document.querySelector('[role="checkbox"], input[type="checkbox"]')).toBeNull();

    const item = (id: string) => grupo.querySelector(`[data-oficina-pick="${id}"]`) as HTMLElement;
    const marcados = () => [...grupo.querySelectorAll('[aria-checked="true"]')].map(e => e.getAttribute('data-oficina-pick'));
    fireEvent.click(item('habit:h'));
    expect(marcados()).toEqual(['habit:h']);
    fireEvent.click(item('t1'));
    expect(marcados()).toEqual(['t1']);

    fireEvent.click(document.querySelector('[data-oficina-take-key]') as HTMLElement);
    expect(escolhido(onKey.mock.calls[0][0])).toEqual(['t1']);
    expect(onCompleteTask).not.toHaveBeenCalled();
  });
});
