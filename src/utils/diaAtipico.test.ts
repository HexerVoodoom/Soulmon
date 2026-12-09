import { describe, it, expect } from 'vitest';
import { deveOferecerDiaAtipico, registrarDiaAtipico, protecaoDoDia, usosNaSemana, type DiaAtipico } from './diaAtipico';
import { computeDailyReset, restWeekKeyFor } from './dailyReset';
import { emptyRhythm } from './habitRhythm';
import { NEUTRAL_FOOD_EMOJI } from '../constants/labels';
import { feedFood } from './careRules';

const NOW = Date.parse('2026-12-10T23:00:00Z');
const base = { lista: [] as DiaAtipico[], day: '2026-12-09', nadaMarcado: true, inicioJanela: '23:00', minutosAgora: 22 * 60 + 40 };

describe('dia atípico: quando o pop-up abre (SPEC-v5 §4.2)', () => {
  it('a partir de 2 h antes da janela, sem nada marcado', () => {
    expect(deveOferecerDiaAtipico(base)).toBe(true);
    expect(deveOferecerDiaAtipico({ ...base, minutosAgora: 21 * 60 })).toBe(true); // 23:00 - 2h: dentro, na borda
    expect(deveOferecerDiaAtipico({ ...base, minutosAgora: 20 * 60 + 59 })).toBe(false); // antes da janela de 2 h
  });
  it('janela às 23:59: abre às 21:59, e depois da meia-noite não', () => {
    const b = { ...base, inicioJanela: '23:59' };
    expect(deveOferecerDiaAtipico({ ...b, minutosAgora: 21 * 60 + 58 })).toBe(false);
    expect(deveOferecerDiaAtipico({ ...b, minutosAgora: 21 * 60 + 59 })).toBe(true);
    expect(deveOferecerDiaAtipico({ ...b, minutosAgora: 0 })).toBe(false);
  });
  it('janela de tarde (14:00) abre ao meio-dia; janela que começaria antes disso, não', () => {
    expect(deveOferecerDiaAtipico({ ...base, inicioJanela: '14:00', minutosAgora: 12 * 60 })).toBe(true);
    expect(deveOferecerDiaAtipico({ ...base, inicioJanela: '13:59', minutosAgora: 13 * 60 })).toBe(false);
  });
  it('algo marcado, já respondido ou sem uso na semana: não abre', () => {
    expect(deveOferecerDiaAtipico({ ...base, nadaMarcado: false })).toBe(false);
    expect(deveOferecerDiaAtipico({ ...base, lista: [{ day: '2026-12-09', sim: true, esc: 0, pts: 2 }] })).toBe(false);
    const dois: DiaAtipico[] = [{ day: '2026-12-07', sim: true, esc: 0, pts: 2 }, { day: '2026-12-08', sim: false, esc: 0, pts: 1 }];
    expect(deveOferecerDiaAtipico({ ...base, lista: dois })).toBe(false);
  });
  it('depois da meia-noite e janela de madrugada não oferecem', () => {
    expect(deveOferecerDiaAtipico({ ...base, minutosAgora: 60 })).toBe(false);
    expect(deveOferecerDiaAtipico({ ...base, inicioJanela: '01:00', minutosAgora: 23 * 60 })).toBe(false);
    expect(deveOferecerDiaAtipico({ ...base, inicioJanela: null })).toBe(false);
  });
});

describe('dia atípico: registrar a resposta', () => {
  it('Sim = 2 pontos, Não = 1; a escala não muda pontos', () => {
    expect(registrarDiaAtipico([], { day: '2026-12-09', sim: true, esc: 0, temEscudo: false }, NOW)[0].pts).toBe(2);
    expect(registrarDiaAtipico([], { day: '2026-12-09', sim: false, esc: 2, temEscudo: false }, NOW)[0].pts).toBe(1);
  });
  it('poupou: só "mais ou menos", com escudo e 1 por mês civil', () => {
    const a = registrarDiaAtipico([], { day: '2026-12-02', sim: true, esc: 1, temEscudo: true }, NOW);
    expect(a[0].poupou).toBe(true);
    const b = registrarDiaAtipico(a, { day: '2026-12-09', sim: true, esc: 1, temEscudo: true }, NOW);
    expect(b[1].poupou).toBeUndefined();
    expect(registrarDiaAtipico([], { day: '2026-12-09', sim: true, esc: 1, temEscudo: false }, NOW)[0].poupou).toBeUndefined();
  });
  it('mesmo dia ou 3º uso da semana não gravam', () => {
    const a = registrarDiaAtipico([], { day: '2026-12-07', sim: true, esc: 0, temEscudo: false }, NOW);
    expect(registrarDiaAtipico(a, { day: '2026-12-07', sim: false, esc: 0, temEscudo: false }, NOW)).toEqual(a);
    const b = registrarDiaAtipico(a, { day: '2026-12-08', sim: true, esc: 0, temEscudo: false }, NOW);
    expect(usosNaSemana(registrarDiaAtipico(b, { day: '2026-12-09', sim: true, esc: 0, temEscudo: false }, NOW), '2026-12-09')).toBe(2);
  });
  it('protecaoDoDia e isoDeDayKey', () => {
    expect(protecaoDoDia([{ day: '2026-12-09', sim: true, esc: 2, pts: 2 }], '2026-12-09')).toBe('ileso');
    expect(protecaoDoDia([{ day: '2026-12-09', sim: true, esc: 1, poupou: true, pts: 2 }], '2026-12-09')).toBe('poupou');
    expect(protecaoDoDia([{ day: '2026-12-09', sim: true, esc: 0, pts: 2 }], '2026-12-09')).toBeNull();
    expect(protecaoDoDia(undefined, '2026-12-09')).toBeNull();
  });
});

