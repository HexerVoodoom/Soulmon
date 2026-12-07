// @vitest-environment jsdom
/** Skins da Home na Panora (§P5-SKIN-HOME): a aba só existe com o painel; hoje só Padrão e Rosa (D-73), de uso. A compra é coberta em `homeSkin.test.ts`. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, cleanup, within } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet } from './MercadoSheets';
import { homeSkinsDoJogador } from '../../utils/homeSkin';

afterEach(cleanup);

const base = {
  language: 'pt-BR' as const, points: 5000, emblems: 0,
  ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[], equippedDecor: {}, missionProgress: {} as Record<string, number>,
  onBuy: () => true, onExchangeCredits: async () => true, onEquip: () => {}, onEquipFurniture: () => {},
};
const painel = (over = {}) => ({ posse: [...homeSkinsDoJogador({ totalPerfectDays: 0 })], equipada: null as string | null, onBuy: vi.fn(() => true), onEquip: vi.fn(), ...over });

describe('Panora: aba Skins', () => {
  it('sem `homeSkins` (flag desligada) a aba não existe', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    expect(screen.queryByRole('tab', { name: 'Skins' })).toBeNull();
  });
  it('com `homeSkins` (D-73): só Padrão e Rosa, as duas de uso; nada à venda', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel()} />);
    expect([...document.querySelectorAll('[data-skin-item]')].map(e => e.getAttribute('data-skin-item'))).toEqual(['padrao', 'rosa']);
    expect(document.querySelector('[data-skin-use="rosa"]')).not.toBeNull();
    expect(document.querySelector('[data-skin-use="padrao"]')).not.toBeNull();
    expect(document.querySelector('[data-skin-buy]')).toBeNull();
  });
  it('usar a Padrão chama onEquip', () => {
    const p = painel({ equipada: 'rosa' });
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={p} />);
    fireEvent.click(document.querySelector('[data-skin-use="padrao"]')!);
    expect(p.onEquip).toHaveBeenCalledWith('padrao');
  });
});
