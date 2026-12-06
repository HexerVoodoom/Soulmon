// Paridade: as listas do servidor (`_driveElements.js`) são as do cliente (`elementDex.ts` + `elementosCurados.ts`).
import { describe, it, expect } from 'vitest';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS } from '../../src/utils/elementDex';
import { CURATED_ELEMENT_IDS, curatedComponents } from '../../src/utils/elementosCurados';
import { DRIVE_BASE, DRIVE_DUPLOS, DRIVE_TRIPLOS, DRIVE_QUADRUPLOS } from './_driveElements.js';
import { sanitizeDefeatedElements } from './_elementDex.js';

describe('Drive: paridade servidor/cliente', () => {
  it('simples e duplos são os do dex', () => {
    expect(DRIVE_BASE).toEqual([...BASE_ELEMENT_IDS]);
    expect(DRIVE_DUPLOS).toEqual([...DERIVED_ELEMENT_IDS]);
  });
  it('triplos e quádruplos são os curados de 3 e 4 componentes', () => {
    const n = id => new Set(curatedComponents(id) ?? []).size;
    expect(DRIVE_TRIPLOS).toEqual(CURATED_ELEMENT_IDS.filter(id => n(id) === 3));
    expect(DRIVE_QUADRUPLOS).toEqual(CURATED_ELEMENT_IDS.filter(id => n(id) === 4));
  });
  it('todo id passa no sanitizador do save (senão o degrau nunca abriria)', () => {
    const todos = [...DRIVE_BASE, ...DRIVE_DUPLOS, ...DRIVE_TRIPLOS, ...DRIVE_QUADRUPLOS];
    expect(sanitizeDefeatedElements(todos)).toHaveLength(todos.length);
    expect(new Set(todos).size).toBe(todos.length);
  });
});
