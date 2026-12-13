import { describe, it, expect } from 'vitest';
import { faixaDeLifetime } from './_faixa.js';
import { TOURNAMENT_TIERS, getTierStanding } from '../../src/utils/tournamentTiers';

describe('faixaDeLifetime (D-126): paridade com tournamentTiers.ts', () => {
  it('mesma faixa do cliente em todos os limites', () => {
    for (const t of TOURNAMENT_TIERS) for (const p of [t.min, t.min + 1, t.min - 1, t.min + 50]) {
      expect(faixaDeLifetime(p)).toBe(getTierStanding(p).tier.id);
    }
    expect(faixaDeLifetime(undefined)).toBe('madeira');
  });
});
