// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { MinigameModeGate } from './MinigameModeGate';

vi.mock('../RankingPanel', () => ({ RankingPanel: ({ game, inline }: { game: string; inline?: boolean }) => <div data-ranking-panel={game} data-inline={inline ? 'yes' : undefined} /> }));

const base = { gameName: 'Corrida com obstáculos', saveId: 's1', onPick: () => {}, onBack: () => {} };

afterEach(cleanup);

describe('MinigameModeGate (pedido do dono, 30/10/2026)', () => {
  it('Fusão Elemental: Aventura à esquerda, PvP à direita, escolher já devolve o modo', () => {
    const onPick = vi.fn();
    const { container } = render(<MinigameModeGate {...base} gameName="Fusão Elemental" language="pt-BR" pveVsPvp rankings={[{ game: 'match3' }]} onPick={onPick} />);
    const botoes = [...container.querySelectorAll('[data-gate-pick]')] as HTMLElement[];
    expect(botoes.map(b => b.textContent)).toEqual(['Aventura', 'PvP']);
    fireEvent.click(container.querySelector('[data-gate-ranking-open]')!);
    expect(document.body.querySelectorAll('[data-gate-rank-tab]')).toHaveLength(0);
    fireEvent.click(botoes[0]);
    expect(onPick).toHaveBeenCalledWith(1);
  });

  it('Fusão Elemental com seletor: o ranking abre direto na modalidade escolhida, sem abas PvE/PvP', () => {
    const { container } = render(<MinigameModeGate {...base} gameName="Fusão Elemental" language="pt-BR" pveVsPvp renderChoices={() => null}
      rankings={[{ game: 'match3', period: 'monthly' }, { game: 'match3-pvp', period: 'monthly' }]} />);
    fireEvent.click(container.querySelector('[data-gate-ranking-open]')!);
    expect(document.body.querySelectorAll('[data-gate-rank-tab]')).toHaveLength(0);
    expect(document.body.querySelector('[data-ranking-panel]')!.getAttribute('data-ranking-panel')).toBe('match3');
    fireEvent.click(document.body.querySelector('[data-ranking-modal] .sm3-ranking-fechar')!);
    fireEvent.click(container.querySelector('[data-gate-pick="2"]')!);
    fireEvent.click(container.querySelector('[data-gate-ranking-open]')!);
    expect(document.body.querySelectorAll('[data-gate-rank-tab]')).toHaveLength(0);
    expect(document.body.querySelector('[data-ranking-panel]')!.getAttribute('data-ranking-panel')).toBe('match3-pvp');
  });

  it('sem dificuldade: um único Jogar; o voltar chama onBack', () => {
    const onPick = vi.fn(); const onBack = vi.fn();
    const { container } = render(<MinigameModeGate {...base} language="pt-BR" rankings={[{ game: 'eco' }]} onPick={onPick} onBack={onBack} />);
    expect(container.querySelectorAll('[data-gate-pick]')).toHaveLength(0);
    const jogar = container.querySelector('[data-gate-play]')!;
    expect(jogar.textContent).toBe('Jogar');
    fireEvent.click(jogar);
    expect(onPick).toHaveBeenCalledWith();
    fireEvent.click(container.querySelector('[data-area-sheet-close]')!);
    expect(onBack).toHaveBeenCalled();
  });
});
