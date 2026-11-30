import { describe, it, expect } from 'vitest';
import { DICAS, proximaDica } from './dicasDeLoading';
import { ARENA_ROUNDS, ROUND_CLEAR_HEAL } from './arena';
import { ARENA_ULTIMO_DROP_MULT } from './arenaUltimoAdversario';
import { REVIVE_HP_FRAC } from './dungeonRevive';
import { DUNGEON_HP_REGEN_FULL_HOURS, DUNGEON_MIN_HP_TO_ENTER_PCT } from './dungeonIdle';
import { RUB_HEAL_STEP, RUB_HEAL_DAILY_CAP } from './careRules';
import { MAX_HEARTS_LOST_PER_DAY } from './dailyReset';
import { REST_SHIELD_MAX, REST_SHIELD_EARN_EVERY_DAYS } from '../types/taskModel';
import { SHIELD_ABSORB, DODGE_REDUCE_V3 } from './combate/specials';
import { NIGHTMARE_KNOBS } from './dungeonFight';
import { nightmareRewards } from './nightmares';

const pt = (id: string) => DICAS.find(d => d.id === id)!.pt;

describe('dicas de loading', () => {
  it('pelo menos 15 dicas, ids únicos, PT e EN curtas', () => {
    expect(DICAS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(DICAS.map(d => d.id)).size).toBe(DICAS.length);
    for (const d of DICAS) for (const s of [d.pt, d.en]) {
      expect(s.length, d.id).toBeGreaterThan(20);
      expect(s.length, d.id).toBeLessThanOrEqual(130);
    }
  });

  it('cada número escrito nas dicas bate com a constante da regra', () => {
    expect(pt('arena-rodadas')).toContain(`${ARENA_ROUNDS} rodadas`);
    expect(pt('arena-rodadas')).toContain(`${ROUND_CLEAR_HEAL * 100}%`);
    expect(ARENA_ULTIMO_DROP_MULT).toBe(2);
    expect(pt('coracaozinho')).toContain(`${REVIVE_HP_FRAC * 100}%`);
    expect(pt('fenda-hp')).toContain(`${DUNGEON_MIN_HP_TO_ENTER_PCT}%`);
    expect(pt('fenda-hp')).toContain(`${DUNGEON_HP_REGEN_FULL_HOURS} horas`);
    expect([RUB_HEAL_STEP, RUB_HEAL_DAILY_CAP]).toEqual([0.5, 1]);
    expect(MAX_HEARTS_LOST_PER_DAY).toBe(1);
    expect(pt('escudo-descanso')).toContain(`${REST_SHIELD_MAX} escudos`);
    expect(pt('escudo-descanso')).toContain(`${REST_SHIELD_EARN_EVERY_DAYS} dias`);
    expect(SHIELD_ABSORB).toEqual({ basic: 1, direct: 0.5, tick: 0.5 });
    expect(DODGE_REDUCE_V3.bom).toBeGreaterThan(0);
    expect(NIGHTMARE_KNOBS.guardPerCheer).toBeGreaterThan(0);
    expect(nightmareRewards('legendary', false)).toEqual({ hearts: 0, energy: 0, bits: 0 });
  });

  it('proximaDica passa por todas antes de repetir', () => {
    const vistas = new Set(Array.from({ length: DICAS.length }, () => proximaDica().id));
    expect(vistas.size).toBe(DICAS.length);
  });
});
