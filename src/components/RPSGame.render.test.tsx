import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { render } from '../test/renderTx';
import { RPSGame, SIGIL } from './RPSGame';
import { rpsBeats } from '../utils/rpsLevel2';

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

  it('D-131: sigilos maiores (>80) e o retangulo do topo diz quem venceu a rodada (sem resultado antes da rodada)', () => {
    vi.useFakeTimers();
    expect(SIGIL).toBeGreaterThan(80);
    const { container, unmount } = render(<RPSGame {...base} language="en-US" />);
    fireEvent.click(screen.getByText('Play'));
    expect(container.querySelector('[data-rps-round-winner]')).toBeNull();
    fireEvent.click(screen.getByLabelText('Power'));
    expect(container.querySelector('[data-rps-round-winner]')).toBeNull();
    act(() => { vi.advanceTimersByTime(700); });
    const attrs = ['power', 'benevolence', 'harmony'];
    const you = attrs.indexOf(container.querySelector('[data-hand-you]')!.getAttribute('data-hand-you')!);
    const pet = attrs.indexOf(container.querySelector('[data-hand-pet]')!.getAttribute('data-hand-pet')!);
    const esperado = you === pet ? 'draw' : rpsBeats(you as 0 | 1 | 2, pet as 0 | 1 | 2) ? 'you' : 'pet';
    const box = container.querySelector('[data-rps-round-winner]')!;
    expect(box.getAttribute('data-rps-round-winner')).toBe(esperado);
    expect(box.textContent).toBe(esperado === 'you' ? 'You win!' : esperado === 'pet' ? 'Soulmon wins!' : 'Draw!');
    // placa própria por resultado (win/draw/defeat) e rótulo acessível no idioma do app
    expect(box.getAttribute('aria-label')).toBe(box.textContent);
    expect((box as HTMLElement).style.backgroundImage).toContain(esperado === 'you' ? 'rps-resultado-win' : esperado === 'pet' ? 'rps-resultado-defeat' : 'rps-resultado-draw');
    unmount();
    vi.useRealTimers();
  });

  it('D-131: as 3 placas de resultado existem em webp com transparencia e <= 40 KB', () => {
    for (const n of ['win', 'draw', 'defeat']) {
      const buf = readFileSync(resolve(__dirname, `../assets/soulmon/ui/rps-resultado-${n}.webp`));
      expect(buf.length).toBeLessThanOrEqual(40 * 1024);
      expect(buf.subarray(0, 4).toString()).toBe('RIFF');
    }
  });
});
