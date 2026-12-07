// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { SoulLinkCard, SOUL_LINK_ARTE } from './SoulLinkCard';
import { FULL_UNLOCK_SKU } from '../utils/monetization';

const loja = vi.hoisted(() => ({ disponivel: true, aberta: true as boolean | null, purchase: vi.fn() }));
vi.mock('../utils/playBilling', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/playBilling')>();
  return { ...orig, isBillingAvailable: () => loja.disponivel, useStoreOpen: () => loja.aberta, purchase: (...a: unknown[]) => loja.purchase(...a) };
});

afterEach(() => { cleanup(); loja.disponivel = true; loja.aberta = true; loja.purchase.mockReset(); });

const montar = (isPt = false) => {
  const onUnlocked = vi.fn(); const onFallback = vi.fn();
  const r = render(<SoulLinkCard isPt={isPt} onUnlocked={onUnlocked} onFallback={onFallback} />);
  return { ...r, onUnlocked, onFallback, comprar: () => r.container.querySelector('[data-soul-link-comprar]') as HTMLButtonElement };
};

describe('SoulLinkCard (D-30)', () => {
  it('mostra a arte do Soul Link, o preço e o botão de compra', () => {
    const { container, comprar } = montar();
    expect(container.querySelector('img')?.getAttribute('src')).toBe(SOUL_LINK_ARTE);
    expect(container.querySelector('[data-soul-link-preco]')?.textContent).toMatch(/(BRL|US\$|R\$)/);
    expect(comprar().textContent).toBe('Buy the Soul Link');
  });

  it('comprar chama a Play com o SKU do desbloqueio e repassa o entitlement confirmado', async () => {
    const ent = { tier: 'paid' };
    loja.purchase.mockResolvedValue({ ok: true, ent });
    const { comprar, onUnlocked } = montar();
    await act(async () => { fireEvent.click(comprar()); });
    expect(loja.purchase).toHaveBeenCalledWith(FULL_UNLOCK_SKU);
    expect(onUnlocked).toHaveBeenCalledWith(ent);
  });

  it('falha da Play vira alerta; cancelar não', async () => {
    loja.purchase.mockResolvedValue({ ok: false, reason: 'cancelled' });
    const m = montar();
    await act(async () => { fireEvent.click(m.comprar()); });
    expect(m.container.querySelector('[role="alert"]')).toBeNull();
    loja.purchase.mockResolvedValue({ ok: false, reason: 'billing-error-5' });
    await act(async () => { fireEvent.click(m.comprar()); });
    expect(m.container.querySelector('[role="alert"]')?.textContent).toContain('(billing-error-5)');
    expect(m.onUnlocked).not.toHaveBeenCalled();
  });

  it('fora do Android abre o modal de desbloqueio em vez da Play', () => {
    loja.disponivel = false;
    const { comprar, onFallback } = montar();
    fireEvent.click(comprar());
    expect(onFallback).toHaveBeenCalled();
    expect(loja.purchase).not.toHaveBeenCalled();
  });

  it('loja fechada (kill-switch): o card some', () => {
    loja.aberta = false;
    expect(montar().container.querySelector('[data-soul-link-card]')).toBeNull();
  });
});
