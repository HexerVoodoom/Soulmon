// Conquistas de 20/12/2026: pagas em campo próprio, para o app antigo (que apaga id desconhecido das listas velhas) não fazer pagar de novo.
import { describe, it, expect } from 'vitest';
import { ACHIEVEMENT_BITS, ACHIEVEMENT_IDS, ACHIEVEMENT_POINTS, NIVEL_METAS, acertarConquistas, achievementProgress, achievementTargetAt, pontosDaConta, sanitizeConquistasPagas, sanitizeConquistasExtrasPagas } from './achievements';
import { CONQUISTAS_EXTRAS } from '../../functions/api/_conquistas.js';
import { DREAM_CATALOG } from './restWindow';

type S = Parameters<typeof acertarConquistas>[0];
const base = { totalPerfectDays: 0, perfectDays: 0, habitRhythms: {}, unlockedEvolutions: ['rookie'], evolutionStage: 'rookie', dungeonRunsCompleted: 0, trophies: [], conquistasHerdadas: [], totalXP: 0, ownedBackgrounds: [] } as unknown as S;

describe('conquistas novas', () => {
  it('13, cada uma com 3 níveis crescentes, pontos, Bits e contador', () => {
    expect(CONQUISTAS_EXTRAS).toHaveLength(13);
    expect(ACHIEVEMENT_IDS.slice(-13)).toEqual(CONQUISTAS_EXTRAS);
    const p = achievementProgress(base);
    for (const id of ACHIEVEMENT_IDS.slice(-13)) {
      const [a, b, c] = NIVEL_METAS[id] as readonly number[];
      expect(a < b && b < c, id).toBe(true);
      expect(ACHIEVEMENT_POINTS[id] > 0 && ACHIEVEMENT_BITS[id] > 0).toBe(true);
      expect(p[id].nivel, id).toBe(0);
      expect(p[id].meta, id).toBe(a);
    }
    expect((NIVEL_METAS.dreams as readonly number[])[2]).toBeLessThanOrEqual(DREAM_CATALOG.length);
  });
  it('conta antiga recebe os Bits das novas que já cumpriu, uma vez só', () => {
    const s = { ...base, bossShards: 40, conquistasPagas: [], conquistasNiveisPagas: [] } as S;
    const r = acertarConquistas(s);
    expect(r.newly).toEqual(['boss-shards', 'boss-shards@2']);
    expect(r.bits).toBe(75 + 150);
    const depois = { ...s, ...r.pagas };
    expect(acertarConquistas(depois)).toMatchObject({ bits: 0, muda: false });
    expect(pontosDaConta(depois)).toBe(40);
  });
  it('save sem registro nenhum é semeado sem Bits', () => {
    const r = acertarConquistas({ ...base, bossShards: 40 } as S);
    expect(r).toMatchObject({ bits: 0, newly: [], muda: true });
    expect(r.pagas.conquistasExtrasPagas).toEqual(['boss-shards', 'boss-shards@2']);
  });
  it('ida e volta novo → antigo → novo: o app antigo limpa as listas velhas e o campo novo segue intacto', () => {
    const novo = { ...base, bossShards: 40, conquistasPagas: [], conquistasNiveisPagas: [] } as S;
    const salvo = JSON.parse(JSON.stringify({ ...novo, ...acertarConquistas(novo).pagas }));
    const peloAntigo = { ...salvo, conquistasPagas: sanitizeConquistasPagas([...salvo.conquistasPagas, 'boss-shards']) };
    expect(peloAntigo.conquistasPagas).toEqual([]);
    expect(acertarConquistas(peloAntigo)).toMatchObject({ bits: 0, muda: false });
  });
  it('o saneador aceita só as novas, com os níveis', () => {
    expect(sanitizeConquistasExtrasPagas(['boss-shards@3', 'habit-7', 'x', 'boss-shards'])).toEqual(['boss-shards', 'boss-shards@3']);
    expect(sanitizeConquistasExtrasPagas(undefined)).toBeUndefined();
  });
  it('total de pontos e frascos possíveis (documentado no REGISTRO)', () => {
    const pontos = ACHIEVEMENT_IDS.reduce((n, id) => n + ([1, 2, 3] as const).filter(k => achievementTargetAt(id, k) !== null).length * ACHIEVEMENT_POINTS[id], 0);
    expect({ pontos, frascos: Math.floor(pontos / 100) }).toMatchInlineSnapshot(`
      {
        "frascos": 20,
        "pontos": 2060,
      }
    `);
  });
});
