// Textos e ícones da missão por prédio — SÓ a folha lazy (`BuildingQuestList`) importa daqui, para não pesar a entrada.
// A regra, o estado e a tabela prédio→material moram em `buildingQuests.ts`.

import { txEn } from './i18n';
import { hashString } from './oracle/base';

import { MATERIAL_BUILDING, MATERIAL_IDS, type MaterialId } from './buildingQuests';
import { MATERIAL_COPY, type MaterialCopy } from './materialCopy';
import type { BuildingId } from './gates';
import { tx } from './i18n';

export interface MaterialDef extends MaterialCopy {
  id: MaterialId;
  /** O prédio do "Ir lá". */
  building: BuildingId;
}

/** Os 6 materiais, um por sub-mapa. Nome, frase e ícone: `materialCopy.ts`. */
export const MATERIALS: readonly MaterialDef[] = MATERIAL_IDS.map(id => ({
  id, building: MATERIAL_BUILDING[id], ...MATERIAL_COPY[id],
  // Getters: o idioma pode trocar com o app aberto.
  get nameEn() { return txEn(MATERIAL_COPY[id].nameEn); },
  get loreEn() { return txEn(MATERIAL_COPY[id].loreEn); },
}));

/** Três redações por prédio: só TEXTO, o gatilho é o mesmo (entrar). EN primeiro. */
const FLAVOR: Record<string, readonly [string, string][]> = {
  default: [
    ['Step inside and look around', 'Entre e dê uma olhada'],
    ['Drop by for a moment', 'Passe por aqui um instante'],
    ['Visit and take a breath', 'Visite e respire um pouco'],
  ],
};

/** O texto do dia deste prédio — determinístico por `day` + id (nunca muda a cada abertura). */
export function questText(day: string, id: BuildingId, isPt: boolean): string {
  if (id === 'forja.caderno') return tx('Faça um registro no journaling', 'Write an entry in your journal');
  const pool = FLAVOR[id] ?? FLAVOR.default;
  const pair = pool[hashString(`building-quest:${day}:${id}`) % pool.length];
  return isPt ? pair[1] : pair[0];
}