describe('dia atípico na virada (SPEC-v5 §4.3)', () => {
  const QUARTA = new Date('2026-08-05T12:00:00');
  const ONTEM = new Date('2026-08-04T12:00:00');
  const hab = (id: string) => ({ id, category: 'health', steps: [], weekDays: [0, 1, 2, 3, 4, 5, 6], completedToday: false, lastCompletedDate: undefined });
  const estado = (diaAtipico: DiaAtipico[], shields: number) => ({
    activities: [hab('h1')], tasks: [], healthPoints: 3, maxHealthPoints: 3, energyPoints: 10,
    perfectDays: 0, totalXP: 0, powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0,
    evolutionStage: 'rookie', unlockedEvolutions: ['rookie'], currentBranch: 'harmony' as const, maxActivityCap: 6,
    lastResetDate: ONTEM.toDateString(), lastDayReport: { date: new Date('2026-08-03T12:00:00').toDateString(), saveDay: 90 },
    restDaysLeft: 0, restWeekKey: restWeekKeyFor(new Date('2026-08-03T12:00:00')),
    habitRhythms: { h1: { ...emptyRhythm(), shields } }, diaAtipico,
  });
  const virar = (d: DiaAtipico[], shields: number): any => computeDailyReset(estado(d, shields) as any, { now: QUARTA } as any);
  const y = ONTEM.toDateString();

  it('D-33: dia atípico respondido rende +1 comida neutra (sem atributo); dia sem resposta, nada', () => {
    expect(virar([{ day: '2026-08-04', sim: false, esc: 0, pts: 1 }], 0).foodInventory).toEqual({ [NEUTRAL_FOOD_EMOJI]: 1 });
    expect(virar([], 0).foodInventory?.[NEUTRAL_FOOD_EMOJI]).toBeUndefined();
    const fed = feedFood({ ...estado([], 0), foodInventory: { [NEUTRAL_FOOD_EMOJI]: 1 }, hunger: 0 } as any, NEUTRAL_FOOD_EMOJI, [], NOW);
    expect(fed.refused).toBeUndefined();
    expect([fed.state.powerPoints, fed.state.harmonyPoints, fed.state.benevolencePoints]).toEqual([0, 0, 0]);
  });
  it('ileso: protege sem escudo e sem gastar', () => {
    const s = virar([{ day: '2026-08-04', sim: true, esc: 2, pts: 2 }], 0);
    expect(s.habitRhythms.h1.shielded).toContain(y);
    expect(s.habitRhythms.h1.missed).not.toContain(y);
    expect(s.lastDayReport.shieldsSpent).toBe(0);
  });
  it('poupou: com escudo protege sem gastar; sem escudo é falta normal', () => {
    const e: DiaAtipico[] = [{ day: '2026-08-04', sim: true, esc: 1, poupou: true, pts: 2 }];
    const s = virar(e, 2);
    expect(s.habitRhythms.h1.shielded).toContain(y);
    expect(s.lastDayReport.shieldsSpent).toBe(0);
    expect(virar(e, 0).habitRhythms.h1.missed).toContain(y);
  });
  it('nada satisfeito: escudo é gasto normalmente', () => {
    const s = virar([{ day: '2026-08-04', sim: true, esc: 0, pts: 2 }], 2);
    expect(s.lastDayReport.shieldsSpent).toBe(1);
  });
  it('o peso da resposta entra no medidor da virada', () => {
    const sem = virar([], 0).evolutionPoints ?? 0;
    expect((virar([{ day: '2026-08-04', sim: true, esc: 0, pts: 2 }], 0).evolutionPoints ?? 0) - sem).toBe(2);
    expect((virar([{ day: '2026-08-04', sim: false, esc: 0, pts: 1 }], 0).evolutionPoints ?? 0) - sem).toBe(1);
  });
});
