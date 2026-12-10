// @vitest-environment jsdom
/** Skins da Home na Panora (§P5-SKIN-HOME): a aba só existe com o painel; hoje só Padrão e Rosa (D-73), de uso. A compra é coberta em `homeSkin.test.ts`. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, cleanup } from '@testing-library/react';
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
const painel = (over = {}) => ({ posse: [...homeSkinsDoJogador({ totalPerfectDays: 0 })], onBuy: vi.fn(() => true), ...over });

describe('Panora: aba Skins', () => {
  it('sem `homeSkins` (flag desligada) a aba não existe', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    expect(screen.queryByRole('tab', { name: 'Skins' })).toBeNull();
  });
  it('D-55: Padrão e Rosa já são do jogador (D-73), então não aparecem e não há linha de dica', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel()} />);
    expect(document.querySelector('[data-skin-item]')).toBeNull();
    expect(document.querySelector('[data-skin-shelf]')!.textContent).toBe('Tudo daqui já é seu.');
  });
  it('só a que falta aparece', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="skins" homeSkins={painel({ posse: ['padrao'] })} />);
    expect([...document.querySelectorAll('[data-skin-item]')].map(e => e.getAttribute('data-skin-item'))).toEqual(['rosa']);
  });
});
