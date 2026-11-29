// Bug relatado (29/11/2026): "a missão de clã não é cumprida mesmo quando feita". O "Ir" da Missão do Clã (`n-aurea`)
// abria o Salão do Clã, onde não há o gesto que a conta (lá só se doa/administra): o "Investigar" mora na Feira.
import { describe, it, expect } from 'vitest';
import { dailyMissionPool } from './dailyMissions';
import { dailyTarget } from './missionTargets';

describe('Missão do Clã', () => {
  it('o "Ir" leva à Feira, onde se manda o Soulmon (o gesto grátis que conta o evento `cla`)', () => {
    const m = dailyMissionPool().find(x => x.id === 'n-aurea')!;
    expect(dailyTarget(m)).toBe('hall.feira');
  });
});
