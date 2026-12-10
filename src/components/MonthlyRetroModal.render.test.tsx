// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { render } from '../test/renderTx';
import { MonthlyRetroModal } from './MonthlyRetroModal';
import * as card from '../utils/monthlyShareCard';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const base = {
  language: 'pt-BR' as const, sprite: 'now.png', onClose: () => {},
  retro: { month: '2026-11', habitsDone: 42, tasksDone: 0, activeDays: 18, top: { name: 'Beber água', done: 21 } },
};

describe('MonthlyRetroModal', () => {
  it('mostra o mês, esconde o campo em zero e deixa o nome do hábito fora do card', async () => {
    const draw = vi.spyOn(card, 'desenharCardDoMes').mockResolvedValue(new Blob());
    render(<MonthlyRetroModal {...base} />);
    expect(screen.getByText('Seu mês: novembro')).toBeTruthy();
    expect(screen.getByText('Começar dezembro')).toBeTruthy();
    expect(screen.queryByText(/pontua/)).toBeNull();
    expect(screen.getByText(/Beber água/)).toBeTruthy();
    expect(draw.mock.calls[0][0].lines).toEqual(['42 hábitos cumpridos', '18 dias com você']);
  });
  it('compartilha pelo Web Share', async () => {
    vi.spyOn(card, 'desenharCardDoMes').mockRejectedValue(new Error('sem canvas'));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    render(<MonthlyRetroModal {...base} />);
    fireEvent.click(screen.getByRole('button', { name: /Compartilhar meu mês/ }));
    await waitFor(() => expect(share).toHaveBeenCalledWith({ text: expect.stringContaining('com.soulmon') }));
  });
});
