import { describe, it, expect } from 'vitest';
import { desktopPetScale } from './desktopPet';

describe('desktopPetScale', () => {
  it('bebê = 1x e cresce até o Ultra = 3x', () => {
    const f = (s: string) => desktopPetScale(s as never, 'standard' as never);
    expect([f('bb'), f('rookie'), f('champion'), f('ultimate'), f('mega'), f('ultra')]).toEqual([1, 1.25, 1.6, 2, 2.5, 3]);
  });
  it('tag mini/huge muda o tamanho', () => {
    expect(desktopPetScale('bb' as never, 'tiny' as never)).toBeCloseTo(0.7);
    expect(desktopPetScale('ultra' as never, 'huge' as never)).toBeCloseTo(4.2);
  });
});
