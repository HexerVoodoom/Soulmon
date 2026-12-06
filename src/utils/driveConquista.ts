/**
 * CONQUISTAS DO DRIVE (S45, dono 06/12/2026): liberar elementos no dex em 4 degraus: 1 simples (20), 2 duplos (190), 3 triplos (44),
 * 4 todos (273). Só 1 e 2 pagam CRÉDITOS (10 e 15), e quem decide e paga é o SERVIDOR (`functions/api/_conquistaCreditos.js`, que lê
 * o save gravado); o cliente só deriva o que abriu para mostrar e pedir. Os degraus 3 e 4 pagam cosmético (outro PR).
 * Espelho das listas do servidor: `functions/api/_driveElements.js` (paridade em `driveElements.parity.test.js`).
 */
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS, dexUnlockedSet } from './elementDex';
import { CURATED_ELEMENT_IDS, curatedComponents } from './elementosCurados';

const nComp = (id: string) => new Set(curatedComponents(id) ?? []).size;
const TRIPLOS = CURATED_ELEMENT_IDS.filter(id => nComp(id) === 3);
const QUADRUPLOS = CURATED_ELEMENT_IDS.filter(id => nComp(id) === 4);

export interface DriveDegrau { n: 1 | 2 | 3 | 4; key: string; ids: readonly string[]; creditos: number }
export const DRIVE_DEGRAUS: readonly DriveDegrau[] = [
  { n: 1, key: 'drive-1', ids: BASE_ELEMENT_IDS, creditos: 10 },
  { n: 2, key: 'drive-2', ids: DERIVED_ELEMENT_IDS, creditos: 15 },
  { n: 3, key: 'drive-3', ids: TRIPLOS, creditos: 0 },
  { n: 4, key: 'drive-4', ids: [...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS, ...TRIPLOS, ...QUADRUPLOS], creditos: 0 },
];

/** Degraus abertos (1..4) pelo dex. Função pura. */
export function driveDegrausAbertos(defeated: readonly string[] | undefined): number[] {
  const dex = dexUnlockedSet(defeated);
  return DRIVE_DEGRAUS.filter(g => g.ids.every(id => dex.has(id))).map(g => g.n);
}

/** Chaves que pagam Créditos e já estão abertas (as que o cliente pode pedir ao servidor). */
export function driveChavesPagaveis(defeated: readonly string[] | undefined): string[] {
  const abertos = driveDegrausAbertos(defeated);
  return DRIVE_DEGRAUS.filter(g => g.creditos > 0 && abertos.includes(g.n)).map(g => g.key);
}
