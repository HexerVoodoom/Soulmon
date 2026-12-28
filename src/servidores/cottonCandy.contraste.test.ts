import { describe, it, expect } from 'vitest';
import { lerCss } from './lerCss';

/** A paleta clara da Cotton Candy (dono, 27/12/2026) só vale se o texto continuar legível: AA (4,5:1). */
const css = lerCss('src/servidores/cotton-candy.css');
const bloco = /html\[data-servidor="cotton-candy"\][^{]*\{([^}]*--sm2-bg:[^}]*)\}/.exec(css)?.[1] ?? '';
const cor = (t: string) => new RegExp(`${t}:\\s*(#[0-9A-Fa-f]{6})`).exec(bloco)?.[1] ?? '';
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe('Cotton Candy: contraste da paleta', () => {
  const tintas = ['ink', 'muted', 'primary-ink', 'gold-ink', 'danger-ink', 'credit-ink', 'haunted'];
  const pares = [
    ...tintas.flatMap(t => ['bg', 'surface', 'surface-2'].map(f => [t, f])),
    ['on-primary', 'primary-fill'], ['on-primary', 'primary-deep'], ['on-gold', 'gold-fill'], ['on-danger', 'danger-fill'],
    ['viewport-ink', 'viewport-bg'], ['viewport-accent', 'viewport-bg'], ['viewport-danger', 'viewport-bg'], ['ink', 'topbar-fundo'],
    ['balao-ink', 'balao-fundo'], ['balao-nome', 'balao-fundo'],
  ];
  it.each(pares)('%s sobre %s passa em AA', (t, f) => {
    expect(razao(cor(`--sm2-${t}`), cor(`--sm2-${f}`))).toBeGreaterThanOrEqual(4.5);
  });

  // Relato do dono (27/12/2026): folha da Fusão Elemental e resultado do Match 3 pretos, porque o `data-theme="dark"` estava num PAI do quadro.
  it('a paleta é reaplicada na superfície, mesmo com o tema escuro num pai', () => {
    const seletor = css.slice(0, css.indexOf(bloco)).split('*/').at(-1) ?? '';
    for (const s of ['.sm2-topbar,', '.sm2-moldura-modal,', '[data-result-screen]', '[data-drop-notice]', '[data-game-root]']) expect(seletor).toContain(s);
    expect(bloco).toMatch(/(^|;|\{)\s*color: var\(--sm2-ink\)/); // quadro sem `color` herdava a tinta já computada do body
  });
});
