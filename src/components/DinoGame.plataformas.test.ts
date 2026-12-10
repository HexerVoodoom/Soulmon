import { describe, it, expect } from 'vitest';
import { blocksPlatformExit, GRAVITY, JUMP_VY, PLAT_H, PLAT_W, PLAT_EXIT_S, RUN_SPEED_CAP, RUN_SPEED_START } from './DinoGame';

// Altura da maior caixa de obstáculo (tier de 70 px, arte cheia): 70 - 6 de folga.
const TALLEST = 64;

describe('Corrida: plataformas sempre transponíveis', () => {
  it('em cima da plataforma o pet passa por cima de qualquer obstáculo e o pulo do chão a alcança', () => {
    expect(PLAT_H + 2).toBeGreaterThan(TALLEST);
    expect(JUMP_VY ** 2 / (2 * GRAVITY)).toBeGreaterThan(PLAT_H);
  });

  it('a folga cobre a queda da borda e o pulo dado na borda', () => {
    const fall = Math.sqrt((2 * PLAT_H) / GRAVITY);
    const jumpFromEdge = (JUMP_VY + Math.sqrt(JUMP_VY ** 2 + 2 * GRAVITY * PLAT_H)) / GRAVITY;
    expect(PLAT_EXIT_S).toBeGreaterThan(jumpFromEdge);
    expect(PLAT_EXIT_S - fall).toBeGreaterThan(0.5); // sobra para reagir depois de cair
  });

  it('nenhum obstáculo nasce na zona de saída, em qualquer velocidade', () => {
    const platX = 400, end = platX + PLAT_W;
    for (const v of [RUN_SPEED_START, 600, RUN_SPEED_CAP]) {
      for (let x = end - 80; x <= end + v * PLAT_EXIT_S; x += 10) expect(blocksPlatformExit(x, platX, v)).toBe(true);
      expect(blocksPlatformExit(platX, platX, v)).toBe(false); // sob a plataforma pode
      expect(blocksPlatformExit(end + v * PLAT_EXIT_S + 60, platX, v)).toBe(false);
    }
  });
});
