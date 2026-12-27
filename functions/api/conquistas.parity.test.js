import { describe, it, expect } from 'vitest';
import * as server from './_conquistas.js';
import { ACHIEVEMENT_IDS, sanitizeConquistasPagas } from '../../src/utils/achievements';

describe('paridade conquistasPagas (cliente x servidor)', () => {
  it('mesma lista de ids', () => { expect([...server.ACHIEVEMENT_IDS, ...server.CONQUISTAS_EXTRAS]).toEqual([...ACHIEVEMENT_IDS]); expect(Object.keys(server.ACHIEVEMENT_POINTS).sort()).toEqual([...ACHIEVEMENT_IDS].sort()); });
  it('mesma saneação', () => {
    for (const raw of [undefined, null, 'x', {}, [], ['habit-7', 'habit-7', 'zzz', 3], [...ACHIEVEMENT_IDS].reverse()]) {
      expect(server.sanitizeConquistasPagas(raw)).toEqual(sanitizeConquistasPagas(raw));
    }
  });
  it('conquistasNiveisPagas, foto e contagem: só a forma', () => {
    expect(server.sanitizeConquistasNiveisPagas(['habit-7@3', 'habit-7@2', 'habit-7', 'zzz@2', 'habit-7@2'])).toEqual(['habit-7@2', 'habit-7@3']);
    expect(server.sanitizeConquistasNiveisPagas('x')).toBeUndefined();
    // conquistasExtrasPagas: os 3 níveis das novas, e só delas
    expect(server.sanitizeConquistasExtrasPagas(['dreams@2', 'dreams', 'habit-7', 'dreams@4'])).toEqual(['dreams', 'dreams@2']);
    expect(server.sanitizeConquistaContagem({ evolucoes: -1, megas: 2.5 })).toEqual({ evolucoes: 0, megas: 2, elementos: [] });
    expect(server.sanitizeConquistaBase([])).toBeUndefined();
  });
});
