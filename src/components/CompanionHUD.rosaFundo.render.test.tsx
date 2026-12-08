// @vitest-environment jsdom
/** D-83: com a Rosa ativa, a cena mostra o fundo EQUIPADO (trocar o fundo troca a cena). */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderWithCss } from '../test/renderEnv';
import { CompanionHUD } from './CompanionHUD';
import { PET_BACKGROUNDS } from '../utils/backgrounds';

const base = {
  companionMood: 'idle' as const, energyLevel: 3, message: 'Oi!', currentStage: 'rookie', evolutionStage: 'rookie',
  healthPoints: 3, maxHealthPoints: 3, dominantBranch: 'balanced' as const, currentXP: 0, nextLevelXP: 10, useAI: false,
  language: 'pt-BR' as const, energyPoints: 4, maxEnergyPoints: 8,
};

beforeAll(async () => { await import('./home/Mochila'); await import('./ChatBox'); }, 60_000);
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('rede proibida no teste'))));
  document.documentElement.setAttribute('data-home-skin', 'rosa');
  const s = document.createElement('style'); s.id = 'skin-rosa'; s.textContent = readFileSync('src/skins/home/rosa.css', 'utf8');
  document.head.appendChild(s);
});
afterEach(() => { vi.unstubAllGlobals(); document.documentElement.removeAttribute('data-home-skin'); document.getElementById('skin-rosa')?.remove(); });

const arte = (bg: string) => {
  const el = renderWithCss(<CompanionHUD {...base} equippedBackground={bg} />).container.querySelector('[data-cena-arte]') as HTMLElement;
  return getComputedStyle(el).backgroundImage || el.style.background;
};

describe('Rosa: a cena usa o fundo equipado (D-83)', () => {
  it('trocar o fundo equipado muda a arte da cena', () => {
    const [a, b] = Object.keys(PET_BACKGROUNDS).filter(k => k !== 'none').slice(0, 2);
    const ia = arte(a), ib = arte(b);
    expect(ia).toMatch(/url\(/);
    expect(ib).toMatch(/url\(/);
    expect(ia).not.toBe(ib);
  });
});
