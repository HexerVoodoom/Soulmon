// Dono, 29/11/2026: doar ao clã também cumpre a diária "Missão do Clã" e conta na conquista do doador.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { applyGuildDonation } from './claDoacao';
import { bumpDailyIn, claimDaily, dailyMissionPool, dailyMissionsFor, dailyStatus, type DailyMissionsState } from './dailyMissions';
import { MISSIONS, completedMissionIds, getMissionProgress, isMissionComplete, type MissionState } from './missions';
import type { Feats } from './feats';
import { playerDayKey } from './playerDay';
import { lotMissionMarks } from './lotMarks';

const NOW = new Date('2026-11-29T12:00:00Z');
type S = { gamePoints: number; feats?: Feats; dailyMissions?: DailyMissionsState };
const aurea = () => dailyMissionPool().find(x => x.id === 'n-aurea')!;
const dia = playerDayKey(NOW, undefined);

/** Um dia em que a Missão do Clã está na lista. */
function diaComAurea(): string {
  for (let i = 0; i < 400; i += 1) {
    const d = new Date(Date.UTC(2026, 10, 2) + i * 86400000).toISOString().slice(0, 10);
    if (dailyMissionsFor(d, 10).some(m => m.id === 'n-aurea')) return d;
  }
  throw new Error('n-aurea nunca entrou na lista');
}

describe('doação ao clã (confirmada pelo servidor)', () => {
  it('desconta o aceito, cumpre a Missão do Clã e conta 1 na conquista', () => {
    const s = applyGuildDonation<S>({ gamePoints: 200 }, 50, NOW);
    expect(s.gamePoints).toBe(150);
    expect(dailyStatus(s.dailyMissions, dia, aurea())).toBe('ready');
    expect(s.feats?.clanShopBuys).toBe(1);
  });
  it('nada aceito: nada muda', () => {
    const prev: S = { gamePoints: 200 };
    expect(applyGuildDonation(prev, 0, NOW)).toBe(prev);
  });
  it('conta mesmo se a carteira local já não cobre (o servidor confirmou)', () => {
    const s = applyGuildDonation<S>({ gamePoints: 10 }, 50, NOW);
    expect(s.gamePoints).toBe(10);
    expect(s.feats?.clanShopBuys).toBe(1);
  });
  it('é pura: o updater repetido sobre o mesmo prev não conta em dobro', () => {
    const prev: S = { gamePoints: 200 };
    expect(applyGuildDonation(prev, 50, NOW)).toEqual(applyGuildDonation(prev, 50, NOW));
  });
  it('doar e investigar no mesmo dia paga a diária uma vez só', () => {
    const s = bumpDailyIn(applyGuildDonation<S>({ gamePoints: 200 }, 50, NOW), 'cla', 1, NOW);
    const d = diaComAurea();
    const a = claimDaily({ dailyMissions: { ...s.dailyMissions!, day: d } }, d, 10, 'n-aurea');
    expect(a.paid).toBe('crest');
    expect(claimDaily(a.state, d, 10, 'n-aurea').paid).toBeNull();
  });
  it('a marca do mapa aparece no Salão e na Feira', () => {
    const marcas = lotMissionMarks({ passeio: null, weekly: null, conquistas: null, dailyMissions: undefined, day: diaComAurea(), bondLevel: 10 });
    expect(marcas['hall.guilda']).toBe('available');
    expect(marcas['hall.feira']).toBe('available');
  });
  it('o texto diz as duas formas', () => {
    expect(aurea().descPt).toMatch(/Doe .*Salão do Clã.*ou.*investigar.*Feira/);
    expect(aurea().descEn).toMatch(/Donate .*Clan Hall.*or.*investigate.*Fair/);
  });
});

describe('conquista do doador do clã', () => {
  const m = () => MISSIONS.find(x => x.id === 'mission-clan-shop-3')!;
  const base = { evolutionStage: 'rookie', unlockedEvolutions: [], dungeonKills: 0, dungeonRunsCompleted: 0, dinoBest: 0, totalPerfectDays: 0, missionPerfectDays: 0 } as MissionState;
  it('pede 3 doações', () => {
    expect(m()).toMatchObject({ target: 3, namePt: 'Doador do clã', nameEn: 'Clan Donor', descPt: 'Doe Bits ao clã 3 vezes', descEn: 'Donate Bits to your clan 3 times' });
  });
  it('preserva o progresso e quem já cumpriu', () => {
    const s = applyGuildDonation<S>({ gamePoints: 500, feats: { clanShopBuys: 2 } }, 50, NOW);
    expect(isMissionComplete(m().id, getMissionProgress({ ...base, feats: s.feats }))).toBe(true);
    expect(completedMissionIds(getMissionProgress({ ...base, feats: { clanShopBuys: 3 } }))).toContain(m().id);
  });
  it('comprar Buff não conta mais; o App usa o crédito da doação', () => {
    expect(readFileSync('src/components/guild/GuildSheet.tsx', 'utf8')).not.toContain("emitFeat('clanShopBuys')");
    expect(readFileSync('src/App.tsx', 'utf8')).toContain('applyGuildDonation(prev, bits)');
  });
});
