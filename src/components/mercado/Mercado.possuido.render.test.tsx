// @vitest-environment jsdom
/** D-55: o que a pessoa já tem nunca aparece como comprável nas 4 categorias (moldura, widget, background, decoração). */
import { describe, it, expect, vi } from 'vitest';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet } from './MercadoSheets';
import { FrameShelf } from './FrameShelf';
import { ShopShelf } from './ShopShelf';
import { WidgetFramePicker } from '../WidgetFramePicker';
import { SHOP_ITEMS } from '../../utils/shop';
import { FRAMES } from '../../utils/frames';

vi.mock('../../utils/playBilling', () => ({
  useMembershipSaleOpen: () => false,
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
  it.each([
    { stall: 'background' as const, item: bg, own: { ownedBackgrounds: ['bg-room', bg.id] } },
    { stall: 'decoracao' as const, item: furn, own: { ownedFurniture: [furn.id] } },
  ])('$stall: o possuído não aparece no Mercado, nem há "Já são seus"', ({ stall, item, own }) => {
    const { container } = renderWithCss(<MercadoStallSheet {...base} {...own} stall={stall} />);
    expect(container.querySelector(`[data-shop-item="${item.id}"]`)).toBeNull();
    expect(container.querySelector('[data-shop-owned], [data-guild-owned]')).toBeNull();
    expect(container.textContent).not.toMatch(/already yours/i);
  });

  it('moldura: a possuída some da vitrine', () => {
    const { container } = renderWithCss(<FrameShelf language="en-US" currency="bits" balance={9999} owned={[frame.id]} />);
    expect(container.querySelector(`[data-frame-item="${frame.id}"]`)).toBeNull();
    expect(container.querySelector(`[data-frame-buy="${frame.id}"]`)).toBeNull();
  });

  it('widget: as possuídas somem da vitrine (shopOnly)', () => {
    renderWithCss(<WidgetFramePicker language="en-US" shopOnly data={{ owned: ['fogo'], selected: '', onSelect: vi.fn(), onBuy: vi.fn(async () => ({ ok: true as const })) }} />);
    expect(document.querySelector('[data-widget-frame-item="fogo"]')).toBeNull();
  });
});

describe('D-55: a prateleira (Feira do clã) também não mostra o possuído', () => {
  it('sem "Já são seus" nem Equipar', () => {
    const { container } = renderWithCss(<ShopShelf language="en-US" items={[bg, furn]} currency="bits" balance={9999}
      ownership={{ ...base, ownedFurniture: [furn.id] }} actions={base} say={() => {}} flash={null} />);
    expect(container.querySelector(`[data-shop-item="${furn.id}"]`)).toBeNull();
    expect(container.querySelector(`[data-shop-item="${bg.id}"]`)).not.toBeNull();
    expect(container.textContent).not.toMatch(/already yours|equip/i);
  });
});

describe('D-55: "Tudo daqui já é seu" só quando não há mais nada', () => {
  const props = { language: 'en-US' as const, items: [furn], currency: 'bits' as const, balance: 0, ownership: { ...base, ownedFurniture: [furn.id] }, actions: base, say: () => {}, flash: null };
  it('some quando há itens abaixo', () => {
    expect(renderWithCss(<ShopShelf {...props} moreBelow />).container.textContent).not.toMatch(/already yours/i);
    expect(renderWithCss(<ShopShelf {...props} />).container.textContent).toMatch(/already yours/i);
  });
});
