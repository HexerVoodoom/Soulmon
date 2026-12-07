import { describe, it, expect } from 'vitest';
import * as server from './_diaAtipico.js';
import { sanitizeDiaAtipico, DIA_ATIPICO_MAX, DIA_ATIPICO_POR_SEMANA, semanaDe } from '../../src/utils/diaAtipico';

const NOW = Date.parse('2026-12-07T12:00:00Z'); // segunda
const e = (day, o = {}) => ({ day, sim: true, esc: 1, pts: 2, ...o });

describe('dia atípico: servidor e app higienizam igual', () => {
  it('mesmos tetos', () => {
    expect(server.DIA_ATIPICO_MAX).toBe(DIA_ATIPICO_MAX);
    expect(server.DIA_ATIPICO_POR_SEMANA).toBe(DIA_ATIPICO_POR_SEMANA);
  });
  it('semana começa na segunda', () => {
    expect(semanaDe('2026-12-06')).toBe('2026-11-30'); // domingo
    expect(semanaDe('2026-12-07')).toBe('2026-12-07');
  });
  it('regras', () => {
    // 3 na mesma semana: fica as 2 mais antigas
    expect(sanitizeDiaAtipico([e('2026-12-03'), e('2026-12-01'), e('2026-12-02')], NOW).map(x => x.day)).toEqual(['2026-12-01', '2026-12-02']);
    // futuro (além de 1 dia de folga), repetido e lixo saem
    expect(sanitizeDiaAtipico([e('2026-12-09'), e('2026-12-08'), e('2026-12-01'), e('2026-12-01', { esc: 2 }), e('x'), e('2026-02-31'), e('2026-12-02', { esc: 5 }), null, 3], NOW).map(x => x.day)).toEqual(['2026-12-01', '2026-12-08']);
    // pts coerente com sim; poupou 1x por mês
    const r = sanitizeDiaAtipico([e('2026-11-02', { sim: false, pts: 2, poupou: true }), e('2026-11-10', { poupou: true }), e('2026-12-01', { poupou: true })], NOW);
    expect(r).toEqual([{ day: '2026-11-02', sim: false, esc: 1, poupou: true, pts: 1 }, { day: '2026-11-10', sim: true, esc: 1, pts: 2 }, { day: '2026-12-01', sim: true, esc: 1, poupou: true, pts: 2 }]);
    // teto 16, as últimas
    const muitos = Array.from({ length: 30 }, (_, i) => e(new Date(Date.parse('2026-01-05T00:00:00Z') + i * 7 * 86400000).toISOString().slice(0, 10)));
    const t = sanitizeDiaAtipico(muitos, NOW);
    expect(t.length).toBe(16);
    expect(t[15].day).toBe(muitos[29].day);
  });
  it('entradas boas e hostis dão o mesmo resultado', () => {
    const cases = [undefined, null, 3, 'x', {}, [], [e('2026-12-01')], [e('2026-12-01', { sim: 'sim' }), e('2026-12-02', { esc: '1' })],
      [e('2026-12-03'), e('2026-12-01'), e('2026-12-02'), e('2026-12-01')], [e('2026-11-02', { poupou: true }), e('2026-11-10', { poupou: true })],
      [e('2027-01-01'), e('2026-12-08'), { day: '2026-12-01', sim: false, esc: 0, extra: 1 }]];
    for (const v of cases) expect(server.clampDiaAtipico(v, NOW), JSON.stringify(v)?.slice(0, 80)).toEqual(sanitizeDiaAtipico(v, NOW));
  });
});
