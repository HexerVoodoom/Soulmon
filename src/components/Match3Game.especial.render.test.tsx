// @vitest-environment jsdom
/**
 * O golpe final do Match 3 vira o especial do Soulmon (a cena da Arena). Só apresentação: a cena aparece ANTES do inimigo cair, trava o
 * toque, dura a pausa do especial e depois a rodada termina exatamente como a conta pura (placar, vida, resultado) diz.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { Match3Game, TURN_BANNER_DELAY_MS } from './Match3Game';
import { M3_SPECIAL_PAUSE_MS } from '../utils/match3Special';
import { newRound, trySwap, validMoves, type Board, type Pos, type Rng } from '../utils/match3';
import { combatScore, newCombat, playTurn, type M3Combat } from '../utils/match3Combat';
import { mulberry32 } from '../utils/combate/rng';
import { mixedElementsForSeed } from '../utils/match3Pvp';
import { DUNGEON_LINE_SPRITES } from '../utils/sprites';

const SEED = 31337;
beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: 900 }); });
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

const avancar = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const cell = (p: Pos) => document.querySelector(`[data-m3-cell="${p.r},${p.c}"]`) as HTMLButtonElement;
const hpDe = (i: number) => Number(document.querySelector(`[data-m3-enemy="${i}"]`)!.getAttribute('data-m3-hp'));
const cena = () => document.querySelector('[data-m3-special-scene]');

function previsao(n: number) {
  const { board, rng } = newRound(SEED);
  let c = newCombat(mulberry32(SEED + 99), Object.keys(DUNGEON_LINE_SPRITES), undefined, undefined, undefined, { elements: mixedElementsForSeed(SEED) });
  let b: Board = board;
  let streak = 1;
  const moves: Array<{ a: Pos; b: Pos }> = [];
  const combates: M3Combat[] = [c];
  for (let i = 0; i < n && c.outcome === 'playing'; i++) {
    const m = validMoves(b)[0];
    const r = trySwap(b, m.a, m.b, rng as Rng);
    if (!r.ok) throw new Error('inválida');
    moves.push(m);
    const ex = playTurn(c, r.steps, r.board, rng as Rng, streak);
    c = ex.state; b = ex.board; combates.push(c);
    streak = ex.extra ? streak + 1 : 1;
  }
  return { moves, combates, total: combatScore(c) };
}

describe('Elemental Fusion: o golpe final solta o especial do Soulmon', () => {
  it('a cena vem antes do inimigo cair, trava o toque, dura a pausa e a conta fecha igual à pura', async () => {
    // QA: o React avisa uma vez por processo, então o espião fica NESTE teste (o 1º do arquivo a fazer um golpe final)
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithCss(<Match3Game language="en-US" evolutionStage="rookie" petElement="fogo" onEarnPoints={() => {}} onExit={() => {}} seed={SEED} />);
    const p = previsao(300);
    const k = p.combates.findIndex(c => c.defeated > 0); // o 1º golpe que derruba alguém
    expect(k).toBeGreaterThan(0);
    for (let i = 0; i < k - 1; i++) {
      fireEvent.click(cell(p.moves[i].a)); fireEvent.click(cell(p.moves[i].b));
      await avancar(8000 + 2 * TURN_BANNER_DELAY_MS);
    }
    expect(cena()).toBeNull(); // golpes sem morte: nenhuma cena
    const vida = hpDe(1);
    expect(vida).toBeGreaterThan(0);
    const m = p.moves[k - 1];
    fireEvent.click(cell(m.a)); fireEvent.click(cell(m.b));
    let t = 0;
    while (!cena() && t < 3000) { await avancar(50); t += 50; }
    expect(cena()).not.toBeNull();
    expect(document.querySelector('[data-m3-special-scene] [data-stage-special]')!.textContent).toContain('SPECIAL!');
    expect(document.querySelectorAll('[data-m3-special-scene]').length).toBe(1);
    expect(hpDe(1)).toBe(vida); // o inimigo ainda está de pé durante a cena
    expect(document.querySelector('[data-m3-board]')!.getAttribute('aria-busy')).toBe('true'); // o tabuleiro está travado
    await avancar(M3_SPECIAL_PAUSE_MS - 100);
    expect(hpDe(1)).toBe(vida); // a pausa ainda não acabou
    for (let i = 0; i < 40; i++) await avancar(50); // passos curtos: o React renderiza a cena E o clarão do impacto juntos (um salto só os juntaria num render)
    await avancar(8000 + 2 * TURN_BANNER_DELAY_MS);
    expect(hpDe(1)).toBe(0);
    expect(cena()).toBeNull();
    // o resto da rodada: a conta pura manda (placar e resultado idênticos aos de sem a cena)
    for (let i = k; i < p.moves.length; i++) {
      fireEvent.click(cell(p.moves[i].a)); fireEvent.click(cell(p.moves[i].b));
      await avancar(8000 + 2 * TURN_BANNER_DELAY_MS + 3 * M3_SPECIAL_PAUSE_MS);
    }
    expect(document.querySelector('[data-m3-end] [data-result-final]')!.textContent).toBe(String(p.total));
    // a cena (chave = nº do golpe) e o clarão do impacto (chave = nº do impacto) coexistem: chaves iguais davam "two children with the same key"
    expect(erro.mock.calls.filter(c => String(c[0]).includes('same key'))).toEqual([]);
    erro.mockRestore();
  });
});
