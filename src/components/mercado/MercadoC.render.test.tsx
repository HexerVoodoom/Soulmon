// @vitest-environment jsdom
/**
 * Faixa C da revisão 2 (18/10/2026): Medra (só a venda dos liberados) e C3 (lojinha da Panora separada em
 * Molduras / Backgrounds, com Bits / Honra dentro de cada uma).
 */
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet, ConquistasSheet, MedraShop } from './MercadoSheets';
import { MISSIONS } from '../../utils/missions';
import { SHOP_ITEMS } from '../../utils/shop';
import { FRAMES } from '../../utils/frames';

const m = MISSIONS.find(x => x.bgReward === 'bg-mission-dinoland')!;
const reward = SHOP_ITEMS.find(i => i.id === m.bgReward)!;

const ownership = (over: { progress?: Record<string, number>; claimed?: string[]; owned?: string[] }) => ({
  ownedBackgrounds: over.owned ?? [], equippedBackground: null, ownedFurniture: [], equippedDecor: {},
  missionProgress: over.progress ?? {}, missionClaimed: over.claimed ?? [],
});

describe('Medra: só a venda dos cenários liberados (dono, 21/12/2026)', () => {
  const abrir = (over: Parameters<typeof ownership>[0] & { balance?: number; onBuy?: () => boolean }) =>
    renderWithCss(<MedraShop language="en-US" points={over.balance ?? 5000} ownership={ownership(over)} actions={{ onBuy: over.onBuy ?? (() => true) } as never} />);
  const itens = () => Array.from(document.querySelectorAll('[data-shop-item]')).map(e => e.getAttribute('data-shop-item'));

  it('nada de lista de conquistas; travado, cumprido sem resgate e já comprado não aparecem', () => {
    const r = abrir({});
    expect(document.querySelector('[data-conquistas], [data-achievement-levels], [role="tab"]')).toBeNull();
    expect(itens()).toEqual([]);
    expect(document.querySelector('[data-claim-hint]')).toBeNull();
    r.unmount();
    const s = abrir({ progress: { [m.id]: m.target } });
    expect(itens()).toEqual([]);
    expect(document.querySelector('[data-claim-hint]')!.textContent).toContain('Missions');
    s.unmount();
    abrir({ progress: { [m.id]: m.target }, claimed: [m.id], owned: [reward.id] });
    expect(itens()).toEqual([]);
  });

  it('liberado: aparece só ele, e a compra passa pela confirmação', () => {
    const onBuy = vi.fn(() => true);
    abrir({ progress: { [m.id]: m.target }, claimed: [m.id], onBuy });
    expect(itens()).toEqual([reward.id]);
    fireEvent.click(document.querySelector(`[data-shop-item="${reward.id}"]`)!);
    fireEvent.click(document.querySelector('[data-item-primary]')!);
    expect(onBuy).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector('[data-purchase-ok]')!);
    expect(onBuy).toHaveBeenCalledWith(reward.id);
  });
});

describe('Conquistas (Missões): tocar no cenário abre a prévia, sem comprar', () => {
  it('cadeado no travado e prévia sem botão primário', () => {
    renderWithCss(<ConquistasSheet language="en-US" missionProgress={{}} claimed={[]} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(document.querySelector(`[data-mission="${m.id}"] [data-mission-locked]`)).toBeTruthy();
    fireEvent.click(document.querySelector(`[data-mission-preview="${reward.id}"]`)!);
    const sheet = document.querySelector(`[data-item-sheet="${reward.id}"]`) as HTMLElement;
    expect(sheet.querySelector('[data-item-zoom]')).toBeTruthy();
    expect(sheet.querySelector('[data-item-primary]')).toBeNull();
  });
});

describe('Preço dos cenários (dono, 04/11/2026): faixas ×2 / ×3 / ×5', () => {
  it('bg-room e Cherry Grove são grátis; todo cenário à venda em Bits custa pelo menos 300', () => {
    const bgs = SHOP_ITEMS.filter(i => i.kind === 'bg');
    expect(bgs.find(i => i.id === 'bg-room')!.price).toBe(0);
    for (const b of bgs.filter(i => i.id !== 'bg-room' && i.id !== 'bg-cerejeira-bosque-de-cerejeiras')) expect(b.price).toBeGreaterThanOrEqual(300);
    for (const b of bgs.filter(i => i.id.startsWith('bg-mission-'))) expect(b.price).toBe(1500);
  });
});

describe('C3 - Panora: Molduras / Backgrounds separados, Bits / Honra dentro', () => {
  const base = {
    language: 'en-US' as const, points: 2000, emblems: 5,
    ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
    ownedFurniture: [] as string[], equippedDecor: {}, missionProgress: {} as Record<string, number>,
    onBuy: () => true, onExchangeCredits: async () => true, onEquip: () => {}, onEquipFurniture: () => {},
  };
  const shopFrame = FRAMES.find(f => f.origin === 'shop')!;

  it('abre em Backgrounds (como antes) e a aba Molduras mostra só molduras de loja, sem item de background', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    expect(document.querySelector('[data-shop-shelf]')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Frames' }));
    expect(document.querySelector('[data-shop-shelf]')).toBeNull();
    const shelf = document.querySelector('[data-frame-shelf]') as HTMLElement;
    expect(shelf.querySelectorAll('[data-frame-item]').length).toBe(FRAMES.filter(f => f.origin === 'shop' && !f.element).length); // sem elemento no save: exclusivos de elemento ficam fora da vitrine
    expect(within(shelf).getByRole('button', { name: new RegExp(`for ${shopFrame.price} Bits`) })).toBeTruthy();
  });

  it('comprar moldura: Comprar -> Confirmar chama onBuyFrame; Honra vem vazia', () => {
    const onBuyFrame = vi.fn(() => true);
    renderWithCss(<MercadoStallSheet {...base} stall="background" onBuyFrame={onBuyFrame} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Frames' }));
    fireEvent.click(document.querySelector(`[data-frame-buy="${shopFrame.id}"]`)!);
    expect(onBuyFrame).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector(`[data-frame-confirm="${shopFrame.id}"]`)!);
    expect(onBuyFrame).toHaveBeenCalledWith(shopFrame.id);
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    expect(document.querySelector('[data-frame-shelf-empty]')).toBeTruthy();
  });

  it('D-55: recém-comprada continua na linha com o aviso; possuída de antes some', () => {
    const { rerender } = renderWithCss(<MercadoStallSheet {...base} stall="background" onBuyFrame={() => true} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Frames' }));
    fireEvent.click(document.querySelector(`[data-frame-buy="${shopFrame.id}"]`)!);
    fireEvent.click(document.querySelector(`[data-frame-confirm="${shopFrame.id}"]`)!);
    rerender(<MercadoStallSheet {...base} stall="background" onBuyFrame={() => true} ownedFrames={[shopFrame.id]} />);
    expect(document.querySelector(`[data-frame-item="${shopFrame.id}"] [data-frame-owned]`)).toBeTruthy();
  });

  it('D-55: moldura já tida não aparece na vitrine', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" ownedFrames={[shopFrame.id]} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Frames' }));
    expect(document.querySelector(`[data-frame-item="${shopFrame.id}"]`)).toBeNull();
  });

  it('decoração não tem a aba Frames', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="decoracao" />);
    expect(screen.queryByRole('tab', { name: 'Frames' })).toBeNull();
  });
});
