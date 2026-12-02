// @vitest-environment jsdom
/** S38b(a) (dono, 02/12/2026): nos andares comuns as lutas 1–5 não abrem combate; a tela cai direto na última da escada ("luta 6 de 6"). */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DungeonGame } from './DungeonGame';

vi.mock('../utils/sounds', () => ({ isMuted: () => false, playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn(), playFeed: vi.fn(), playTaskComplete: vi.fn() }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Masmorra — lote das lutas comuns (S38b a)', () => {
  it('ao descer, só a última luta da escada aparece (e as vitórias do lote creditam)', async () => {
    vi.useFakeTimers();
    const defeated = vi.fn();
    renderWithCss(
      <DungeonGame evolutionStage="ultimate" language="pt-BR" petElement="fogo"
        onEnter={() => ({ ok: true, level: 1, best: 0 })} onLose={() => {}} onHeartDrop={() => false} onGlitchtama={() => {}}
        onEnemyDefeated={defeated} onEarnPoints={() => {}} onExit={() => {}} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Descer' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(screen.queryByText(/luta 1 de 6/)).toBeNull();
    expect(screen.getByText(/luta 6 de 6/)).toBeTruthy();
    expect(defeated.mock.calls.length).toBeGreaterThan(0);
  });
});
