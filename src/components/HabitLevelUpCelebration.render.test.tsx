// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { HabitLevelUpCelebration } from './HabitLevelUpCelebration';
import { arteDoNivel } from '../utils/habitoNivelArte';

describe('HabitLevelUpCelebration', () => {
  it('mostra nome, LV, meta real, arte do nível e o Soulmon; "Keep going" fecha', () => {
    const onClose = vi.fn();
    renderWithCss(<HabitLevelUpCelebration language="en-US" habitName="Gratitude journal" level={2} goal="2 good things, 3x/week" petUrl="pet.png" onClose={onClose} />);
    expect(screen.getByRole('dialog').textContent).toMatch(/Gratitude journal.*LV2.*2 good things, 3x\/week/);
    expect(document.querySelector('[data-hlu-art]')?.getAttribute('src')).toBe(arteDoNivel(2));
    expect(document.querySelector('[data-hlu-pet]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep going' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('sem meta não mostra a caixa; nível sem arte usa a mais alta', () => {
    renderWithCss(<HabitLevelUpCelebration language="pt-BR" habitName="Ler" level={9} onClose={vi.fn()} />);
    expect(document.querySelector('[data-hlu-goal]')).toBeNull();
    expect(arteDoNivel(9)).toBe(arteDoNivel(3));
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy();
  });
});
