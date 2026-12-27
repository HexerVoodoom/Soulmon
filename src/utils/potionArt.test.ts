import { describe, expect, it } from 'vitest';
import { potionArt } from './potionArt';
import { ITEM_ART } from './itemArt';
import { potionKey } from './elementPotion';
import { resolveHexChipArt } from '../assets/soulmon/hex';
import { CURATED_ELEMENT_IDS } from './elementosCurados';
import { DERIVED_ELEMENT_IDS, ESSENCE_ELEMENT_IDS } from './elementDex';

const BASES = 'fogo agua terra ar eletricidade arcano sombra luz vileza morte vida vigor marcial tempo som gravidade espaco fada industrial planta'.split(' ');

describe('arte das poções e chips de essência', () => {
  it('as 20 bases têm poção, chip e a Mochila usa a poção', () => {
    for (const id of BASES) {
      expect(potionArt(id), id).toBeTruthy();
      expect(resolveHexChipArt(id), id).toBeTruthy();
      expect(ITEM_ART[potionKey(id)], id).toBe(potionArt(id));
    }
  });
  it('os 190 pares derivados têm poção própria (01/12/2026)', () => {
    expect(DERIVED_ELEMENT_IDS).toHaveLength(190);
    for (const id of DERIVED_ELEMENT_IDS) expect(potionArt(id), id).toBeTruthy();
  });
  it('a Mochila tem a arte das 289 poções (inclusive triplas e quádruplas)', () => {
    expect(ESSENCE_ELEMENT_IDS).toHaveLength(289);
    for (const id of ESSENCE_ELEMENT_IDS) expect(ITEM_ART[potionKey(id)], id).toBe(potionArt(id));
  });
  it('elemento sem arte própria devolve undefined', () => {
    expect(potionArt('inexistente')).toBeUndefined();
    expect(resolveHexChipArt('inexistente')).toBeUndefined();
  });
  it('os 79 compostos curados (59 + 4 do lote 5 + 16 promovidos) também têm poção e chip próprios (26/12/2026)', () => {
    const curados = CURATED_ELEMENT_IDS.filter(id => id !== 'neutro');
    expect(curados).toHaveLength(79);
    for (const id of curados) {
      expect(potionArt(id), id).toBeTruthy();
      expect(resolveHexChipArt(id), id).toBeTruthy();
    }
  });
});
