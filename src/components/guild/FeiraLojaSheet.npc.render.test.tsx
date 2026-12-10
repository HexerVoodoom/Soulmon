// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { FeiraLojaSheet } from './FeiraLojaSheet';
import { FEIRA_LOJA_VENDORS, FEIRA_LOJA_VENDOR_VOICE, type FeiraLoja } from '../../utils/feiraLoja';
import { temNomeProibido } from '../../../functions/api/_nomeProibido.js';

afterEach(cleanup);

describe('Mercadores da Feira: o modelo de NPC do Mercado', () => {
  it.each(FEIRA_LOJA_VENDORS)('%s: AreaSheet com busto grande, nome próprio e fala', (vendor) => {
    const loja = { day: '2026-12-10', vendor, items: [{ id: 'material:x', type: 'material', kind: 'material', price: 9, was: 15, pct: 40, bought: false }] } as FeiraLoja;
    render(<FeiraLojaSheet language="en-US" saveId="s" loja={loja} points={500} ownership={{} as never} getState={() => ({})} onBuyShop={() => true} onHexBought={() => undefined} onClose={() => undefined} />);
    expect(document.querySelector('[data-area-sheet-npc]')?.getAttribute('src')).toMatch(/npc-/);
    const { name, line } = FEIRA_LOJA_VENDOR_VOICE[vendor];
    expect(document.body.textContent).toContain(name);
    expect(line()).toBeTruthy();
    expect(temNomeProibido(name)).toBe(false);
  });
});
