// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { SoulLinkParede } from './SoulLinkParede';
import { rotuloEvoluir } from './pixel/EvolveButton';
import { FULL_UNLOCK_SKU } from '../utils/monetization';

const loja = vi.hoisted(() => ({ purchase: vi.fn() }));
vi.mock('../utils/playBilling', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/playBilling')>();
  return { ...orig, isBillingAvailable: () => true, useStoreOpen: () => true, purchase: (...a: unknown[]) => loja.purchase(...a) };
});

afterEach(() => { cleanup(); loja.purchase.mockReset(); });

describe('SoulLinkParede (D-29)', () => {
  it('o Mysterious Summon fala da parede e vende o Soul Link pelo SKU do desbloqueio (mock, sem compra real)', async () => {
    const ent = { tier: 'paid' };
    loja.purchase.mockResolvedValue({ ok: true, ent });
    const onUnlocked = vi.fn();
    const { container, getAllByText } = render(<SoulLinkParede language="en-US" onUnlocked={onUnlocked} onFallback={vi.fn()} onClose={vi.fn()} />);
    expect(getAllByText('To evolve further, you need this equipment.').length).toBeGreaterThan(0);
    await act(async () => { fireEvent.click(container.querySelector('[data-soul-link-comprar]') as HTMLButtonElement); });
    expect(loja.purchase).toHaveBeenCalledWith(FULL_UNLOCK_SKU);
    expect(onUnlocked).toHaveBeenCalledWith(ent);
  });

  it('o botão de evoluir vira "Equipar Soul Link" só na evolução paga', () => {
    expect(rotuloEvoluir(true)).toBe('Equip Soul Link');
    expect(rotuloEvoluir(false)).toBeUndefined();
  });
});
