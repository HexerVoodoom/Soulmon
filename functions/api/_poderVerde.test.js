import { describe, expect, it } from 'vitest';
import { poderEmVerde } from './_poderVerde.js';

const antigo = 'on a solid flat pure #00FF00 chroma-green background (uniform, no gradient, no shadow), the creature itself contains no green and no green fringe: x. POWER-attribute design language: spikes, one aggressive blood-red accent, villainous. Flat royal violet colors with red accents.';

describe('poderEmVerde (prompt gravado)', () => {
  it('troca o vermelho pelo detalhe verde e tira o fundo verde; idempotente', () => {
    const novo = poderEmVerde(antigo);
    expect(novo).toContain('with only tiny murky swamp-green accents');
    expect(novo).toContain('never a body color or large aura');
    expect(novo).not.toMatch(/red accent|chroma-green|no green fringe/);
    expect(novo).toMatch(/#(FF00FF chroma-magenta|0000FF chroma-blue)/);
    expect(poderEmVerde(novo)).toBe(novo);
  });
  it('não mexe em Harmonia', () => {
    const h = antigo.replace('one aggressive blood-red accent', 'one cool cyan accent').replace('red accents', 'cyan accents');
    expect(poderEmVerde(h)).toBe(h);
  });
});
