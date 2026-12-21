import { describe, it, expect } from 'vitest';
import { ACHIEVEMENT_IDS, ACHIEVEMENT_POINTS, ACHIEVEMENT_BITS, achievementPointsTotal, settleAchievements, sanitizeConquistasPagas, unlockedAchievements, gatilhoAntigoTasks100,
  achievementLevels, achievementTargetAt, unlockedLevelKeys, contarEvolucao, EMBLEMAS_SEM_ARTE, NIVEL_METAS } from './achievements';
import { applyElementsDefeated } from './elementDex';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS } from './elementDex';
import { EMBLEM_COUNT, emblemArt } from './emblemArt';

const vazio = {
  totalPerfectDays: 0, perfectDays: 0, habitRhythms: {}, unlockedEvolutions: ['rookie'],
  evolutionStage: 'rookie', dungeonRunsCompleted: 0, trophies: [], conquistasHerdadas: [], totalXP: 0, ownedBackgrounds: [],
} as Parameters<typeof unlockedAchievements>[0];

describe('conquistas (emblemas de arte)', () => {
  it('save novo não tem nenhuma', () => {
    expect(unlockedAchievements(vazio)).toEqual([]);
  });
  it('cada uma abre pelo seu contador, e nenhuma lê streak', () => {
    const r = (totalDone: number) => ({ h: { done: [], missed: [], shields: 0, shielded: [], totalDone } });
    expect(unlockedAchievements({ ...vazio, totalPerfectDays: 1 })).toEqual(['perfect-day']);
    expect(unlockedAchievements({ ...vazio, habitRhythms: r(7) as never })).toEqual(['habit-7']);
    expect(unlockedAchievements({ ...vazio, habitRhythms: r(21) as never })).toEqual(['habit-7', 'habit-21']);
    expect(unlockedAchievements({ ...vazio, habitRhythms: r(66) as never })).toEqual(['habit-7', 'habit-21', 'habit-66']);
    expect(unlockedAchievements({ ...vazio, unlockedEvolutions: ['rookie', 'champion-harmony'] })).toEqual(['first-evolution']);
    expect(unlockedAchievements({ ...vazio, evolutionStage: 'mega-power' })).toEqual(['mega-form']);
    expect(unlockedAchievements({ ...vazio, dungeonRunsCompleted: 10 })).toEqual(['dungeon-10']);
    expect(unlockedAchievements({ ...vazio, trophies: [{ season: '2026-W37', place: 1 }] })).toEqual(['tournament-champion']);
    expect(unlockedAchievements({ ...vazio, trophies: [{ season: '2026-W37', place: 2 }] })).toEqual([]);
    expect(unlockedAchievements({ ...vazio, totalPerfectDays: 30 })).toEqual(['perfect-day', 'dias-completos-30']);
    expect(unlockedAchievements({ ...vazio, totalPerfectDays: 29 })).toEqual(['perfect-day']);
  });
  it('#30 (21/09/2026): nenhuma conquista lê contagem de tarefas — nem cosmética', () => {
    // A slice de `unlockedAchievements` NÃO tem `completedTasks`/`activityLog`:
    // 100 tarefas num save novo (sem herança) abrem NADA.
    expect(ACHIEVEMENT_IDS).not.toContain('tasks-100');
    const cem = { ...vazio, completedTasks: new Array(100).fill({ id: 't' }), activityLog: new Array(100).fill('2026-01-01') };
    expect(unlockedAchievements(cem as never)).toEqual([]);
  });
  it('quem já tinha `tasks-100` mantém a conquista por `conquistasHerdadas` (migração no load)', () => {
    expect(gatilhoAntigoTasks100({ completedTasks: new Array(60).fill({ id: 't' }) as never, activityLog: new Array(40).fill('x') })).toBe(true);
    expect(gatilhoAntigoTasks100({ completedTasks: [], activityLog: new Array(99).fill('x') })).toBe(false);
    expect(gatilhoAntigoTasks100({})).toBe(false);
    expect(unlockedAchievements({ ...vazio, conquistasHerdadas: ['dias-completos-30'] })).toEqual(['dias-completos-30']);
  });
  it('todas as conquistas têm arte instalada', () => {
    expect(EMBLEM_COUNT).toBe(ACHIEVEMENT_IDS.length - EMBLEMAS_SEM_ARTE.length);
    for (const id of ACHIEVEMENT_IDS) if (!EMBLEMAS_SEM_ARTE.includes(id)) expect(typeof emblemArt(id)).toBe('string');
  });
});

