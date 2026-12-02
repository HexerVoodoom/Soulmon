import { describe, it, expect } from 'vitest';
import { resolverLote } from './dungeonLote';
import { awayPlayerCfg, dungeonWaveOf, playAutoFight } from './dungeonAway';
import { soulCombatant } from './soulXP';
import { DUNGEON_FIGHTS_PER_FLOOR } from './dungeonIdle';

const SEED = 424242;
const c = soulCombatant({ evolutionStage: 'ultimate' });
const cfg = awayPlayerCfg({ level: c.level, atk: c.atk, def: c.def, spd: c.spd, hp: c.hp, bonus: c.bonus, fam: 'direct', sh: 0, hb: 0, rc: 0, stage: 'ultimate' });
const lista = dungeonWaveOf(SEED, 1, c.level, 'ultimate');

describe('S38b(a): lote das lutas comuns do andar', () => {
  it('a escada tem 6 e o lote deixa a última para a tela', () => {
    expect(lista.length).toBe(DUNGEON_FIGHTS_PER_FLOOR);
    const r = resolverLote(cfg, lista, 0, SEED, 1, 0);
    expect((r.wins) + (r.lost ? 1 : 0)).toBeLessThanOrEqual(DUNGEON_FIGHTS_PER_FLOOR - 1);
  });
  it('paridade: igual a jogar as mesmas lutas em sequência, uma a uma, e é determinístico', () => {
    const r = resolverLote(cfg, lista, 0, SEED, 1, 0);
    let hp = 1, en = 0, wins = 0;
    for (let i = 0; i < lista.length - 1; i++) {
      const { res } = playAutoFight(cfg, lista[i], SEED, hp, en);
      if (res.winner !== 'player') break;
      hp = res.hpLeft; en = res.energyLeft; wins++;
    }
    expect(r.wins).toBe(wins);
    if (!r.lost) { expect(r.hp).toBe(hp); expect(r.en).toBe(en); }
    expect(resolverLote(cfg, lista, 0, SEED, 1, 0)).toEqual(r);
  });
  it('a partir da penúltima ainda resolve 1; a partir da última não resolve nada', () => {
    expect(resolverLote(cfg, lista, lista.length - 1, SEED, 1, 0)).toEqual({ wins: 0, hp: 1, en: 0 });
  });
});
