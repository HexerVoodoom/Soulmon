// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { TopStatusBar, type TopStatusBarData } from './TopStatusBar';

afterEach(() => { cleanup(); delete (window as unknown as { soulmonDesktopAuth?: unknown }).soulmonDesktopAuth; });

const dados: TopStatusBarData = { language: 'pt-BR', credits: 5, emblems: 0, bits: 0, energy: 6, maxEnergy: 6 };
const abrir = (c: HTMLElement) => fireEvent.click(c.querySelector('[data-topbar-slot="credito"]')!);

describe('TopStatusBar: botão Comprar créditos no popover do diamante', () => {
  it('aparece e chama o abrir da loja de Créditos', () => {
    const onBuyCredits = vi.fn();
    const { container } = render(<TopStatusBar data={{ ...dados, onBuyCredits }} />);
    abrir(container);
    const btn = document.querySelector('[data-topbar-comprar-creditos]') as HTMLButtonElement;
    expect(btn.textContent).toBe('Buy diamonds');
    fireEvent.click(btn);
    expect(onBuyCredits).toHaveBeenCalledTimes(1);
  });

  it('não aparece na versão Steam (compras escondidas)', () => {
    (window as unknown as { soulmonDesktopAuth: unknown }).soulmonDesktopAuth = { isDesktop: true };
    const { container } = render(<TopStatusBar data={{ ...dados, onBuyCredits: vi.fn() }} />);
    abrir(container);
    expect(document.querySelector('[data-info-tip-panel]')).not.toBeNull();
    expect(document.querySelector('[data-topbar-comprar-creditos]')).toBeNull();
  });
});
