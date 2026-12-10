// @vitest-environment jsdom
/** Sapo e grilo no modal "Hoje" (fuse): bandeja, arrastar, tocar-e-tocar, tutorial de 1 vez, sem bandeja no mode add. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DayGoalsModal } from './DayGoalsModal';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) });
});
afterEach(() => { cleanup(); delete (document as { elementFromPoint?: unknown }).elementFromPoint; });
const CANDS = [
  { id: 'h1', name: 'Beber água', kind: 'habit' as const },
  { id: 'ag', name: 'Reunião', kind: 'task' as const },
  { id: 't1', name: 'Pagar conta', kind: 'task' as const },
];
const fuse = (over: Record<string, unknown> = {}) => ({ plan: {}, taskIds: new Set(['t1']), ...over });
const mount = (over: Record<string, unknown> = {}) => {
  const onConfirm = vi.fn();
  renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" onConfirm={onConfirm} onClose={vi.fn()} fuse={fuse()} {...over} />);
  return onConfirm;
};
const sq = (k: string) => document.querySelector(`[data-mark-square="${k}"]`) as HTMLElement;
const marcar = (n: string) => fireEvent.click(screen.getByRole('checkbox', { name: n }));
const ok = () => fireEvent.click(document.querySelector('[data-day-goals-confirm]')!);

describe('bandeja', () => {
  it('aparece no Hoje (fuse) e NÃO no mode add nem sem fuse', () => {
    mount();
    expect(document.querySelector('[data-day-marks-tray]')).toBeTruthy();
    expect(sq('frog')).toBeTruthy();
    expect(sq('cricket')).toBeTruthy();
    cleanup(); mount({ mode: 'add' });
    expect(document.querySelector('[data-day-marks-tray]')).toBeNull();
    cleanup(); mount({ fuse: undefined });
    expect(document.querySelector('[data-day-marks-tray]')).toBeNull();
  });

  it('tocar-e-tocar: pega o sapo, aplica na tarefa marcada, confirma com o id; agendada não é alvo', () => {
    const onConfirm = mount();
    marcar('Pagar conta'); marcar('Reunião');
    fireEvent.click(sq('frog'));
    expect(document.querySelector('[data-mark-apply="frog"][aria-label="Marcar como sapo: Reunião"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como sapo: Pagar conta' }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeTruthy();
    // D-39: 2x o ícone antigo (20 → 40), dentro do alvo de 44px, sem cortar
    expect(document.querySelector('[data-mark-on="frog"] [data-mark-icon]')!.getAttribute('width')).toBe('40');
    expect(screen.getByText('1/1')).toBeTruthy();
    ok();
    expect(onConfirm.mock.calls[0][2]).toEqual({ frogId: 't1' });
  });

  it('sapo OU grilos: marcar grilo tira o sapo; tocar no ícone remove', () => {
    const onConfirm = mount();
    marcar('Pagar conta'); marcar('Beber água');
    fireEvent.click(sq('frog'));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como sapo: Pagar conta' }));
    fireEvent.click(sq('frog'));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como sapo: Beber água' }));
    expect(document.querySelectorAll('[data-mark-on="frog"]')).toHaveLength(1);
    fireEvent.click(sq('cricket'));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como grilo: Beber água' }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeNull();
    fireEvent.click(sq('cricket'));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como grilo: Pagar conta' }));
    expect(screen.getByText('2/3')).toBeTruthy();
    fireEvent.click(document.querySelector('[data-day-goal="h1"] [data-mark-on="cricket"]')!);
    ok();
    expect(onConfirm.mock.calls[0][2]).toEqual({ cricketIds: ['t1'] });
  });

  it('desmarcar o item tira o ícone dele', () => {
    const onConfirm = mount();
    marcar('Pagar conta');
    fireEvent.click(sq('cricket'));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como grilo: Pagar conta' }));
    marcar('Pagar conta');
    ok();
    expect(onConfirm.mock.calls[0][2]).toEqual({});
  });

  it('arrastar: soltar sobre a tarefa marcada aplica; soltar fora remove', () => {
    const onConfirm = mount();
    marcar('Pagar conta');
    const linha = document.querySelector('[data-day-goal="t1"]') as HTMLElement;
    (document as unknown as { elementFromPoint: () => Element }).elementFromPoint = () => linha;
    const sapo = sq('frog');
    fireEvent.pointerDown(sapo, { clientX: 5, clientY: 5, pointerType: 'mouse', button: 0 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 40, clientY: 40 }));
    expect(document.querySelector('[data-mark-ghost]')).toBeTruthy();
    expect(linha.getAttribute('data-mark-over')).toBe('true');
    fireEvent(window, new MouseEvent('pointerup', { clientX: 40, clientY: 40 }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeTruthy();
    // soltar fora da lista devolve à bandeja
    (document as unknown as { elementFromPoint: () => null }).elementFromPoint = () => null;
    const icone = document.querySelector('[data-mark-on="frog"]') as HTMLElement;
    fireEvent.pointerDown(icone, { clientX: 5, clientY: 5, pointerType: 'mouse', button: 0 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 90, clientY: 90 }));
    fireEvent(window, new MouseEvent('pointerup', { clientX: 90, clientY: 90 }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeNull();
    ok();
    expect(onConfirm.mock.calls[0][2]).toEqual({});
  });

  it('toque: mexer antes de 150ms não arrasta', () => {
    mount();
    marcar('Pagar conta');
    (document as unknown as { elementFromPoint: () => Element }).elementFromPoint = () => document.querySelector('[data-day-goal="t1"]')!;
    fireEvent.pointerDown(sq('frog'), { clientX: 5, clientY: 5, pointerType: 'touch', button: 0 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 60, clientY: 60 }));
    fireEvent(window, new MouseEvent('pointerup', { clientX: 60, clientY: 60 }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeNull();
  });
});

describe('tutorial do gesto', () => {
  it('aparece na 1ª vez com tarefa; "Pular" grava a flag e some; com a flag, não volta', () => {
    const onSeen = vi.fn();
    mount({ fuse: fuse({ coach: { seen: false, onSeen } }) });
    expect(screen.getByText('Arraste o sapo para a tarefa mais difícil do dia')).toBeTruthy();
    fireEvent.click(document.querySelector('[data-gesture-coach-skip]')!);
    expect(onSeen).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
    cleanup();
    mount({ fuse: fuse({ coach: { seen: true, onSeen } }) });
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
  });
  it('D-40: no tutorial o gesto é imitável — arrastar com o dedo na hora (sem segurar) aplica o sapo e encerra', () => {
    const onSeen = vi.fn();
    mount({ fuse: fuse({ coach: { seen: false, onSeen } }) });
    marcar('Pagar conta');
    (document as unknown as { elementFromPoint: () => Element }).elementFromPoint = () => document.querySelector('[data-day-goal="t1"]')!;
    fireEvent.pointerDown(sq('frog'), { clientX: 5, clientY: 5, pointerType: 'touch', button: 0 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 60, clientY: 60 }));
    fireEvent(window, new MouseEvent('pointerup', { clientX: 60, clientY: 60 }));
    expect(document.querySelector('[data-mark-on="frog"]')).toBeTruthy();
    expect(onSeen).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
  });
  it('só um soltar VÁLIDO encerra (tocar no quadrado ou aplicar em item desmarcado não); aplicar em item marcado encerra', () => {
    const onSeen = vi.fn();
    mount({ fuse: fuse({ coach: { seen: false, onSeen } }) });
    fireEvent.click(sq('frog'));
    expect(onSeen).not.toHaveBeenCalled();
    marcar('Pagar conta');
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como sapo: Pagar conta' }));
    expect(onSeen).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
  });
  it('sem tarefa/hábito elegível não há bandeja nem tutorial; mode add nunca', () => {
    const onSeen = vi.fn();
    mount({ fuse: fuse({ coach: { seen: false, onSeen } }) });
    cleanup();
    mount({ candidates: [CANDS[1]], fuse: fuse({ taskIds: new Set(), coach: { seen: false, onSeen } }) });
    expect(document.querySelector('[data-day-marks-tray]')).toBeNull();
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
    cleanup();
    mount({ mode: 'add', fuse: fuse({ coach: { seen: false, onSeen } }) });
    expect(document.querySelector('[data-gesture-coach]')).toBeNull();
  });
});
