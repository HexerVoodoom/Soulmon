import { describe, it, expect } from 'vitest';
import { pontosAoMudarDeEstagio, gaugeFull, gaugeView } from './evolutionGauge';
import { computeDailyReset } from './dailyReset';
import { applyLateralSwitch } from './trocaLateral';
import { ULTRA_PATIENCE_POINTS as META } from '../types/progression';

const TRES = ['mega-power', 'mega-harmony', 'mega-benevolence'];
const NOW = new Date('2026-11-30T12:00:00');
const base = (over: Record<string, unknown>) => ({
  evolutionStage: 'mega-power', evolutionPoints: 0, unlockedEvolutions: ['mega-power'], perfectDays: 0,
  healthPoints: 4, maxHealthPoints: 4, activities: [], tasks: [], lastResetDate: new Date('2026-11-29T12:00:00').toDateString(),
  dailyDone: 0, completedTasks: [], activityLog: [], currentBranch: 'power', maxActivityCap: 9, totalPerfectDays: 20,
  attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 }, ...over,
});
const diaCheio = (s: Record<string, unknown>) => computeDailyReset(base({
  ...s,
  tasks: Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, title: 't', completed: true, effort: 1, completedAt: '2026-11-29T10:00:00' })),
  completedTasks: Array.from({ length: 6 }, (_, i) => ({ id: `c${i}`, title: 't', effort: 1, completedAt: new Date('2026-11-29T10:00:00').toISOString() })),
}) as never, { now: NOW }) as unknown as { evolutionPoints: number };

describe('dias de Mega contam desde o primeiro Mega', () => {
  it('um só Mega liberado: o dia conta, mas o Ultra não abre', () => {
    expect(diaCheio({ evolutionPoints: 10 }).evolutionPoints).toBeGreaterThan(10);
    expect(gaugeFull(META, 'mega-power', ['mega-power'])).toBe(false);
    expect(gaugeView({ evolutionStage: 'mega-power', evolutionPoints: META, unlockedEvolutions: ['mega-power'] })).toMatchObject({ locked: true, full: false });
  });
  it('troca lateral de Mega mantém a contagem', () => {
    const s = { evolutionStage: 'mega-power', evolutionPoints: 100, unlockedEvolutions: TRES };
    expect(applyLateralSwitch(s, 'mega-harmony').evolutionPoints).toBe(100);
  });
  it('sair do Mega guarda os dias e o próximo Mega os recupera', () => {
    const desceu = pontosAoMudarDeEstagio({ evolutionStage: 'mega-power', evolutionPoints: 200 }, 'ultimate-harmony', 170);
    expect(desceu).toEqual({ evolutionPoints: 170, megaPoints: 200 });
    // descer mais um degrau não sobrescreve o banco
    const maisBaixo = pontosAoMudarDeEstagio({ evolutionStage: 'ultimate-harmony', ...desceu }, 'champion-harmony', 22);
    expect(maisBaixo.megaPoints).toBe(200);
    expect(pontosAoMudarDeEstagio({ evolutionStage: 'ultimate-harmony', ...desceu }, 'mega-harmony', 0)).toEqual({ evolutionPoints: 200, megaPoints: 0 });
  });
  it('três liberados ANTES de cumprir os dias: só libera ao cumprir', () => {
    expect(gaugeFull(META - 1, 'mega-harmony', TRES)).toBe(false);
    expect(gaugeFull(META, 'mega-harmony', TRES)).toBe(true);
  });
  it('três liberados DEPOIS de cumprir os dias: libera na hora', () => {
    expect(gaugeFull(META, 'mega-power', ['mega-power', 'mega-harmony'])).toBe(false);
    expect(gaugeFull(META, 'mega-benevolence', TRES)).toBe(true);
  });
  it('virar Ultra gasta a contagem', () => {
    expect(pontosAoMudarDeEstagio({ evolutionStage: 'mega-power', evolutionPoints: META }, 'ultra', 0)).toEqual({ evolutionPoints: 0, megaPoints: 0 });
  });
  it('save antigo: sem megaPoints nada é tirado', () => {
    expect(pontosAoMudarDeEstagio({ evolutionStage: 'ultimate-power', evolutionPoints: 60 }, 'mega-harmony', 0)).toEqual({ evolutionPoints: 0, megaPoints: 0 });
    expect(diaCheio({ evolutionPoints: 135, unlockedEvolutions: ['mega-power', 'mega-harmony'] }).evolutionPoints).toBeGreaterThan(135);
  });
  it('queda por HP saindo do Mega guarda os dias', () => {
    const r = computeDailyReset(base({
      evolutionPoints: 200, healthPoints: 0, tasks: [],
    }) as never, { now: NOW }) as unknown as { evolutionStage: string; megaPoints?: number };
    expect(r.evolutionStage.startsWith('ultimate')).toBe(true);
    expect(r.megaPoints).toBe(200);
  });
});
