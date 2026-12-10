import { describe, it, expect } from 'vitest';
import { dishById } from './restaurantMenu';
import { dishKey, dishPoints } from './dishItems';
import { applySpecialItem, type SpecialItemState } from './specialItemUse';

const now = new Date(1_800_000_000_000);
const base = (key: string, petPassive?: string) => ({
  foodInventory: { [key]: 1 }, powerPoints: 5, harmonyPoints: 5, benevolencePoints: 5,
  attributesSinceLastEvolution: { power: 1, harmony: 1, benevolence: 1 },
  hunger: { v: 0, at: now.getTime() }, energyPoints: 0, evolutionStage: 'rookie', petPassive,
}) as unknown as SpecialItemState;

describe('D-71: pontos do prato = (comidas + essência/material) ÷ 2, para cima', () => {
  it('Salada Viva: 2🥗 + 1🧃 + 2 planta = 0/10/1 → 0/5/1', () => {
    expect(dishPoints(dishById('salada-viva')!)).toEqual({ power: 0, harmony: 5, benevolence: 1 });
  });
  it('🍚 conta como casa (0/1/2): Tigela do Bosque 2🍚 + 1🍎 + 3 vida = 1/4/7 → 1/2/4', () => {
    expect(dishPoints(dishById('tigela-do-bosque')!)).toEqual({ power: 1, harmony: 2, benevolence: 4 });
  });
  it('Guloso: +1 no atributo dominante', () => {
    expect(dishPoints(dishById('caldo-de-brasa')!)).toEqual({ power: 4, harmony: 1, benevolence: 1 });
    expect(dishPoints(dishById('caldo-de-brasa')!, true)).toEqual({ power: 5, harmony: 1, benevolence: 1 });
  });
  it('comer o prato soma os pontos no save e grava o buff', () => {
    const key = dishKey('caldo-de-brasa');
    const next = applySpecialItem(base(key), key, now).state;
    expect([next.powerPoints, next.harmonyPoints, next.benevolencePoints]).toEqual([9, 6, 6]);
    expect(next.attributesSinceLastEvolution).toEqual({ power: 5, harmony: 2, benevolence: 2 });
    expect(next.restaurant?.buff?.value).toBe(2);
    expect(next.foodInventory[key]).toBeUndefined();
  });
  it('Guloso comendo prato: +1 no dominante e +1 no efeito (buff e energia)', () => {
    const key = dishKey('caldo-de-brasa');
    const next = applySpecialItem(base(key, 'guloso'), key, now).state;
    expect(next.powerPoints).toBe(10);
    expect(next.restaurant?.buff?.value).toBe(3);
    const ek = dishKey('cha-de-orvalho');
    const sem = applySpecialItem(base(ek), ek, now).state.energyPoints ?? 0;
    const com = applySpecialItem(base(ek, 'guloso'), ek, now).state.energyPoints ?? 0;
    expect(com - sem).toBe(1);
  });
});
