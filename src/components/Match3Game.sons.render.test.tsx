// @vitest-environment jsdom
/**
 * Os sons do Match 3 (dono, 23/12/2026, "Tudo A"; docs/SOM.md §18): cada EVENTO do tabuleiro chama o som certo UMA vez, e a cascata
 * toca um som por PASSO (nunca um por gema). Os sons são espiões: aqui se prova quem chama e quantas vezes, não o áudio.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { Match3Game, TURN_BANNER_DELAY_MS } from './Match3Game';
import { newRound, trySwap, validMoves, type Pos, type Rng } from '../utils/match3';
import { combatScore, newCombat, playTurn } from '../utils/match3Combat';
import { somDoCair, somDoLimpar, type SomDePasso } from '../utils/match3Sons';
import { mulberry32 } from '../utils/combate/rng';
import { mixedElementsForSeed } from '../utils/match3Pvp';
import { DUNGEON_LINE_SPRITES } from '../utils/sprites';
import * as som from '../utils/sounds';

vi.mock('../utils/sounds', async importOriginal => {
  const real = await importOriginal<typeof import('../utils/sounds')>();
  return Object.fromEntries(Object.entries(real).map(([k, v]) => [k, k.startsWith('play') || k === 'prepararSonsDoJogo' ? vi.fn() : v]));
});

const SEED = 31337;
const chamadas = (f: () => void) => vi.mocked(f as (...a: unknown[]) => void).mock.calls.length;
const SONS_DE_PASSO = [som.playM3Comb3, som.playM3Comb4, som.playM3Comb5, som.playM3CascataX2, som.playM3CascataX3, som.playM3CascataX4,
  som.playM3CascataX5, som.playM3EspecialCriada, som.playM3EspecialExplode, som.playM3GemasCaindo];

beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); vi.clearAllMocks(); Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: 900 }); });
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

const avancar = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const cell = (p: Pos) => document.querySelector(`[data-m3-cell="${p.r},${p.c}"]`) as HTMLButtonElement;
const montar = () => renderWithCss(<Match3Game language="en-US" evolutionStage="rookie" petElement="fogo" onEarnPoints={() => {}} onExit={() => {}} seed={SEED} />);

describe('Match 3: um som por evento', () => {
  it('carrega os sons do jogo ao montar (por jogo, nunca na abertura do app)', () => {
    montar();
    expect(som.prepararSonsDoJogo).toHaveBeenCalledWith('match3');
  });

  it('tocar numa peça seleciona (1 som); tocar de novo na mesma só desmarca (mudo)', () => {
    montar();
    const m = validMoves(newRound(SEED).board)[0];
    fireEvent.click(cell(m.a));
    expect(chamadas(som.playM3Selecionar)).toBe(1);
    fireEvent.click(cell(m.a));
    expect(chamadas(som.playM3Selecionar)).toBe(1);
  });

  it('troca sem combinação (a regra deixa as peças trocadas e passa a vez): "troca inválida" uma vez, sem "trocar" nem som de passo', async () => {
    montar();
    const { board, rng } = newRound(SEED);
    let achou: { a: Pos; b: Pos } | null = null;
    for (let r = 0; r < board.length && !achou; r++) for (let c = 0; c < board[0].length - 1 && !achou; c++) {
      const a = { r, c }; const b = { r, c: c + 1 };
      const t = trySwap(board, a, b, rng as Rng);
      if (t.ok && t.steps.length === 0) achou = { a, b };
    }
    expect(achou).not.toBeNull();
    fireEvent.click(cell(achou!.a)); fireEvent.click(cell(achou!.b));
    await avancar(500);
    expect(chamadas(som.playM3TrocaInvalida)).toBe(1);
    expect(chamadas(som.playM3Trocar)).toBe(0);
    for (const f of SONS_DE_PASSO) expect(chamadas(f)).toBe(0);
  });

  it('jogada válida: trocar 1×, um som por passo ao limpar e um ao cair (só no passo da jogada), turno extra só se a conta pura der', async () => {
    montar();
    const { board, rng } = newRound(SEED);
    const m = validMoves(board)[0];
    const res = trySwap(board, m.a, m.b, rng as Rng);
    if (!res.ok) throw new Error('inválida');
    const c0 = newCombat(mulberry32(SEED + 99), Object.keys(DUNGEON_LINE_SPRITES), undefined, undefined, undefined, { elements: mixedElementsForSeed(SEED) });
    const ex = playTurn(c0, res.steps, res.board, rng as Rng, 1);
    expect(combatScore(ex.state)).toBeGreaterThanOrEqual(0);
    // o esperado vem do mapa puro (`match3Sons.ts`), passo a passo: exatamente esses sons, exatamente essas vezes
    const SOM: Record<SomDePasso, () => void> = {
      comb3: som.playM3Comb3, comb4: som.playM3Comb4, comb5: som.playM3Comb5, x2: som.playM3CascataX2, x3: som.playM3CascataX3, x4: som.playM3CascataX4,
      x5: som.playM3CascataX5, criada: som.playM3EspecialCriada, explode: som.playM3EspecialExplode, caindo: som.playM3GemasCaindo,
    };
    const esperado = new Map<() => void, number>();
    const conta = (nome: SomDePasso | null) => { if (nome) esperado.set(SOM[nome], (esperado.get(SOM[nome]) ?? 0) + 1); };
    for (const st of res.steps) { conta(somDoLimpar(st)); conta(somDoCair(st)); }
    fireEvent.click(cell(m.a)); fireEvent.click(cell(m.b));
    await avancar(8000 + 2 * TURN_BANNER_DELAY_MS);
    expect(chamadas(som.playM3Trocar)).toBe(1);
    for (const f of SONS_DE_PASSO) expect(chamadas(f), f.name || 'som').toBe(esperado.get(f) ?? 0);
    expect(chamadas(som.playM3TurnoExtra)).toBe(ex.extra ? 1 : 0);
    expect(chamadas(som.playM3TrocaInvalida)).toBe(0);
  });

  it('o botão de dica toca a dica 1×', () => {
    const { container } = montar();
    fireEvent.click(container.querySelector('[data-m3-hint-button]')!);
    expect(chamadas(som.playM3Dica)).toBe(1);
  });
});
