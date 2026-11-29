// @vitest-environment jsdom
/**
 * Redesenho da forma ATUAL (Centro de Evolução da Vesca, "Gerar de novo"; "Tentar de novo"): o pedido leva a arte da forma
 * ANTERIOR como referência visual, nunca a arte que está sendo substituída.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

const requestSprite = vi.fn();
vi.mock('../utils/spriteGen', async orig => ({ ...(await orig<typeof import('../utils/spriteGen')>()), requestSprite: (...a: unknown[]) => requestSprite(...a) }));
vi.mock('../utils/entitlements', () => ({ fetchEntitlement: async () => null }));

import { useSpriteGeneration } from './useSpriteGeneration';
import { useRegenAparencia } from './useRegenAparencia';
import { emptySpriteLibrary, type SpriteLibrary } from '../utils/spriteLibrary';
import type { CreatureStage } from '../utils/oracle';

const stages = [
  { stage: 'rookie', imagePrompt: 'r', imagePromptFallback: 'r fb' },
  { stage: 'champion', branch: 'poder', imagePrompt: 'c', imagePromptFallback: 'c fb' },
  { stage: 'perfeito', branch: 'poder', imagePrompt: 'u', imagePromptFallback: 'u fb' },
] as unknown as CreatureStage[];
const url = (n: string) => `https://img.test/${n}.png`;
const acervo = (...chaves: string[]): SpriteLibrary => ({
  ...emptySpriteLibrary(),
  sprites: Object.fromEntries(chaves.map(k => [k, { url: url(k), formId: k, provider: 'p', at: 1 }])) as never,
});
const refs = () => (requestSprite.mock.calls[0][1] as { referenceImageUrls?: string[] }).referenceImageUrls;

interface Linhagem { unlocked?: string[]; formasAlt?: Record<string, string[]>; equipada?: Record<string, string> }

async function redesenhoPago(formId: string, library: SpriteLibrary, l: Linhagem = {}) {
  const { result } = renderHook(() => useRegenAparencia({
    library, updateLibrary: () => {}, stages, formId, accountTier: 'paid', credits: 999,
    onCredits: () => {}, onNeedCredits: () => {}, dayKey: '2026-11-29', generatingOther: false,
    linhagem: { branch: 'power', unlocked: l.unlocked ?? [], formasAlt: l.formasAlt, formaAltEquipada: l.equipada },
  }));
  act(() => { result.current.ask(); });
  await waitFor(() => expect(result.current.confirming).toBe(true));
  act(() => { result.current.confirm(); });
  await waitFor(() => expect(requestSprite).toHaveBeenCalledTimes(1), { timeout: 5000 });
}

async function tentarDeNovo(atual: string, library: SpriteLibrary) {
  const falhou: SpriteLibrary = { ...library, failures: { [atual]: { attempts: 1, manual: 0, kind: 'error', lastAt: 0 } } as never };
  const { result } = renderHook(() => useSpriteGeneration({
    trigger: { evolutionStage: atual, currentKey: atual, currentBranch: 'power', unlockedEvolutions: [], evolutionPoints: 0 } as never,
    library: falhou, updateLibrary: () => {}, stages, dayKey: '2026-11-29', busy: false, enabled: false,
  }));
  act(() => { result.current.retry(atual); });
  await waitFor(() => expect(requestSprite).toHaveBeenCalledTimes(1));
}

beforeEach(() => {
  (window as unknown as { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback = cb => window.setTimeout(cb, 0);
  requestSprite.mockReset(); requestSprite.mockResolvedValue({ image: url('nova'), provider: 'p' });
});

describe('redesenho pago ("Gerar de novo") leva a forma anterior', () => {
  it('champion: referência = arte do rookie, nunca a champion que está sendo trocada', async () => {
    await redesenhoPago('champion-power', acervo('rookie', 'champion-power'));
    expect(refs()).toEqual([url('rookie')]);
  });
  it('ultimate: referência = champion da linha, com a alternativa EQUIPADA nela', async () => {
    await redesenhoPago('ultimate-power', acervo('champion-power', 'champion-power@fogo', 'ultimate-power'), {
      formasAlt: { 'champion-power': ['agua', 'fogo'] }, equipada: { 'champion-power': 'fogo' },
    });
    expect(refs()).toEqual([url('champion-power@fogo')]);
  });
  it('forma alternativa redesenhada também parte da forma anterior', async () => {
    await redesenhoPago('champion-power@fogo', acervo('rookie', 'champion-power@fogo'));
    expect(refs()).toEqual([url('rookie')]);
  });
  it('trocou de galho: usa a forma do nível anterior que a pessoa viveu', async () => {
    await redesenhoPago('ultimate-power', acervo('champion-harmony', 'ultimate-power'), { unlocked: ['rookie', 'champion-harmony'] });
    expect(refs()).toEqual([url('champion-harmony')]);
  });
  it('rookie: referência = BB', async () => {
    await redesenhoPago('rookie', acervo('bb', 'rookie'));
    expect(refs()).toEqual([url('bb')]);
  });
  it('sem arte anterior no acervo: pede sem referência (nunca a própria)', async () => {
    await redesenhoPago('champion-power', acervo('champion-power'));
    expect(refs()).toBeUndefined();
  });
});

describe('"Tentar de novo" da forma atual', () => {
  it('leva a arte da forma anterior', async () => {
    await tentarDeNovo('champion-power', acervo('rookie'));
    expect(refs()).toEqual([url('rookie')]);
  });
});
