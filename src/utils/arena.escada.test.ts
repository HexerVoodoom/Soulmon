/**
 * §543 — a FASE da Arena (substitui a escada do §222): forma pelo estágio do jogador, força que sobe sem teto a cada vitória,
 * derrota que segura, card = luta e a calibração medida.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  ARENA_LADDER_MAX, ARENA_ROUNDS, arenaFoe, arenaFoeSides, arenaLadderStage, arenaPhaseTier, arenaRoundStrength, buildArenaRound,
  ARENA_CHEFES_ULTRA, ARENA_CHEFE_ULTRA_MIN_LADDER, ARENA_CHEFE_ULTRA_MULT, arenaChefeUltraLiberado, nextArenaLadder, sanitizeArenaLadder, simulateArenaRunV3, type ArenaLadderStage, type ArenaSkill,
} from './arena';
import { applyArenaRunEnd, arenaFoesOfSeed, arenaRunIsStray } from './arenaSorteio';
import { combatantAt, REFERENCE_BUILDS, REFERENCE_BUILD_NAMES, RULER_LEVELS } from './combate/level';
import { SPECIAL_FAMILIES } from './combate/specials';
import { mulberry32 } from './combate/rng';
import { isStraySeed } from './strayFoes';
import { FORMAS_ALTAS_ART, novoSoulmonById } from './novosSoulmon';

vi.setConfig({ testTimeout: 300_000 });

const R = 'rookie', C = 'champion', U = 'ultimate', M = 'mega';
/** Um level de cada estágio do jogador: rookie, champion, ultimate, mega, ultra. */
const LV = [3, 10, 18, 26, 36];
const row = (l: number, lv: number) => Array.from({ length: ARENA_ROUNDS }, (_, i) => arenaLadderStage(l, i + 1, lv));
const PESO: Record<ArenaLadderStage, number> = { rookie: 0, champion: 1, ultimate: 2, mega: 3 };

describe('forma por Fase e estágio do jogador (dono, 30/11/2026)', () => {
  const tabela: [number, ArenaLadderStage[][]][] = [
    [0, [[R, R, R, R, R], [R, R, C, C, C], [C, C, U, U, U], [U, U, M, M, M], [M, M, M, M, M]]],
    [5, [[R, R, R, R, R], [C, R, C, C, C], [U, C, U, U, U], [M, U, M, M, M], [M, M, M, M, M]]],
    [10, [[R, R, R, R, R], [C, C, C, C, C], [U, U, U, U, U], [M, M, M, M, M], [M, M, M, M, M]]],
  ];
  it.each(tabela)('vitórias %i', (l, porEstagio) => LV.forEach((lv, i) => expect(row(l, lv), `level ${lv}`).toEqual(porEstagio[i])));
  it('nunca passa do estágio do jogador e nunca regride ao subir', () => {
    LV.forEach((lv, i) => { for (let l = 1; l <= 60; l++) row(l, lv).forEach((s, r) => {
      expect(PESO[s]).toBeLessThanOrEqual(Math.min(i, 3));
      expect(PESO[s]).toBeGreaterThanOrEqual(PESO[row(l - 1, lv)[r]]);
    }); });
  });
  it('sanitiza valor hostil', () => {
    for (const v of [null, undefined, 'x', {}, NaN, -3]) expect(sanitizeArenaLadder(v)).toBe(0);
    expect(sanitizeArenaLadder(2.9)).toBe(2);
    expect(sanitizeArenaLadder(1e9)).toBe(ARENA_LADDER_MAX);
  });
});

