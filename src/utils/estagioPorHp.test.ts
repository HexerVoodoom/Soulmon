import { describe, expect, it } from 'vitest';
import { FOE_STAGE_HP_FLOORS, stageForFoeHp } from './estagioPorHp';
import { autoHp, STAGE_LEVEL_CAPS, stageOfLevel } from './combate/level';
import { hpPoints } from './combate/fight';

const ORD = ['rookie', 'champion', 'ultimate', 'mega', 'ultra'];

describe('coerência estágio × HP do inimigo (dono, 11/11/2026)', () => {
  it('as faixas saem do HP real de cada estágio: o level de cada estágio cai na sua própria faixa', () => {
    for (let L = 1; L <= STAGE_LEVEL_CAPS[STAGE_LEVEL_CAPS.length - 1]; L++) expect(stageForFoeHp(autoHp(L))).toBe(ORD[stageOfLevel(L)]);
  });
  it('HP ~2.500 nunca é Champion (o caso do dono) e ~2.000 também não', () => {
    expect(stageForFoeHp(2500 / 30)).toBe('ultimate');
    expect(stageForFoeHp(2000 / 30)).toBe('ultimate');
    expect(FOE_STAGE_HP_FLOORS[1]).toBeLessThan(2000);
  });
});
