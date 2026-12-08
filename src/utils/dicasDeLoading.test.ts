import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { DICAS, proximaDica } from './dicasDeLoading';
import { BUILDING_PLACE } from './buildingNames';
import { FOCUS_PLAN_DAILY_CAP } from './focusExpedition';

describe('dicas de loading', () => {
  it('ids únicos, PT e EN curtas', () => {
    expect(DICAS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(DICAS.map(d => d.id)).size).toBe(DICAS.length);
    for (const d of DICAS) for (const s of [d.pt, d.en]) {
      expect(s.length, d.id).toBeGreaterThan(20);
      expect(s.length, d.id).toBeLessThanOrEqual(130);
    }
  });

  it.each(DICAS.map(d => [d.id, d] as const))('%s: a prova existe no código e o prédio citado é real', (_id, d) => {
    expect(readFileSync(d.prova.arquivo, 'utf8'), d.prova.arquivo).toContain(d.prova.trecho);
    if (d.predio) expect(d.pt).toContain(BUILDING_PLACE[d.predio].pt);
  });

  it('cada número da dica está no trecho de prova (nada inventado)', () => {
    for (const d of DICAS) for (const n of d.pt.match(/\d+/g) ?? []) {
      expect(d.prova.trecho, `${d.id}: ${n}`).toContain(n);
    }
    expect(FOCUS_PLAN_DAILY_CAP).toBe(2);
  });

  it('proximaDica passa por todas antes de repetir', () => {
    const vistas = new Set(Array.from({ length: DICAS.length }, () => proximaDica().id));
    expect(vistas.size).toBe(DICAS.length);
  });
});
