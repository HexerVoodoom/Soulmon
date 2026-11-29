import { describe, it, expect } from 'vitest';
import { ITEM_ART } from './itemArt';
import { SHOP_ITEMS } from './shop';

describe('chips redutores: arte própria na loja', () => {
  it('os três estão à venda e cada um tem arte própria, diferente da do chip comum', () => {
    for (const t of ['power', 'harmony', 'benevolence']) {
      const red = SHOP_ITEMS.find(i => i.id === `chip-reduce-${t}`)!;
      const com = SHOP_ITEMS.find(i => i.id === `chip-${t}`)!;
      expect(red, t).toBeDefined();
      expect(ITEM_ART[red.icon]).toContain(`item-chip-reduce-${t}-a`);
      expect(ITEM_ART[red.icon]).not.toBe(ITEM_ART[com.icon]);
    }
  });
});
