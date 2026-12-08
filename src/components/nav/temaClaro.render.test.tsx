// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithCss, computed } from '../../test/renderEnv';
import { NpcSpeech } from './NpcSpeech';
import { TopStatusBar } from './TopStatusBar';

afterEach(() => { delete document.documentElement.dataset.theme; });

describe('tema claro: balão de fala e barrinha de moedas', () => {
  it('claro: tokens do balão brancos com tinta escura; o balão do NPC os usa', () => {
    document.documentElement.dataset.theme = 'light';
    const { container } = renderWithCss(<NpcSpeech name="Vesca" line="Olá" />);
    const html = document.documentElement;
    expect(computed(html, '--sm2-balao-fundo')).toBe('#FFFFFF');
    expect(computed(html, '--sm2-balao-ink')).toBe('#0E2422');
    const p = container.querySelector('[data-area-sheet-npc-line]') as HTMLElement;
    expect(p.style.background).toContain('var(--sm2-balao-fundo');
    expect(p.style.color).toContain('var(--sm2-balao-ink');
  });
  it('escuro: sem tokens do balão (cai no visual de antes)', () => {
    document.documentElement.dataset.theme = 'dark';
    renderWithCss(<NpcSpeech name="Vesca" line="Olá" />);
    expect(computed(document.documentElement, '--sm2-balao-fundo')).toBe('');
  });
  it('claro: barrinha sem a arte escura, fundo e slot claros', () => {
    document.documentElement.dataset.theme = 'light';
    const { container } = renderWithCss(<TopStatusBar data={{ language: 'pt-BR', credits: 1, emblems: 2, bits: 5, energy: 0, maxEnergy: 0 }} />);
    const bar = container.querySelector('.sm2-topbar') as HTMLElement;
    expect(computed(bar, 'background-image')).not.toContain('barrinha-faixa-fundo');
    expect(computed(container.querySelector('.sm2-topbar__in')!, 'background-color')).toMatch(/#FFFFFF|rgb\(255, 255, 255\)/i);
  });
  it('escuro: barrinha com a arte de sempre', () => {
    document.documentElement.dataset.theme = 'dark';
    const { container } = renderWithCss(<TopStatusBar data={{ language: 'pt-BR', credits: 1, emblems: 2, bits: 5, energy: 0, maxEnergy: 0 }} />);
    expect(computed(container.querySelector('.sm2-topbar')!, 'background-image')).toContain('barrinha-faixa-fundo');
  });
});
