// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { VescaFormaCoach } from './VescaCoach';
import { FormasAlternativasSheet } from '../evolution/FormasAlternativasSheet';

afterEach(() => { cleanup(); document.body.innerHTML = ''; });
const q = (s: string) => document.querySelector<HTMLElement>(s);
const texto = () => q('[data-coach-texto]')!.textContent;
const NO = (id: string) => `[data-testid="sm-no-${id}"] [data-soul-node]`;
const ATE_A_ARVORE = ['[data-corner-link="right"]', '[data-map-area="laboratorio"]', '[data-area-lot="evolucao"]', '[data-lab-choice-evolution]'];
const FALAS = [/Open the Map/, /This is the Laboratory/, /Now the Evolution Center/, /Tap View evolution/, /Tap the form on the tree/, /Pick one and switch/];

beforeEach(() => {
  document.body.innerHTML = `
    <button data-corner-link="right"></button><button data-map-area="laboratorio"></button><button data-area-lot="evolucao"><span data-area-lot-hit></span></button>
    <button data-lab-choice-evolution></button><div data-testid="sm-no-champion-power"><button data-soul-node></button></div>
    <button data-forma-trocar></button><button data-forma-trocar-confirmar></button>`;
});

function percorrer(seletores: string[]) {
  expect(texto()).toMatch(/has another form now/);
  fireEvent.click(q('[data-coach-continuar]')!);
  seletores.forEach((sel, n) => {
    expect(texto()).toMatch(FALAS[Math.min(n, FALAS.length - 1)]);
    expect(q('[data-coach-luva]')).not.toBeNull();
    fireEvent.click(q(sel)!);
  });
}

describe('VescaFormaCoach', () => {
  it('outra forma do mesmo nível: percorre pelos toques reais e só acaba no confirmar', () => {
    const onFim = vi.fn();
    render(<VescaFormaCoach formId="champion-power" lateral language="en-US" onFim={onFim} />);
    expect(q('[data-coach-balao]')!.getAttribute('aria-label')).toBe('Vesca');
    percorrer([...ATE_A_ARVORE, NO('champion-power'), '[data-forma-trocar]']);
    expect(onFim).not.toHaveBeenCalled();
    expect(texto()).toMatch(/Pick one and switch/);
    fireEvent.click(q('[data-forma-trocar-confirmar]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('variante de elemento do mesmo estágio: equipar já acaba (não há confirmação)', () => {
    const onFim = vi.fn();
    render(<VescaFormaCoach formId="champion-power" lateral={false} language="en-US" onFim={onFim} />);
    percorrer([...ATE_A_ARVORE, NO('champion-power'), '[data-forma-trocar]']);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('toque fora do alvo não avança; Pular encerra em qualquer passo', () => {
    const onFim = vi.fn();
    render(<VescaFormaCoach formId="champion-power" lateral language="en-US" onFim={onFim} />);
    fireEvent.click(q('[data-coach-continuar]')!);
    fireEvent.click(q('[data-map-area="laboratorio"]')!);
    expect(texto()).toMatch(/Open the Map/);
    fireEvent.click(q('[data-coach-pular]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('alvo que não aparece vira Continuar (nunca trava)', () => {
    vi.useFakeTimers();
    try {
      q('[data-corner-link="right"]')!.remove();
      const r = render(<VescaFormaCoach formId="champion-power" lateral language="en-US" onFim={() => {}} />);
      fireEvent.click(q('[data-coach-continuar]')!);
      expect(q('[data-coach-continuar]')).toBeNull();
      r.rerender(<VescaFormaCoach formId="champion-power" lateral language="en-US" onFim={() => {}} />);
      vi.advanceTimersByTime(5100);
      r.rerender(<VescaFormaCoach formId="champion-power" lateral language="en-US" onFim={() => {}} />);
      expect(q('[data-coach-continuar]')).not.toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it('a folha REAL marca só os botões que trocam (nunca a equipada)', () => {
    document.body.innerHTML = '';
    render(<FormasAlternativasSheet isPt={false} formId="champion-power" nomeDaForma="X" itens={[{ elemento: 'agua' }, { elemento: 'fogo' }]}
      formasAlt={{ 'champion-power': ['agua', 'fogo'] }} equipada="agua" onEquip={() => {}} onClose={() => {}} />);
    const b = document.querySelectorAll('[data-forma-trocar]');
    expect(b).toHaveLength(1);
    expect(b[0].closest('[data-testid="sm-forma-alt-fogo"]')).not.toBeNull();
  });
});
