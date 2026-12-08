// @vitest-environment jsdom
/**
 * Refino de 19/10/2026 (onda 1A) — Mercado: D-24 (abas Backgrounds | Frames, abre em Backgrounds), D-29 (REVOGADO por D-98: sem "For sale"),
 * D-58 (missões da semana no topo da aba Honra) e D-16 (a moldura de loja trancada no Perfil leva ao Mercado > Frames).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, within, cleanup, waitFor } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet, STALL_KIND_ORDER } from './MercadoSheets';
import { FrameSelector } from '../ui/AvatarFrame';
import { ProfileEditor } from '../perfil/ProfileEditor';
import { OPEN_FRAME_SHOP_EVENT } from '../../utils/frameShopNav';
import { FRAMES } from '../../utils/frames';
import { weeklyMissionsFor } from '../../utils/weeklyMissions';

afterEach(cleanup);

const base = {
  language: 'en-US' as const, points: 2000, emblems: 50,
  ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[], equippedDecor: {}, missionProgress: {} as Record<string, number>,
  onBuy: () => true, onExchangeCredits: async () => true, onEquip: () => {}, onEquipFurniture: () => {},
};

describe('D-24: a lojinha de Background tem as abas [Backgrounds, Frames], nessa ordem, e abre em Backgrounds', () => {
  it('a ordem declarada é Backgrounds primeiro', () => {
    expect(STALL_KIND_ORDER).toEqual(['backgrounds', 'frames', 'skins', 'widget']); // 04/11/2026: moldura do widget V-Pet; 02/12/2026: skins da Home (a aba só existe com `homeSkins`)
  });
  it('o menu renderiza Backgrounds à esquerda de Frames; a primeira vem selecionada', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    const grupo = screen.getByRole('tablist', { name: 'What Panora sells' });
    const abas = within(grupo).getAllByRole('tab');
    expect(abas.map(t => t.textContent?.trim())).toEqual(['Backgrounds', 'Frames']);
    expect(abas[0].getAttribute('aria-selected')).toBe('true');
    expect(document.querySelector('[data-shop-shelf]')).toBeTruthy();
    expect(document.querySelector('[data-frame-shelf]')).toBeNull();
  });
  it('em PT, Backgrounds | Molduras', () => {
    renderWithCss(<MercadoStallSheet {...base} language="pt-BR" stall="background" />);
    const abas = within(screen.getByRole('tablist', { name: 'O que a Panora vende' })).getAllByRole('tab');
    expect(abas.map(t => t.textContent?.trim())).toEqual(['Backgrounds', 'Molduras']);
  });
  it('`initialKind="frames"` (o Perfil leva a Mercado > Frames) abre direto na aba Frames', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" initialKind="frames" />);
    expect(document.querySelector('[data-frame-shelf]')).toBeTruthy();
    expect(document.querySelector('[data-shop-shelf]')).toBeNull();
  });
});

describe('04/11/2026: aba Widget (moldura do widget V-Pet) na lojinha de Background', () => {
  const widgetFrames = { owned: ['fogo'], selected: '', onSelect: () => {}, onBuy: async () => ({ ok: true as const }) };
  it('sem os dados do widget a aba não existe', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" />);
    const abas = within(screen.getByRole('tablist', { name: 'What Panora sells' })).getAllByRole('tab');
    expect(abas.map(t => t.textContent?.trim())).toEqual(['Backgrounds', 'Frames']);
  });
  it('com os dados, é a 3ª aba, abre o seletor e some a moeda do jogo', () => {
    renderWithCss(<MercadoStallSheet {...base} stall="background" widgetFrames={widgetFrames} />);
    const abas = within(screen.getByRole('tablist', { name: 'What Panora sells' })).getAllByRole('tab');
    expect(abas.map(t => t.textContent?.trim())).toEqual(['Backgrounds', 'Frames', 'Widget']);
    fireEvent.click(abas[2]);
    expect(document.querySelector('[data-widget-frame-picker]')).toBeTruthy();
    expect(document.querySelector('[data-shop-shelf]')).toBeNull();
    // D-55: no Mercado a que já é sua não aparece (usar/trocar fica nas Configurações).
    expect(document.querySelector('[data-widget-frame-item="fogo"]')).toBeNull();
  });
});


describe('REGISTRO §122: sem seção "For sale"/promoção nas lojinhas (a ordem volta ao normal: "Already yours" no topo)', () => {
  it.each([
    ['background', { ownedBackgrounds: ['bg-room'] as string[] }],
    ['decoracao', { ownedFurniture: ['furn-sofa'] as string[] }],
  ] as const)('%s', (stall, own) => {
    const { container } = renderWithCss(<MercadoStallSheet {...base} {...own} stall={stall} />);
    expect(container.querySelector('[data-shop-for-sale]')).toBeNull();
    expect(container.textContent).not.toContain('For sale');
    expect(container.querySelector('[data-shop-owned]')).not.toBeNull();
  });
  it('sem nada na posse, a prateleira não muda (sem seção de posse)', () => {
    const { container } = renderWithCss(<MercadoStallSheet {...base} ownedBackgrounds={[]} stall="background" />);
    expect(container.querySelector('[data-shop-owned]')).toBeNull();
    expect(container.querySelector('[data-shop-for-sale]')).toBeNull();
  });
});

describe('Honra: só loja, sem missões (dono, 02/12/2026)', () => {
  const mission = weeklyMissionsFor('2026-W43');
  const weekly = mission.map(m => ({ mission: m, count: 0, done: true, claimed: false }));
  it('a aba Honra não desenha missões semanais nem botão Resgatar', () => {
    const { container } = renderWithCss(<MercadoStallSheet {...base} stall="decoracao" weekly={weekly} onClaimWeekly={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    expect(container.querySelector('[data-mercado-weekly]')).toBeNull();
    expect(container.querySelector('[data-weekly-mission]')).toBeNull();
    expect(container.querySelector('[data-shop-shelf]')).not.toBeNull();
  });
});
