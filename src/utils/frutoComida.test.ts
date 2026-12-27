import { describe, it, expect } from 'vitest';
import { feedFood, FOOD_LIMIT_PER_HOUR } from './careRules';
import { FRUIT_FOOD, fruitKey, fruitOfKey } from '../constants/labels';
import { ITEM_ART } from './itemArt';
// @ts-ignore — JS do servidor, sem tipos
import { ESPECIES, frutoDe } from '../../functions/api/_claPlantio.js';
import { fruitRewards } from './claCredit';
import { HUNGER_MAX, maxEnergyOf } from './hunger';

const NOW = 1_800_000_000_000;
const st = (key: string, energyPoints = 0) => ({
  healthPoints: 3, maxHealthPoints: 3, energyPoints, evolutionStage: 'rookie', foodInventory: { [key]: 1 },
  powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0, totalXP: 0,
  attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
  hunger: { v: 0, at: NOW }, energyClock: { at: NOW, carry: 0 },
});

describe('fruto do Grove como comida (14/12/2026)', () => {
  it('todo fruto do servidor vira comida com arte', () => {
    expect([...ESPECIES].sort()).toEqual(Object.keys(FRUIT_FOOD).sort());
    for (const e of ESPECIES) for (const t of [1, 2, 3]) {
      const [fruit] = fruitRewards(frutoDe(e, t).id);
      expect(fruit).toEqual({ kind: 'fruit', key: fruitKey(e as keyof typeof FRUIT_FOOD, t) });
      expect(ITEM_ART[fruitKey(e as keyof typeof FRUIT_FOOD, t)]).toBeTruthy();
    }
    expect(fruitOfKey('fruit:banana:t1')).toBeUndefined();
  });
  it('comer dá o atributo, enche a fome, enche a energia (24/12/2026) e respeita o limite por hora', () => {
    const key = fruitKey('cacto', 2);
    const r = feedFood(st(key), key, [], NOW);
    expect(r.state).toMatchObject({ energyPoints: maxEnergyOf({ evolutionStage: 'rookie' }), powerPoints: 3, harmonyPoints: 0, foodInventory: {} });
    expect(r.state.hunger!.v).toBe(HUNGER_MAX);
    expect(r.feedTimes).toEqual([NOW]);
    const max = maxEnergyOf({ evolutionStage: 'rookie' });
    expect(feedFood(st(key, max), key, [], NOW).state.energyPoints).toBe(max);
    expect(feedFood(st(key), key, Array(FOOD_LIMIT_PER_HOUR).fill(NOW), NOW).refused).toBe('hourly-limit');
  });
});
