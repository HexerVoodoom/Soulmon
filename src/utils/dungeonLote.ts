import type { GroupResult } from './combate/group';
import { playAutoFight } from './dungeonAway';
import type { DungeonPlayerCfg } from './dungeonFight';
import type { DungeonEnemy } from './dungeon';

/**
 * S38b(a) (dono, 02/12/2026): as lutas comuns do andar não abrem a tela de combate — só a ÚLTIMA da escada (a 6ª, e o mini-boss do conjunto).
 * Esta é a conta pura do lote: as lutas de `from` até a penúltima, na MESMA função da descida fora do app (`playAutoFight`: mesma semente,
 * mesmo núcleo, especial automático). Devolve quantas o jogador venceu em sequência, o HP/energia ao final e, se perdeu uma, o resultado dela.
 */
export function resolverLote(
  cfg: DungeonPlayerCfg, list: readonly DungeonEnemy[], from: number, runSeed: number, hp: number, en: number,
): { wins: number; hp: number; en: number; lost?: GroupResult } {
  let wins = 0;
  for (let i = from; i < list.length - 1; i++) {
    const { res } = playAutoFight(cfg, list[i], runSeed, hp, en);
    if (res.winner !== 'player') return { wins, hp, en, lost: res };
    hp = res.hpLeft;
    en = res.energyLeft;
    wins++;
  }
  return { wins, hp, en };
}
