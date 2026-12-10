// @vitest-environment jsdom
/** D-119 (sobras): tarefa antiga sem categoria — os passos só nascem com a categoria que a pessoa escolher, nunca a da IA. */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithCss, installFakeStorage } from '../test/renderEnv';
import { PostponeNudgeSheet } from './PostponeNudgeSheet';

vi.mock('../utils/taskSuggestions', () => ({
  suggestTasks: async () => [{ name: 'Open the file', category: 'sono', emoji: 'x' }],
}));

describe('PostponeNudgeSheet — categoria dos passos', () => {
  beforeEach(() => { installFakeStorage(); });

  it('sem categoria na tarefa: Add fica inerte até escolher, e vale a escolha', async () => {
    const onDecompose = vi.fn();
    renderWithCss(<PostponeNudgeSheet task={{ id: 't1', name: 'Old task' } as never} language="en-US"
      onClose={() => {}} onShrink={() => {}} onDrop={() => {}} onDecompose={onDecompose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Break it down' }));
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Open the file' }));
    const add = screen.getByRole('button', { name: 'Add 1 step' }) as HTMLButtonElement;
    expect(add.disabled).toBe(true);
    fireEvent.click(screen.getByRole('combobox'));
    const opcao = screen.getAllByRole('option')[1];
    fireEvent.click(opcao);
    fireEvent.click(add);
    expect(onDecompose.mock.calls[0][1][0].category).not.toBe('sono');
  });
});
