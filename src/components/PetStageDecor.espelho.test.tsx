// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { PetStageToques } from './PetStageDecor';
import { PET_BACKGROUNDS } from '../utils/backgrounds';
import { DECOR_SLOTS, SLOT_ORDER, decorFitsSetting } from '../utils/petStage';
import { ALL_SHOP_ITEMS } from '../utils/shop';

const item = ALL_SHOP_ITEMS.find(i => i.id === 'furn-el-sombra')!;
const bgId = Object.keys(PET_BACKGROUNDS).find(k => {
  const b = PET_BACKGROUNDS[k]; return decorFitsSetting(item.fits ?? 'any', b.setting) && SLOT_ORDER.some(s => b.slots.includes(s));
})!;
const slot = SLOT_ORDER.find(s => PET_BACKGROUNDS[bgId].slots.includes(s) && DECOR_SLOTS[s].anchor !== 'ground-flat')!;

describe('espelho escuro', () => {
  it('toque abre o perfil; sem handler não há botão', () => {
    const fn = vi.fn();
    const { container, rerender } = render(<PetStageToques equippedDecor={{ [slot]: 'furn-el-sombra' }} equippedBackground={bgId} language="pt-BR" onOpenProfile={fn} />);
    const b = container.querySelector('[data-decor-espelho]') as HTMLElement;
    expect(b.getAttribute('aria-label')).toBe('Abrir perfil');
    fireEvent.click(b);
    expect(fn).toHaveBeenCalledOnce();
    rerender(<PetStageToques equippedDecor={{ [slot]: 'furn-el-sombra' }} equippedBackground={bgId} language="en" />);
    expect(container.querySelector('[data-decor-espelho]')).toBeNull();
  });
});
