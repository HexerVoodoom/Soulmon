// @vitest-environment jsdom
/**
 * A FENDA SEGUE COM O APP FORA DA FRENTE (dono, 13/12/2026): ao ir para `hidden` a cena grava o `dungeonAway` e para; ao voltar `visible`
 * a MESMA conta do mount (`settleDungeonAwayNow`) rende o tempo fora — camada, Bits, poções do estoque — uma única vez.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DungeonGame } from './DungeonGame';
import { GameStateProvider } from '../contexts/GameStateContext';
import { STORAGE_KEYS } from '../utils/storageKeys';

vi.mock('../utils/sounds', () => ({ isMuted: () => false, playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playImpactoEspecial: vi.fn(), playAvisoPesadelo: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn(), playFeed: vi.fn(), playTaskComplete: vi.fn() }));
beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.3); localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE) ?? '{}');
const visibilidade = (s: 'hidden' | 'visible') => act(async () => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => s === 'hidden' }); // o plugin web do Capacitor lê `hidden`
  document.dispatchEvent(new Event('visibilitychange'));
  await Promise.resolve();
});

function montar() {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ energyPoints: 12 }));
  return renderWithCss(
    <GameStateProvider>
      <DungeonGame
        evolutionStage="rookie" language="en-US" petElement="fogo"
        onEnter={() => ({ ok: true, level: 1, best: 0 })} onLose={() => {}} onHeartDrop={() => false}
        onGlitchtama={() => {}} onEnemyDefeated={() => {}} onEarnPoints={() => {}} onExit={() => {}}
      />
    </GameStateProvider>,
  );
}

describe('Fenda com o app fora da frente', () => {
  it('hidden grava o registro; visible depois de 30 min rende camadas/energia, e um 2º visible não rende de novo', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T12:00:00'));
    montar();
    fireEvent.click(screen.getByRole('button', { name: /^(Descer|Go down)$/ }));
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    expect(saved().dungeonAway).toBeTruthy();

    await visibilidade('hidden');
    const since = saved().dungeonAway.since;
    expect(since).toBe(Date.now());

    vi.setSystemTime(Date.now() + 30 * 60_000);
    await visibilidade('visible');
    const depois = saved();
    expect(depois.dungeonAway ? depois.dungeonAway.layer > 1 : true).toBe(true); // desceu, ou acabou e voltou para casa
    expect(depois.energyPoints).toBeLessThan(12);
    expect(depois.dungeonDepthRecord).toBeGreaterThan(1);
    expect(depois.gamePoints).toBeGreaterThan(0); // Bits pelo funil da conta (o gasto de poções do estoque é do dungeonAway.test)

    const snap = JSON.stringify({ a: depois.dungeonAway, e: depois.energyPoints, b: depois.gamePoints, r: depois.dungeonDepthRecord });
    await visibilidade('visible');
    const s2 = saved();
    expect(JSON.stringify({ a: s2.dungeonAway, e: s2.energyPoints, b: s2.gamePoints, r: s2.dungeonDepthRecord })).toBe(snap);
  });

  it('piscada curta (< 5 s) não liquida: o registro só recebe o since de agora', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T12:00:00'));
    montar();
    fireEvent.click(screen.getByRole('button', { name: /^(Descer|Go down)$/ }));
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    await visibilidade('hidden');
    vi.setSystemTime(Date.now() + 2000);
    await visibilidade('visible');
    expect(saved().dungeonAway.layer).toBe(1); // nada rendeu fora: segue na camada 1, mesmo registro
  });
});
