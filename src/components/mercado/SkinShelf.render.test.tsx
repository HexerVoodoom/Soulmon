// @vitest-environment jsdom
/** Skins da Home na Panora (§P5-SKIN-HOME): a aba só existe com skin de loja à venda (D-55). A compra é coberta em `homeSkin.test.ts`. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, cleanup } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet } from './MercadoSheets';
import { homeSkinsDoJogador, injetarHomeSkins } from '../../utils/homeSkin';

afterEach(cleanup);

const base = {
  language: 'pt-BR' as const, points: 5000, emblems: 0,
  ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[], equippedDecor: {}, missionProgress: {} as Record<string, number>,
  onBuy: () => true, onExchangeCredits: async () => true, onEquip: () => {}, onEquipFurniture: () => {},
};
const painel = (over = {}) => ({ posse: [...homeSkinsDoJogador({ totalPerfectDays: 0 })], onBuy: vi.fn(() => true), ...over });

describe('Panora: aba Skins', () => {
  it('sem `homeSkins` (flag desligada) a aba não existe', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    expect(screen.queryByRole('tab', { name: 'Skins' })).toBeNull();
  });
  it('D-55: sem skin à venda a aba some e quem pediu `skins` cai na primeira aba', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel({ posse: ['padrao'] })} />);
    expect(screen.queryByRole('tab', { name: 'Skins' })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Backgrounds' }).getAttribute('aria-selected')).toBe('true');
    expect(document.querySelector('[data-skin-shelf]')).toBeNull();
  });
  it('com skin de loja à venda a aba volta; possuída, some', () => {
    injetarHomeSkins([{ id: 'teste-venda', namePt: 'Teste', nameEn: 'Test', origin: 'shop', price: 10, accent: '#000000', bg: '#000000', arte: false }]);
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel()} />);
    expect(screen.getByRole('tab', { name: 'Skins' })).toBeTruthy();
    expect([...document.querySelectorAll('[data-skin-item]')].map(e => e.getAttribute('data-skin-item'))).toEqual(['teste-venda']);
    cleanup();
    renderWithCss(<MercadoStallSheet {...base} stall="background" homeSkins={painel({ posse: ['padrao', 'rosa', 'teste-venda'] })} />);
    expect(screen.queryByRole('tab', { name: 'Skins' })).toBeNull();
  });
});
