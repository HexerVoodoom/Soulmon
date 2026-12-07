import { describe, it, expect } from 'vitest';
import { conquistaDecorPendente, conceder } from './conquistaCosmeticos';
import { ALL_SHOP_ITEMS, isConquistaReward } from './shop';
import { shopBuyRefusal } from './shopBuy';
import { DECOR_ART } from './decorArt';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS } from './elementDex';

const vazio = { totalPerfectDays: 0, perfectDays: 0, habitRhythms: {}, unlockedEvolutions: ['rookie'], evolutionStage: 'rookie',
  dungeonRunsCompleted: 0, trophies: [], conquistasHerdadas: [] } as unknown as Parameters<typeof conceder>[0];

describe('cosméticos de nível 3 das conquistas', () => {
  it('todo cosmético tem item no catálogo, arte e nunca se compra', () => {
    for (const id of ['conq-vitrine', 'conq-portal', 'conq-tapete', 'conq-lampada', 'conq-pedestal']) {
      const item = ALL_SHOP_ITEMS.find(i => i.id === id)!;
      expect(item, id).toBeTruthy();
      expect(DECOR_ART[id], id).toBeTruthy();
      expect(isConquistaReward(item)).toBe(true);
      expect(shopBuyRefusal({} as never, item)).toBe('not-for-sale');
    }
  });
  it('só concede no nível 3, uma vez, sem remover nada', () => {
    expect(conquistaDecorPendente(vazio)).toEqual([]);
    const s = { ...vazio, dungeonDepthRecord: 999, ownedFurniture: ['furn-sofa'] };
    expect(conquistaDecorPendente(s)).toEqual(['conq-portal']);
    const c = conceder(s);
    expect(c.ownedFurniture).toEqual(['furn-sofa', 'conq-portal']);
    expect(conceder(c)).toBe(c);
    expect(conquistaDecorPendente({ ...vazio, dungeonDepthRecord: 400 })).toEqual([]);
  });
  it('a vitrine vem do Drive completo (degrau 4)', () => {
    expect(conquistaDecorPendente({ ...vazio, defeatedElements: [...BASE_ELEMENT_IDS] } as never)).toEqual([]);
    const todos = conquistaDecorPendente({ ...vazio, defeatedElements: [...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS] } as never);
    expect(todos).not.toContain('conq-vitrine'); // faltam triplos e quádruplos
  });
});
