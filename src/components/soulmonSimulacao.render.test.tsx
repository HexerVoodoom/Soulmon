// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { ElementDex } from './ElementDex';
import { ElementModal } from './ElementModal';
import { WILD_ENTRIES } from './SoulmonSheet';
import { closeTopBackLayer } from '../utils/backStack';

const ctx = vi.hoisted(() => ({ atual: null as null | { gameState: Record<string, unknown>; setGameState: () => void } }));
vi.mock('../contexts/GameStateContext', async orig => ({ ...(await orig<object>()), useGameState: () => ctx.atual, useGameStateOptional: () => ctx.atual }));

afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

const visto = WILD_ENTRIES.find(e => e.kind === 'base' && e.element === 'fogo')!;
const outro = WILD_ENTRIES.find(e => e.element === 'fogo' && e.key !== visto.key)!;
const q = (s: string) => document.body.querySelector<HTMLElement>(s);
const modal = (vistos?: string[]) => <ElementModal id="fogo" unlocked={new Set(['fogo'])} isPt={false} onClose={() => {}} vistos={vistos} />;

describe('Drive: Soulmon do elemento + Try', () => {
  it('grade só com os já vistos; vazio avisa; sem `vistos` não há grade', () => {
    render(modal([visto.key]));
    expect(q(`[data-element-soulmon-open="${visto.key}"]`)!.style.minHeight).toBe('44px');
    expect(q(`[data-element-soulmon-open="${outro.key}"]`)).toBeNull();
    cleanup();
    render(modal([]));
    expect(q('[data-element-soulmon-empty]')).not.toBeNull();
    cleanup();
    render(modal());
    expect(q('[data-element-soulmon]')).toBeNull();
    expect(typeof ElementDex).toBe('function');
  });

  it('pop por cima; voltar fecha um nível; a simulação não escreve nada e só sai por End simulation', async () => {
    const gameState = { evolutionStage: 'champion', bestiary: [visto.key], foodInventory: {} };
    const antes = JSON.stringify(gameState);
    const setGameState = vi.fn();
    ctx.atual = { gameState, setGameState };
    render(modal([visto.key]));
    fireEvent.click(q(`[data-element-soulmon-open="${visto.key}"]`)!);
    expect(q(`[data-bestiary-detail="${visto.key}"]`)).not.toBeNull();
    expect(q('[data-bestiary-element-open]')).toBeNull(); // elemento vira texto
    const guardado = JSON.stringify(localStorage);
    await act(async () => { fireEvent.click(q('[data-soulmon-try]')!); await import('./SimulationFight'); });
    await vi.waitFor(() => expect(q('[data-simulation]')).not.toBeNull());
    expect(q('[data-stage-close]')).toBeNull();

    vi.useFakeTimers();
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }); closeTopBackLayer(); });
    expect(q('[data-simulation]')).not.toBeNull();
    // corre a luta até o fim (anel/esquiva se resolvem pelo relógio)
    for (let i = 0; i < 3000 && !q('[data-simulation-end]'); i++) await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(q('[data-simulation-end]')).not.toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(q('[data-simulation-exit]')).not.toBeNull(); // o fim não sai sozinho

    fireEvent.click(q('[data-simulation-exit]')!);
    expect(q('[data-simulation]')).toBeNull();
    expect(q('[data-bestiary-detail]')).not.toBeNull();
    expect(setGameState).not.toHaveBeenCalled();
    expect(JSON.stringify(gameState)).toBe(antes);
    expect(JSON.stringify(localStorage)).toBe(guardado);

    act(() => { closeTopBackLayer(); });
    expect(q('[data-bestiary-detail]')).toBeNull();
    expect(q('[data-element-detail]')).not.toBeNull();
  }, 90_000); // corre uma luta inteira no relógio falso: passa de 15 s em máquina carregada
});
