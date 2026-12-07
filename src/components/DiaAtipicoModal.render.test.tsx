// @vitest-environment jsdom
/** "Foi um dia atípico?" (SPEC-v5 §4.2/§5): Sim/Não, a escala como radiogroup, "Agora não" não responde, e a frase do dono. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DiaAtipicoModal } from './DiaAtipicoModal';

afterEach(cleanup);
const q = (sel: string) => document.querySelector(sel) as HTMLElement;

describe('DiaAtipicoModal', () => {
  it('Sim -> escala -> Muito satisfeito responde e mostra "ileso"', () => {
    const onAnswer = vi.fn(() => ({ poupou: false }));
    render(<DiaAtipicoModal language="pt-BR" onAnswer={onAnswer} onClose={() => {}} />);
    fireEvent.click(q('[data-atipico-sim]'));
    expect(screen.getByRole('radiogroup')).toBeTruthy();
    fireEvent.click(q('[data-atipico-responder]'));
    expect(onAnswer).not.toHaveBeenCalled(); // sem nível escolhido não responde
    fireEvent.click(q('[data-atipico-esc="2"]'));
    expect(q('[data-atipico-esc="2"]').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(q('[data-atipico-responder]'));
    expect(onAnswer).toHaveBeenCalledWith(true, 2);
    expect(document.body.textContent).toContain('will be unharmed');
  });
  it('mais ou menos com proteção poupada mostra a frase da proteção', () => {
    render(<DiaAtipicoModal language="pt-BR" onAnswer={() => ({ poupou: true })} onClose={() => {}} />);
    fireEvent.click(q('[data-atipico-nao]'));
    fireEvent.click(q('[data-atipico-esc="1"]'));
    fireEvent.click(q('[data-atipico-responder]'));
    expect(document.body.textContent).toContain("your protection won't be spent today");
  });
  it('"Agora não" fecha sem responder', () => {
    const onAnswer = vi.fn(() => ({ poupou: false }));
    const onClose = vi.fn();
    render(<DiaAtipicoModal language="pt-BR" onAnswer={onAnswer} onClose={onClose} />);
    fireEvent.click(q('[data-atipico-agora-nao]'));
    expect(onClose).toHaveBeenCalled();
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
