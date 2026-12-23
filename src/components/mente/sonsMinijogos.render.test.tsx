// @vitest-environment jsdom
/**
 * Os sons dos minijogos (dono, 23/12/2026, "Tudo A"; docs/SOM.md §18): cada evento chama o som certo UMA vez. Match 3 tem teste próprio
 * (`Match3Game.sons.render.test.tsx`). Aqui: Picross, Trilha, Colcha, Troca, Selo, Eco, Bolhas, Dino e Pedra-papel-tesoura.
 */
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { ZipGame } from './ZipGame';
import { PatchesGame } from './PatchesGame';
import { PicrossGame } from './PicrossGame';
import { TrocaGame } from './TrocaGame';
import { SeloGame } from './SeloGame';
import { EcoGame } from './EcoGame';
import { BolhasGame } from './BolhasGame';
import { DinoGame } from '../DinoGame';
import { RPSGame } from '../RPSGame';
import { zipForLevel, seededRng } from '../../utils/mente/zip';
import { patchesForLevel } from '../../utils/mente/patches';
import { dailyPattern } from '../../utils/mente/picross';
import { seloForLevel } from '../../utils/mente/selo';
import { ECO_START_LENGTH, playbackIntervalMs } from '../../utils/mente/eco';
import { sideFor, type TrocaRule } from '../../utils/mente/troca';
import * as som from '../../utils/sounds';

vi.mock('../../utils/sounds', async importOriginal => {
  const real = await importOriginal<typeof import('../../utils/sounds')>();
  return Object.fromEntries(Object.entries(real).map(([k, v]) => [k, k.startsWith('play') || k === 'prepararSonsDoJogo' ? vi.fn() : v]));
});

const base = { evolutionStage: 'rookie', onExit: () => {}, onEarnPoints: () => {} };
const n = (f: () => void) => vi.mocked(f as (...a: unknown[]) => void).mock.calls.length;
const pointAt = (el: Element | null) => { (document as unknown as { elementFromPoint: () => Element | null }).elementFromPoint = () => el; };

beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('Picross', () => {
  const todayKey = '2026-12-23';
  it('toque marca (1) e o segundo toque desmarca (1); carrega os sons da Mente ao montar', () => {
    renderWithCss(<PicrossGame {...base} language="pt-BR" todayKey={todayKey} />);
    expect(som.prepararSonsDoJogo).toHaveBeenCalledWith('mente');
    const c = () => document.querySelector('[data-cell="0-0"]') as HTMLElement;
    fireEvent.click(c());
    expect([n(som.playMenteMarcar), n(som.playMenteDesmarcar)]).toEqual([1, 0]);
    fireEvent.click(c());
    expect([n(som.playMenteMarcar), n(som.playMenteDesmarcar)]).toEqual([1, 1]);
  });
  it('fechar o desenho toca só o "resolvido" no último toque (marcar nos outros)', () => {
    renderWithCss(<PicrossGame {...base} language="en-US" todayKey={todayKey} />);
    const cheias: string[] = [];
    dailyPattern(todayKey).rows.forEach((row, r) => Array.from(row).forEach((ch, c) => { if (ch === '#') cheias.push(`${r}-${c}`); }));
    cheias.forEach(k => fireEvent.click(document.querySelector(`[data-cell="${k}"]`)!));
    expect(n(som.playMenteResolvido)).toBe(1);
    expect(n(som.playMenteMarcar)).toBe(cheias.length - 1);
    expect(n(som.playMenteErrada)).toBe(0);
  });
});

describe('Trilha (Zip)', () => {
  it('cada casa do caminho marca; a última fecha com o "resolvido"; casa fora de vez é a jogada errada (1 vez)', () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRng(42));
    const puzzle = zipForLevel(1, seededRng(42));
    const { container } = renderWithCss(<ZipGame {...base} language="en-US" />);
    const grid = container.querySelector('[data-zip-grid]')!;
    puzzle.solution.forEach(c => { pointAt(container.querySelector(`[data-zip-cell="${c}"]`)); fireEvent.pointerDown(grid); });
    expect(n(som.playMenteResolvido)).toBe(1);
    expect(n(som.playMenteMarcar)).toBe(puzzle.solution.length - 1);
    expect(n(som.playMenteErrada)).toBe(0);
  });
  it('número fora de ordem: "errada" 1×; voltar a uma casa do caminho: "desmarcar" 1×', () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRng(7));
    const puzzle = zipForLevel(1, seededRng(7));
    const { container } = renderWithCss(<ZipGame {...base} language="pt-BR" />);
    const grid = container.querySelector('[data-zip-grid]')!;
    pointAt(container.querySelector(`[data-zip-cell="${puzzle.numbers[1]}"]`));
    fireEvent.pointerDown(grid);
    expect([n(som.playMenteErrada), n(som.playMenteMarcar)]).toEqual([1, 0]);
    puzzle.solution.slice(0, 3).forEach(c => { pointAt(container.querySelector(`[data-zip-cell="${c}"]`)); fireEvent.pointerDown(grid); });
    expect(n(som.playMenteMarcar)).toBe(3);
    pointAt(container.querySelector(`[data-zip-cell="${puzzle.solution[0]}"]`));
    fireEvent.pointerDown(grid);
    expect(n(som.playMenteDesmarcar)).toBe(1);
  });
});

