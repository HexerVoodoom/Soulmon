import { describe, it, expect } from 'vitest';
import { applyMemberPack } from './memberPack';

describe('entrega do pacote mensal', () => {
  it('soma uma vez por número de pacote', () => {
    const a = applyMemberPack({ foodInventory: { '✨': 1 } as Record<string, number> }, 1);
    expect(a.foodInventory).toEqual({ '🌟': 1, '💗': 2, '✨': 3 });
    expect(applyMemberPack(a, 1)).toBe(a);
    expect(applyMemberPack(a, 2).foodInventory['🌟']).toBe(2);
  });
});
