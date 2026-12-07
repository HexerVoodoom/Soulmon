import { describe, it, expect } from 'vitest';
import { applyGrants, hasPendingReward, rewardText, sumGrants, type MailItem } from './mensageiro';

const carta: MailItem = { mid: 'global:presente-50-creditos-2026-11', bodyPt: 'x', bodyEn: 'x', bits: 0, emblems: 0, credits: 50 };

describe('carta-presente no cliente', () => {
  it('tem item a resgatar até o servidor marcar, e diz quanto nos dois idiomas', () => {
    expect(hasPendingReward(carta)).toBe(true);
    expect(hasPendingReward({ ...carta, claimedAt: 1 })).toBe(false);
    expect(rewardText(carta, true)).toBe('50 Diamantes');
    expect(rewardText(sumGrants([carta]), false)).toBe('50 Diamonds');
  });
  it('o save nunca soma Créditos: o saldo é só do servidor', () => {
    const depois = applyGrants<{ credits: number; mailClaimed?: string[] }>({ credits: 7 }, [carta]);
    expect(depois.credits).toBe(7);
    expect(depois.mailClaimed).toEqual([carta.mid]);
  });
});
