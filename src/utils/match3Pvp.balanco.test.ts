/**
 * BALANÇO DO PVP (REGISTRO §473): jogador aleatório (lance válido ao acaso), duelo de HP igual contra 1 inimigo que joga a melhor troca.
 * Medido (N=80, sementes 1..80, determinístico): Aventura 27,5%; PVP fator 0,2 = 96,3%; 0,5 = 51,2%; 0,8 = 22,5%; 1,0 = 13,8%.
 * §488: bônus de HP do jogador no PVP (N=80): +0% 13,8%; +20% 20,0%; +30% 23,8%; +40% 25,0%; +50% 32,5%. Rodada 1: +40%; superada pela rodada 2 abaixo.
 * §488 (2ª rodada, dono: mais HP, dano igual; N=80): +60% 36,3%; +70% 37,5%; +75% 40,0%; +80% 43,8%; +100% 51,3%; +120% 58,8%. Rodada 3 (dono, 18/11): +120% = 58,8% (+140% mediria 61,3%).
 * S41 (dono, 06/12/2026: "difícil demais", PVE e PVP; N=120 jogador ao acaso): Aventura HP do jogador +0% 30,0%; +25% ~55%; +40% 66,7%; +80% 89,2%. PVP +120% 59,2%; +160% 71,7%; +200% 80,0%. Escolhido: PVE +25%, PVP +160% (só HP do jogador; HP inimigo e teto de Bits intactos).
 * Com 0,8 a folga sobre a Aventura era 5 pontos (ruído de N=40: 7/40 = 7/40, empate); com 1,0 são ~14. O dono recalibra com jogadores reais.
 */
import { describe, expect, it, vi } from 'vitest';
import { M3_TILE_ELEMENTS, newRound, trySwap, validMoves } from './match3';
import { chooseMove, newCombat, newPvpCombat, playTurn, M3C_PVP_ENEMY_DMG_FACTOR, type M3Combat } from './match3Combat';
import { mulberry32 } from './combate/rng';

vi.setConfig({ testTimeout: 300_000 });

function partida(seed: number, mk: () => M3Combat): M3Combat {
  const { board, rng } = newRound(seed);
  const escolha = mulberry32(seed * 7 + 1);
  let c = mk(); let b = board; let streak = 1;
  while (c.outcome === 'playing') {
    const lances = validMoves(b);
    if (!lances.length) break;
    const x = lances[Math.floor(escolha() * lances.length)] ?? chooseMove(b)!;
    const r = trySwap(b, x.a, x.b, rng);
    if (!r.ok) throw new Error('lance inválido');
    const ex = playTurn(c, r.steps, r.board, rng, streak);
    c = ex.state; b = ex.board; streak = ex.extra ? streak + 1 : 1;
  }
  return c;
}
const taxa = (n: number, mk: (i: number) => M3Combat) => Array.from({ length: n }, (_, i) => partida(i + 1, () => mk(i))).filter(p => p.outcome === 'win').length / n;

describe('balanço PVP x Aventura', () => {
  it('com a mesma política e semente, o PVP vence menos que a Aventura', () => {
    const N = 80;
    const adv = taxa(N, i => newCombat(mulberry32(i + 99), ['a', 'b', 'c', 'd', 'e'], 'a', undefined, undefined, { elements: [...M3_TILE_ELEMENTS] }));
    const pvp = taxa(N, i => newPvpCombat(mulberry32(i + 99), [...M3_TILE_ELEMENTS]));
    expect(M3C_PVP_ENEMY_DMG_FACTOR).toBe(1);
    // Bônus de HP do jogador no PVP = +160% (S41, dono 06/12/2026, "PvP mais fácil"; N=120 ao acaso mede 71,7%; esta amostra N=80 fica na faixa 0,64–0,76). A Aventura segue ~27–55%. Antes (+120%) o jogador ao acaso vencia 58,8%.
    expect(pvp).toBeGreaterThanOrEqual(0.64);
    expect(pvp).toBeLessThanOrEqual(0.76);
    expect(adv).toBeGreaterThanOrEqual(0.4);
    expect(adv).toBeLessThanOrEqual(0.8); // 08/12/2026 (dono, "bem difícil"): HP do jogador PVE ×0,69 → ×0,83 leva a amostra a 73,8%
  });
});
