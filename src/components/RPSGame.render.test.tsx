// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { render } from '../test/renderTx';
import { RPSGame } from './RPSGame';

const base = { evolutionStage: 'rookie', onEarnPoints: () => {}, onExit: () => {} };

describe('RPSGame (rodada 4, N4)', () => {
  it('D-54: abre só com "Jogar" (modo comum, sem Avançado); sem peças restantes; jogadas por ícone sem texto', () => {
    const { container, unmount } = render(<RPSGame {...base} language="en-US" />);
    expect(screen.queryByText('Advanced')).toBeNull();
    expect(container.querySelector('[data-rps-start="2"]')).toBeNull();
    expect(container.querySelector('[data-rps-hand]')).toBeNull();
    expect(container.querySelector('[data-rps-rule]')?.textContent).toContain('Harmony beats Benevolence, Benevolence beats Power, Power beats Harmony');
    fireEvent.click(screen.getByText('Play'));
    expect(container.querySelector('[data-rps-top]')).not.toBeNull();
    expect(container.querySelectorAll('[data-piece]').length).toBe(0);
    const hands = container.querySelectorAll('[data-rps-hand]');
    expect(hands.length).toBe(3);
    hands.forEach(h => expect((h.textContent ?? '').trim()).toBe(''));
    expect([...hands].map(h => h.getAttribute('aria-label'))).toEqual(['Power', 'Benevolence', 'Harmony']);
    expect(container.querySelector('[data-rps-legend]')?.getAttribute('aria-label')).toContain('Harmony beats Benevolence');
    expect(container.querySelector('audio')).toBeNull();
    expect(container.querySelectorAll('[data-rps-arrow]').length).toBe(3);
    hands.forEach(h => expect(h.querySelector('[data-brasao]')).not.toBeNull());
    unmount();
  });

  it('10/12: sem box/VS; a escolha de cada lado vai para a plataforma', () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<RPSGame {...base} language="en-US" />);
    fireEvent.click(screen.getByText('Play'));
    fireEvent.click(screen.getByLabelText('Power'));
    expect(container.querySelector('[data-hand-you="power"]')?.getAttribute('aria-label')).toBe('You: Power');
    expect(container.querySelector('[data-hand-pet]')).toBeNull();
    act(() => { vi.advanceTimersByTime(700); });
    expect(container.querySelector('[data-rps-arena] [data-hand-pet]')).not.toBeNull();
    expect(screen.queryByText('VS')).toBeNull();
    unmount();
    vi.useRealTimers();
  });
});
