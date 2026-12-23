import { describe, it, expect, vi } from 'vitest';
import * as som from './sounds';

vi.mock('./sounds', () => Object.fromEntries(['Comb3', 'Comb4', 'Comb5', 'CascataX2', 'CascataX3', 'CascataX4', 'CascataX5', 'EspecialCriada', 'EspecialExplode', 'GemasCaindo', 'TurnoExtra'].map(n => ['playM3' + n, vi.fn()])));
import { somDoCair, somDoLimpar, tocarPasso, tocarTurnoExtra } from './match3Sons';

const tile = (sp?: 'row' | 'col' | 'both') => ({ pos: { r: 0, c: 0 }, tile: { k: 0, sp } });
const passo = (chain: number, created: ReturnType<typeof tile>[] = [], triggered = 0) =>
  ({ chain, created, triggered: Array.from({ length: triggered }, () => ({ r: 0, c: 0 })) });

describe('match3Sons: um som por passo', () => {
  it('a jogada (x1) soa pela combinação: 3, 4 (nasceu linha/coluna) ou 5 (nasceu a dupla)', () => {
    expect(somDoLimpar(passo(1))).toBe('comb3');
    expect(somDoLimpar(passo(1, [tile('row')]))).toBe('comb4');
    expect(somDoLimpar(passo(1, [tile('col')]))).toBe('comb4');
    expect(somDoLimpar(passo(1, [tile('both')]))).toBe('comb5');
  });

  it('a cascata sobe de x2 a x5 e para no x5', () => {
    expect([2, 3, 4, 5, 6, 12].map(n => somDoLimpar(passo(n)))).toEqual([
      'x2', 'x3', 'x4', 'x5', 'x5', 'x5',
    ]);
  });

  it('especial que dispara vence; nasceu especial na cascata = comb4 épico', () => {
    expect(somDoLimpar(passo(1, [], 1))).toBe('explode');
    expect(somDoLimpar(passo(3, [], 2))).toBe('explode');
    expect(somDoLimpar(passo(3, [tile('row')]))).toBe('comb4');
  });

  it('ao cair, só a jogada soa (criada ou gemas caindo); a cascata não repete', () => {
    expect(somDoCair(passo(1))).toBe('caindo');
    expect(somDoCair(passo(1, [tile('row')]))).toBe('criada');
    expect(somDoCair(passo(2))).toBeNull();
    expect(somDoCair(passo(5, [tile('both')]))).toBeNull();
  });

  it('cada nome toca o som certo, 1×, e nenhum outro (o turno extra tem ponto próprio)', () => {
    const pares: Array<[Parameters<typeof tocarPasso>[0], () => void]> = [
      ['comb3', som.playM3Comb3], ['comb4', som.playM3Comb4], ['comb5', som.playM3Comb5], ['x2', som.playM3CascataX2], ['x3', som.playM3CascataX3],
      ['x4', som.playM3CascataX4], ['x5', som.playM3CascataX5], ['criada', som.playM3EspecialCriada], ['explode', som.playM3EspecialExplode], ['caindo', som.playM3GemasCaindo],
    ];
    for (const [nome, fn] of pares) {
      vi.clearAllMocks();
      tocarPasso(nome);
      expect(vi.mocked(fn)).toHaveBeenCalledTimes(1);
      expect(pares.filter(([, f]) => vi.mocked(f).mock.calls.length > 0)).toHaveLength(1);
    }
    vi.clearAllMocks();
    tocarTurnoExtra();
    expect(vi.mocked(som.playM3TurnoExtra)).toHaveBeenCalledTimes(1);
  });
});
