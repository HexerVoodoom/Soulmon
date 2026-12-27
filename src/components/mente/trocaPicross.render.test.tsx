// @vitest-environment jsdom
/**
 * TROCA DE REGRA e PICROSS DA MALHA montados de verdade: o jogo roda até o fim
 * pela interface e paga UMA vez pelo funil `onEarnPoints`. E as regras de copy
 * do contrato (`mente/types.ts`): mudo, sem "errou", sem promessa cognitiva.
 */
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderWithCss } from '../../test/renderEnv';
import { TrocaGame } from './TrocaGame';
import { PicrossGame } from './PicrossGame';
import { TROCA_DECK_SIZE, sideFor, trocaBits, type TrocaRule } from '../../utils/mente/troca';
import { dailyPattern, picrossBits } from '../../utils/mente/picross';
import { PICROSS_PATTERNS } from '../../utils/mente/picrossPatterns';

const base = { evolutionStage: 'rookie', onExit: () => {} };

function sortCurrent(right: boolean) {
  const card = document.querySelector('[data-troca-card]') as HTMLElement;
  const rule = document.querySelector('[data-troca-rule]')!.getAttribute('data-troca-rule') as TrocaRule;
  const c = { forma: card.dataset.forma as 'young' | 'grown', lugar: card.dataset.lugar as 'sky' | 'cave' };
  const side = sideFor(c, rule);
  const pick = right ? side : (side === 'left' ? 'right' : 'left');
  fireEvent.click(document.querySelector(`[data-troca-side="${pick}"]`)!);
}

describe('TrocaGame', () => {
  it('separar as 30 cartas certo termina a rodada e paga uma vez', () => {
    const onEarn = vi.fn();
    renderWithCss(<TrocaGame {...base} language="en-US" onEarnPoints={onEarn} />);
    expect(screen.getByText(/Rule:/)).toBeTruthy();
    for (let i = 0; i < TROCA_DECK_SIZE; i++) sortCurrent(true);
    expect(screen.getByText(`You sorted ${TROCA_DECK_SIZE}`)).toBeTruthy();
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(trocaBits(TROCA_DECK_SIZE));
  });

  it('a regra troca durante a rodada e a pista muda', () => {
    renderWithCss(<TrocaGame {...base} language="pt-BR" onEarnPoints={() => {}} />);
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      seen.add(document.querySelector('[data-troca-rule]')!.getAttribute('data-troca-rule')!);
      sortCurrent(true);
    }
    expect(seen.size).toBe(2);
  });

  it('separar errado não diz "errou": a carta volta e a próxima vem', async () => {
    renderWithCss(<TrocaGame {...base} language="pt-BR" onEarnPoints={() => {}} />);
    const first = document.querySelector('[data-troca-card]')!.getAttribute('data-troca-card');
    sortCurrent(false);
    expect(document.body.textContent).not.toMatch(/errou|errado|wrong/i);
    await waitFor(() => {
      expect(document.querySelector('[data-troca-card]')!.getAttribute('data-troca-card')).not.toBe(first);
    });
  });

  it('botões de lado têm alvo ≥ 44', () => {
    renderWithCss(<TrocaGame {...base} language="en-US" onEarnPoints={() => {}} />);
    for (const side of ['left', 'right']) {
      const b = document.querySelector(`[data-troca-side="${side}"]`) as HTMLElement;
      expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    }
  });
});

function solve(rows: readonly string[]) {
  rows.forEach((row, r) => Array.from(row).forEach((ch, c) => {
    if (ch === '#') fireEvent.click(document.querySelector(`[data-cell="${r}-${c}"]`)!);
  }));
}

