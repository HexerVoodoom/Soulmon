import { describe, it, expect } from 'vitest';
import { conquistaDecorPendente, conceder } from './conquistaCosmeticos';
import { ALL_SHOP_ITEMS, isConquistaReward } from './shop';
import { shopBuyRefusal } from './shopBuy';
import { DECOR_ART } from './decorArt';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS } from './elementDex';
import { ACHIEVEMENT_IDS, PONTOS_MAXIMOS, pontosDaConta } from './achievements';
import { CONQUISTAS_EXTRAS } from '../../functions/api/_conquistas.js';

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

describe('conquista Pontos de Conquista', () => {
  const comPontos = (extras: string[]) => ({ ...vazio, conquistasPagas: extras }) as typeof vazio;
  it('os prêmios saem uma vez por marco e o fundo só com todas as outras', () => {
    const mil = { ...vazio, conquistasPagas: ACHIEVEMENT_IDS.filter(i => i.startsWith('dex-')), conquistasNiveisPagas: ACHIEVEMENT_IDS.flatMap(i => [`${i}@2`, `${i}@3`]) } as typeof vazio;
    const c = conceder(mil);
    expect(c.ownedFrames).toEqual(['conquista-gloria']);
    expect(c.gamePoints).toBe(450);
    expect(c.ownedBackgrounds).toBeUndefined();
    expect(conceder(c)).toBe(c);
    expect(conquistaDecorPendente(comPontos([]))).toEqual([]);
    const tudo = { ...mil, conquistasPagas: [...ACHIEVEMENT_IDS], conquistasExtrasPagas: CONQUISTAS_EXTRAS.flatMap(i => [i, `${i}@2`, `${i}@3`]) } as typeof vazio;
    expect(pontosDaConta(tudo)).toBeGreaterThanOrEqual(PONTOS_MAXIMOS);
    expect(conceder(tudo).ownedBackgrounds).toEqual(['bg-throne-room']);
    expect(conceder(tudo).ownedFurniture).toContain('conq-trono');
  });
});
