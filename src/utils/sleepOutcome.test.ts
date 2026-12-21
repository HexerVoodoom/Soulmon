/** S48: sonho ou pesadelo por semente (06/12/2026). */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { DREAM_MAX, DREAM_MIN, dreamChance, goalFraction, outcomeSeed, recordOutcome, recordedOutcome, sleepOutcome, MAX_OUTCOMES } from './sleepOutcome';
import { createNightmareState } from './nightmares';

const sementes = (n: number) => Array.from({ length: n }, (_, i) => outcomeSeed(`Sat Dec ${String(i % 28 + 1).padStart(2, '0')} 2026#${i}`, `save-${i * 7919}`));
const taxa = (f: number) => sementes(10000).filter(s => sleepOutcome(s, f) === 'dream').length / 10000;

describe('p(sonho): base 50%, monótona, limitada', () => {
  it('meta pela metade = 50%; os extremos ficam dentro de [0,15, 0,85]', () => {
    expect(dreamChance(0.5)).toBeCloseTo(0.5, 10);
    expect(dreamChance(1)).toBeCloseTo(0.85, 10); // 0,9 limitado
    expect(dreamChance(0)).toBeCloseTo(0.15, 10); // 0,1 limitado
    for (const f of [-5, 0, 0.3, 0.7, 1, 9, NaN]) { const p = dreamChance(f); expect(p).toBeGreaterThanOrEqual(DREAM_MIN); expect(p).toBeLessThanOrEqual(DREAM_MAX); }
  });
  it('mais tarefas = nunca menos sonho', () => {
    let ant = 0;
    for (let f = 0; f <= 1.0001; f += 0.05) { const p = dreamChance(f); expect(p).toBeGreaterThanOrEqual(ant); ant = p; }
  });
  it('sem meta (nada cadastrado) = 50%', () => {
    expect(goalFraction(0, 0)).toBe(0.5);
    expect(goalFraction(3, 0)).toBe(0.5);
    expect(goalFraction(5, 4)).toBe(1);
    expect(goalFraction(1, 4)).toBe(0.25);
  });
});

describe('sorteio por semente', () => {
  it('determinístico: mesma noite, mesmo resultado (sem reroll ao reabrir)', () => {
    const s = outcomeSeed('Sun Dec 06 2026', 'abc');
    for (let i = 0; i < 20; i++) expect(sleepOutcome(s, 0.6)).toBe(sleepOutcome(s, 0.6));
    expect(outcomeSeed('Sun Dec 06 2026', 'abc')).toBe(s);
    expect(outcomeSeed('Sun Dec 06 2026', 'abd')).not.toBe(s);
  });
  it('distribuição: a taxa observada acompanha p em 10 mil noites', () => {
    for (const f of [0, 0.25, 0.5, 0.75, 1]) expect(Math.abs(taxa(f) - dreamChance(f))).toBeLessThan(0.03);
  });
  it('dia cheio sonha mais que dia vazio', () => {
    expect(taxa(1)).toBeGreaterThan(taxa(0) + 0.5);
  });
});

describe('gravação uma vez por noite', () => {
  it('idempotente: noite decidida devolve a MESMA referência e o resultado não troca', () => {
    const a = recordOutcome(createNightmareState(), 'd1', 'dream');
    expect(recordedOutcome(a, 'd1')).toBe('dream');
    expect(recordOutcome(a, 'd1', 'nightmare')).toBe(a);
    expect(recordedOutcome(a, 'd2')).toBeUndefined();
  });
  it('guarda só as últimas noites', () => {
    let nm = createNightmareState();
    for (let i = 0; i < 30; i++) nm = recordOutcome(nm, `d${i}`, 'dream');
    expect(nm.outcomes).toHaveLength(MAX_OUTCOMES);
    expect(recordedOutcome(nm, 'd29')).toBe('dream');
  });
});

describe('fiação no App', () => {
  const app = readFileSync('src/App.tsx', 'utf8');
  it('o portão decide por sleepOutcome e o ciclo de 6 pesadelos não conta mais', () => {
    expect(app).toMatch(/sleepOutcome\(outcomeSeed\(k, saveId\), f\)/);
    expect(app).toMatch(/if \(decidido === 'dream'\) \{ if \(!dreamDeferredRef\.current\) \{ setDreamSceneNow\(true\)/);
    expect(app).toMatch(/markNightmareFought = useCallback\(\(\) => markNightmareDay\(false\)/);
  });
});