describe('conquistas do dex de elementos (30/10/2026)', () => {
  const com = (ids: readonly string[]) => ({ ...vazio, defeatedElements: [...ids] }) as Parameters<typeof unlockedAchievements>[0];
  it('base: todos os 20 simples abrem; um a menos não', () => {
    expect(unlockedAchievements(com(BASE_ELEMENT_IDS))).toEqual(['dex-base-all']);
    expect(unlockedAchievements(com(BASE_ELEMENT_IDS.slice(1)))).toEqual([]);
  });
  it('compostos: degraus 25/50/100/todos, contando só compostos do catálogo', () => {
    expect(unlockedAchievements(com(DERIVED_ELEMENT_IDS.slice(0, 24)))).toEqual([]);
    expect(unlockedAchievements(com(DERIVED_ELEMENT_IDS.slice(0, 25)))).toEqual(['dex-fused-25']);
    expect(unlockedAchievements(com(DERIVED_ELEMENT_IDS.slice(0, 100)))).toEqual(['dex-fused-25', 'dex-fused-50', 'dex-fused-100']);
    expect(unlockedAchievements(com([...DERIVED_ELEMENT_IDS, 'lixo_inexistente']))).toEqual(['dex-fused-25', 'dex-fused-50', 'dex-fused-100', 'dex-fused-all']);
  });
  it('todos os elementos só com base + compostos completos', () => {
    expect(unlockedAchievements(com([...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS.slice(1)]))).not.toContain('dex-all');
    expect(unlockedAchievements(com([...BASE_ELEMENT_IDS, ...DERIVED_ELEMENT_IDS]))).toContain('dex-all');
  });
});

describe('Pontos de Conquista e prêmio em Bits', () => {
  it('todo id tem pontos e Bits > 0; o total é a soma das abertas', () => {
    for (const id of ACHIEVEMENT_IDS) { expect(ACHIEVEMENT_POINTS[id]).toBeGreaterThan(0); expect(ACHIEVEMENT_BITS[id]).toBeGreaterThan(0); }
    expect(achievementPointsTotal([])).toBe(0);
    expect(achievementPointsTotal(['perfect-day', 'dex-all'])).toBe(ACHIEVEMENT_POINTS['perfect-day'] + ACHIEVEMENT_POINTS['dex-all']);
  });
  it('save sem o campo semeia sem pagar; depois paga só as novas, uma vez (idempotente)', () => {
    const seed = settleAchievements(['perfect-day'], undefined);
    expect(seed).toEqual({ next: ['perfect-day'], newly: [], bits: 0 });
    const nova = settleAchievements(['perfect-day', 'habit-7'], seed.next);
    expect(nova.newly).toEqual(['habit-7']);
    expect(nova.bits).toBe(ACHIEVEMENT_BITS['habit-7']);
    const de_novo = settleAchievements(['perfect-day', 'habit-7'], nova.next);
    expect(de_novo.newly).toEqual([]);
    expect(de_novo.bits).toBe(0);
  });
  it('sanitizador: lixo vira undefined, ids desconhecidos/repetidos somem', () => {
    expect(sanitizeConquistasPagas('x')).toBeUndefined();
    expect(sanitizeConquistasPagas(['habit-7', 'habit-7', 'zzz', 5])).toEqual(['habit-7']);
  });
});

