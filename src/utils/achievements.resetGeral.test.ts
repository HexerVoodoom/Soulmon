import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { unlockedAchievements } from './achievements';
import { sanitizeConquistaBase } from '../../functions/api/_conquistas.js';
import { aplicarResetGeral, setResetGeral, RESET_GERAL_CORTE_MS } from '../../functions/api/_resetGeral.js';

const DEPOIS = RESET_GERAL_CORTE_MS + 1;
const veterano = () => ({ demoCharacterId: 'x', evolutionStage: 'mega-power', totalXP: 5000, unlockedEvolutions: ['rookie', 'mega-power'] });

describe('conquistas depois do reset geral', () => {
  beforeAll(() => setResetGeral(true));
  afterAll(() => setResetGeral(false));

  it('zeram na foto e voltam a contar dali', () => {
    const jogou = { ...veterano(), totalPerfectDays: 40, dungeonRunsCompleted: 12, defeatedElements: ['fire'],
      trophies: [{ season: 'a', place: 1 }, { season: 'b', place: 2 }], habitRhythms: { h: { totalDone: 70 } }, conquistaContagem: { evolucoes: 9, megas: 9, elementos: [] } };
    const z = aplicarResetGeral(jogou, undefined, DEPOIS) as any;
    // As 13 novas (20/12/2026) leem contadores vitalícios que o reset preserva: os 2 torneios seguem valendo.
    expect(unlockedAchievements(z)).toEqual(['tournament-regular']);
    expect(sanitizeConquistaBase(z.conquistaBase)).toEqual(z.conquistaBase);
    expect(unlockedAchievements({ ...z, totalPerfectDays: 41, habitRhythms: { h: { totalDone: 77 } } })).toEqual(['perfect-day', 'habit-7', 'tournament-regular']);
  });
});
