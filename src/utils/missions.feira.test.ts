// 29/11/2026 (dono): a missão diária de comprar na Feira virou CONQUISTA (`mission-fair-buy`). Regra, prêmio único e migração.
import { describe, it, expect } from 'vitest';
import { MISSIONS, claimMission, migrateFairMission, getMissionProgress, isMissionComplete, type MissionState } from './missions';
import { dailyMissionPool, dailyMissionsFor, DAILY_MISSION_IDS } from './dailyMissions';
import { applyServerFeiraHex } from './feiraLoja';
import { MATERIAL_CAP, type BuildingQuestState } from './buildingQuests';
import { SHOP_ITEMS } from './shop';
import { PET_BACKGROUNDS } from './backgrounds';
import { hexItemId } from './hexsmith';
import { BASE_ELEMENT_IDS } from './elementDex';

const ID = 'mission-fair-buy';
const DIA = '2026-11-29';
type Est = { missionsClaimed?: string[]; buildingQuests?: BuildingQuestState };

describe('conquista da Feira', () => {
  it('saiu das diárias (nunca é sorteada), mas o id antigo segue válido para o save', () => {
    expect(dailyMissionPool().map(m => m.id)).not.toContain('n-fanfare');
    for (let i = 0; i < 200; i += 1) {
      const d = new Date(Date.UTC(2026, 10, 1) + i * 86400000).toISOString().slice(0, 10);
      expect(dailyMissionsFor(d, 10).map(m => m.id)).not.toContain('n-fanfare');
    }
    expect(DAILY_MISSION_IDS).toContain('n-fanfare');
  });

  it('é conquista com fundo próprio (por ora com pintura emprestada) e abre com 1 compra', () => {
    const m = MISSIONS.find(x => x.id === ID)!;
    expect(m).toMatchObject({ target: 1, bgReward: 'bg-mission-feira', material: 'crest' });
    expect(SHOP_ITEMS.find(i => i.id === 'bg-mission-feira')?.unlock).toEqual({ kind: 'mission', missionId: ID });
    expect(PET_BACKGROUNDS['bg-mission-feira']?.css).toBeTruthy();
    const base = { evolutionStage: 'rookie', unlockedEvolutions: [], dungeonKills: 0, dungeonRunsCompleted: 0, dinoBest: 0, totalPerfectDays: 0, missionPerfectDays: 0 } as MissionState;
    expect(isMissionComplete(ID, getMissionProgress(base))).toBe(false);
    expect(isMissionComplete(ID, getMissionProgress({ ...base, feats: { fairBuys: 1 } }))).toBe(true);
  });

  it('compra confirmada na Feira conta o feito vitalício (item repetido não conta de novo)', () => {
    const id = hexItemId('garra', BASE_ELEMENT_IDS[0]);
    const r = applyServerFeiraHex({ gamePoints: 100 } as { gamePoints: number; feats?: { fairBuys?: number } }, id, 10, true);
    expect(r.feats?.fairBuys).toBe(1);
    expect(applyServerFeiraHex(r, id, 10, true)).toBe(r);
  });

  it('o resgate paga 1 Bondroot UMA vez; no teto não passa; as outras conquistas não pagam material', () => {
    const a = claimMission<Est>({ missionsClaimed: [] }, DIA, ID);
    expect(a.paid).toBe('crest');
    expect(a.state.buildingQuests?.materials.crest).toBe(1);
    const b = claimMission(a.state, DIA, ID);
    expect(b.state).toBe(a.state);
    expect(b.paid).toBeNull();
    const cheio: Est = { buildingQuests: { day: DIA, visited: [], claimed: [], materials: { crest: MATERIAL_CAP, ribbon: MATERIAL_CAP } } };
    const c = claimMission(cheio, DIA, ID);
    expect(c.paid).toBeNull();
    expect(c.state.buildingQuests?.materials.crest).toBe(MATERIAL_CAP);
    expect(claimMission<Est>({}, DIA, 'mission-rank-gold').state.buildingQuests).toBeUndefined();
  });

  it('migração: diária já paga nasce resgatada (sem segunda fita); comprada e não paga fica a resgatar; sem registro, nada muda', () => {
    const paga = migrateFairMission({ counts: { feira: 1 }, claimed: ['n-fanfare'] }, undefined, ['mission-mega']);
    expect(paga).toEqual({ feats: { fairBuys: 1 }, missionsClaimed: ['mission-mega', ID] });
    expect(migrateFairMission({ counts: { feira: 1 }, claimed: ['n-fanfare'] }, paga.feats, paga.missionsClaimed)).toEqual(paga);
    expect(migrateFairMission({ counts: { feira: 1 }, claimed: [] }, { regens: 2 }, [])).toEqual({ feats: { regens: 2, fairBuys: 1 }, missionsClaimed: [] });
    expect(migrateFairMission(undefined, undefined, undefined)).toEqual({ feats: undefined, missionsClaimed: undefined });
    // `claimed` ausente continua ausente: o App semeia pelo progresso, sem pagar.
    expect(migrateFairMission({ counts: {}, claimed: ['n-fanfare'] }, undefined, undefined).missionsClaimed).toBeUndefined();
  });
});
