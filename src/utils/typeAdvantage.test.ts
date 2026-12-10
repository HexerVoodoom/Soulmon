import { describe, expect, it } from 'vitest';
import { combineAdvantage, foeWithAdvantage, pickFoeType, typeAdvantage, typeOfStage } from './typeAdvantage';
import { arenaFoeWithElement, type ArenaPlayerCfg } from './arena';
import { elementHits } from './combate/curve';

describe('D-110 vantagem por tipo', () => {
  it('ciclo Harmonia > Benevolência > Poder > Harmonia, neutro sem caminho', () => {
    expect(typeAdvantage('harmony', 'benevolence')).toBe(1);
    expect(typeAdvantage('benevolence', 'power')).toBe(1);
    expect(typeAdvantage('power', 'harmony')).toBe(1);
    expect(typeAdvantage('benevolence', 'harmony')).toBe(-1);
    expect(typeAdvantage('power', 'benevolence')).toBe(-1);
    expect(typeAdvantage('harmony', 'power')).toBe(-1);
    expect(typeAdvantage('power', 'power')).toBe(0);
    expect(typeAdvantage(null, 'power')).toBe(0);
    expect(typeAdvantage('power', undefined)).toBe(0);
    expect(typeOfStage('champion-power')).toBe('power');
    expect(typeOfStage('rookie')).toBeNull();
  });
  it('soma com o elemento e teto de +-2', () => {
    expect(combineAdvantage(1, 1)).toBe(2);
    expect(combineAdvantage(2, 1)).toBe(2);
    expect(combineAdvantage(-1, -1)).toBe(-2);
    expect(combineAdvantage(1, -1)).toBe(0);
  });
  it('sorteio do tipo do inimigo: determinístico e uniforme-ish', () => {
    expect(pickFoeType(123, 4)).toBe(pickFoeType(123, 4));
    const c = { power: 0, harmony: 0, benevolence: 0 };
    for (let i = 0; i < 900; i++) c[pickFoeType(77, i)]++;
    for (const k of Object.values(c)) expect(k).toBeGreaterThan(240);
  });
  it('Arena: tipo a favor usa elementHits(1) na vida do inimigo; sem tipo do jogador = intacto', () => {
    const f = { combatant: { level: 1, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 } } as never;
    const p = { tipo: 'harmony' } as unknown as ArenaPlayerCfg;
    expect(arenaFoeWithElement(f, p, undefined, 'benevolence').combatant.hp).toBeCloseTo(100 * elementHits(1));
    expect(arenaFoeWithElement(f, {} as ArenaPlayerCfg, undefined, 'benevolence')).toBe(f);
    expect(foeWithAdvantage(f, 0)).toBe(f);
  });
});
