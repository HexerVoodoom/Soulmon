// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { installDomGlobals } from '../test/renderEnv';
import { VescaPotionOffer } from './VescaPotionOffer';

beforeEach(() => { installDomGlobals(); });
afterEach(() => cleanup());

describe('VescaPotionOffer: poção criada', () => {
  it('ao fazer, some o modalzinho e aparece a tela cheia: ícone da poção, luz, texto e OK, sem painel', () => {
    const onMake = vi.fn(() => true);
    const onDismiss = vi.fn();
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" onMake={onMake} onDismiss={onDismiss} />);
    expect(document.querySelector('[data-vesca-offer]')).not.toBeNull();
    fireEvent.click(document.querySelector('[data-vesca-make]')!);
    expect(onMake).toHaveBeenCalledWith('fogo');
    expect(document.querySelector('[data-vesca-offer]')).toBeNull();
    const tela = document.querySelector('[data-pocao-criada]')!;
    expect(tela.getAttribute('aria-modal')).toBe('true');
    expect(tela.querySelector('[data-pocao-art]')).not.toBeNull();
    expect(tela.querySelector('[data-potion-rays]')).not.toBeNull();
    expect(screen.getByText('Poção de fogo criada')).toBeTruthy();
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    const ok = tela.querySelector('[data-vesca-ok]')!;
    // §364: o OK da revelação é o CTA, com o rótulo de sempre.
    expect(ok.hasAttribute('data-cta-button')).toBe(true);
    expect(ok.textContent).toBe('OK');
    expect(document.activeElement).toBe(ok);
    fireEvent.click(ok);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
  it('em inglês: "Fire potion created"; Esc fecha', () => {
    const onDismiss = vi.fn();
    render(<VescaPotionOffer language="en-US" elementId="fogo" onMake={() => true} onDismiss={onDismiss} />);
    fireEvent.click(document.querySelector('[data-vesca-make]')!);
    expect(screen.getByText('Fire potion created')).toBeTruthy();
    act(() => { fireEvent.keyDown(document.querySelector('[data-pocao-criada]')!, { key: 'Escape' }); });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
  it('sem saldo (onMake devolve false): nada de "criada"', () => {
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" onMake={() => false} onDismiss={() => {}} />);
    fireEvent.click(document.querySelector('[data-vesca-make]')!);
    expect(document.querySelector('[data-pocao-criada]')).toBeNull();
  });
  it('D-46: par empilhado (.sm2-acoes), "Fazer a poção" em cima e "Depois" embaixo, sem o CTA do site', () => {
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" onMake={() => false} onDismiss={() => {}} />);
    const make = document.querySelector<HTMLElement>('[data-vesca-make]')!;
    const later = document.querySelector('[data-vesca-later]')!;
    expect(make.hasAttribute('data-cta-button')).toBe(false);
    expect(make.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(make.parentElement!.hasAttribute('data-cta-stack')).toBe(false);
    expect(make.parentElement!.classList.contains('sm2-acoes')).toBe(true);
  });
});

describe('VescaPotionOffer: frascos de Alma', () => {
  it('mostra quantos frascos há; com 0 destaca e oferece a compra (só ícone, x60 e diamante)', () => {
    const { rerender } = render(<VescaPotionOffer language="pt-BR" elementId="fogo" flasks={2} onBuyFlask={async () => {}} onMake={() => true} onDismiss={() => {}} />);
    expect(document.querySelector('[data-vesca-flask-count]')!.textContent).toBe('2');
    expect(document.querySelector('[data-flask-buy]')).toBeNull();
    rerender(<VescaPotionOffer language="en-US" elementId="fogo" flasks={0} onBuyFlask={async () => {}} onMake={() => true} onDismiss={() => {}} />);
    const compra = document.querySelector('[data-flask-buy]')!;
    expect(compra.textContent).toBe('x60');
    expect(compra.querySelector('[data-credit-icon]')).not.toBeNull();
    expect(compra.getAttribute('aria-label')).toBe('Buy flask (60 Diamonds)');
  });
  it('sem a prop `flasks` o modal é o de antes', () => {
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" onMake={() => true} onDismiss={() => {}} />);
    expect(document.querySelector('[data-vesca-flasks]')).toBeNull();
  });
});

describe('VescaPotionOffer: sem saldo (D-46)', () => {
  it('motivo aparece DENTRO do modal e a tela de criada não abre', () => {
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" flasks={0} onMake={() => 'Falta 1 Frasco de Alma'} onDismiss={() => {}} />);
    fireEvent.click(document.querySelector('[data-vesca-make]')!);
    const erro = document.querySelector('[data-vesca-offer] [data-vesca-erro]')!;
    expect(erro.textContent).toBe('Falta 1 Frasco de Alma');
    expect(erro.getAttribute('role')).toBe('alert');
    expect(document.querySelector('[data-pocao-criada]')).toBeNull();
  });
  it('false sem texto também avisa', () => {
    render(<VescaPotionOffer language="pt-BR" elementId="fogo" onMake={() => false} onDismiss={() => {}} />);
    fireEvent.click(document.querySelector('[data-vesca-make]')!);
    expect(document.querySelector('[data-vesca-erro]')).not.toBeNull();
  });
});
