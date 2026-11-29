// @vitest-environment jsdom
/** O sprite acordado nunca é escurecido por filtro de humor (item 14, 25/11/2026: cores iguais às do arquivo). */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderWithCss } from '../test/renderEnv';
import { CompanionHUD } from './CompanionHUD';

const base = {
  energyLevel: 3, message: 'Oi!', currentStage: 'rookie',
  evolutionStage: 'rookie', healthPoints: 3, maxHealthPoints: 3, dominantBranch: 'balanced' as const,
  currentXP: 0, nextLevelXP: 10, useAI: false, language: 'pt-BR' as const, energyPoints: 0, maxEnergyPoints: 4,
};
beforeEach(() => { vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('rede proibida')))); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('CompanionHUD - brilho do sprite', () => {
  it.each(['idle', 'tired'] as const)('humor %s: nenhum brightness no filtro', (companionMood) => {
    renderWithCss(<CompanionHUD {...base} companionMood={companionMood} />);
    const img = document.querySelector<HTMLImageElement>('img[alt="rookie"]')!;
    expect(img.style.filter).toContain('drop-shadow');
    expect(img.style.filter).not.toContain('brightness');
  });
});
