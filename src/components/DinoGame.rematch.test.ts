// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { REMATCH_RAMP_S, REMATCH_START_FRACTION, rematchSpeedAt, runSpeedAt, RUN_SPEED_CAP } from './DinoGame';

describe('S42 — revanche da Corrida: 20% da velocidade final, sobe até a normal em ~10 s', () => {
  it('começa em 20% da velocidade FINAL da corrida anterior', () => {
    expect(rematchSpeedAt(0, 1300)).toBeCloseTo(REMATCH_START_FRACTION * 1300);
    expect(rematchSpeedAt(0, 800)).toBeCloseTo(160);
  });
  it('sobe sem recuar e iguala a velocidade normal em REMATCH_RAMP_S', () => {
    let prev = -1;
    for (let t = 0; t <= REMATCH_RAMP_S; t += 0.5) { const v = rematchSpeedAt(t, 1000); expect(v).toBeGreaterThanOrEqual(prev); prev = v; }
    expect(rematchSpeedAt(REMATCH_RAMP_S, 1000)).toBeCloseTo(runSpeedAt(REMATCH_RAMP_S));
    expect(rematchSpeedAt(30, 1000)).toBe(runSpeedAt(30));
  });
  it('nunca passa do teto', () => {
    expect(rematchSpeedAt(200, RUN_SPEED_CAP)).toBe(RUN_SPEED_CAP);
  });
});
