import { describe, it, expect } from 'vitest';
import { applyItem, nominalEffect, previewItem, effectNotes, effectLines, hungerWords, HUNGER_TOKEN, type ItemState } from './itemEffects';
import { FOOD_BY_CATEGORY } from '../constants/labels';
import { CATEGORY_ATTRIBUTES } from '../types/attributes';
import { HUNGER_MAX, HUNGER_PER_FOOD } from './hunger';
import { dishKey } from './dishItems';
import { dishById } from './restaurantMenu';
import { premiumKey } from './premiumFood';
import { REDUCE_CHIP_EMOJI, SPECIAL_ITEMS, HEART_HEAL, HEART_ITEM_EMOJI, GLITCHTAMA_EMOJI } from './shop';
import { FOOD_LIMIT_PER_HOUR } from './careRules';

const NOW = new Date(2026, 10, 29, 12).getTime();
const apple = FOOD_BY_CATEGORY.aprendizado;
const state = (over: Record<string, unknown> = {}) => ({
  foodInventory: { [apple.emoji]: 3 }, healthPoints: 3, maxHealthPoints: 5, energyPoints: 0, evolutionStage: 'rookie',
  hunger: { v: 0, at: NOW }, energyClock: { at: NOW, carry: 0 }, perfectDays: 0,
  powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0, totalXP: 0,
  attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 }, ...over,
}) as unknown as ItemState;

describe('nominalEffect: o que o item dá (da mesma regra do uso)', () => {
  it('comida comum: atributos da categoria e fome', () => {
    const e = nominalEffect(apple.emoji)!;
    expect(e.points).toEqual(CATEGORY_ATTRIBUTES.aprendizado);
    expect(e.hunger).toBe(HUNGER_PER_FOOD);
    expect(e.energy).toBe(0);
  });
  it('premium, prato, chip redutor e coração', () => {
    expect(nominalEffect(premiumKey(apple.emoji))!.hunger).toBe(HUNGER_MAX);
    const d = dishById('cha-de-orvalho')!;
    const e = nominalEffect(dishKey(d.id))!;
    expect(e.hunger).toBe(HUNGER_MAX);
    expect(e.energy).toBe((d.effect as { value: number }).value);
    expect(nominalEffect(REDUCE_CHIP_EMOJI.power)!.points.power).toBe(SPECIAL_ITEMS[REDUCE_CHIP_EMOJI.power].boosts!.power);
    expect(nominalEffect(HEART_ITEM_EMOJI)!.heal).toBe(HEART_HEAL);
  });
  it('item sem efeito mensurável: null', () => {
    expect(nominalEffect(GLITCHTAMA_EMOJI)).toBeNull();
  });
});

describe('applyItem: valor REAL aplicado', () => {
  it('fome respeita o teto', () => {
    const s = state({ hunger: { v: 80, at: NOW } });
    const r = applyItem(s, apple.emoji, NOW);
    expect(r.effect!.hunger).toBe(HUNGER_MAX - 80);
    expect(r.effect!.points).toEqual(CATEGORY_ATTRIBUTES.aprendizado);
    expect(effectLines(apple.emoji, nominalEffect(apple.emoji)!, true, r.effect!)).toEqual([`${HUNGER_TOKEN} +0,6 (encheu)`]);
    expect(effectLines(apple.emoji, nominalEffect(apple.emoji)!, false)).toEqual([`${HUNGER_TOKEN} +1.5`]);
    expect(hungerWords(`${HUNGER_TOKEN} +1.5`, false)).toBe('Hunger +1.5');
    expect(effectLines(premiumKey(apple.emoji), nominalEffect(premiumKey(apple.emoji))!, true)).toContain(`${HUNGER_TOKEN} +3`);
  });
  it('barriga cheia: fome 0 aplicada, e diz', () => {
    const s = state({ hunger: { v: HUNGER_MAX, at: NOW } });
    const r = applyItem(s, apple.emoji, NOW);
    expect(r.effect!.hunger).toBe(0);
    expect(effectLines(apple.emoji, nominalEffect(apple.emoji)!, false, r.effect!)).toEqual(['Hunger was already full']);
    expect(effectNotes(previewItem(s, apple.emoji, NOW)!, true).join(' ')).toMatch(/fome já está cheia/);
  });
  it('corte parcial não vira nota ("only fills" saiu)', () => {
    const p = previewItem(state({ hunger: { v: 80, at: NOW } }), apple.emoji, NOW)!;
    expect(effectNotes(p, false)).toEqual([]);
    expect(effectNotes(p, true)).toEqual([]);
  });
  it('limite por hora: recusa com nota', () => {
    const s = state({ careCaps: { feedTimes: Array(FOOD_LIMIT_PER_HOUR).fill(NOW - 1000) } });
    const p = previewItem(s, apple.emoji, NOW)!;
    expect(p.refused).toBe('hourly-limit');
    expect(effectNotes(p, false).join(' ')).toMatch(/last hour/);
  });
  it('prato de energia com energia cheia: aplica 0 de energia', () => {
    const k = dishKey('cha-de-orvalho');
    const r = applyItem(state({ foodInventory: { [k]: 1 }, energyPoints: 99 }), k, NOW);
    expect(r.effect!.energy).toBeLessThanOrEqual(0);
  });
});
