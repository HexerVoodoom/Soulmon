// @vitest-environment jsdom
/** Skins da Home na Panora (§P5-SKIN-HOME): a aba só existe com o painel; loja a 3.000 Bits, compra em dois toques, usar; Origami fora; E-girl é de loja. */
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
  it('com `homeSkins`: lista as de loja a 3.000, a Minimal a 300; E-girl é de loja; Origami não aparece; só a Rosa é de todos', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel()} />);
    const loja = ['floresta', 'aquario', 'pixel-retro', 'egirl', 'kawaii', 'lofi', 'pc-bege', 'esports', 'minimal'];
    for (const id of loja) expect(document.querySelector(`[data-skin-buy="${id}"]`), id).not.toBeNull();
    expect(document.querySelector('[data-skin-item="origami"]')).toBeNull();
    expect(document.querySelector('[data-skin-use="rosa"]')).not.toBeNull(); // a Rosa é grátis, mas não é a padrão
    expect(document.querySelector('[data-skin-use="padrao"]')).not.toBeNull();
    expect(document.querySelector('[data-skin-use="egirl"]')).toBeNull();
    expect(within(document.querySelector('[data-skin-buy="egirl"]') as HTMLElement).getByText(/3.?000/)).toBeTruthy();
  });
  it('comprar: dois toques (Comprar, Confirmar) chamam onBuy; sem saldo o botão fica desabilitado', () => {
    const p = painel();
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={p} />);
    fireEvent.click(document.querySelector('[data-skin-buy="kawaii"]')!);
    expect(p.onBuy).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector('[data-skin-confirm="kawaii"]')!);
    expect(p.onBuy).toHaveBeenCalledWith('kawaii');
    cleanup();
    renderWithCss(<MercadoStallSheet {...base} points={100} stall="background" initialKind="skins" homeSkins={painel()} />);
    expect(document.querySelector('[data-skin-buy="kawaii"]')).toHaveProperty('disabled', true);
  });
  it('usar a Padrão chama onEquip', () => {
    const p = painel({ equipada: 'minimal' });
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={p} />);
    fireEvent.click(document.querySelector('[data-skin-use="padrao"]')!);
    expect(p.onEquip).toHaveBeenCalledWith('padrao');
  });
});
