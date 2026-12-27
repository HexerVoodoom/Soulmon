/** Leitura PURA da vista do plantio (sem rede, sem claApi: o hook da Home a importa sem puxar o cliente da Guilda). */
import type { PlantSpecies } from './plantSpecies';

export interface ArvoreColhivel { species: PlantSpecies; tier: number; canHarvest: boolean }

/** As árvores colhíveis da vista. Servidor antigo (sem `trees`): só a planta corrente, madura e ainda não colhida. */
export function arvoresColhiveis(v: { trees?: ArvoreColhivel[]; planted: boolean; mature: boolean; canHarvest: boolean; species?: PlantSpecies; tier?: number | null } | null | undefined): ArvoreColhivel[] {
  if (!v) return [];
  if (v.trees) return v.trees.filter(t => t.canHarvest);
  return v.planted && v.mature && v.canHarvest ? [{ species: v.species as PlantSpecies, tier: v.tier ?? 1, canHarvest: true }] : [];
}
