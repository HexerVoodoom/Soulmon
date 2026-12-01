import { describe, it, expect } from 'vitest';
import { soltouFora } from './desktopPet';

describe('arrastar o Soulmon para fora do app', () => {
  it('dentro ou na borda não sai; qualquer lado de fora sai', () => {
    expect(soltouFora(0, 0, 390, 844)).toBe(false);
    expect(soltouFora(390, 844, 390, 844)).toBe(false);
    for (const [x, y] of [[-1, 10], [10, -1], [391, 10], [10, 845]]) {
      expect(soltouFora(x, y, 390, 844)).toBe(true);
    }
  });
});