describe('conquistas em 3 níveis (30/11/2026)', () => {
  const r = (totalDone: number) => ({ h: { totalDone } }) as never;
  const base = { diasCompletos: 40, fendas: 12, formas: ['rookie', 'mega-power'], campeoes: 1, habitos: { h: 70 } };
  it('nível 1 na meta, 2 em 3x, 3 em 6x', () => {
    expect(achievementLevels({ ...vazio, habitRhythms: r(20) })['habit-7']).toBe(1);
    expect(achievementLevels({ ...vazio, habitRhythms: r(21) })['habit-7']).toBe(2);
    expect(achievementLevels({ ...vazio, habitRhythms: r(42) })['habit-7']).toBe(3);
    expect(unlockedLevelKeys({ ...vazio, dungeonRunsCompleted: 30 })).toEqual(['dungeon-10@2']);
  });
  it('depois do reset conta da foto; herança e formas antigas não reabrem', () => {
    const s = { ...vazio, conquistaBase: base, totalPerfectDays: 40, dungeonRunsCompleted: 12, habitRhythms: r(70),
      unlockedEvolutions: ['rookie', 'mega-power'], conquistasHerdadas: ['dias-completos-30' as const], trophies: [{ season: 'a', place: 1 as const }] };
    expect(unlockedAchievements(s)).toEqual([]);
    expect(unlockedAchievements({ ...s, dungeonRunsCompleted: 22 })).toEqual(['dungeon-10']);
  });
  it('evoluções contam por vez, inclusive a mesma forma; rookie não conta', () => {
    let s: Parameters<typeof achievementLevels>[0] = { ...vazio, conquistaBase: base, unlockedEvolutions: ['rookie', 'mega-power'] };
    for (const st of ['rookie', 'champion-power', 'mega-power', 'mega-power']) s = contarEvolucao(s, st);
    expect(achievementLevels(s)['first-evolution']).toBe(2);
    expect(achievementLevels(s)['mega-form']).toBe(2); // 2 megas, metas 1/2/3
  });
  it('dex: vencer de novo conta depois do reset, sem mexer no dex e sem repetir', () => {
    const a = { conquistaBase: base, defeatedElements: [BASE_ELEMENT_IDS[0]] };
    const b = applyElementsDefeated(a, [BASE_ELEMENT_IDS[0]]);
    expect(b).toMatchObject({ defeatedElements: [BASE_ELEMENT_IDS[0]], conquistaContagem: { elementos: [BASE_ELEMENT_IDS[0]] } });
    expect(applyElementsDefeated(b, [BASE_ELEMENT_IDS[0]])).toBe(b);
  });
  it('o dex finito marca o nível inalcançável', () => {
    expect(achievementTargetAt('dex-fused-25', 3)).toBe(150);
    expect(achievementTargetAt('dex-fused-50', 2)).toBe(150);
    expect(achievementTargetAt('dex-fused-50', 3)).toBeNull();
    for (const id of ['dex-base-all', 'dex-fused-100', 'dex-fused-all', 'dex-all'] as const) expect(achievementTargetAt(id, 2)).toBeNull();
  });
  it('nível pago uma vez; sem o campo semeia sem Bits', () => {
    expect(settleAchievements(['habit-7@2'], undefined).bits).toBe(0);
    const p = settleAchievements(['habit-7@2'], []);
    expect(p.bits).toBe(2 * ACHIEVEMENT_BITS['habit-7']);
    expect(settleAchievements(['habit-7@2'], p.next).bits).toBe(0);
  });
});

describe('conquistas novas (S45) e metas por tabela', () => {
  it('mega-form 1/2/3 e as novas usam NIVEL_METAS (não 1/3/6)', () => {
    expect([1, 2, 3].map(n => achievementTargetAt('mega-form', n as 1 | 2 | 3))).toEqual([1, 2, 3]);
    expect([1, 2, 3].map(n => achievementTargetAt('rift-depth', n as 1 | 2 | 3))).toEqual([100, 400, 999]);
    expect([1, 2, 3].map(n => achievementTargetAt('tournament-champion', n as 1 | 2 | 3))).toEqual([1, 4, 12]);
    expect([1, 2, 3].map(n => achievementTargetAt('perfect-day', n as 1 | 2 | 3))).toEqual([1, 3, 6]);
    for (const [id, m] of Object.entries(NIVEL_METAS)) expect(m![0] < m![1] && m![1] < m![2], id).toBe(true);
  });
  it('lê os contadores certos e sobe de nível', () => {
    const s = { ...vazio, dungeonDepthRecord: 100, dungeonKills: 6000, trophies: [{ season: 'a', place: 1 }, { season: 'b', place: 2 }],
      feats: { zipSolved: 100, patchesSolved: 40, seloSolved: 10, fairBuys: 29, clanShopBuys: 20, focusPrepared: 30 },
      unlockedEvolutions: ['rookie', 'a', 'b', 'c'] } as Parameters<typeof achievementLevels>[0];
    const n = achievementLevels(s);
    expect(n['rift-depth']).toBe(1);
    expect(n['rift-kills']).toBe(2);
    expect(n.puzzles).toBe(1);
    expect(n['fair-regular']).toBe(0);
    expect(n['clan-shop']).toBe(2);
    expect(n['focus-prep']).toBe(1);
    expect(n.forms).toBe(1);
  });
  it('toda conquista (36) tem emblema', () => {
    expect(EMBLEMAS_SEM_ARTE).toEqual([]);
    expect(EMBLEM_COUNT).toBe(36);
  });
});

describe('rest-nights (S45)', () => {
  it('lê o contador vitalício e sobe 30/100/300', () => {
    const rest = { window: { start: '23:00', end: '07:00' }, nights: [], dreams: [], nightsTotal: 100 };
    const n = achievementLevels({ ...vazio, rest } as Parameters<typeof achievementLevels>[0]);
    expect(n['rest-nights']).toBe(2);
  });
});
