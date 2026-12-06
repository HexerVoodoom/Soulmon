// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { CoachMark, type CoachMarkProps } from './CoachMark';
import { HomeCoach } from './HomeCoach';
import { HOME_COACH_STEPS } from '../../utils/homeCoach';

afterEach(() => { cleanup(); vi.useRealTimers(); document.body.innerHTML = ''; });

const base: CoachMarkProps = { npc: { speaker: 'Ambra', art: 'a.png' }, falas: ['um'], language: 'pt-BR', onPular: () => {}, onAvancar: () => {} };
const q = (s: string) => document.querySelector<HTMLElement>(s);

function alvoNaTela() {
  const b = document.createElement('button');
  b.id = 'alvo';
  document.body.appendChild(b);
  return b;
}

describe('CoachMark', () => {
  it('sem alvo: véu, balão, falas em lista e Continuar na última', () => {
    const onAvancar = vi.fn();
    render(<CoachMark {...base} falas={['um', 'dois']} onAvancar={onAvancar} />);
    expect(q('[data-coach-luva]')).toBeNull();
    expect(q('[data-coach-veu]')).not.toBeNull();
    fireEvent.click(q('[data-coach-continuar]')!);
    expect(q('[data-coach-texto]')!.textContent).toBe('dois');
    expect(onAvancar).not.toHaveBeenCalled();
    fireEvent.click(q('[data-coach-continuar]')!);
    fireEvent.click(q('[data-coach-continuar]')!);
    expect(onAvancar).toHaveBeenCalledTimes(1);
  });

  it('com alvo: mãozinha, foco no alvo, e só avança com o sinal', () => {
    const alvo = alvoNaTela();
    const onAvancar = vi.fn();
    const r = render(<CoachMark {...base} alvo="#alvo" onAvancar={onAvancar} />);
    expect(q('[data-coach-luva]')).not.toBeNull();
    expect(q('[data-coach-continuar]')).toBeNull();
    expect(document.activeElement).toBe(alvo);
    expect(onAvancar).not.toHaveBeenCalled();
    r.rerender(<CoachMark {...base} alvo="#alvo" onAvancar={onAvancar} avancou />);
    r.rerender(<CoachMark {...base} alvo="#alvo" onAvancar={onAvancar} avancou />);
    expect(onAvancar).toHaveBeenCalledTimes(1);
  });

  it('alvo ausente: depois da espera oferece Continuar (nunca trava)', () => {
    vi.useFakeTimers();
    render(<CoachMark {...base} alvo="#nao-existe" esperaMs={1000} />);
    expect(q('[data-coach-continuar]')).toBeNull();
    expect(q('[data-coach-mark]')!.dataset.bloqueia).toBe('false');
    act(() => { vi.advanceTimersByTime(1100); });
    expect(q('[data-coach-continuar]')).not.toBeNull();
  });

  it('Pular sempre à mão e Esc pula sem chegar ao diálogo de baixo', () => {
    alvoNaTela();
    const onPular = vi.fn();
    const deBaixo = vi.fn();
    document.addEventListener('keydown', deBaixo, true);
    render(<CoachMark {...base} alvo="#alvo" onPular={onPular} />);
    fireEvent.click(q('[data-coach-pular]')!);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onPular).toHaveBeenCalledTimes(2);
    expect(deBaixo).not.toHaveBeenCalled();
    document.removeEventListener('keydown', deBaixo, true);
  });

  for (const largura of [360, 375, 412]) {
    it(`todos os passos renderizam em ${largura}px com fala, Pular e luva dentro da tela`, () => {
      Object.defineProperty(window, 'innerWidth', { value: largura, configurable: true });
      for (const step of HOME_COACH_STEPS) {
        document.body.innerHTML = `
          <ul><li data-flip-key="t:meet-1"><button data-ritual-check></button></li></ul>
          <button data-cuidado="mochila"></button><button data-cuidado="banho"></button>
          <button data-ritual-add></button><button data-profile-avatar-btn></button>
          <div data-coach="help"><button data-group-toggle></button></div>`;
        const r = render(<HomeCoach state={{ step, feito: false }} language="en-US" meetTaskId="meet-1" semComida={false} onPular={() => {}} onAvancar={() => {}} />);
        expect(q('[data-coach-texto]')!.textContent!.length).toBeGreaterThan(5);
        expect(q('[data-coach-pular]')).not.toBeNull();
        const soFala = ['energy', 'later', 'welcome'].includes(step);
        expect(!!q('[data-coach-continuar]')).toBe(soFala);
        const luva = q('[data-coach-luva]');
        expect(!!luva).toBe(!soFala);
        if (luva) {
          const x = parseFloat(luva.style.left);
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x + 56).toBeLessThanOrEqual(largura);
        }
        r.unmount();
      }
    });
  }

  it('sem comida: o passo oferece Continuar depois da espera', () => {
    vi.useFakeTimers();
    document.body.innerHTML = '<button data-cuidado="mochila"></button>';
    render(<HomeCoach state={{ step: 'feed', feito: false }} language="pt-BR" meetTaskId={undefined} semComida onPular={() => {}} onAvancar={() => {}} />);
    expect(q('[data-coach-continuar]')).toBeNull();
    act(() => { vi.advanceTimersByTime(4100); });
    expect(q('[data-coach-continuar]')).not.toBeNull();
  });
});
