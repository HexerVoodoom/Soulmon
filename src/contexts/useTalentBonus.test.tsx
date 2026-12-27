// @vitest-environment jsdom
/**
 * Combate v3 / PR7 — o bônus de talento do jogador, pelo canal único: valor real dentro do teto, 0 para o escopo errado
 * e para o vetor inválido, 0 sem Provider.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';
import { installDomGlobals } from '../test/renderEnv';
import { GameStateProvider } from './GameStateContext';
import { useTalentBonus, usePvpTalents, useBitsPrice } from './useTalentBonus';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { xpForLevel } from '../utils/bond';

vi.mock('../utils/cloudSave', () => ({
  cloudSave: () => Promise.resolve({ ok: true }), cloudSaveComRetry: () => Promise.resolve({ ok: true }),
  emailToSaveId: async () => 'x', adoptCloudSave: async () => false,
}));
vi.mock('../utils/community', () => ({ pushProfile: () => Promise.resolve({ ok: true }) }));
vi.mock('sonner', () => ({ toast: { warning: () => {}, error: () => {}, success: () => {}, info: () => {} } }));

const com = (save: Record<string, unknown>) => {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [], soulmonMeta: { baseName: 'Fagulha' }, ...save }));
  return ({ children }: { children: ReactNode }) => <GameStateProvider>{children}</GameStateProvider>;
};
const g = (id: string, n: number) => Array(n).fill(id) as string[];

beforeEach(() => { installDomGlobals(); localStorage.clear(); vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('sem rede')))); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('useTalentBonus', () => {
  it('sem Provider vale 0', () => {
    expect(renderHook(() => useTalentBonus()).result.current).toBe(0);
  });
  it('Arena e Pesadelo somam os três canais; o Duelo lê os mesmos por canal; o preço em Bits sai com o desconto', () => {
    const wrapper = com({ totalXP: xpForLevel(20), talentPicks: [...g('com-ataque', 2), ...g('com-defesa', 2), ...g('com-veloc', 2), ...g('sor-desconto', 3)] });
    expect(renderHook(() => useTalentBonus(), { wrapper }).result.current).toBeCloseTo(0.03, 12);
    expect(renderHook(() => usePvpTalents(), { wrapper }).result.current.bonus).toEqual({ atk: 0.01, def: 0.01, spd: 0.01 });
    expect(renderHook(() => useBitsPrice()(100), { wrapper }).result.current).toBe(94);
    expect(renderHook(() => useBitsPrice()(100)).result.current).toBe(100); // sem Provider
  });
  it('picks acima dos pontos do Vínculo (save hostil) valem 0', () => {
    const wrapper = com({ totalXP: 0, talentPicks: g('com-ataque', 2) });
    expect(renderHook(() => useTalentBonus(), { wrapper }).result.current).toBe(0);
  });
});
