import { describe, it, expect } from 'vitest';
import { BASE_ELEMENT_IDS } from './elementDex';
import { neutroProgresso, neutroPlano, canAffordNeutroPotion } from './neutroPotion';
import { craftPotion, canAffordPotion, potionKey, isPotionKey, sanitizeElementId, POTION_SPECIAL_ITEMS, essenceThresholdCrossings, limiarDaPocao, POTION_COSTS } from './elementPotion';
import { essenceDropsOfFoe, sanitizeEssences, ehEssenciaColetavel } from './essences';
import { essenceUnitPrice, essencePackPrice } from './essenceShop';
import { RAVEN_ENTRY } from './enemyRoster';

const bases = (q: number) => Object.fromEntries(BASE_ELEMENT_IDS.map(b => [b, q]));
const cheio = () => ({ ...bases(100), neutro: 50 });
const st = (over: Record<string, unknown> = {}) => ({ defeatedElements: ['neutro'], essences: cheio() as Record<string, number>, essenceSpent: {} as Record<string, number>, foodInventory: { soulflask: 1 } as Record<string, number>, ...over });

const pocoes = (q: number) => Object.fromEntries(BASE_ELEMENT_IDS.map(b => [potionKey(b), q]));
describe('poção do Neutro (regra do dono 08/12/2026: 1 poção de cada base + 50 neutras)', () => {
  it('progresso conta só poções-base; essência base não substitui mais', () => {
    expect(neutroProgresso(cheio()).basesFeitas).toBe(0);
    expect(neutroProgresso(cheio()).completo).toBe(false);
    const p = neutroProgresso({ neutro: 20 }, { ...pocoes(1), [potionKey(BASE_ELEMENT_IDS[0])]: 0 });
    expect(p.basesFeitas).toBe(19);
    expect(neutroProgresso({ neutro: 50 }, pocoes(1)).completo).toBe(true);
  });
  it('recusa sem consumir: falta 1 poção base, ou neutro 49, ou Neutro desconhecido', () => {
    const inv = pocoes(1);
    for (const prev of [st({ foodInventory: { ...inv, [potionKey(BASE_ELEMENT_IDS[3])]: 0 } }), st({ essences: { neutro: 49 }, foodInventory: inv }), st({ defeatedElements: [], foodInventory: inv })]) {
      expect(craftPotion(prev, 'neutro')).toBe(prev);
    }
  });
  it('consome 1 poção de cada base do estoque e 50 neutras; essências base ficam intactas', () => {
    const prev = st({ essences: { ...cheio(), neutro: 80 }, foodInventory: { ...pocoes(1), [potionKey(BASE_ELEMENT_IDS[0])]: 2 } });
    expect(canAffordPotion(prev.essences, 'neutro', prev.foodInventory)).toBe(true);
    const n = craftPotion(prev, 'neutro');
    expect(n.foodInventory[potionKey('neutro')]).toBe(1);
    expect(n.foodInventory[potionKey(BASE_ELEMENT_IDS[0])]).toBe(1);
    expect(BASE_ELEMENT_IDS.slice(1).every(b => n.foodInventory[potionKey(b)] === undefined)).toBe(true);
    expect(n.essences.neutro).toBe(30);
    expect(BASE_ELEMENT_IDS.every(b => n.essences[b] === 100)).toBe(true);
    expect(n.essenceSpent.neutro).toBe(50);
    expect(neutroPlano({ neutro: 50 }, pocoes(1))!.potions).toHaveLength(20);
  });
  it('save antigo: potion:neutro vale, potion:pesadelo não', () => {
    expect(isPotionKey('potion:neutro')).toBe(true);
    expect(isPotionKey('potion:pesadelo')).toBe(false);
    expect(sanitizeElementId('neutro')).toBe('neutro');
    expect(sanitizeElementId('pesadelo')).toBeUndefined();
    expect(POTION_SPECIAL_ITEMS['potion:neutro']).toBeTruthy();
    expect(canAffordNeutroPotion(undefined)).toBe(false);
  });
});

describe('pop-up da Vesca aos 50 (mesma constante do custo)', () => {
  it('composto e Neutro aos 50, base aos 100, Pesadelo nunca', () => {
    expect(limiarDaPocao('vapor')).toBe(POTION_COSTS.compositeFinal);
    expect(limiarDaPocao('neutro')).toBe(50);
    expect(limiarDaPocao('fogo')).toBe(100);
    expect(limiarDaPocao('pesadelo')).toBeUndefined();
    expect(essenceThresholdCrossings({ vapor: 49, neutro: 49, fogo: 99 }, { vapor: 50, neutro: 50, fogo: 100 }).sort()).toEqual(['fogo']) // 17/11: a Vesca só oferece base;
    expect(essenceThresholdCrossings({}, { pesadelo: 999 })).toEqual([]);
  });
});

describe('essências do Neutro e do Pesadelo', () => {
  it('o Corvo deixa essência neutra', () => {
    expect(ehEssenciaColetavel('neutro')).toBe(true);
    expect(essenceDropsOfFoe(RAVEN_ENTRY, RAVEN_ENTRY.stage).some(d => d.id === 'neutro')).toBe(true);
  });
  it('saldo com neutro e pesadelo sobrevive à leitura do save', () => {
    expect(sanitizeEssences({ neutro: 3, pesadelo: 2 })).toEqual({ neutro: 3, pesadelo: 2 });
  });
  it('Cambista (cliente): neutro e pesadelo sem preço de compra', () => {
    for (const id of ['neutro', 'pesadelo']) { expect(essenceUnitPrice(id)).toBe(0); expect(essencePackPrice(id, 1)).toBe(0); expect(essencePackPrice(id, 5)).toBe(0); }
  });
});
