import { describe, expect, it } from 'vitest';
import { CURADOS_PROMOVIDOS_DATA } from './elementosLote4.data';
import { ELEMENTOS_CURADOS } from './elementosCurados';
import { ENEMY_ROSTER } from './enemyRoster';
import { ESSENCE_ELEMENT_IDS, BASE_ELEMENT_IDS } from './elementDex';
import { canAffordPotion, craftPotion, potionCost, potionIngredients, potionKey } from './elementPotion';
import { essenceUnitPrice } from './essenceShop';
import { ELEMENTOS_DA_MASMORRA } from './dungeonElementos';
import { essenceCombos } from './focusJourney';

describe('os 16 elementos promovidos (26/12/2026)', () => {
  it('nenhuma receita repete outra do catálogo curado', () => {
    const receitas = ELEMENTOS_CURADOS.map(e => [...e.componentes].sort().join('+'));
    expect(receitas.filter((r, i) => receitas.indexOf(r) !== i)).toEqual([]);
  });
  it('os 2 primeiros componentes são os do roster', () => {
    for (const [num, id, a, b] of CURADOS_PROMOVIDOS_DATA) {
      const r = ENEMY_ROSTER.find(e => e.id === `cmb${num}`)!;
      expect([r.element, ...r.elements], id).toEqual([id, a, b]);
    }
  });
  it('Nulo: 50 essências de Nulo + 1 poção de cada um dos 20 base, preço no teto', () => {
    expect(potionCost('nulo')).toEqual([{ id: 'nulo', qty: 50 }]);
    expect(potionIngredients('nulo').map(i => i.id)).toEqual([...BASE_ELEMENT_IDS]);
    expect(essenceUnitPrice('nulo')).toBe(essenceUnitPrice('cyber'));
    const inv = Object.fromEntries(BASE_ELEMENT_IDS.map(b => [potionKey(b), 1]));
    const save = { essences: { nulo: 50 }, foodInventory: inv, defeatedElements: ['nulo'] };
    expect(canAffordPotion(save.essences, 'nulo', { ...inv, [potionKey('planta')]: 0 })).toBe(false);
    expect(craftPotion(save, 'nulo').foodInventory).toEqual({ [potionKey('nulo')]: 1 });
  });
  it('todos os 289 estão na masmorra e nos sorteios do Foco', () => {
    expect([...ELEMENTOS_DA_MASMORRA].sort()).toEqual([...ESSENCE_ELEMENT_IDS].sort());
    for (const id of ['primordial', 'nulo']) expect(essenceCombos('fogo')[3]).toContain(id);
  });
});
