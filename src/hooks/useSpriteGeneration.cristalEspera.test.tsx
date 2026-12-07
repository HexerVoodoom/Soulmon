// @vitest-environment jsdom
/** Fiação da espera do cristal (dono 02/12/2026): `crystalRetryAt` segura o lote, e só falha que NÃO é offline chega ao `onCrystalFailure`. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const requestSprite = vi.fn();
vi.mock('../utils/spriteGen', async orig => ({ ...(await orig<typeof import('../utils/spriteGen')>()), requestSprite: (...a: unknown[]) => requestSprite(...a) }));

import { useSpriteGeneration } from './useSpriteGeneration';
import { SpriteGenError } from '../utils/spriteGen';
import { emptySpriteLibrary, type SpriteLibrary } from '../utils/spriteLibrary';
import type { CreatureStage } from '../utils/oracle';

const stages = [
  { stage: 'rookie', imagePrompt: 'rookie', imagePromptFallback: 'rookie fb' },
  { stage: 'champion', branch: 'poder', imagePrompt: 'champion', imagePromptFallback: 'champion fb' },
] as unknown as CreatureStage[];
const lib: SpriteLibrary = { ...emptySpriteLibrary(), sprites: { rookie: { url: 'https://img.test/rookie.png', formId: 'rookie', provider: 'p', at: 1 } as never } };

function montar(extra: { crystalRetryAt?: number; onCrystalFailure?: (f: string, k: string) => number }) {
  return renderHook(() => useSpriteGeneration({
    trigger: {
      evolutionStage: 'rookie', currentBranch: 'harmony', unlockedEvolutions: ['rookie'], evolutionPoints: 999,
      points: { power: 5, harmony: 0, benevolence: 0 }, reading: { tied: false } as never,
      crystalFormId: 'champion-power', currentKey: 'rookie',
    },
    library: lib, updateLibrary: () => {}, stages, dayKey: '2026-12-06', busy: false, enabled: true, ...extra,
  }));
}

beforeEach(() => {
  requestSprite.mockReset();
  (window as unknown as { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback = cb => window.setTimeout(cb, 0);
});
afterEach(() => { delete (window as unknown as { requestIdleCallback?: unknown }).requestIdleCallback; });

describe('cristal em espera', () => {
  it('com a próxima tentativa no futuro NÃO pede; chegando a hora, pede', async () => {
    requestSprite.mockRejectedValue(new SpriteGenError('error', 500, 'x'));
    montar({ crystalRetryAt: Date.now() + 600, onCrystalFailure: () => Date.now() + 60_000 });
    await new Promise(r => setTimeout(r, 300));
    expect(requestSprite).not.toHaveBeenCalled();
    await waitFor(() => expect(requestSprite).toHaveBeenCalledTimes(1), { timeout: 2000 });
  });
  it('falha de servidor chega ao onCrystalFailure; offline (status 0) não', async () => {
    const onCrystalFailure = vi.fn(() => Date.now() + 60_000);
    requestSprite.mockRejectedValueOnce(new SpriteGenError('error', 0, 'rede'));
    montar({ onCrystalFailure });
    await waitFor(() => expect(requestSprite).toHaveBeenCalledTimes(1));
    await new Promise(r => setTimeout(r, 200));
    expect(onCrystalFailure).not.toHaveBeenCalled();
  });
  it('erro 500 chega ao onCrystalFailure uma vez, sem retentativa dentro do lote', async () => {
    const onCrystalFailure = vi.fn(() => Date.now() + 60_000);
    requestSprite.mockRejectedValue(new SpriteGenError('error', 500, 'x'));
    montar({ onCrystalFailure });
    await waitFor(() => expect(onCrystalFailure).toHaveBeenCalledTimes(1), { timeout: 3000 });
    expect(requestSprite).toHaveBeenCalledTimes(1);
  });
});

describe('cristal: falhas que antes não contavam', () => {
  it('202 pending que esgota as tentativas conta como falha do cristal', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const onCrystalFailure = vi.fn(() => Date.now() + 600_000);
      requestSprite.mockRejectedValue(new SpriteGenError('pending', 202, 'pending'));
      montar({ onCrystalFailure });
      for (let i = 0; i < 40 && onCrystalFailure.mock.calls.length === 0; i++) await vi.advanceTimersByTimeAsync(60_000);
      expect(onCrystalFailure).toHaveBeenCalledWith('champion-power', 'pending');
    } finally { vi.useRealTimers(); }
  });
  it('forma do cristal sem prompt (lista de alvos vazia) conta como falha do cristal', async () => {
    const onCrystalFailure = vi.fn(() => Date.now() + 600_000);
    renderHook(() => useSpriteGeneration({
      trigger: {
        evolutionStage: 'rookie', currentBranch: 'harmony', unlockedEvolutions: ['rookie'], evolutionPoints: 999,
        points: { power: 5, harmony: 0, benevolence: 0 }, reading: { tied: false } as never,
        crystalFormId: 'champion-power', currentKey: 'rookie',
      },
      library: lib, updateLibrary: () => {}, stages: [stages[0]], dayKey: '2026-12-06', busy: false, enabled: true, onCrystalFailure,
    }));
    await waitFor(() => expect(onCrystalFailure).toHaveBeenCalledWith('champion-power', 'sem-prompt'));
    expect(requestSprite).not.toHaveBeenCalled();
  });
});
