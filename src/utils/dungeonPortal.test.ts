import { describe, it, expect } from 'vitest';
import { applyDungeonAway, passRiftPortal } from './dungeonAway';
import { passPortalLayer } from './dungeonIdle';

const base = (extra: Record<string, unknown> = {}) => ({ energyPoints: 5, evolutionStage: 'rookie', foodInventory: {}, gamePoints: 0, ...extra }) as never;

describe('etapa de portal (29/11/2026): sem combate', () => {
  it('conta no dia sem gastar energia', () => {
    const s = passPortalLayer({ energyPoints: 5 } as never, Date.parse('2026-11-29T12:00:00Z')) as { energyPoints: number; dungeonDaily: { layers: number } };
    expect(s.energyPoints).toBe(5);
    expect(s.dungeonDaily.layers).toBe(1);
  });
  it('sobe o recorde e paga o marco de profundidade uma vez, sem Bits de combate', () => {
    const now = Date.parse('2026-11-29T12:00:00Z');
    const a = passRiftPortal(base({ dungeonDepthRecord: 49 }), 50, now, '2026-11-29');
    expect((a.next as { dungeonDepthRecord: number }).dungeonDepthRecord).toBe(50);
    expect(a.fragments).toBeGreaterThanOrEqual(20);
    expect((a.next as { energyPoints: number }).energyPoints).toBe(5);
  });
  it('descida fora do app parada numa camada de portal (save antigo) passa para a seguinte sem lutar', () => {
    const now = Date.parse('2026-11-29T12:00:00Z');
    const away = { since: now, seed: 1, layer: 50, slot: 3, hp: 1, en: 0, ms: false, player: { level: 1, atk: 10, def: 10, spd: 10, hp: 100, bonus: 0, fam: 'direct', sh: 0, hb: 0, rc: 0, stage: 'rookie' } };
    const r = applyDungeonAway(base({ dungeonDepthRecord: 49, dungeonAway: away }), now, {});
    const n = r.next as { dungeonDepthRecord: number; dungeonAway?: { layer: number; slot: number } };
    expect(n.dungeonDepthRecord).toBe(50);
    expect(n.dungeonAway).toMatchObject({ layer: 51, slot: 0 });
    expect(r.report?.enemies).toBe(0);
  });
});
