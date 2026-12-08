// @vitest-environment jsdom
/** REGISTRO §413: o modalzinho da meta de passos ao adotar o hábito de caminhar — 3 mil, 5 mil, 7 mil ou 10 mil. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { StepGoalModal } from './StepGoalModal';

afterEach(cleanup);

describe('StepGoalModal', () => {
  it('em PT o rótulo da meta é PT mesmo com o tx global em inglês', async () => {
    const { setTxLanguage } = await import('../utils/i18n');
    setTxLanguage('en-US');
    const { container } = render(<StepGoalModal language="pt-BR" currentGoal={7000} onPick={() => {}} onClose={() => {}} />);
    expect(container.querySelector('[data-step-goal-choice]')?.getAttribute('aria-label')).toBe('Meta diária de passos');
    expect(container.textContent).toContain('Quantos passos por dia?');
    setTxLanguage('en-US');
  });

  it('oferece exatamente 3 mil, 5 mil, 7 mil e 10 mil; a meta atual vem marcada', () => {
    const { container } = render(<StepGoalModal language="pt-BR" currentGoal={7000} onPick={() => {}} onClose={() => {}} />);
    const valores = Array.from(container.querySelectorAll('[data-step-goal]')).map(b => Number(b.getAttribute('data-step-goal')));
    expect(valores).toEqual([3000, 5000, 7000, 10000]);
    expect(container.querySelector('[data-step-goal="7000"]')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('escolher grava a meta; EN também funciona', () => {
    const onPick = vi.fn();
    const { container } = render(<StepGoalModal language="en-US" currentGoal={7000} onPick={onPick} onClose={() => {}} />);
    expect(container.textContent).toContain('How many steps a day?');
    fireEvent.click(container.querySelector('[data-step-goal="10000"]') as HTMLButtonElement);
    expect(onPick).toHaveBeenCalledWith(10000);
  });
});
