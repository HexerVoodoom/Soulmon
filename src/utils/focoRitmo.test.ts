// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { FOCO_MODE_IDS, isFocoMode } from './focoModos';
import { FOCO_MODES } from './focoTimer';
import { JOURNEY_MODES, JOURNEY_SESSION_ITEMS_CAP, JOURNEY_ITEMS_DAILY_CAP, JOURNEY_COMPLETIONS_REWARDED, JOURNEY_EXTRA_COMPLETIONS } from './focusJourney';
import { REST_MIN, normalizeRest } from './focusRest';
import { focusSessionStamp } from './focusKey';
import { loadRitmoPref, saveRitmoPref } from './focoRitmoPref';
import { STORAGE_KEYS } from './storageKeys';

describe('ritmos de foco (lápis)', () => {
  it('as 4 faixas existem em todas as tabelas, com os mesmos minutos', () => {
    expect([...FOCO_MODE_IDS]).toEqual(['p15', 'p25', 'p50', 'p90']);
    for (const m of FOCO_MODE_IDS) {
      expect(FOCO_MODES[m].focusMin).toBe(JOURNEY_MODES[m].focusMin);
      expect(REST_MIN[m]).toBe(FOCO_MODES[m].breakMin);
      expect(JOURNEY_SESSION_ITEMS_CAP[m]).toBe(JOURNEY_MODES[m].chests);
    }
    expect(FOCO_MODES.p15).toMatchObject({ focusMin: 15, breakMin: 5 });
    expect(FOCO_MODES.p90).toMatchObject({ focusMin: 90, breakMin: 20 });
  });
  it('p25 e p50 intactos; nenhuma faixa paga mais baú por minuto que a 25/5', () => {
    expect(JOURNEY_MODES.p25).toEqual({ focusMin: 25, chests: 6 });
    expect(JOURNEY_MODES.p50).toEqual({ focusMin: 50, chests: 10 });
    const taxa = (m: keyof typeof JOURNEY_MODES) => JOURNEY_MODES[m].chests / JOURNEY_MODES[m].focusMin;
    for (const m of FOCO_MODE_IDS) expect(taxa(m)).toBeLessThanOrEqual(taxa('p25'));
  });
  it('o piso do tempo: ninguém ganha baú com menos de 15 min de foco', () => {
    expect(Math.min(...FOCO_MODE_IDS.map(m => JOURNEY_MODES[m].focusMin))).toBe(15);
  });
  it('tetos diários e focos recompensados por dia não mudaram', () => {
    expect([JOURNEY_ITEMS_DAILY_CAP, JOURNEY_COMPLETIONS_REWARDED, JOURNEY_EXTRA_COMPLETIONS]).toEqual([28, 4, 3]);
  });
  it('validação: só os 4 ids valem', () => {
    for (const v of ['p15', 'p25', 'p50', 'p90']) expect(isFocoMode(v)).toBe(true);
    for (const v of ['p60', 'p5', '', 25, null, undefined, 'constructor']) expect(isFocoMode(v)).toBe(false);
  });
  it('descanso e sessão guardada aceitam os modos novos e recusam lixo', () => {
    const now = 1_000_000;
    for (const mode of FOCO_MODE_IDS) expect(normalizeRest({ startedAt: now, mode, env: 'forest', items: [], key: false }, now)?.mode).toBe(mode);
    expect(normalizeRest({ startedAt: now, mode: 'p60', env: 'forest' }, now)).toBeNull();
    expect(focusSessionStamp({ id: 'a', name: 'x', day: '2026-12-20', status: 'ready', mode: 'p90' })).not.toBeNull();
    expect(focusSessionStamp({ id: 'a', name: 'x', day: '2026-12-20', status: 'ready', mode: 'p60' })).toBeNull();
  });
});

describe('persistência do ritmo', () => {
  beforeEach(() => localStorage.clear());
  it('padrão 25/5; grava e volta igual; mantém o cenário; lixo vira o padrão', () => {
    expect(loadRitmoPref()).toBe('p25');
    localStorage.setItem(STORAGE_KEYS.FOCO_JOURNEY_PREFS, JSON.stringify({ mode: 'p50', env: 'cavern' }));
    saveRitmoPref('p15');
    expect(loadRitmoPref()).toBe('p15');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FOCO_JOURNEY_PREFS)!)).toEqual({ mode: 'p15', env: 'cavern' });
    saveRitmoPref('p90');
    expect(loadRitmoPref()).toBe('p90');
    localStorage.setItem(STORAGE_KEYS.FOCO_JOURNEY_PREFS, JSON.stringify({ mode: 'p60' }));
    expect(loadRitmoPref()).toBe('p25');
  });
});
