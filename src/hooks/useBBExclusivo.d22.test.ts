/** @vitest-environment jsdom */
// D-22: save real preso no BB depois do reset geral (forma anonimizada do save 31c5…): conta paga, sem arte do BB, sem marcador
// no aparelho, sem `bbTries` no servidor. Prova que o cliente atual põe no cristal e pede o BB exclusivo sozinho.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

const m = vi.hoisted(() => ({ ent: vi.fn(), gerar: vi.fn(), escolher: vi.fn() }));
vi.mock('../utils/entitlements', () => ({ fetchEntitlement: m.ent, escolherBBGenerico: m.escolher }));
vi.mock('../utils/bbNascimento', () => ({ gerarBBPeloPipeline: m.gerar }));
vi.mock('sonner', () => ({ toast: vi.fn() }));
import { useBBExclusivo } from './useBBExclusivo';
import { aguardandoChocar, bbExclusivoPendente, recusaGeracaoBB, veteranoPrecisaChocar } from '../utils/inicioBB';

const SAVE = {
  evolutionStage: 'bb',
  unlockedEvolutions: ['rookie'],
  grants: { resetBHP_beta_2026_10: true, reset_geral_2026_12: true },
  soulmonStages: [{ stage: 'rookie', imagePrompt: 'a small teal fox spirit', imagePromptFallback: 'a fox' }, { stage: 'champion' }],
  spriteLibrary: { sprites: {} as Record<string, { url?: string }> },
};

beforeEach(() => {
  vi.useFakeTimers(); vi.clearAllMocks(); localStorage.clear();
  m.ent.mockResolvedValue({ tier: 'paid' });
  m.gerar.mockResolvedValue('https://x.test/api/sprite-image?k=bb');
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('D-22: save no BB pós-reset, pago, sem arte e sem bbTries', () => {
  it('o servidor não recusa (espelho de _velado.js, paridade em velado.parity.test.js) o pedido de BB deste save', () => {
    expect(recusaGeracaoBB(SAVE)).toBeNull();
  });

  it('cliente atual: marca o cristal, pede o exclusivo e adota a arte', async () => {
    const spriteBB = SAVE.spriteLibrary.sprites.bb?.url;
    // App.tsx: sem marcador no aparelho, o veterano ganha { pago: false } e entra no cristal.
    expect(veteranoPrecisaChocar(SAVE, spriteBB, null)).toBe(true);
    const marcador = { pago: false };
    const noCristalSemArte = aguardandoChocar(marcador, SAVE.evolutionStage) && !spriteBB;
    expect(noCristalSemArte).toBe(true);
    expect(bbExclusivoPendente(SAVE, false)).toBe(true);

    const adotar = vi.fn();
    const doPool = vi.fn(async () => '/assets/bb-pool.png');
    renderHook(() => useBBExclusivo({
      ativo: true, state: SAVE, marcador, noCristalSemArte, podeAvisar: true, isPt: true,
      adotar, doPool, desistir: vi.fn(), escolheuGenerico: vi.fn(),
    }));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });

    expect(m.gerar).toHaveBeenCalledTimes(1);
    expect(m.gerar.mock.calls[0][0]).toMatch(/BABY version.*teal fox/);
    expect(adotar).toHaveBeenCalledWith('https://x.test/api/sprite-image?k=bb');
    expect(doPool).not.toHaveBeenCalled();
  });
});
