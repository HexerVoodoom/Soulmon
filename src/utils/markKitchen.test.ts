import { describe, it, expect } from 'vitest';
import { payMarkIngredient, refundMarkIngredient, withFrogXpBonus, grantMarkBuff, type MarkState } from './markKitchen';
import { applyCook, cookRefusal, type CookState } from './restaurant';
import { serveDish } from './dishItems';
import { dishById } from './restaurantMenu';
import { regenPoints, markRegenBoostOf } from './hunger';
import { playerDayIso } from './playerDay';

const NOW = new Date('2026-12-14T15:00:00'); // segunda: Snapjaw
const day = playerDayIso(NOW, undefined);
const plan = (m: object) => ({ day, offered: ['a', 'b', 'c', 'd'], picked: ['a', 'b', 'c', 'd'], confirmed: true, ...m });

describe('ingrediente', () => {
  it('paga 1 por item marcado, 1 vez; item não marcado não paga', () => {
    const s: MarkState = { dayPlan: plan({ cricketIds: ['a', 'b', 'c'] }) };
    const um = payMarkIngredient(s, 'a', NOW);
    expect(um.markKitchen).toMatchObject({ cricket: 1, paid: ['cricket:a'] });
    expect(payMarkIngredient(um, 'a', NOW)).toBe(um);
    expect(payMarkIngredient(um, 'd', NOW)).toBe(um);
  });
  it('trocar a marca no mesmo dia não rende sapo E grilo', () => {
    const um = payMarkIngredient({ dayPlan: plan({ frogId: 'a' }) } as MarkState, 'a', NOW);
    const troca = { ...um, dayPlan: plan({ cricketIds: ['b'] }) };
    expect(payMarkIngredient(troca, 'b', NOW)).toBe(troca);
  });
  it('desmarcar devolve; já gasto não devolve nem repaga', () => {
    const um = payMarkIngredient({ dayPlan: plan({ frogId: 'a' }) } as MarkState, 'a', NOW);
    expect(refundMarkIngredient(um, 'a', NOW).markKitchen).toMatchObject({ frog: 0, paid: [] });
    const gasto = { ...um, markKitchen: { ...um.markKitchen!, frog: 0 } };
    expect(refundMarkIngredient(gasto, 'a', NOW)).toBe(gasto);
  });
});

describe('reforços', () => {
  it('+5% exato (com resto) só em item não marcado e dentro das 12 h', () => {
    let s = grantMarkBuff({ totalXP: 0, dayPlan: plan({ frogId: 'a' }) } as MarkState & { totalXP: number }, 'xp', NOW.getTime());
    for (let i = 0; i < 2; i++) s = withFrogXpBonus(s, { ...s, totalXP: s.totalXP + 10 }, 'b', NOW);
    expect(s.totalXP).toBe(21);
    expect(withFrogXpBonus(s, { ...s, totalXP: 100 }, 'a', NOW).totalXP).toBe(100);
    expect(withFrogXpBonus(s, { ...s, totalXP: 100 }, 'b', new Date(NOW.getTime() + 13 * 3_600_000)).totalXP).toBe(100);
  });
  it('energia +5% na janela; os dois coexistem; o mesmo renova', () => {
    const t = NOW.getTime();
    const s = grantMarkBuff(grantMarkBuff({} as MarkState, 'xp', t), 'regen', t);
    const de_novo = grantMarkBuff(s, 'regen', t + 1000);
    expect(de_novo.markKitchen!.xp).toEqual(s.markKitchen!.xp);
    expect(de_novo.markKitchen!.regen!.from).toBe(t + 1000);
    const base = regenPoints(undefined, t, t + 3_600_000);
    expect(regenPoints(undefined, t, t + 3_600_000, undefined, false, markRegenBoostOf(s))).toBe(base * 1.05);
  });
});

describe('prato', () => {
  const base: CookState = {
    energyPoints: 0, gamePoints: 100, foodInventory: { '🥗': 1, '🍚': 1 } as Record<string, number>, essences: { agua: 2 },
    markKitchen: { frog: 3, cricket: 0 },
  };
  it('3 sapos + materiais viram o item; o efeito só vem ao servir', () => {
    expect(cookRefusal({ ...base, markKitchen: { frog: 2, cricket: 0 } }, 'sapo-assado', NOW.getTime())).toBe('no-extra');
    const { state, refused } = applyCook(base, 'sapo-assado', NOW.getTime());
    expect(refused).toBeUndefined();
    expect(state.markKitchen).toEqual({ frog: 0, cricket: 0 });
    expect(state.foodInventory['dish:sapo-assado']).toBe(1);
    expect(serveDish(state, dishById('sapo-assado')!, NOW.getTime(), true).markKitchen!.xp).toBeDefined();
  });
  it('o prato do grilo é do outro chef', () => {
    expect(cookRefusal(base, 'espetinho-de-grilo', NOW.getTime())).toBe('not-today');
  });
});