describe('força por Fase', () => {
  const x = (l: number) => Array.from({ length: ARENA_ROUNDS }, (_, i) => +arenaRoundStrength(l, i + 1).toFixed(2));
  it('a tabela aprovada: cada Fase endurece uma rodada, da 1ª à 5ª', () => {
    expect(x(0)).toEqual([1, 1, 1, 1, 1]);
    expect(x(1)).toEqual([1.06, 1, 1, 1, 1]);
    expect(x(5)).toEqual([1.06, 1.06, 1.06, 1.06, 1.02]);
    expect(x(10)).toEqual([1.12, 1.12, 1.12, 1.12, 1.04]);
    expect(x(15)).toEqual([1.18, 1.18, 1.18, 1.18, 1.06]);
  });
  it('sem teto: toda vitória endurece exatamente uma rodada', () => {
    for (let l = 1; l <= 200; l++) {
      const d = Array.from({ length: ARENA_ROUNDS }, (_, i) => arenaPhaseTier(l, i + 1) - arenaPhaseTier(l - 1, i + 1));
      expect(d.reduce((a, b) => a + b, 0)).toBe(1);
      expect(d[(l - 1) % ARENA_ROUNDS]).toBe(1);
    }
  });
});

describe('vitória sobe, derrota segura', () => {
  it('nextArenaLadder e applyArenaRunEnd', () => {
    expect(nextArenaLadder(4, 'win')).toBe(5);
    expect(nextArenaLadder(4, 'loss')).toBe(4);
    expect(nextArenaLadder(4, 'draw')).toBe(4);
    expect(nextArenaLadder(undefined, 'win')).toBe(1); // save antigo começa de baixo
    expect(nextArenaLadder(ARENA_LADDER_MAX, 'win')).toBe(ARENA_LADDER_MAX);
    const d = '2026-11-04';
    expect(applyArenaRunEnd({} as { arenaLadder?: number }, d, 'win').arenaLadder).toBe(1);
    expect(applyArenaRunEnd({ arenaLadder: 3 }, d, 'loss').arenaLadder).toBe(3);
    expect(applyArenaRunEnd({ arenaLadder: 3 }, d).arenaLadder).toBe(3);
  });
  it('a força é relativa ao jogador: acompanha level e bônus', () => {
    expect(arenaFoe(40, 'weak', 0, 10).combatant.hp).toBeGreaterThan(arenaFoe(6, 'weak', 0, 10).combatant.hp);
    expect(arenaFoe(21, 'weak', 0, 10, 0.05).combatant.hp).toBeCloseTo(arenaFoe(21, 'weak', 0, 10).combatant.hp * 1.05, 9);
    const p = { combatant: { ...combatantAt(21, REFERENCE_BUILDS.balanced), bonus: 0.05 }, family: 'direct' as const, area: 'single' as const };
    expect(arenaFoeSides(p, 0, undefined, 10)[0].combatant.hp).toBeCloseTo(arenaFoe(21, 'medium', 0, 10, 0.05).combatant.hp, 9);
  });
  it('especial do inimigo: o chefe sempre; as outras classes quando a rodada já endureceu', () => {
    expect(arenaFoe(21, 'medium', 0, 0).special).toBeNull();
    expect(arenaFoe(21, 'boss', 4, 0).special?.family).toBe('direct');
    expect(arenaFoe(21, 'medium', 2, 3).special?.family).toBe('direct');
  });
});

