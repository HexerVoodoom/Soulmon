import { describe, it, expect } from 'vitest';
import { deltaCredito, DELTA_OBS_EVOLUCAO, DELTA_OBS_COMIDA } from './_deltaCredito.js';

describe('D-35: delta de crédito (observação)', () => {
  it('mede só o crescimento sobre o gravado', () => {
    expect(deltaCredito({ evolutionPoints: 5, foodInventory: { a: 2 } }, { evolutionPoints: 8, foodInventory: { a: 3, b: 1 } }))
      .toEqual({ evolucao: 3, comida: 2, acima: false });
  });
  it('gasto não conta; lixo vira 0; sem gravado não mede', () => {
    expect(deltaCredito({ evolutionPoints: 9, foodInventory: { a: 5 } }, { evolutionPoints: 'x', foodInventory: [] })).toEqual({ evolucao: 0, comida: 0, acima: false });
    expect(deltaCredito(null, { evolutionPoints: 999 }).acima).toBe(false);
  });
  it('marca acima do teto', () => {
    expect(deltaCredito({}, { evolutionPoints: DELTA_OBS_EVOLUCAO + 1 }).acima).toBe(true);
    expect(deltaCredito({}, { foodInventory: { a: DELTA_OBS_COMIDA + 1 } }).acima).toBe(true);
  });
});
