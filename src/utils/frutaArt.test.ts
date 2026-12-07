import { describe, expect, it } from 'vitest';
import { FRUTA_DA_ESPECIE } from './frutaArt';
import { PLANT_SPECIES } from './plantSpecies';

describe('FRUTA_DA_ESPECIE', () => {
  it('toda espécie do Plantio tem a arte do próprio fruto', () => {
    for (const e of PLANT_SPECIES) expect(FRUTA_DA_ESPECIE[e]).toMatch(new RegExp(`fruit-${e}`));
  });
});
