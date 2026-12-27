/** Spec 15.5 (dono, 29/11/2026): essência do Foco com 1, 2, 3 ou 4 elementos = 60/25/10/5%, sempre com um elemento do cenário. */
import { describe, it, expect } from 'vitest';
import { ENV_ELEMENTS, ESSENCE_SIZE_ODDS, pickEssence, essenceCombos } from './focusJourney';
import { ESSENCE_ELEMENT_IDS, essenceComposition } from './elementDex';
import { ESSENCE_MAX_KEYS } from './essences';
import { FOCUS_ENVIRONMENTS } from './focusExpedition';
// @ts-expect-error módulo JS do servidor, sem tipos
import * as S from '../../functions/api/_focusJourney.js';
// @ts-expect-error módulo JS do servidor, sem tipos
import { ESSENCE_MAX_KEYS as MAX_SERVIDOR } from '../../functions/api/_essences.js';

const seq = (...v: number[]) => { let i = 0; return () => v[i++]; };

describe('essência do Foco com combinações', () => {
  it('as chances declaradas são 60/25/10/5', () => {
    expect(ESSENCE_SIZE_ODDS).toEqual([0.6, 0.25, 0.1, 0.05]);
    expect(S.ESSENCE_SIZE_ODDS).toEqual(ESSENCE_SIZE_ODDS);
  });
  it('cada faixa do sorteio dá o tamanho dela, contendo o elemento sorteado do cenário', () => {
    for (const [r, n] of [[0, 1], [0.599, 1], [0.6, 2], [0.849, 2], [0.85, 3], [0.949, 3], [0.95, 4], [0.999, 4]]) {
      const base = ENV_ELEMENTS.cavern[1]; // fogo
      const id = pickEssence('cavern', seq(1 / ENV_ELEMENTS.cavern.length, r, 0));
      const comp = essenceComposition(id)!;
      expect(comp).toContain(base);
      const tamanho = essenceCombos(base)[n - 1].length ? n : comp.length;
      expect(Math.min(4, comp.length)).toBe(Math.min(4, tamanho)); // 5+ caem no degrau de 4
    }
  });
  it('a distribuição medida bate com a hierarquia 1 > 2 > 3 > 4 e é igual no servidor', () => {
    let a = 12345;
    const rng = () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
    const n = [0, 0, 0, 0];
    for (let i = 0; i < 40000; i++) {
      const antes = a;
      const id = pickEssence('garden', rng);
      const depois = a; a = antes;
      expect(S.pickEssence('garden', rng)).toBe(id);
      expect(a).toBe(depois);
      n[essenceComposition(id)!.length - 1]++;
    }
    expect(n[0]).toBeGreaterThan(n[1]);
    expect(n[1]).toBeGreaterThan(n[2]);
    expect(n[2]).toBeGreaterThan(n[3]);
    expect(Math.abs(n[0] / 40000 - 0.6)).toBeLessThan(0.02);
  });
  it('a tabela do servidor é a do catálogo do cliente', () => {
    for (const e of FOCUS_ENVIRONMENTS) for (const base of ENV_ELEMENTS[e.id]) expect(S.essenceCombos(base)).toEqual(essenceCombos(base));
  });
  it('o save guarda todas as essências que existem (+ pesadelo e neutro)', () => {
    expect(ESSENCE_MAX_KEYS).toBeGreaterThanOrEqual(ESSENCE_ELEMENT_IDS.length + 2);
    expect(MAX_SERVIDOR).toBe(ESSENCE_MAX_KEYS);
  });
});
