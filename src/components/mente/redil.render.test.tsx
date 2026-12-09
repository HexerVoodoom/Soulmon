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
    const cells = Array<import('../../utils/mente/redil').RedilCell>(25).fill('active');
    const wild = 12;
    return { w: 5, h: 5, cells, blocks: m.neighbors(5, 5, wild).slice(1), wild };
  };
  return { ...m, redilForLevel: () => quase(), __quase: quase };
});
// A arte real existe no repo: os testes do desenho SVG (fallback) desligam a arte; o teste "arte real" a liga.
const art = vi.hoisted(() => ({ on: false }));
vi.mock('./huntTileArt', async (orig) => {
  const m = await orig<typeof import('./huntTileArt')>();
  return { ...m, huntTileArt: (t: import('./huntTileArt').HuntTile) => (art.on ? m.huntTileArt(t) : undefined) };
});
import { RedilGame } from './RedilGame';
import { isBorder, neighbors } from '../../utils/mente/redil';

const base = { evolutionStage: 'rookie', language: 'pt-BR' as const };
const cell = (c: HTMLElement, i: number) => c.querySelector<HTMLButtonElement>(`[data-redil-cell="${i}"]`)!;
const GOLD = 'rgba(255,205,90,1)';
const hasGold = (el: Element) => [...el.querySelectorAll('polygon')].some(p => p.getAttribute('stroke') === GOLD);

afterEach(() => { vi.restoreAllMocks(); art.on = false; });

