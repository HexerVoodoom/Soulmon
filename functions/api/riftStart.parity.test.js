import { describe, it, expect } from 'vitest';
import { riftStartLayer } from './_dayCounters.js';
import { startLayerFor } from '../../src/utils/dungeonIdle';

describe('âncora do ranking do Rift: servidor = cliente', () => {
  it('par, ímpar, limites e lixo começam no mesmo andar', () => {
    for (const r of [0, 1, 2, 7, 49, 50, 99, 100, 261, 262, 998, 999, 5000, -3, NaN]) expect(riftStartLayer(r), String(r)).toBe(startLayerFor(r));
  });
});
