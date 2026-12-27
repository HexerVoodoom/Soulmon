import { describe, it, expect } from 'vitest';
import { finalBlow, M3_SPECIAL_PAUSE_MS } from './match3Special';
import { SPECIAL_INTRO_MS } from './combatFx';
import { newCombat, type M3Combat } from './match3Combat';
import { mulberry32 } from './combate/rng';

const base = (): M3Combat => newCombat(mulberry32(7), ['a', 'b', 'c']);
const hit = (c: M3Combat, target: number, hp: number, by: 'player' | 'enemy' = 'player'): M3Combat => ({
  ...c, enemies: c.enemies.map((e, i) => (i === target ? { ...e, hp } : e)), log: [...c.log, { by, element: 'fogo', dmg: 1, target: by === 'player' ? (target as 0 | 1 | 2) : 'player' }],
});

describe('golpe final do Match 3', () => {
  it('a pausa é a introdução do especial da Arena', () => expect(M3_SPECIAL_PAUSE_MS).toBe(SPECIAL_INTRO_MS));
  it('acha o golpe que zera a vida de um inimigo (e só ele)', () => {
    const a = base();
    expect(finalBlow(a, hit(a, 0, 3))).toBeNull(); // dano que não derruba
    expect(finalBlow(a, hit(a, 1, 0))).toEqual({ target: 1, element: 'fogo' });
  });
  it('inimigo já caído não conta de novo; golpe do inimigo nunca conta', () => {
    const a = hit(base(), 0, 0);
    expect(finalBlow(a, hit(a, 0, 0))).toBeNull();
    const b = base();
    expect(finalBlow(b, hit(b, 0, 0, 'enemy'))).toBeNull();
  });
  it('um passo que derruba dois inimigos é UMA cena', () => {
    const a = base();
    const n = hit(hit(a, 0, 0), 1, 0);
    expect(finalBlow(a, n)?.target).toBe(0);
  });
});
