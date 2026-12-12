import { describe, expect, it } from 'vitest';
import { REMATCH_BOOST, rematchSpeedAt, runSpeedAt, RUN_SPEED_START, RUN_SPEED_CAP } from './DinoGame';

describe('Run again: +20% na velocidade inicial', () => {
  it('começa em 1,2 x a velocidade inicial, sempre', () => {
    expect(rematchSpeedAt(0)).toBeCloseTo(RUN_SPEED_START * (1 + REMATCH_BOOST));
  });
  it('nunca fica abaixo da curva normal e é monotônica', () => {
    let prev = 0;
    for (let t = 0; t <= 60; t += 0.25) { const v = rematchSpeedAt(t); expect(v).toBeGreaterThanOrEqual(runSpeedAt(t)); expect(v).toBeGreaterThanOrEqual(prev); prev = v; }
  });
  it('depois do piso, segue a curva normal e respeita o teto', () => {
    expect(rematchSpeedAt(30)).toBe(runSpeedAt(30));
    expect(rematchSpeedAt(200)).toBe(RUN_SPEED_CAP);
  });
});
