// Arte do fruto de cada espécie do Plantio (= as 4 árvores do Bosque). Fora de `plantSpecies.ts` de propósito:
// aquele módulo vai no chunk de entrada e não pode arrastar PNG (`entradaEnxuta.contract.test.ts`).
import abobora from '../assets/soulmon/plantio/fruit-abobora.png';
import pinheiro from '../assets/soulmon/plantio/fruit-pinheiro.png';
import cerejeira from '../assets/soulmon/plantio/fruit-cerejeira.png';
import cacto from '../assets/soulmon/plantio/fruit-cacto.png';
import type { PlantSpecies } from './plantSpecies';

export const FRUTA_DA_ESPECIE: Record<PlantSpecies, string> = { abobora, pinheiro, cerejeira, cacto };
