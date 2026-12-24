import { describe, it, expect } from 'vitest';
import { riftSuspeito, bumpRiftLayers, readRiftLastro, RIFT_MAX_LAYERS_PER_DAY as TETO } from './_dayCounters.js';

describe('Rift: conta suspeita (teto diário continua 60)', () => {
  it('3+ dias no teto entre os últimos 7 = suspeito', () => {
    expect(riftSuspeito({ '2026-10-20': TETO, '2026-10-22': TETO, '2026-10-26': TETO })).toBe(true);
    expect(riftSuspeito({ '2026-10-20': TETO, '2026-10-22': TETO, '2026-10-26': TETO - 1 })).toBe(false);
    expect(riftSuspeito({ '2026-10-01': TETO, '2026-10-02': TETO, '2026-10-20': TETO })).toBe(false); // fora da janela de 7 dias
    expect(riftSuspeito({})).toBe(false);
  });
  it('o lastro guarda só os 7 dias mais recentes e o teto segue 60', async () => {
    const m = new Map();
    const store = { get: async (k) => m.get(k) ?? null, put: async (k, v) => m.set(k, v) };
    let antes;
    for (let d = 1; d <= 9; d++) {
      const depois = { day: `2026-10-${String(d).padStart(2, '0')}`, layers: 100 };
      await bumpRiftLayers(store, 'a'.repeat(32), antes, depois, Date.UTC(2026, 9, d, 12));
      antes = depois;
    }
    const l = await readRiftLastro(store, 'a'.repeat(32), Date.UTC(2026, 9, 9));
    expect(Object.keys(l.days)).toHaveLength(7);
    expect(Object.values(l.days).every((n) => n === 60)).toBe(true);
    expect(riftSuspeito(l.days)).toBe(true);
  });
});
