// @vitest-environment jsdom
/** D-119 (sobras): Esc com o seletor de categoria aberto fecha só a lista, não a folha (que não passa `apiRef`). */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithCss, installFakeStorage } from '../../test/renderEnv';
import { FocusTaskPicker } from './FocusTaskPicker';

describe('Esc no seletor de categoria', () => {
  beforeEach(() => { installFakeStorage(); });

  it('1º Esc fecha a lista; só o 2º fecha a folha', () => {
    const onClose = vi.fn();
    renderWithCss(<FocusTaskPicker language="en-US" tasks={[]} onClose={onClose} onPick={() => {}} onCreate={() => true} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'New task' }), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
