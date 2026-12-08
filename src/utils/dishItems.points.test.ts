import { describe, it, expect } from 'vitest';
import { dishById } from './restaurantMenu';
import { dishKey, dishPoints } from './dishItems';
import { applySpecialItem, type SpecialItemState } from './specialItemUse';
import { CATEGORY_ATTRIBUTES } from '../types/attributes';

describe('D-71: pontos do prato = soma dos ingredientes', () => {
  it('Salada Viva (2 🥗 + 1 🧃) = 2×mente + 1×sono', () => {
    const m = CATEGORY_ATTRIBUTES.mente, s = CATEGORY_ATTRIBUTES.sono;
    expect(dishPoints(dishById('salada-viva')!)).toEqual({
      power: 2 * m.power + s.power, harmony: 2 * m.harmony + s.harmony, benevolence: 2 * m.benevolence + s.benevolence,
    });
  });
  it('comer o prato soma os pontos no save', () => {
    const d = dishById('caldo-de-brasa')!;
    const key = dishKey(d.id);
    const now = new Date(1_800_000_000_000);
    const prev = {
      foodInventory: { [key]: 1 }, powerPoints: 5, harmonyPoints: 5, benevolencePoints: 5,
      attributesSinceLastEvolution: { power: 1, harmony: 1, benevolence: 1 },
      hunger: { v: 0, at: now.getTime() }, energyPoints: 0, evolutionStage: 'rookie',
    } as unknown as SpecialItemState;
    const p = dishPoints(d);
    expect(p.power + p.harmony + p.benevolence).toBeGreaterThan(0);
    const next = applySpecialItem(prev, key, now).state;
    expect([next.powerPoints, next.harmonyPoints, next.benevolencePoints]).toEqual([5 + p.power, 5 + p.harmony, 5 + p.benevolence]);
    expect(next.attributesSinceLastEvolution).toEqual({ power: 1 + p.power, harmony: 1 + p.harmony, benevolence: 1 + p.benevolence });
    expect(next.foodInventory[key]).toBeUndefined();
  });
});