describe('Colcha (Patches)', () => {
  it('cada retângulo marca; o que fecha a colcha toca só o "resolvido"; tocar num retângulo o desfaz (desmarcar)', () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRng(99));
    const puzzle = patchesForLevel(1, seededRng(99));
    const { container } = renderWithCss(<PatchesGame {...base} language="en-US" />);
    const grid = container.querySelector('[data-patches-grid]')!;
    const cellEl = (c: number) => container.querySelector(`[data-patch-cell="${c}"]`)!;
    for (const rc of puzzle.solution) {
      pointAt(cellEl(rc.r * puzzle.size + rc.c));
      fireEvent.pointerDown(grid);
      pointAt(cellEl((rc.r + rc.h - 1) * puzzle.size + rc.c + rc.w - 1));
      fireEvent.pointerMove(grid);
      fireEvent.pointerUp(grid);
    }
    expect(n(som.playMenteResolvido)).toBe(1);
    expect(n(som.playMenteMarcar)).toBe(puzzle.solution.length - 1);
    expect(n(som.playMenteDesmarcar)).toBe(0);
  });
  it('um toque numa casa vazia põe 1×1 (marcar); o toque de novo nela desfaz (desmarcar)', () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRng(99));
    const { container } = renderWithCss(<PatchesGame {...base} language="pt-BR" />);
    const grid = container.querySelector('[data-patches-grid]')!;
    const toque = () => { pointAt(container.querySelector('[data-patch-cell="0"]')); fireEvent.pointerDown(grid); fireEvent.pointerUp(grid); };
    toque();
    expect([n(som.playMenteMarcar), n(som.playMenteDesmarcar)]).toEqual([1, 0]);
    toque();
    expect([n(som.playMenteMarcar), n(som.playMenteDesmarcar)]).toEqual([1, 1]);
  });
});

describe('Troca de regra', () => {
  const separar = (certo: boolean) => {
    const card = document.querySelector('[data-troca-card]') as HTMLElement;
    const rule = document.querySelector('[data-troca-rule]')!.getAttribute('data-troca-rule') as TrocaRule;
    const side = sideFor({ forma: card.dataset.forma as 'young' | 'grown', lugar: card.dataset.lugar as 'sky' | 'cave' }, rule);
    fireEvent.click(document.querySelector(`[data-troca-side="${certo ? side : (side === 'left' ? 'right' : 'left')}"]`)!);
  };
  it('errar a carta é a jogada errada (1×); acertar não tem som', () => {
    renderWithCss(<TrocaGame {...base} language="pt-BR" />);
    separar(true); separar(true);
    expect(n(som.playMenteErrada)).toBe(0);
    separar(false);
    expect(n(som.playMenteErrada)).toBe(1);
  });
});

describe('Selo', () => {
  it('escolher o selo certo resolve (1×); o errado é a jogada errada (1×)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const certo = seloForLevel(1, () => 0.1).answer;
    const a = renderWithCss(<SeloGame {...base} language="en-US" />);
    fireEvent.click(a.container.querySelector('[data-selo-start]')!);
    fireEvent.click(a.container.querySelector(`[data-selo-option="${certo}"]`)!);
    expect([n(som.playMenteResolvido), n(som.playMenteErrada)]).toEqual([1, 0]);
    a.unmount();
    const b = renderWithCss(<SeloGame {...base} language="en-US" />);
    fireEvent.click(b.container.querySelector('[data-selo-start]')!);
    fireEvent.click(b.container.querySelector(`[data-selo-option="${(certo + 1) % 6}"]`)!);
    expect([n(som.playMenteResolvido), n(som.playMenteErrada)]).toEqual([1, 1]);
  });
});

