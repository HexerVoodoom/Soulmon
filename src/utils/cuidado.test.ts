import { describe, it, expect } from 'vitest';
import { concluirSpecial, criarSpecials, cuidadoPergunta, deveAbrirCuidado, marcarCuidadoVisto, mostraCheckboxMudo, sanitizeCuidado, silenciarCuidado, CUIDADO_MUDO_MS } from './cuidado';
import { recordMood, type MoodValue } from './mood';
import { computeDailyReset } from './dailyReset';

const D = (n: number) => `Day ${n}`;
const log = (...m: MoodValue[]) => m.reduce((l, v, i) => recordMood(l, D(i + 1), v), [] as ReturnType<typeof recordMood>);
const NOW = 1_800_000_000_000;

describe('cuidado (D-101): gatilho', () => {
  it('abre só com os 5 últimos registros no pior humor e o de hoje entre eles', () => {
    expect(deveAbrirCuidado(undefined, log(1, 1, 1, 1, 1), D(5), NOW)).toBe(true);
    expect(deveAbrirCuidado(undefined, log(1, 1, 1, 1), D(4), NOW)).toBe(false);
    expect(deveAbrirCuidado(undefined, log(1, 1, 2, 1, 1), D(5), NOW)).toBe(false);
    expect(deveAbrirCuidado(undefined, log(3, 1, 1, 1, 1, 1), D(6), NOW)).toBe(true);
    // hoje sem registro: não abre (registro de ontem não dispara de novo)
    expect(deveAbrirCuidado(undefined, log(1, 1, 1, 1, 1), D(6), NOW)).toBe(false);
  });
  it('no máximo 1 por dia; volta no dia seguinte de pior humor', () => {
    const c = marcarCuidadoVisto(undefined, D(5));
    expect(deveAbrirCuidado(c, log(1, 1, 1, 1, 1), D(5), NOW)).toBe(false);
    expect(deveAbrirCuidado(c, log(1, 1, 1, 1, 1, 1), D(6), NOW)).toBe(true);
  });
  it('checkbox de 7 dias só a partir da 2ª vez; marcado silencia 7 dias', () => {
    const c1 = marcarCuidadoVisto(undefined, D(5));
    expect(mostraCheckboxMudo(c1)).toBe(false);
    const c2 = silenciarCuidado(marcarCuidadoVisto(c1, D(6)), NOW);
    expect(mostraCheckboxMudo(c2)).toBe(true);
    const l = log(1, 1, 1, 1, 1, 1, 1);
    expect(deveAbrirCuidado(c2, l, D(7), NOW + CUIDADO_MUDO_MS - 1)).toBe(false);
    expect(deveAbrirCuidado(c2, l, D(7), NOW + CUIDADO_MUDO_MS)).toBe(true);
  });
  it('com Special aberta não pergunta de novo', () => {
    const c = criarSpecials(undefined, ['amigo'], NOW);
    expect(deveAbrirCuidado(c, log(1, 1, 1, 1, 1), D(5), NOW)).toBe(false);
  });
});

describe('cuidado (D-101): Special', () => {
  it('cria as escolhidas sem duplicar, conclui uma vez e deixa +2 Fragmentos', () => {
    let c = criarSpecials(undefined, ['amigo', 'bemhoje'], NOW);
    c = criarSpecials(c, ['amigo'], NOW + 1);
    expect(c.tasks).toEqual([{ k: 'amigo', at: NOW }, { k: 'bemhoje', at: NOW }]);
    const r = concluirSpecial(c, 'amigo');
    expect(r.task).toEqual({ k: 'amigo', at: NOW });
    expect(r.state.tasks).toEqual([{ k: 'bemhoje', at: NOW }]);
    expect(r.state.pend).toBe(2);
    expect(concluirSpecial(r.state, 'amigo').task).toBeUndefined();
  });
  it('sanitizador tolerante e idempotente', () => {
    const sujo = { tasks: [{ k: 'amigo', at: 5.7 }, { k: 'x', at: 1 }, { k: 'amigo', at: 9 }, null], pend: -3, dia: 7, vezes: 2.9, mudoAte: 'a' };
    const a = sanitizeCuidado(sujo);
    expect(a).toEqual({ tasks: [{ k: 'amigo', at: 5 }], vezes: 2 });
    expect(sanitizeCuidado(a)).toEqual(a);
    for (const v of [null, undefined, [], 'x', {}, { pend: 0 }]) {
      expect(sanitizeCuidado(v)).toBeUndefined();
    }
  });
  it('o humor sozinho não muda a virada; os Fragmentos pendentes entram e zeram', () => {
    const base: any = { activities: [], tasks: [], completedTasks: [], healthPoints: 3, maxHealthPoints: 3, energyPoints: 10, perfectDays: 0, totalXP: 0, powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0, evolutionStage: 'rookie', unlockedEvolutions: ['rookie'], degeneratedByHP: false, currentBranch: 'harmony', lastDayWasPerfect: false, maxActivityCap: 6, attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 }, lastResetDate: new Date('2026-08-04T12:00:00').toDateString() };
    const now = new Date('2026-08-05T12:00:00');
    const sem: any = computeDailyReset({ ...base }, { now });
    const com: any = computeDailyReset({ ...base, cuidado: { pend: 2 } }, { now });
    expect((com.evolutionPoints ?? 0) - (sem.evolutionPoints ?? 0)).toBeGreaterThan(0);
    expect(com.cuidado.pend).toBe(0);
  });
});

describe('cuidado (D-101): fala da pergunta', () => {
  it('com apelido, traz o nome E a pergunta inteira (bug: saía só "Nome, " + caractere de controle)', () => {
    const f = cuidadoPergunta(' Ana ');
    expect(f.startsWith('Ana, ')).toBe(true);
    expect(f).toMatch(/\?$/);
    expect(f).not.toMatch(/[\u0000-\u001f]/);
    expect(f.length).toBeGreaterThan(cuidadoPergunta(undefined).length);
  });
});
