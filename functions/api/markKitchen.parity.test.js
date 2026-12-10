import { describe, it, expect } from 'vitest';
import { sanitizeMarkKitchen as server } from './_markKitchen.js';
import { sanitizeDayPlan as serverPlan } from './_dayPlan.js';
import { sanitizeMarkKitchen as client } from '../../src/utils/markKitchen';
import { sanitizeDayPlan as clientPlan } from '../../src/utils/dayPlan';

const CASES = [
  undefined, null, 7, [], {},
  { frog: 2, cricket: 500, day: '2026-12-10', paid: ['cricket:a', 'cricket:a', 'lixo', 'frog:b', 'cricket:c', 'cricket:d'] },
  { frog: -1, cricket: 'x', xp: { from: 1, until: 9e12 }, regen: { from: 5, until: 5 }, xpCarry: 50.7 },
];
const plan = { day: '2026-12-10', offered: ['a', 'b', 'c', 'd'], picked: ['a', 'b', 'c', 'd'], confirmed: true };
const PLANS = [
  plan, { ...plan, cricketId: 'a' }, { ...plan, frogId: 'a', cricketId: 'b' }, { ...plan, cricketIds: ['a', 'a', 'b', 'c', 'd', 'z'] },
];

describe('paridade cliente x servidor (D-115)', () => {
  it('markKitchen', () => {
    for (const c of CASES) {
      expect(server(c)).toEqual(client(c));
      expect(client(client(c))).toEqual(client(c));
    }
  });
  it('marcadores do dayPlan, inclusive o formato antigo', () => {
    for (const p of PLANS) expect(serverPlan(p)).toEqual(clientPlan(p));
    expect(clientPlan(PLANS[1]).cricketIds).toEqual(['a']);
    expect(clientPlan(PLANS[2])).toEqual({ ...plan, frogId: 'a' });
    expect(clientPlan(PLANS[3]).cricketIds).toEqual(['a', 'b', 'c']);
  });
});
