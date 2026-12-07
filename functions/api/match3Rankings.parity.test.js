// S41b: o ranking do servidor (TIER_CUTS/RANK_FAKE_TETO) tem de acompanhar a escala do placar do Elemental Fusion (match3Combat.ts).
import { describe, it, expect } from 'vitest';
import { TIER_CUTS, RANK_FAKE_TETO } from './_rankings.js';
import { M3C_ADVENTURE_ENEMY_HP, M3C_DEFEAT_BONUS } from '../../src/utils/match3Combat';

const perfeito = M3C_ADVENTURE_ENEMY_HP.reduce((a, b) => a + b, 0) + M3C_ADVENTURE_ENEMY_HP.length * M3C_DEFEAT_BONUS;

describe('ranking da Aventura na escala do placar atual', () => {
  it('ouro é alcançável e os simulados ficam abaixo do placar perfeito', () => {
    expect(TIER_CUTS.match3[3]).toBeLessThanOrEqual(perfeito);
    expect(TIER_CUTS.match3[3]).toBeGreaterThan(perfeito * 0.6);
    expect(RANK_FAKE_TETO.match3).toBeLessThan(perfeito * 0.7);
    expect(RANK_FAKE_TETO.match3).toBeGreaterThan(perfeito * 0.4);
  });
});
