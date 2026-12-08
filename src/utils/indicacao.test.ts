/** D-72: carta com Glitchtama entra na pastinha; o dourado converte em comum (nunca o contrário). */
import { describe, it, expect } from 'vitest';
import { applyMail, rewardText } from './mensageiro';
import { converterDouradoEmComum } from './goldenGlitchtama';

const carta = (item: string) => ({ mid: `ind-x:${item}`, bodyPt: 'a', bodyEn: 'a', bits: 0, emblems: 0, item });

describe('carta da indicação', () => {
  it('🌀 e 🌟 viram +1 na pastinha, uma vez só', () => {
    const s1 = applyMail({ foodInventory: { '🌀': 1 } }, carta('🌀'));
    expect(s1.foodInventory).toEqual({ '🌀': 2 });
    expect(applyMail(s1, carta('🌀'))).toBe(s1);
    expect(applyMail({} as { foodInventory?: Record<string, number> }, carta('🌟')).foodInventory).toEqual({ '🌟': 1 });
    expect(rewardText({ bits: 0, emblems: 0, item: '🌀' }, true)).toBe('Glitchtama');
  });
});

describe('converter dourado em comum', () => {
  it('🌟 → 🌀; sem 🌟 nada muda', () => {
    expect(converterDouradoEmComum({ '🌟': 2, '🌀': 1 })).toEqual({ '🌟': 1, '🌀': 2 });
    expect(converterDouradoEmComum({ '🌟': 1 })).toEqual({ '🌀': 1 });
    const inv = { '🌀': 3 };
    expect(converterDouradoEmComum(inv)).toBe(inv);
  });
});
