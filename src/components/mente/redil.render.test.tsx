// @vitest-environment jsdom
/**
 * HUNT (id `redil`) montado de verdade: saída com stroke dourado, bloqueio aceso, movimento reduzido
 * e pagamento UMA vez (ao sair com capturas, sem perder a captura em curso).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';

vi.mock('../../utils/mente/redil', async (orig) => {
  const m = await orig<typeof import('../../utils/mente/redil')>();
  // campo 5x5 quase fechado: o selvagem (centro) só tem UMA saída a bloquear -> um toque captura
  const quase = () => {
    const cells = Array<import('../../utils/mente/redil').RedilCell>(25).fill('grass');
    const wild = 12;
    return { w: 5, h: 5, cells, blocks: m.neighbors(5, 5, wild).slice(1), wild };
  };
  return { ...m, redilForLevel: () => quase(), __quase: quase };
});
import { RedilGame } from './RedilGame';
import { isBorder, neighbors } from '../../utils/mente/redil';

const base = { evolutionStage: 'rookie', language: 'pt-BR' as const };
const cell = (c: HTMLElement, i: number) => c.querySelector<HTMLButtonElement>(`[data-redil-cell="${i}"]`)!;
const GOLD = 'rgba(255,205,90,1)';
const hasGold = (el: Element) => [...el.querySelectorAll('polygon')].some(p => p.getAttribute('stroke') === GOLD);

afterEach(() => { vi.restoreAllMocks(); });

describe('RedilGame', () => {
  it('toda borda passável (grama) tem stroke dourado; o interior não', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    for (let i = 0; i < 25; i++) {
      expect(hasGold(cell(container, i))).toBe(isBorder(5, 5, i));
    }
  });

  it('o bloqueio do jogador acende (ativado) e a casa deixa de ser aberta', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const alvo = neighbors(5, 5, 12)[0];
    const fill = () => cell(container, alvo).querySelector('polygon')!.getAttribute('fill');
    const antes = fill();
    fireEvent.click(cell(container, alvo));
    expect(cell(container, alvo).hasAttribute('data-redil-blocked')).toBe(true);
    expect(fill()).not.toBe(antes); // D-66: ativado = brilho mais claro
    expect(cell(container, alvo).disabled).toBe(true);
  });

  it('movimento reduzido: o selvagem não quica; sem a preferência, quica', () => {
    const mm = (matches: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }));
    mm(true);
    const a = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const sprite = (c: HTMLElement) => c.querySelector<HTMLImageElement>('div[aria-hidden="true"] img')!;
    expect(sprite(a.container).style.animation).toBe('none');
    a.unmount();
    mm(false);
    const b = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    expect(sprite(b.container).style.animation).toContain('redil-bounce');
    vi.unstubAllGlobals();
  });

  it('paga UMA vez ao sair, contando a captura em curso e as anteriores', () => {
    const onEarn = vi.fn(() => 4);
    const onExit = vi.fn();
    const { container, getByText } = renderWithCss(<RedilGame {...base} onEarnPoints={onEarn} onExit={onExit} />);
    const fecha = () => fireEvent.click(cell(container, neighbors(5, 5, 12)[0]));
    fecha(); // captura 1
    act(() => { fireEvent.click(container.querySelector('[data-redil-next]')!); });
    fecha(); // captura 2, ainda sem "Próximo campo"
    expect(onEarn).not.toHaveBeenCalled();
    fireEvent.click(getByText('Sair', { selector: 'button' }));
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(4);
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('D-67: prender abre o pop-up central com "você conseguiu prender" e o Próximo campo dentro dele', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    fireEvent.click(cell(container, neighbors(5, 5, 12)[0]));
    const pop = container.ownerDocument.querySelector('[data-redil-caught]')!;
    expect(pop.textContent).toContain('Você conseguiu prender');
    expect(pop.querySelector('[data-redil-next]')).not.toBeNull();
  });

  it('D-69: fuga abre "Ele fugiu"; jogar de novo reinicia sem resultado, sair mostra o resultado', () => {
    // o mock dá um campo quase fechado; bloquear outra casa deixa o selvagem ir à borda
    const onEarn = vi.fn();
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={onEarn} onExit={vi.fn()} />);
    const doc = container.ownerDocument;
    const foge = () => { fireEvent.click(cell(container, 0)); fireEvent.click(cell(container, 24)); }; // cantos: o selvagem sai pela casa aberta e chega à borda
    foge();
    expect(doc.querySelector('[data-redil-fled]')!.textContent).toContain('Ele fugiu');
    fireEvent.click(doc.querySelector('[data-redil-again]')!);
    expect(doc.querySelector('[data-redil-fled]')).toBeNull();
    expect(doc.querySelector('[data-redil-end]')).toBeNull();
    foge();
    fireEvent.click(doc.querySelector('[data-redil-to-result]')!);
    expect(doc.querySelector('[data-redil-end]')).not.toBeNull();
    expect(onEarn).not.toHaveBeenCalled();
  });

  it('D-67: enquanto o pop-up está invisível, os botões não respondem e o foco só vem quando ele aparece', () => {
    vi.useFakeTimers();
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    fireEvent.click(cell(container, neighbors(5, 5, 12)[0]));
    const doc = container.ownerDocument;
    const caixa = () => doc.querySelector<HTMLElement>('[data-redil-next]')!.parentElement!;
    expect(caixa().style.pointerEvents).toBe('none');
    expect(doc.activeElement).not.toBe(doc.querySelector('[data-redil-next]'));
    act(() => { vi.advanceTimersByTime(1100); });
    expect(caixa().style.pointerEvents).toBe('auto');
    expect(doc.activeElement).toBe(doc.querySelector('[data-redil-next]'));
    vi.useRealTimers();
  });

  it('D-69: a fuga paga as capturas na hora (antes de qualquer clique) e o pop-up mostra os Bits', () => {
    const onEarn = vi.fn(() => 2);
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={onEarn} onExit={vi.fn()} />);
    const doc = container.ownerDocument;
    fireEvent.click(cell(container, neighbors(5, 5, 12)[0])); // captura 1
    act(() => { fireEvent.click(doc.querySelector('[data-redil-next]')!); });
    fireEvent.click(cell(container, 0)); fireEvent.click(cell(container, 24)); // foge
    expect(onEarn).toHaveBeenCalledTimes(1);
    expect(onEarn).toHaveBeenCalledWith(2);
    expect(doc.querySelector('[data-redil-paid]')!.textContent).toContain('2');
    fireEvent.click(doc.querySelector('[data-redil-again]')!);
    expect(onEarn).toHaveBeenCalledTimes(1);
  });

  it('sair sem nenhuma captura não paga nada', () => {
    const onEarn = vi.fn();
    const onExit = vi.fn();
    const { getByLabelText } = renderWithCss(<RedilGame {...base} onEarnPoints={onEarn} onExit={onExit} />);
    fireEvent.click(getByLabelText('Sair'));
    expect(onExit).toHaveBeenCalledTimes(1);
    expect(onEarn).not.toHaveBeenCalled();
  });
});
