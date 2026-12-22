import { afterEach, describe, expect, it } from 'vitest';
import { hidratarNuvem } from './GameStateContext';
import { setResetGeral, RESET_GERAL_ID } from '../../functions/api/_resetGeral.js';
import { levelUpPending, applyLevelUpCelebrated } from '../utils/levelUp';
import { xpForLevel } from '../utils/bond';

const velho = { bornAt: '2026-10-01', totalXP: xpForLevel(12), lastCelebratedLevel: 12, activities: [] };
const subir = (s: ReturnType<typeof hidratarNuvem>, lvl: number) =>
  levelUpPending(xpForLevel(lvl), s.lastCelebratedLevel);

afterEach(() => setResetGeral(false));

describe('level up depois do reset geral', () => {
  it('o reset zera o Vínculo: a próxima subida celebra', () => {
    setResetGeral(true);
    const s = hidratarNuvem(velho as never);
    expect(s.totalXP).toBe(0);
    expect(subir(s, 2)).toEqual({ from: 1, to: 2 });
  });

  it('save já resetado com a marca antiga presa: um display só, do 1 ao nível de agora', () => {
    const s = hidratarNuvem({ ...velho, totalXP: xpForLevel(5), grants: { [RESET_GERAL_ID]: true } } as never);
    expect(levelUpPending(s.totalXP, s.lastCelebratedLevel)).toEqual({ from: 1, to: 5 });
    const visto = applyLevelUpCelebrated(s, 5);
    const reaberto = hidratarNuvem(visto as never);
    expect(levelUpPending(reaberto.totalXP, reaberto.lastCelebratedLevel)).toBeNull();
  });

  it('a cura roda uma vez: XP que cai depois (desmarcar tarefa) não re-celebra', () => {
    const s = hidratarNuvem({ ...velho, totalXP: xpForLevel(12), grants: { [RESET_GERAL_ID]: true } } as never);
    const depois = hidratarNuvem({ ...s, totalXP: xpForLevel(11) });
    expect(depois.lastCelebratedLevel).toBe(12);
  });
});
