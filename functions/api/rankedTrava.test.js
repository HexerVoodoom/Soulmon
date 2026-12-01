import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { onRequest } from './community.js';
import { submitScore } from './_rankings.js';
import { RANKED_REABRE_MS, rankedFechado, setTravaRanked } from './_resetGeral.js';
import { seasonDaysLeft } from '../../src/utils/tournamentSeason';

describe('Ranqueada fechada até 02/12 00:01 BRT', () => {
  beforeAll(() => setTravaRanked(true));
  afterAll(() => setTravaRanked(false));

  it('fecha antes e abre no minuto marcado', () => {
    expect(RANKED_REABRE_MS).toBe(Date.parse('2026-12-02T03:01:00Z'));
    expect(rankedFechado(Date.parse('2026-11-30T23:30:00-03:00'))).toBe(true);
    expect(rankedFechado(RANKED_REABRE_MS - 1)).toBe(true);
    expect(rankedFechado(RANKED_REABRE_MS)).toBe(false);
  });

  it('na reabertura faltam 30 dias e no último dia falta 1', () => {
    expect(seasonDaysLeft(new Date(RANKED_REABRE_MS))).toBe(30);
    expect(seasonDaysLeft(new Date('2026-12-31T12:00:00-03:00'))).toBe(1);
  });
});

describe('servidor', () => {
  beforeAll(() => { setTravaRanked(true); vi.useFakeTimers({ now: Date.parse('2026-12-01T12:00:00-03:00'), toFake: ['Date'] }); });
  afterAll(() => { setTravaRanked(false); vi.useRealTimers(); });
  const env = { DIGIAPP_SAVES: { get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) } };
  const post = (action) => onRequest({ request: new Request(`https://x.dev/api/community?action=${action}`, { method: 'POST', body: JSON.stringify({ id: 'a'.repeat(32), opponentId: 'bb'.repeat(12) }) }), env });

  it.each(['duelStart', 'match'])('%s responde 403 ranked closed', async (action) => {
    const r = await post(action);
    expect(r.status).toBe(403);
    expect(await r.json()).toEqual({ error: 'ranked closed', reopensAt: RANKED_REABRE_MS });
  });

  it('o Treino não é afetado', async () => {
    expect((await (await post('sparStart')).json()).error).not.toBe('ranked closed');
  });
});

describe('rankings de minijogo, Fusão PvP e Endless Rift', () => {
  beforeAll(() => setTravaRanked(true));
  afterAll(() => setTravaRanked(false));
  const kv = () => {
    const puts = [];
    return { puts, env: { DIGIAPP_SAVES: { get: async () => null, put: async (k) => { puts.push(k); }, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) } } };
  };

  it.each(['dino-1', 'match3-pvp', 'endless-rift'])('%s não grava antes da hora e grava na reabertura', async (game) => {
    const antes = kv();
    expect(await submitScore(antes.env, { game, period: 'monthly', saveId: 'a'.repeat(32), score: 10, now: new Date(RANKED_REABRE_MS - 1) })).toEqual({ improved: false, best: 0 });
    expect(antes.puts).toEqual([]);
    const depois = kv();
    expect((await submitScore(depois.env, { game, period: 'monthly', saveId: 'a'.repeat(32), score: 10, now: new Date(RANKED_REABRE_MS) })).improved).toBe(true);
    expect(depois.puts.length).toBeGreaterThan(0);
  });
});