describe('o sorteio segue a forma; card = luta', () => {
  it('forma e ramo por rodada; nunca acima do estágio do jogador', () => {
    for (let s = 1; s <= 200; s++) for (const lv of LV) for (const l of [0, 5, 10, 32]) for (let r = 1; r <= ARENA_ROUNDS; r++) {
      const st = arenaLadderStage(l, r, lv);
      const foes = arenaFoesOfSeed(s, r, l, lv);
      expect(arenaFoesOfSeed(s, r, l, lv)).toEqual(foes); // card e luta chamam a mesma função
      for (const e of foes) {
        if (e.creature === 'corvo' || e.elements[0] === 'neutro') continue;
        if (st === 'rookie') expect(e.ramoKey).toBeUndefined();
        if (st === 'champion') expect(e.ramoKey).toBeUndefined();
        expect(PESO[e.form as ArenaLadderStage]).toBeLessThanOrEqual(PESO[st]);
      }
    }
  });
  it('jogador Mega enfrenta Mega nas rodadas 3 a 5 desde a Fase 1, e em todas a partir de 10 vitórias', () => {
    let mega = 0, total = 0;
    for (let s = 1; s <= 300; s++) for (const l of [0, 10]) for (let r = l ? 1 : 3; r <= ARENA_ROUNDS; r++) for (const e of arenaFoesOfSeed(s, r, l, 26)) {
      if (e.elements[0] === 'neutro') continue;
      expect(e.tier).toBe('mega'); total++; if (e.form === 'mega') mega++;
    }
    expect(mega / total).toBeGreaterThan(0.9);
  });
  it('Desgarrado só aparece com a última rodada em Ultimate ou Mega', () => {
    let s = 1; while (!isStraySeed(s)) s++;
    expect(arenaRunIsStray(s, 0, 10)).toBe(false);
    expect(arenaRunIsStray(s, 0, 18)).toBe(true);
    expect(arenaFoesOfSeed(s, 5, 0, 3).every(e => !e.stray && e.form === 'rookie')).toBe(true);
    expect(arenaFoesOfSeed(s, 5, 0, 26).every(e => e.stray)).toBe(true);
    expect(arenaFoesOfSeed(s, 1, 0, 18).every(e => !e.stray)).toBe(true); // R1 ainda um abaixo (Champion)
  });
  it('pagamento: Bits e drop dependem só da classe do slot, em qualquer Fase', () => {
    const paga = (l: number) => { const out: unknown[] = []; for (let r = 1; r <= ARENA_ROUNDS; r++) out.push(buildArenaRound(r, 1, mulberry32(r + 5), undefined, false, false, 'fogo', l, 26).map(e => [e.points, e.dropTier])); return out; };
    expect(paga(32)).toEqual(paga(0));
    expect((paga(0) as [number, string][][]).flat().reduce((s, [p]) => s + p, 0)).toBe(50);
  });
});

describe('calibração medida', () => {
  const els = { basica: 'fogo', especial: 'fogo', attrs: { principal: 'fogo', secundario: 'fogo' } };
  const VANTAGEM = 'vida', NEUTRO = 'sombra', DESVANTAGEM = 'vigor';
  function taxa(ladder: number, skill: ArenaSkill, foe: string, cheer: 'nenhum' | 'teto', level?: number, N = 700): number {
    let w = 0;
    for (let s = 0; s < N; s++) {
      w += +simulateArenaRunV3({
        level: level ?? RULER_LEVELS[s % RULER_LEVELS.length], build: REFERENCE_BUILDS[REFERENCE_BUILD_NAMES[(s >> 2) % 4]],
        family: SPECIAL_FAMILIES[(s >> 4) % 7], area: s & 1 ? 'area' : 'single', elements: els, foeElement: foe, ladder, cheer, foeMix: true,
      }, s, skill).won;
    }
    return w / N;
  }
  it.each([0, 5, 10, 15])('vitórias %i: perfeito vence no neutro e na vantagem; jogar melhor ajuda', (l) => {
    expect(taxa(l, 'perfeita', VANTAGEM, 'teto')).toBeGreaterThanOrEqual(0.8);
    expect(taxa(l, 'perfeita', NEUTRO, 'teto')).toBeGreaterThanOrEqual(0.5);
    expect(taxa(l, 'nenhuma', DESVANTAGEM, 'nenhum')).toBeLessThanOrEqual(0.5);
    expect(taxa(l, 'perfeita', NEUTRO, 'teto')).toBeGreaterThan(taxa(l, 'media', NEUTRO, 'teto'));
  });
  it('o último inimigo é vencível no estágio certo: jogador Mega, Fase 1 e Fase 16', () => {
    expect(taxa(0, 'media', NEUTRO, 'nenhum', 26)).toBeGreaterThanOrEqual(0.6);
    expect(taxa(15, 'perfeita', NEUTRO, 'teto', 26)).toBeGreaterThanOrEqual(0.5);
  });
  it.skipIf(!process.env.ARENA_MEDIR)('tabela do §543', () => {
    for (const lv of LV) for (const l of [0, 1, 2, 3, 4, 5, 7, 10, 15, 20, 25]) {
      console.log(`MED lv${lv} F${l + 1} nada ${taxa(l, 'nenhuma', NEUTRO, 'nenhum', lv, 1200)} media ${taxa(l, 'media', NEUTRO, 'nenhum', lv, 1200)} perf ${taxa(l, 'perfeita', NEUTRO, 'teto', lv, 1200)} desvMedia ${taxa(l, 'media', DESVANTAGEM, 'nenhum', lv, 1200)} desvPerf ${taxa(l, 'perfeita', DESVANTAGEM, 'teto', lv, 1200)} vantMedia ${taxa(l, 'media', VANTAGEM, 'nenhum', lv, 1200)}`);
    }
  });
  it('subir de Fase endurece a run, sem teto', () => {
    const t = [0, 10, 20, 40].map(l => taxa(l, 'media', NEUTRO, 'teto'));
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeLessThan(t[i - 1]);
  });
});

