// @vitest-environment jsdom
/**
 * Os dias da semana na EDIÇÃO (dono, 29/11/2026): iguais aos da criação ("Marcar todos" + 7 quadrados). Os atalhos de rotina saíram da tela;
 * `presetDeRotina` segue no modelo.
 */
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { HabitScheduleFields } from './CreateModal';
import { presetDeRotina } from '../types/taskModel';

/** O mínimo do `useHabitSchedule` que o seletor consome. */
function schedFake(weekDays: number[]) {
  const setWeekDays = vi.fn();
  const toggleWeekDay = vi.fn();
  return {
    sched: {
      kind: 'weekdays' as const,
      weekDays,
      setWeekDays,
      toggleWeekDay,
      setKind: vi.fn(),
      timesPerWeek: 3,
      setTimesPerWeek: vi.fn(),
      everyN: 2,
      setEveryN: vi.fn(),
      countFromCompletion: false,
      setCountFromCompletion: vi.fn(),
      buildWeekDays: () => weekDays,
    } as unknown as Parameters<typeof HabitScheduleFields>[0]['sched'],
    setWeekDays,
    toggleWeekDay,
  };
}

const abrir = (weekDays: number[], language: 'pt-BR' | 'en-US' = 'en-US') => {
  const f = schedFake(weekDays);
  renderWithCss(<HabitScheduleFields sched={f.sched} language={language} />);
  return f;
};

describe('dias da semana na edição', () => {
  it('7 quadrados e "Marcar todos", sem atalhos de rotina, nos dois idiomas', () => {
    for (const [lang, todos, dia] of [['en-US', 'Mark all', 'Monday'], ['pt-BR', 'Marcar todos', 'Segunda-feira']] as const) {
      abrir([2, 6], lang);
      expect(screen.getByLabelText(todos)).toBeTruthy();
      expect(screen.getByRole('button', { name: dia })).toBeTruthy();
      expect(document.querySelectorAll('[data-day]')).toHaveLength(7);
      expect(screen.queryByLabelText(/^(Customize|Personalizar|Light|Leve)$/)).toBeNull();
      cleanup();
    }
  });

  it('"Marcar todos" liga a semana; um quadrado alterna o dia', () => {
    const f = abrir([2]);
    fireEvent.click(screen.getByLabelText('Mark all'));
    expect(f.setWeekDays).toHaveBeenCalledWith([0, 1, 2, 3, 4, 5, 6]);
    fireEvent.click(screen.getByRole('button', { name: 'Friday' }));
    expect(f.toggleWeekDay).toHaveBeenCalledWith(5);
  });
});

describe('presetDeRotina', () => {
  it('reconhece os três, em qualquer ordem, e recusa o resto', () => {
    expect(presetDeRotina([6, 5, 4, 3, 2, 1, 0])).toBe('diario');
    expect(presetDeRotina([5, 4, 3, 2, 1])).toBe('uteis');
    expect(presetDeRotina([5, 3, 1])).toBe('leve');
    expect(presetDeRotina([1, 2])).toBeNull();
    expect(presetDeRotina([])).toBeNull();
  });

  it('dia repetido não confunde o reconhecimento', () => {
    expect(presetDeRotina([1, 1, 3, 5, 5])).toBe('leve');
  });
});
