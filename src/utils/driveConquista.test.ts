import { describe, it, expect } from 'vitest';
import { DRIVE_DEGRAUS, driveDegrausAbertos, driveChavesPagaveis } from './driveConquista';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS } from './elementDex';

describe('conquistas do Drive (4 degraus)', () => {
  it('tamanhos 20 / 190 / 44 / 273 e só 1 e 2 pagam Créditos (10 e 15, total 25)', () => {
    expect(DRIVE_DEGRAUS.map(g => g.ids.length)).toEqual([20, 190, 44, 273]);
    expect(DRIVE_DEGRAUS.map(g => g.creditos)).toEqual([10, 15, 0, 0]);
  });
  it('sem dex nada abre; os simples abrem o 1; simples + duplos abrem o 1 e o 2', () => {
    expect(driveDegrausAbertos(undefined)).toEqual([]);
    expect(driveDegrausAbertos([...BASE_ELEMENT_IDS])).toEqual([1]);
    expect(driveDegrausAbertos([...BASE_ELEMENT_IDS].slice(1))).toEqual([]);
    expect(driveDegrausAbertos([...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS])).toEqual([1, 2]);
  });
  it('as chaves pedidas ao servidor são só as que pagam Créditos e já abriram', () => {
    expect(driveChavesPagaveis([...BASE_ELEMENT_IDS])).toEqual(['drive-1']);
    expect(driveChavesPagaveis([...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS])).toEqual(['drive-1', 'drive-2']);
    expect(driveChavesPagaveis([])).toEqual([]);
  });
});