describe('o chefe ULTRA (Mareoror/Salsolura, 10/11/2026; + os 5 Ultra das linhas v1, 16/11/2026)', () => {
  const MEGA = 26;
  const ult = (ladder: number, n = 400, lv = MEGA) => Array.from({ length: n }, (_, s) => buildArenaRound(5, 1, mulberry32(s * 7919 + 13), undefined, false, false, undefined, ladder, lv)[0]);
  it('abaixo de 32 vitórias ou de Mega NUNCA aparece', () => {
    for (const l of [0, 5, 20, 31]) expect(ult(l).some(e => e.chefeUltra)).toBe(false);
    for (const lv of [3, 10, 18]) expect(ult(40, 400, lv).some(e => e.chefeUltra)).toBe(false);
    expect(ARENA_CHEFE_ULTRA_MIN_LADDER).toBe(32);
    expect(arenaChefeUltraLiberado(31, MEGA)).toBe(false);
    expect(arenaChefeUltraLiberado(32, 18)).toBe(false);
    expect(arenaChefeUltraLiberado(32, 36)).toBe(true);
    expect(arenaChefeUltraLiberado('x', MEGA)).toBe(false);
  });
  it('a partir do limiar sorteia, com chance razoável (não 100%), as 8 espécies (2 do Oráculo + 5 Ultra novos + a linha do Embaha), só na rodada-chefe', () => {
    const foes = ult(32, 1600);
    const n = foes.filter(e => e.chefeUltra).length;
    expect(n).toBeGreaterThan(300); expect(n).toBeLessThan(500); // 1 em 4
    expect(new Set(foes.filter(e => e.chefeUltra).map(e => e.chefeUltra))).toEqual(new Set(['mareoror', 'salsolura', 'vibri', 'voltrix', 'chronib', 'runix', 'kenjo', 'embaha']));
    const u = foes.find(e => e.chefeUltra === 'mareoror')!;
    expect(u.cls).toBe('boss'); expect(u.element).toBe('vapor'); expect(u.elements).toEqual(['fogo', 'agua']); expect(u.namePt).toMatch(/^Triune/);
    for (let r = 1; r <= 4; r++) for (let s = 0; s < 200; s++) expect(buildArenaRound(r, 1, mulberry32(s), undefined, false, false, undefined, 40, MEGA).some(e => e.chefeUltra)).toBe(false);
  });
  it('os 5 Ultra novos: id da criatura, elemento dela, nome de FORMAS_ALTAS (ultra) e arte própria', () => {
    expect(ARENA_CHEFES_ULTRA.map(c => c.id)).toEqual(['mareoror', 'salsolura', 'vibri', 'voltrix', 'chronib', 'runix', 'kenjo', 'embaha']);
    const esperado: ReadonlyArray<readonly [string, string, string]> = [['vibri', 'som', 'Cacophonarch'], ['voltrix', 'eletricidade', 'Voltarch'], ['chronib', 'tempo', 'Chronarch'], ['runix', 'arcano', 'Arcanarch'], ['kenjo', 'marcial', 'Kenzarch']];
    const foes = ult(40, 1600);
    for (const [id, el, nome] of esperado) {
      const c = ARENA_CHEFES_ULTRA.find(x => x.id === id)!;
      expect([c.element, c.elements, c.name]).toEqual([el, [el], nome]);
      expect(novoSoulmonById(id)!.sprite('ultra')).toBe(FORMAS_ALTAS_ART[id]!.ultra);
      const e = foes.find(f => f.chefeUltra === id)!;
      expect([e.cls, e.element, e.namePt, e.form]).toEqual(['boss', el, nome, 'mega']);
    }
  });
  it('em run de elemento o chefe Ultra é SÓ daquele elemento (17/11/2026: run de vileza não sorteia marcial/som)', () => {
    const emRun = (run: string, n = 800) => Array.from({ length: n }, (_, s) => buildArenaRound(5, 1, mulberry32(s * 7919 + 13), undefined, false, false, run, 40, MEGA)[0]);
    for (const run of ['vileza', 'planta', 'industrial', 'fada']) expect(emRun(run).some(e => e.chefeUltra)).toBe(false); // sem espécie Ultra do elemento
    for (const [run, id] of [['som', 'vibri'], ['marcial', 'kenjo'], ['tempo', 'chronib'], ['arcano', 'runix'], ['eletricidade', 'voltrix']] as const) {
      const ids = new Set(emRun(run).filter(e => e.chefeUltra).map(e => e.chefeUltra));
      expect(ids.size).toBeGreaterThan(0); expect([...ids]).toEqual([id]);
    }
    for (const run of ['fogo', 'agua']) for (const e of emRun(run)) if (e.chefeUltra) expect(run === 'fogo' ? ['mareoror', 'salsolura', 'embaha'] : ['mareoror', 'salsolura']).toContain(e.chefeUltra);
    const morte = new Set(emRun('morte').filter(e => e.chefeUltra).map(e => e.chefeUltra));
    expect([...morte]).toEqual(['embaha']);
  });
  it('determinístico (card = luta) e fora do Desgarrado/combinada', () => {
    expect(ult(40, 50)).toEqual(ult(40, 50));
    for (let s = 0; s < 200; s++) {
      expect(buildArenaRound(5, 1, mulberry32(s), undefined, true, false, undefined, 40, MEGA)[0].chefeUltra).toBeUndefined();
      expect(buildArenaRound(5, 1, mulberry32(s), undefined, false, true, undefined, 40, MEGA)[0].chefeUltra).toBeUndefined();
    }
  });
  it('é MUITO mais forte que o chefe comum e que um adversário comum', () => {
    for (const L of [10, 30, 60]) {
      const comum = arenaFoe(L, 'boss', 4, 32), ultra = arenaFoe(L, 'boss', 4, 32, 0, true), medio = arenaFoe(L, 'medium', 4, 32);
      expect(ultra.combatant.hp).toBeCloseTo(comum.combatant.hp * ARENA_CHEFE_ULTRA_MULT.hp, 6);
      expect(ultra.combatant.bonus + 1).toBeCloseTo((comum.combatant.bonus + 1) * ARENA_CHEFE_ULTRA_MULT.power, 6);
      expect(ultra.combatant.hp).toBeGreaterThan(medio.combatant.hp * 1.5);
      expect(ultra.combatant.bonus).toBeGreaterThan(comum.combatant.bonus);
      expect(ultra.special).not.toBeNull();
    }
    expect(arenaFoe(10, 'medium', 4, 32, 0, true)).toEqual(arenaFoe(10, 'medium', 4, 32)); // só a classe boss muda
  });
});