describe('RedilGame', () => {
  it('toda borda passável (ativa) tem stroke dourado; o interior não', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    for (let i = 0; i < 25; i++) {
      expect(hasGold(cell(container, i))).toBe(isBorder(5, 5, i));
    }
  });

  it('o bloqueio do jogador escurece e ganha o cabo de cobre; a casa deixa de ser aberta', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const alvo = neighbors(5, 5, 12)[0];
    const fill = () => cell(container, alvo).querySelector('polygon')!.getAttribute('fill');
    const antes = fill();
    expect(cell(container, alvo).querySelector('[data-redil-cable]')).toBeNull();
    fireEvent.click(cell(container, alvo));
    expect(cell(container, alvo).hasAttribute('data-redil-blocked')).toBe(true);
    expect(fill()).not.toBe(antes);
    expect(cell(container, alvo).querySelector('[data-redil-cable]')).not.toBeNull(); // H4/D: o bloqueio do jogador se distingue do inativo fixo
    expect(cell(container, alvo).disabled).toBe(true);
  });

  it('H4: ativa, inativa, superativa e buraco têm visuais distintos; só a superativa brilha; superativa e buraco não são tocáveis', async () => {
    const m = await import('../../utils/mente/redil');
    const cells = Array<import('../../utils/mente/redil').RedilCell>(25).fill('active');
    cells[6] = 'inactive'; cells[7] = 'super'; cells[8] = 'hole';
    const spy = vi.spyOn(m, 'redilForLevel').mockReturnValue({ w: 5, h: 5, cells, blocks: [], wild: 12 });
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const poly = (i: number) => cell(container, i).querySelector('polygon')!;
    const fills = [11, 6, 7, 8].map(i => poly(i).getAttribute('fill'));
    expect(new Set(fills).size).toBe(4);
    expect(poly(7).getAttribute('style') ?? '').toContain('drop-shadow');
    for (const i of [11, 6, 8]) expect(poly(i).getAttribute('style') ?? '').not.toContain('drop-shadow');
    expect(cell(container, 7).disabled).toBe(true);
    expect(cell(container, 8).disabled).toBe(true);
    expect(cell(container, 6).disabled).toBe(true);
    expect(cell(container, 11).disabled).toBe(false);
    spy.mockRestore();
  });

  it('arte real: cada casa desenha as imagens dos tiles, o bloqueio soma a marca e só a borda passável ganha o contorno dourado', () => {
    art.on = true;
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    // sem a arte da saída, só a borda passável leva o contorno dourado (SVG fino); o resto é imagem pura
    expect(container.querySelectorAll('[data-redil-board] svg').length).toBe(16 - 0);
    for (let i = 0; i < 25; i++) expect(cell(container, i).querySelectorAll('svg').length).toBe(isBorder(5, 5, i) ? 1 : 0);
    const alvo = neighbors(5, 5, 12)[0];
    expect(cell(container, alvo).querySelectorAll('img')).toHaveLength(0 + 1);
    fireEvent.click(cell(container, alvo));
    expect(cell(container, alvo).querySelectorAll('img')).toHaveLength(2); // inativo + bloqueio
    for (let i = 0; i < 25; i++) expect(cell(container, i).querySelector('img')!.getAttribute('src')).toMatch(/tile-/);
  });

  it('D-108: com a arte real o buraco é casa SEM tile (nenhuma imagem) e a tela final não desenha o tabuleiro', async () => {
    art.on = true;
    const m = await import('../../utils/mente/redil');
    const cells = Array<import('../../utils/mente/redil').RedilCell>(25).fill('active');
    cells[8] = 'hole';
    const spy = vi.spyOn(m, 'redilForLevel').mockReturnValue({ w: 5, h: 5, cells, blocks: [], wild: 12 });
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    expect(cell(container, 8).querySelectorAll('img')).toHaveLength(0);
    expect(cell(container, 7).querySelectorAll('img')).toHaveLength(1);
    spy.mockRestore();
  });

  it('D-108b: os pés do sprite caem sobre a face do tile (centro a 44% da altura + 15%), horizontalmente centrado', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const c = cell(container, 12);
    const cw = parseFloat(c.style.width), tf = parseFloat(c.style.height);
    const sprite = container.querySelector<HTMLImageElement>('div[aria-hidden="true"] img')!;
    const size = parseFloat(sprite.style.width);
    expect(parseFloat(sprite.style.top) + 0.9 * size).toBeCloseTo(tf * 0.59, -1);
    expect(parseFloat(sprite.style.left) + size / 2).toBeCloseTo(cw / 2, -1);
  });

  it('H8: o sprite do selvagem tem ~1,6x a largura da casa', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const cw = parseFloat(cell(container, 12).style.width);
    const sprite = container.querySelector<HTMLImageElement>('div[aria-hidden="true"] img')!;
    expect(parseFloat(sprite.style.width) / cw).toBeGreaterThan(1.5);
    expect(parseFloat(sprite.style.width) / cw).toBeLessThan(1.7);
  });

  it('H9: a tela de resultado soma os bloqueios da sessão inteira, não só do último campo', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const doc = container.ownerDocument;
    fireEvent.click(cell(container, neighbors(5, 5, 12)[0])); // campo 1: 6 bloqueios no total, captura
    act(() => { fireEvent.click(doc.querySelector('[data-redil-next]')!); });
    fireEvent.click(cell(container, 0)); fireEvent.click(cell(container, 24)); // campo 2: 7, foge
    fireEvent.click(doc.querySelector('[data-redil-to-result]')!);
    const linha = [...doc.querySelectorAll('[data-redil-end] div')].find(d => d.textContent?.startsWith('Bloqueios'))!;
    expect(linha.textContent).toBe('Bloqueios13') // o campo do mock já nasce com 5 bloqueios: (5+1) + (5+2); só o último daria 7;
  });

  it('D-108: a tela final mostra o placar "capturou X de Y" e um Soulmon saltando por captura', () => {
    const { container } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    const doc = container.ownerDocument;
    fireEvent.click(cell(container, neighbors(5, 5, 12)[0])); // captura 1
    act(() => { fireEvent.click(doc.querySelector('[data-redil-next]')!); });
    fireEvent.click(cell(container, 0)); fireEvent.click(cell(container, 24)); // foge no campo 2
    fireEvent.click(doc.querySelector('[data-redil-to-result]')!);
    expect(doc.querySelector('[data-redil-score]')!.textContent).toBe('Você capturou 1 de 2');
    const saltadores = doc.querySelectorAll<HTMLImageElement>('[data-redil-leaper]');
    expect(saltadores).toHaveLength(1);
    expect(saltadores[0].style.animation).toContain('redil-leap');
  });

  it('H7: a ajuda explica que prender = sem caminho até a borda, mesmo com casas livres', async () => {
    const { container, getByLabelText } = renderWithCss(<RedilGame {...base} onEarnPoints={vi.fn()} onExit={vi.fn()} />);
    fireEvent.click(getByLabelText('Como se joga'));
    expect(container.ownerDocument.body.textContent).toContain('NENHUM caminho até a borda dourada');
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
