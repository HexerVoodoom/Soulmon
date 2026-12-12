import { describe, expect, it } from 'vitest';
import { ENEMY_ROSTER, tipoDoInimigo } from './enemyRoster';
import { NOVOS_DATA } from './novosSoulmonData';
import { RAMOS_INIMIGOS_DATA, ELENCO_ORACULO_DATA } from './enemyRosterData';
import { arenaFoeWithElement, type ArenaPlayerCfg } from './arena';
import { dungeonFight } from './dungeonFight';
import { typeAdvantage } from './typeAdvantage';

const BR = { poder: 'power', harmonia: 'harmony', benevolencia: 'benevolence' } as const;

describe('tipo do inimigo = canônico da espécie (12/12/2026), nunca sorteado', () => {
  it('invariante: para todo o roster, o tipo é o do dado canônico (ou null onde não há dado)', () => {
    for (const e of ENEMY_ROSTER) {
      const t = tipoDoInimigo(e.key);
      const base = NOVOS_DATA.find(n => n.id === e.id);
      const ramo = RAMOS_INIMIGOS_DATA.find(([c, , r]) => `${c}${r}` === e.id);
      const oraculo = ELENCO_ORACULO_DATA.flatMap(([id, , , , , rs]) => Object.keys(rs).map(r => [`${id}${r}`, r] as const)).find(([id]) => id === e.id);
      const esperado = base ? BR[base.line] : ramo ? BR[ramo[2] as keyof typeof BR] : oraculo ? BR[oraculo[1] as keyof typeof BR] : null;
      expect(t, e.key).toBe(esperado);
      expect(tipoDoInimigo(e.key)).toBe(t); // estável
    }
  });
  it('as 3 formas de uma criatura têm 3 tipos distintos (base + 2 ramos), cada uma fixa', () => {
    expect(tipoDoInimigo('embrit-champion')).toBe('power');
    expect(tipoDoInimigo('embritbenevolencia-mega')).toBe('benevolence');
    expect(tipoDoInimigo('embritharmonia-ultimate')).toBe('harmony');
    expect(tipoDoInimigo('embrit-ultra')).toBe('power'); // chefe da Arena
  });
  it('sem dado canônico = neutro (não inventa)', () => {
    expect(tipoDoInimigo('cmb003-rookie')).toBeNull();
    expect(tipoDoInimigo(undefined)).toBeNull();
  });
  it('a luta usa o tipo da espécie: mesmo inimigo, mesmo resultado em qualquer semente', () => {
    const p = { combatant: { level: 5, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 }, family: 'forca', tipo: 'harmony' } as never;
    const foe = { combatant: { level: 5, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 } } as never;
    const hp = (seed: number) => dungeonFight(p, foe, seed, true, tipoDoInimigo('embrit-champion')).foes[0].combatant.hp;
    const hps = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(hp));
    expect(hps.size).toBe(1);
    expect(typeAdvantage('harmony', tipoDoInimigo('embrit-champion'))).toBe(-1);
  });
  it('Arena: arenaFoeWithElement usa o tipo recebido', () => {
    const f = { combatant: { level: 1, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 } } as never;
    const p = { tipo: 'power' } as unknown as ArenaPlayerCfg;
    const a = arenaFoeWithElement(f, p, undefined, tipoDoInimigo('runix-champion')); // harmonia: poder vence
    const b = arenaFoeWithElement(f, p, undefined, tipoDoInimigo('embrit-champion')); // poder: igual
    expect(a.combatant.hp).not.toBe(100);
    expect(b.combatant.hp).toBe(100);
  });
});
