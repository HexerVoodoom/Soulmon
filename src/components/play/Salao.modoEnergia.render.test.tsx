// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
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

  it('sem energia, a frase calma aparece e o jogo NÃO abre nem abre o modal de compra', () => {
    let aberto = 0;
    const r = render(<SalaoSheet language="pt-BR" onStart={() => { aberto++; }} funStatus={st({ canPlay: false })} refused />);
    expect(r.container.querySelector('[data-salao-no-energy]')?.textContent).toContain('Sem energia');
    expect(document.querySelector('[data-ticket-buy-modal]')).toBeNull();
    expect(aberto).toBe(0);
  });
});
