import { describe, it, expect } from 'vitest';
import * as server from './_habitValores.js';
import { sanitizeValores, VALORES_MAX, VALOR_MAX } from '../../src/utils/habitRhythm';

const NOW = Date.parse('2026-12-07T12:00:00');
const k = (n) => new Date(NOW - n * 86400000).toDateString();

describe('valor feito no check: servidor e app higienizam igual', () => {
  it('mesmos tetos', () => {
    expect(server.VALORES_MAX).toBe(VALORES_MAX);
    expect(server.VALOR_MAX).toBe(VALOR_MAX);
  });
  it('regras', () => {
    expect(sanitizeValores({ [k(1)]: 20.7, [k(2)]: -3, [k(3)]: 1e9, [k(-5)]: 9, 'Xyz Dec 07 2026': 1, 'Mon Feb 31 2026': 1, [k(4)]: '5' }, NOW))
      .toEqual({ [k(3)]: VALOR_MAX, [k(2)]: 0, [k(1)]: 20 });
    const muitos = Object.fromEntries(Array.from({ length: 80 }, (_, i) => [k(i), i]));
    const r = sanitizeValores(muitos, NOW);
    expect(Object.keys(r).length).toBe(60);
    expect(r[k(0)]).toBe(0);
    expect(r[k(60)]).toBeUndefined();
  });
  it('entradas boas e hostis dão o mesmo resultado', () => {
    const cases = [undefined, null, 3, 'x', [], {}, { [k(1)]: 5 }, { [k(1)]: NaN, [k(2)]: Infinity, [k(3)]: null }, { [k(0)]: 3, [k(-1)]: 2, [k(-3)]: 1 }];
    for (const v of cases) expect(server.sanitizeValores(v, NOW), JSON.stringify(v)).toEqual(sanitizeValores(v, NOW));
  });
  it('clamp de habitRhythms no save só toca valores', () => {
    const r = server.clampHabitValores({ a: { done: ['x'], valores: { [k(1)]: -1, lixo: 2 } }, b: { done: [] }, c: 5 }, NOW);
    expect(r).toEqual({ a: { done: ['x'], valores: { [k(1)]: 0 } }, b: { done: [] }, c: 5 });
  });
});
