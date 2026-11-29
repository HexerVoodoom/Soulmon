import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { BUILDING_GATES, buildingGateFor, type BuildingId } from './gates';
import {
  BUILDING_INTRO_ORDER, buildingsUnlockedBetween, sanitizeBuildingIntrosSeen, seedBuildingIntrosSeen, isBuildingId,
} from './buildingIntro';

const IDS = Object.keys(BUILDING_GATES) as BuildingId[];

/** Abertos neste Vínculo e fora da lista (o que o balão de desbloqueio ainda poderia anunciar). */
const pendentes = (seen: readonly string[], bond: number) => buildingsUnlockedBetween(0, bond).filter(id => !seen.includes(id));

describe('fonte única: a apresentação deriva de BUILDING_GATES, sem número próprio', () => {
  it('a ordem da fila cobre exatamente os prédios do Mapa e não repete', () => {
    expect([...BUILDING_INTRO_ORDER].sort()).toEqual([...IDS].sort());
  });

  it('cada prédio é apresentado no MESMO Vínculo em que o Mapa o abre (reprova divergência)', () => {
    for (const id of IDS) {
      const min = BUILDING_GATES[id].minBond;
      expect(buildingGateFor(id, min).open, id).toBe(true);
      if (min > 1) {
        expect(buildingGateFor(id, min - 1).open, id).toBe(false);
        expect(buildingsUnlockedBetween(min - 1, min), id).toContain(id);
        expect(buildingsUnlockedBetween(0, min - 1), id).not.toContain(id);
      }
    }
  });

  it('o módulo não escreve número de prédio à mão', () => {
    const src = readFileSync('src/utils/buildingIntro.ts', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/minBond\s*[<>=]=?\s*\d/);
    expect(src).not.toMatch(/bondLevel\s*>=\s*\d/);
  });
});

describe('detector entre dois Vínculos', () => {
  it('só os que cruzam o limite: (prev, cur]', () => {
    for (let p = 0; p <= 14; p++) for (let c = 1; c <= 14; c++) {
      const got = buildingsUnlockedBetween(p, c);
      const want = IDS.filter(id => BUILDING_GATES[id].minBond > p && BUILDING_GATES[id].minBond <= c);
      expect([...got].sort(), `${p}->${c}`).toEqual([...want].sort());
    }
  });

  it('Vínculo que não sobe, ou lixo, não abre nada (nunca des-abre, nunca lança)', () => {
    expect(buildingsUnlockedBetween(5, 5)).toEqual([]);
    expect(buildingsUnlockedBetween(9, 3)).toEqual([]);
    for (const lixo of [NaN, Infinity, -4, '3', null, undefined, {}, []]) {
      expect(() => buildingsUnlockedBetween(lixo, lixo)).not.toThrow();
    }
  });

  it('vários de uma vez saem em fila, do Vínculo mais cedo ao mais tarde, e a ordem é estável', () => {
    const a = buildingsUnlockedBetween(1, 5);
    // 12/11/2026 (dono): todos os prédios abrem no Vínculo 1 — a fila de apresentações por Vínculo fica vazia (a infra segue pronta).
    expect(a).toEqual([]);
    const mins = a.map(id => BUILDING_GATES[id].minBond);
    expect([...mins].sort((x, y) => x - y)).toEqual(mins);
    expect(buildingsUnlockedBetween(1, 5)).toEqual(a);
  });
});

describe('o que já foi visto (buildingIntrosSeen)', () => {
  it('save SEM o campo (ou lixo) semeia tudo que já está aberto: nada re-dispara; o próximo Vínculo apresenta', () => {
    for (const lixo of [undefined, null, 'x', 7, {}, { 0: 'mercado.itens' }]) {
      for (const bond of [1, 2, 3, 5, 9]) {
        const seen = sanitizeBuildingIntrosSeen(lixo, bond);
        expect(pendentes(seen, bond), `${String(lixo)}@${bond}`).toEqual([]);
        const prox = buildingsUnlockedBetween(bond, bond + 1);
        expect(pendentes(seen, bond + 1)).toEqual(prox);
      }
    }
  });

  it('jogador novo (Vínculo 1): nenhuma apresentação (todos os prédios abrem no 1)', () => {
    const seen = seedBuildingIntrosSeen(1);
    expect(pendentes(seen, 1)).toEqual([]);
    expect(pendentes(seen, 2)).toEqual([]); // sem limite por level: nada novo abre ao subir
  });

  it('array válido: só ids conhecidos, sem repetir; lixo dentro some', () => {
    expect(sanitizeBuildingIntrosSeen(['mercado.itens', 'x.y', 3, null, 'mercado.itens', 'hall.guilda'], 1))
      .toEqual(['mercado.itens', 'hall.guilda']);
    expect(isBuildingId('__proto__')).toBe(false);
  });


});
