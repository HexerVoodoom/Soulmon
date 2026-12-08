import { describe, expect, it } from 'vitest';
import { FRUIT_ART } from './frutaArt';
import { PLANT_SPECIES } from './plantSpecies';

describe('FRUIT_ART', () => {
  it('toda espécie do Plantio tem a arte do próprio fruto', () => {
    for (const e of PLANT_SPECIES) expect(FRUIT_ART[e]).toMatch(new RegExp(`fruit-${e}`));
  });
});
