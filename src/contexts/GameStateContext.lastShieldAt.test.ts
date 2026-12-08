import { describe, it, expect } from 'vitest';
import { hidratarNuvem } from './GameStateContext';

describe('D-36: hydrateRhythm preserva lastShieldAt', () => {
  it('mantém lastShieldAt do save', () => {
    const s = hidratarNuvem({ habitRhythms: { h1: { done: [], missed: [], shielded: [], shields: 1, totalDone: 0, lastShieldAt: '2026-12-01' } } } as never);
    expect(s.habitRhythms?.h1?.lastShieldAt).toBe('2026-12-01');
  });
  it('lixo no campo não é propagado', () => {
    const s = hidratarNuvem({ habitRhythms: { h1: { lastShieldAt: 5 } } } as never);
    expect(s.habitRhythms?.h1 && 'lastShieldAt' in s.habitRhythms.h1).toBe(false);
  });
});
