// @vitest-environment jsdom
/** D-55: o que a pessoa já tem nunca aparece como comprável nas 4 categorias (moldura, widget, background, decoração). */
import { describe, it, expect, vi } from 'vitest';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet } from './MercadoSheets';
import { FrameShelf } from './FrameShelf';
import { WidgetFramePicker } from '../WidgetFramePicker';
import { SHOP_ITEMS } from '../../utils/shop';
import { FRAMES } from '../../utils/frames';

vi.mock('../../utils/playBilling', () => ({
  isBillingAvailable: () => false, useStoreOpen: () => true, getLocalizedPrice: async () => null, billingDisabledMessage: () => '',
}));

const base = {
  language: 'en-US' as const, points: 9999, emblems: 0,
  ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[], equippedDecor: {}, missionProgress: {},
  onBuy: () => true, onEquip: () => {}, onEquipFurniture: () => {},
};
const bg = SHOP_ITEMS.find(i => i.kind === 'bg' && !i.unlock && i.id !== 'bg-room' && !i.currency)!;
const furn = SHOP_ITEMS.find(i => i.kind === 'furniture' && !i.unlock && !i.currency)!;
const frame = FRAMES.find(f => f.origin === 'shop')!;

describe('D-55: possuído não aparece como comprável', () => {
  it.each([['background', bg, { ownedBackgrounds: ['bg-room', bg.id] }], ['decoracao', furn, { ownedFurniture: [furn.id] }]] as const)(
    '%s: o possuído sai de "à venda" e não tem preço nem Comprar', (stall, item, own) => {
      const { container } = renderWithCss(<MercadoStallSheet {...base} {...own} stall={stall} />);
      const sel = `[data-shop-item="${item.id}"]`;
      expect(container.querySelectorAll(sel)).toHaveLength(1);
      expect(container.querySelector(`[data-shop-for-sale] ${sel}`)).toBeNull();
      expect(container.querySelector(sel)!.closest('[data-shop-owned]')).not.toBeNull();
      expect(container.querySelector(sel)!.textContent).not.toMatch(/bits|buy/i);
    });

  it('moldura: a possuída some da vitrine', () => {
    const { container } = renderWithCss(<FrameShelf language="en-US" currency="bits" balance={9999} owned={[frame.id]} />);
    expect(container.querySelector(`[data-frame-item="${frame.id}"]`)).toBeNull();
    expect(container.querySelector(`[data-frame-buy="${frame.id}"]`)).toBeNull();
  });

  it('widget: as possuídas somem da vitrine (shopOnly)', () => {
    renderWithCss(<WidgetFramePicker language="en-US" shopOnly data={{ owned: ['fogo'], selected: null, onSelect: vi.fn(), onBuy: vi.fn(async () => ({ ok: true as const })) }} />);
    expect(document.querySelector('[data-widget-frame-item="fogo"]')).toBeNull();
  });
});
