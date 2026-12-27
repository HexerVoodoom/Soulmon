import { describe, it, expect } from 'vitest';
import { achievementBitsOf, settleAchievements } from './achievements';

describe('Bits por nível de conquista', () => {
  it('nível 2 paga o dobro e o 3 o triplo, uma vez só', () => {
    expect(['habit-7', 'habit-7@2', 'habit-7@3'].map(k => achievementBitsOf(k as never))).toEqual([30, 60, 90]);
    const a = settleAchievements(['habit-7@2', 'habit-7@3'], []);
    expect(a.bits).toBe(150);
    expect(settleAchievements(['habit-7@2', 'habit-7@3'], a.next).bits).toBe(0);
  });
});
