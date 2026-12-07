// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { SalaoSheet } from './PlaySheets';
import type { FunTicketStatus } from '../../utils/funTickets';

const st = (o: Partial<FunTicketStatus>): (() => FunTicketStatus) => () => ({ count: 0, msLeft: 0, canBuy: false, canPlay: false, energyMode: true, ...o });
afterEach(cleanup);

describe('Salão no modo energia (S46): tickets ocultos', () => {
  it('não mostra painel, botão de comprar nem modal de compra', () => {
    const c = render(<SalaoSheet language="pt-BR" onStart={() => {}} funStatus={st({ canPlay: true })} onBuyTickets={() => true} />).container;
    expect(c.querySelector('[data-fun-tickets]')).toBeNull();
    expect(c.querySelector('[data-fun-tickets-buy]')).toBeNull();
    expect(document.querySelector('[data-ticket-buy-modal]')).toBeNull();
  });

  it('sem energia, tocar num cartão NÃO abre o jogo nem o modal de compra e a frase calma aparece', () => {
    let aberto = 0;
    const r = render(<SalaoSheet language="pt-BR" onStart={() => { aberto++; }} funStatus={st({ canPlay: false })} />);
    expect(r.container.querySelector('[data-salao-no-energy]')).toBeNull();
    fireEvent.click(r.container.querySelector('[data-game-card="dino"] button')!);
    expect(aberto).toBe(0);
    expect(r.container.querySelector('[data-salao-no-energy]')?.textContent).toContain('Sem energia');
    expect(document.querySelector('[data-ticket-buy-modal]')).toBeNull();
  });

  it('a energia volta: a frase some sozinha e o toque abre o jogo', () => {
    let pode = false; let aberto = 0;
    const funStatus = () => ({ count: 0, msLeft: 0, canBuy: false, canPlay: pode, energyMode: true }) as FunTicketStatus;
    const r = render(<SalaoSheet language="pt-BR" onStart={() => { aberto++; }} funStatus={funStatus} />);
    fireEvent.click(r.container.querySelector('[data-game-card="dino"] button')!);
    expect(r.container.querySelector('[data-salao-no-energy]')).not.toBeNull();
    pode = true;
    r.rerender(<SalaoSheet language="pt-BR" onStart={() => { aberto++; }} funStatus={funStatus} />);
    expect(r.container.querySelector('[data-salao-no-energy]')).toBeNull();
    fireEvent.click(r.container.querySelector('[data-game-card="dino"] button')!);
    expect(aberto).toBe(1);
  });
});