describe('PicrossGame', () => {
  const todayKey = '2026-09-30';

  beforeEach(() => localStorage.clear());

  it('resolver o desenho do dia revela o nome e paga tamanho + bônus uma vez', () => {
    const onEarn = vi.fn();
    renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={onEarn} todayKey={todayKey} />);
    const p = dailyPattern(todayKey);
    solve(p.rows);
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(picrossBits(p.rows.length, true));
    expect(screen.getByRole('status').textContent).toBe(`You revealed: ${p.nameEn}`);
  });

  it('arrastar o dedo pinta várias casas com o valor da primeira e o clique seguinte não desfaz (QA L06-08)', () => {
    renderWithCss(<PicrossGame {...base} language="pt-BR" onEarnPoints={() => {}} todayKey={todayKey} />);
    const cell = (r: number, c: number) => document.querySelector(`[data-cell="${r}-${c}"]`) as HTMLElement;
    const grid = document.querySelector('[role="group"]') as HTMLElement;
    const sobre = (r: number, c: number) => { document.elementFromPoint = (() => cell(r, c)) as typeof document.elementFromPoint; };
    fireEvent.pointerDown(cell(0, 0));
    sobre(0, 1); fireEvent.pointerMove(grid, { clientX: 1, clientY: 1 });
    sobre(0, 2); fireEvent.pointerMove(grid, { clientX: 2, clientY: 1 });
    fireEvent.pointerUp(grid);
    fireEvent.click(cell(0, 2)); // o clique que o navegador dispara depois do arrasto: descartado
    expect(['0-0', '0-1', '0-2'].map(k => (document.querySelector(`[data-cell="${k}"]`) as HTMLElement).getAttribute('data-state'))).toEqual(['1', '1', '1']);
    // um toque simples continua sendo um toque (alterna só aquela casa)
    fireEvent.pointerDown(cell(1, 0)); fireEvent.pointerUp(grid); fireEvent.click(cell(1, 0));
    expect(cell(1, 0).getAttribute('data-state')).toBe('1');
    expect(cell(1, 1).getAttribute('data-state')).toBe('0');
    // o container não deixa o navegador roubar o gesto (era o `pointercancel` do aparelho)
    expect(grid.style.touchAction).toBe('none');
  });

  it('cada casa diz linha, coluna e estado; X e desfazer funcionam por botão', () => {
    renderWithCss(<PicrossGame {...base} language="pt-BR" onEarnPoints={() => {}} todayKey={todayKey} />);
    const cell = () => document.querySelector('[data-cell="0-0"]') as HTMLElement;
    expect(cell().getAttribute('aria-label')).toMatch(/^Linha 1, coluna 1: vazia/);
    fireEvent.click(document.querySelector('[data-picross-mode="cross"]')!);
    fireEvent.click(cell());
    expect(cell().getAttribute('aria-label')).toMatch(/marcada com X/);
    fireEvent.click(document.querySelector('[data-picross-undo]')!);
    expect(cell().getAttribute('aria-label')).toMatch(/vazia/);
  });

  it('o bônus do dia NÃO é pago de novo ao sair e reabrir o jogo no mesmo dia', () => {
    const p = dailyPattern(todayKey);
    const first = vi.fn();
    const { unmount } = renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={first} todayKey={todayKey} />);
    solve(p.rows);
    expect(first).toHaveBeenCalledWith(picrossBits(p.rows.length, true));
    unmount();
    const again = vi.fn();
    renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={again} todayKey={todayKey} />);
    solve(p.rows);
    // nem o bônus do dia NEM a base: a base também só paga na 1ª vez do dia por desenho (QA L04-02)
    expect(again).not.toHaveBeenCalled();
  });

  it('a base paga de novo no DIA SEGUINTE e o desenho de outro tamanho/ID paga no mesmo dia (QA L04-02)', () => {
    const p = dailyPattern(todayKey);
    const hoje = vi.fn();
    const a = renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={hoje} todayKey={todayKey} />);
    solve(p.rows);
    expect(hoje).toHaveBeenCalledTimes(1);
    a.unmount();
    const amanhaKey = '2026-10-01';
    const amanha = vi.fn();
    renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={amanha} todayKey={amanhaKey} />);
    const pa = dailyPattern(amanhaKey);
    solve(pa.rows);
    expect(amanha).toHaveBeenCalledTimes(1);
  });

  it('repetir o MESMO desenho na mesma visita não paga a base de novo (QA L04-02)', () => {
    const onEarn = vi.fn();
    renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={onEarn} todayKey={todayKey} />);
    const other = PICROSS_PATTERNS.find(p => p.id !== dailyPattern(todayKey).id && p.rows.length === 5)!;
    const abrirOutro = () => {
      fireEvent.click(screen.getAllByText('More')[0]);
      fireEvent.click(document.querySelector(`[data-picross-pick="${other.id}"]`)!);
    };
    abrirOutro();
    solve(other.rows);
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(picrossBits(5, false));
    abrirOutro();
    solve(other.rows);
    expect(onEarn).toHaveBeenCalledTimes(1); // a 2ª resolução do mesmo desenho não paga
  });

  it('um desenho 5×5 de "Outros" paga o valor do tamanho', () => {
    const onEarn = vi.fn();
    renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={onEarn} todayKey={todayKey} />);
    const other = PICROSS_PATTERNS.find(p => p.id !== dailyPattern(todayKey).id && p.rows.length === 5)!;
    fireEvent.click(screen.getAllByText('More')[0]);
    fireEvent.click(document.querySelector(`[data-picross-pick="${other.id}"]`)!);
    solve(other.rows);
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(picrossBits(5, false));
  });

  it('casas: 44 em 5×5/7×7, ≥30 em 10×10', () => {
    for (const size of [5, 7, 10]) {
      const p = PICROSS_PATTERNS.find(x => x.rows.length === size)!;
      const { unmount } = renderWithCss(<PicrossGame {...base} language="en-US" onEarnPoints={() => {}} todayKey={todayKey} />);
      fireEvent.click(screen.getAllByText('More')[0]);
      fireEvent.click(document.querySelector(`[data-picross-pick="${p.id}"]`)!);
      const w = parseInt((document.querySelector('[data-cell="0-0"]') as HTMLElement).style.width, 10);
      expect(w).toBeGreaterThanOrEqual(size <= 7 ? 44 : 30);
      expect(w * size).toBeLessThanOrEqual(348);
      unmount();
    }
  });
});

describe('copy e som', () => {
  const files = [
    'src/components/mente/TrocaGame.tsx',
    'src/components/mente/PicrossGame.tsx',
    'src/utils/mente/troca.ts',
    'src/utils/mente/picross.ts',
    'src/utils/mente/picrossPatterns.ts',
  ].map(f => [f, readFileSync(resolve(process.cwd(), f), 'utf8')] as const);

  it.each(files)('%s: sem áudio direto (som só pela utils/sounds, liberado em 23/12/2026) e sem vocabulário vetado', (_f, src) => {
    expect(src).not.toMatch(/audioBus|new Audio|AudioContext/);
    if (_f.includes('/utils/')) expect(src).not.toMatch(/utils\/sounds/); // a regra pura segue muda
    // O vocabulário vetado do universo é travado para TODO o fonte por
    // `src/narrativa.contract.test.ts` (e o dos caminhos por `branchRename`).
    expect(src).not.toMatch(/treina o c[ée]rebro|brain|melhora a mem[óo]ria/i);
    expect(src).not.toMatch(/faltam\s/i);
  });
});