describe('Eco', () => {
  it('canta a sequência (uma nota por pedra) e cada toque do jogador soa a nota da pedra', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.1); // toda pedra = 0 (a 1ª nota)
    const { container } = renderWithCss(<EcoGame {...base} language="en-US" />);
    fireEvent.click(container.querySelector('[data-eco-start]')!);
    act(() => { vi.advanceTimersByTime(500 + ECO_START_LENGTH * playbackIntervalMs(ECO_START_LENGTH) + 50); });
    expect(n(som.playMenteEco1)).toBe(ECO_START_LENGTH);
    for (const f of [som.playMenteEco2, som.playMenteEco3, som.playMenteEco4]) expect(n(f)).toBe(0);
    fireEvent.click(container.querySelector('[data-eco-stone="0"]')!);
    expect(n(som.playMenteEco1)).toBe(ECO_START_LENGTH + 1);
    fireEvent.click(container.querySelector('[data-eco-stone="2"]')!);
    expect(n(som.playMenteEco3)).toBe(1);
  });
});

describe('Bolhas', () => {
  it('estourar um sonho soa 1× por sonho; estourar um fiapo é mudo', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // sempre sonho
    const { container } = renderWithCss(<BolhasGame {...base} language="en-US" mode="foco" />);
    fireEvent.click(container.querySelector('[data-bolhas-start]')!);
    let estourou = 0;
    while (estourou < 3) {
      act(() => { vi.advanceTimersByTime(1000); });
      container.querySelectorAll<HTMLButtonElement>('[data-bolha="dream"]').forEach(b => { fireEvent.click(b); estourou++; });
    }
    expect(n(som.playMenteBolha)).toBe(estourou);
  });
});

describe('Bolhas calmas (Refúgio)', () => {
  it('o modo calma segue mudo (silêncio protegido, C-10)', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const { container } = renderWithCss(<BolhasGame {...base} language="pt-BR" mode="calma" />);
    let estourou = 0;
    while (estourou < 3) {
      act(() => { vi.advanceTimersByTime(1000); });
      container.querySelectorAll<HTMLButtonElement>('[data-bolha]').forEach(b => { fireEvent.click(b); estourou++; });
    }
    expect(n(som.playMenteBolha)).toBe(0);
  });
});

describe('Dino', () => {
  it('o pulo soa 1× ao pular (corrida em andamento); fora da corrida a tecla é muda', () => {
    // jsdom não tem canvas: um contexto que aceita qualquer desenho
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({}, { get: () => () => ({ width: 0 }), set: () => true }) as unknown as CanvasRenderingContext2D);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    const { container } = renderWithCss(<DinoGame {...base} onScore={() => {}} language="en-US" />);
    expect(som.prepararSonsDoJogo).toHaveBeenCalledWith('dino');
    fireEvent.keyDown(window, { code: 'Space' });
    expect(n(som.playDinoPulo)).toBe(0);
    fireEvent.click(container.querySelector('[data-dino-start="1"]')!);
    fireEvent.keyDown(window, { code: 'Space' });
    expect(n(som.playDinoPulo)).toBe(1);
  });
});

describe('Pedra, papel, tesoura', () => {
  const jogar = async (mao: string) => { fireEvent.click(document.querySelector(`[aria-label="${mao}"]`)!); await act(async () => { await vi.advanceTimersByTimeAsync(700); }); };
  it('cada escolha soa 1×; vencer a partida toca a vitória 1× (e nada de derrota)', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // o bicho joga sempre Power
    renderWithCss(<RPSGame {...base} language="en-US" />);
    fireEvent.click(document.querySelector('[data-rps-start="1"]')!);
    await jogar('Benevolence'); // Benevolence vence Power
    expect(n(som.playPptEscolha)).toBe(1);
    await jogar('Benevolence'); await jogar('Benevolence');
    expect([n(som.playPptEscolha), n(som.playPptVitoria), n(som.playPptDerrota)]).toEqual([3, 1, 0]);
  });
  it('perder a partida toca a derrota 1× (e empate é mudo)', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    renderWithCss(<RPSGame {...base} language="en-US" />);
    fireEvent.click(document.querySelector('[data-rps-start="1"]')!);
    await jogar('Power'); // empate
    expect([n(som.playPptVitoria), n(som.playPptDerrota)]).toEqual([0, 0]);
    await jogar('Harmony'); await jogar('Harmony'); await jogar('Harmony'); // Power vence Harmony
    expect([n(som.playPptVitoria), n(som.playPptDerrota)]).toEqual([0, 1]);
  });
});
