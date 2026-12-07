// S41b: o ranking do servidor (TIER_CUTS/RANK_FAKE_TETO) tem de acompanhar a escala do placar do Elemental Fusion (match3Combat.ts).
import { describe, it, expect } from 'vitest';
import { TIER_CUTS, RANK_FAKE_TETO } from './_rankings.js';
import { M3C_ADVENTURE_ENEMY_HP, M3C_DEFEAT_BONUS, M3C_PVP_ENEMY_HP, M3C_MAX_BITS } from '../../src/utils/match3Combat';
import { M3_POINTS_PER_BIT, match3Bits } from '../../src/utils/match3';

const perfeito = M3C_ADVENTURE_ENEMY_HP.reduce((a, b) => a + b, 0) + M3C_ADVENTURE_ENEMY_HP.length * M3C_DEFEAT_BONUS;

describe('ranking da Aventura na escala do placar atual', () => {
  it('ouro é alcançável e os simulados ficam abaixo do placar perfeito', () => {
    expect(TIER_CUTS.match3[3]).toBeLessThanOrEqual(perfeito);
    expect(TIER_CUTS.match3[3]).toBeGreaterThan(perfeito * 0.6);
    expect(RANK_FAKE_TETO.match3).toBeLessThan(perfeito * 0.7);
    expect(RANK_FAKE_TETO.match3).toBeGreaterThan(perfeito * 0.4);
  });
});

// PVP: o placar vai no máximo até o HP do inimigo + 1 bônus de derrota (o HP do jogador não entra), então o bônus de HP do jogador (S41c) não desloca a escala.
const perfeitoPvp = M3C_PVP_ENEMY_HP + M3C_DEFEAT_BONUS;
describe('ranking do PVP na escala do placar atual', () => {
  it('as faixas cabem no placar perfeito e o teto dos simulados fica abaixo dele', () => {
    expect(Math.max(...TIER_CUTS['match3-pvp'])).toBeLessThanOrEqual(perfeitoPvp);
    expect(RANK_FAKE_TETO['match3-pvp']).toBeLessThan(perfeitoPvp * 0.7);
    expect(RANK_FAKE_TETO['match3-pvp']).toBeGreaterThan(perfeitoPvp * 0.5);
  });
});

describe('Bits por ponto da Aventura (M3_POINTS_PER_BIT)', () => {
  it('o placar perfeito vira exatamente M3C_MAX_BITS e o ouro do ranking paga Bits dentro do teto', () => {
    expect(match3Bits(perfeito)).toBe(M3C_MAX_BITS);
    expect(Math.floor(TIER_CUTS.match3[3] / M3_POINTS_PER_BIT)).toBeLessThanOrEqual(M3C_MAX_BITS);
  });
});
