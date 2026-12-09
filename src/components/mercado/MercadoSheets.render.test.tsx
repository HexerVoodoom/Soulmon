// @vitest-environment jsdom
/**
 * As lojinhas do Mercado (minimal-ui F5) — a reescrita dos testes da
 * `ShopModal` (canvas Loja, D-L1…D-L11; WP4.12; WP5.1), que saiu. A INTENÇÃO
 * de cada um continua aqui:
 *  · compra funciona, saldo insuficiente recusa em âmbar (nunca `danger`),
 *    item já possuído vira "Equipar" e não compra de novo;
 *  · moeda certa por aba — saldo e preço sempre na moeda da aba;
 *  · estados por FORMA (travado, equipado), nunca por opacidade;
 *  · o convite passivo vem DEPOIS do que a pessoa veio ver, só para `demo`;
 *  · Conquistas sem coluna de zeros, com a condição em palavras.
 */
import { MINIGAME_BITS_PER_DAY } from '../../utils/currencies';
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MercadoStallSheet, ConquistasSheet, CambistaSheet } from './MercadoSheets';
import { SHOP_ITEMS, TOURNAMENT_ITEMS } from '../../utils/shop';
import { MISSIONS } from '../../utils/missions';

const base = {
  language: 'en-US' as const,
  points: 260,
  emblems: 12,
  ownedBackgrounds: ['bg-room'] as string[],
  equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[],
  equippedDecor: {},
  missionProgress: {} as Record<string, number>,
  onBuy: () => true,
  onEquip: () => {},
  onEquipFurniture: () => {},
};

type Props = Parameters<typeof MercadoStallSheet>[0];
const abrir = (props: Partial<Props> & { stall: Props['stall'] }) =>
  renderWithCss(<MercadoStallSheet {...base} {...props} />);

const lockedBg = SHOP_ITEMS.find(i => i.kind === 'bg' && i.unlock)!;
const bitsBg = SHOP_ITEMS.find(i => i.kind === 'bg' && !i.unlock && i.id !== 'bg-room' && !i.currency)!;
const chip = SHOP_ITEMS.find(i => i.kind === 'chip')!;
const emblemFurn = TOURNAMENT_ITEMS.find(i => i.kind === 'furniture')!;

describe('compra', () => {
  it('comprar chama onBuy com o id e anuncia na região viva', () => {
    const onBuy = vi.fn(() => true);
    const { container } = abrir({ stall: 'itens', onBuy, points: 1000 });
    fireEvent.click(screen.getByRole('button', { name: `${chip.nameEn} — ${chip.price} Bits` }));
    // I5 (02/10/2026): o toque abre a folha do item; o Comprar dela abre a confirmação.
    fireEvent.click(screen.getByRole('button', { name: 'Buy' }));
    // D1 (02/10/2026): o toque abre a confirmação; só o Confirmar compra.
    expect(onBuy).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onBuy).toHaveBeenCalledWith(chip.id);
    expect(container.querySelector('[role="status"]')!.textContent).toBe(`${chip.nameEn} purchased.`);
  });

  it('saldo insuficiente: preço em tinta muted; o toque abre o "como conseguir" (H8) e não tenta comprar; nunca danger', () => {
    const onBuy = vi.fn(() => false);
    const { container } = abrir({ stall: 'background', points: 10, onBuy });
    const card = screen.getByRole('button', { name: `${bitsBg.nameEn} — ${bitsBg.price} Bits` });
    const price = card.querySelector('.sm2-num') as HTMLElement;
    expect(price.style.color).toBe('var(--sm2-muted)');
    expect(price.style.opacity).toBe('');
    act(() => { fireEvent.click(card); });
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Buy' })); });
    expect(onBuy).not.toHaveBeenCalled();
    const modal = screen.getByRole('dialog', { name: 'How to get Bits' });
    // As regras REAIS, lidas das constantes: os minijogos (com o teto diário) e a troca de Créditos.
    expect(modal.querySelector('[data-how-to-earn-way="jogos"]')!.textContent).toContain(String(MINIGAME_BITS_PER_DAY));
    expect(modal.querySelector('[data-how-to-earn-way="creditos"]')!.textContent).toContain('packs of 200, 500, 1000 Bits, up to 1000 Bits a day');
    expect(modal.textContent).toContain(`${bitsBg.nameEn} costs ${bitsBg.price} Bits.`);
    expect(container.innerHTML).not.toContain('danger');
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Got it' })); });
    expect(screen.queryByRole('dialog', { name: 'How to get Bits' })).toBeNull();
  });

  it('sem Honra suficiente, o "como conseguir" fala do Torneio (vitória e derrota rendem)', () => {
    abrir({ stall: 'decoracao', emblems: 0 });
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    act(() => { fireEvent.click(screen.getByRole('button', { name: `${emblemFurn.nameEn} — ${emblemFurn.price} Honor` })); });
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Buy' })); });
    const modal = screen.getByRole('dialog', { name: 'How to get Honor' });
    expect(modal.querySelector('[data-how-to-earn-way="torneio"]')!.textContent).toMatch(/3 Honor per win and 1 per match/);
  }, 60_000);

  it('item já possuído não compra de novo: vira Equipar e chama onEquip', () => {
    const onBuy = vi.fn(() => true);
    const onEquip = vi.fn();
    abrir({ stall: 'background', ownedBackgrounds: ['bg-room', bitsBg.id], onBuy, onEquip });
    fireEvent.click(screen.getByRole('button', { name: `${bitsBg.nameEn} — Equip` }));
    fireEvent.click(screen.getByRole('button', { name: 'Equip' }));
    expect(onBuy).not.toHaveBeenCalled();
    expect(onEquip).toHaveBeenCalledWith(bitsBg.id);
  });

  it('H7: item que a pessoa JÁ TEM (ex.: o sofá ganho) mora em "Já são seus" e não se repete na lista; sem seção "For sale" (REGISTRO §122)', () => {
    const { container } = abrir({ stall: 'decoracao', ownedFurniture: ['furn-sofa'] });
    const owned = container.querySelector('[data-shop-owned]') as HTMLElement;
    expect(owned.querySelector('[data-shop-item="furn-sofa"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-shop-item="furn-sofa"]')).toHaveLength(1);
    expect(container.querySelector('[data-shop-for-sale]')).toBeNull();
    // Sem nada na posse, não há seção nem título de "Já são seus".
    const vazio = abrir({ stall: 'itens' });
    expect(vazio.container.querySelector('[data-shop-owned]')).toBeNull();
  });

  it('equipado = anel por fora do vidro + tag na coluna de texto; nome com até 2 linhas e title (QA L11-04); nenhuma opacidade', () => {
    const { container } = abrir({ stall: 'background' });
    const card = screen.getByRole('button', { name: 'Bedroom — Equipped' });
    const glass = card.querySelector('[data-mini-glass]') as HTMLElement;
    expect(glass.style.boxShadow).toContain('var(--sm2-primary-ink)');
    const name = Array.from(card.querySelectorAll('span')).find(s => s.textContent === 'Bedroom') as HTMLElement;
    expect(name.style.whiteSpace).not.toBe('nowrap');
    expect(name.getAttribute('title')).toBe('Bedroom');
    const fraca = Array.from(container.querySelectorAll<HTMLElement>('[style*="opacity"]'))
      .filter(el => !el.closest('svg') && el.style.opacity !== '' && Number(el.style.opacity) < 1);
    expect(fraca).toEqual([]);
  });

  it('B1: cenário de conquista não é vendido na lojinha de Background (só no prédio Conquistas)', () => {
    const onBuy = vi.fn(() => true);
    abrir({ stall: 'background', onBuy });
    expect(screen.queryByRole('button', { name: new RegExp(`^${lockedBg.nameEn}`) })).toBeNull();
    expect(onBuy).not.toHaveBeenCalled();
  });

  it('a arte vive dentro de um mini-visor (nenhum <img> fora do vidro)', () => {
    const { container } = abrir({ stall: 'decoracao' });
    // Fora do vidro só os ÍCONES de UI pelados (04/10/2026): a moeda dos Bits, a Honra (HonorIcon) e o cadeado em pixel do dono.
    const imgs = Array.from(container.querySelectorAll('img')).filter(i => !i.hasAttribute('data-pixel-icon') && !i.hasAttribute('data-bits-kind') && !i.hasAttribute('data-honor-icon'));
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) expect(img.closest('[data-mini-glass]')).not.toBeNull();
  });
});

describe('moeda certa por aba', () => {
  it('Decoração abre em Bits: saldo "260 Bits" num <p>, mono primary-ink, moeda própria (BitsIcon) decorativa, só preços em Bits', () => {
    const { container } = abrir({ stall: 'decoracao' });
    const p = container.querySelector('[data-balance="bits"]') as HTMLElement;
    expect(p.tagName).toBe('P');
    expect(p.textContent).toBe('260 Bits');
    const n = p.querySelector('.sm2-num') as HTMLElement;
    expect(n.style.fontFamily).toBe('var(--sm2-font-mono)');
    expect(n.style.color).toBe('var(--sm2-primary-ink)');
    // I4: a moeda tem ilustração própria (BitsIcon), decorativa; nunca um glifo do `Icon` genérico.
    expect(p.querySelector('.sm2-icon')).toBeNull();
    const coin = p.querySelector('[data-bits-kind]') as Element;
    expect(coin).not.toBeNull();
    expect(coin.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector(`[data-shop-item="${emblemFurn.id}"]`)).toBeNull();
    expect(container.querySelector('[data-shop-shelf]')!.textContent).not.toContain('Honor');
  });

  it('a aba de Emblemas troca saldo E preços: serifa gold-ink, e nenhum preço em Bits', () => {
    const { container } = abrir({ stall: 'decoracao' });
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    const bal = container.querySelector('[data-balance="emblems"] .sm2-num') as HTMLElement;
    expect(bal.textContent).toBe('12');
    expect(bal.style.fontFamily).toBe('var(--sm2-font-serif)');
    expect(bal.style.color).toBe('var(--sm2-gold-ink)');
    expect(container.querySelector('[data-balance="bits"]')).toBeNull();
    const card = screen.getByRole('button', { name: `${emblemFurn.nameEn} — ${emblemFurn.price} Honor` });
    expect(card).toBeTruthy();
    expect(container.querySelector('[data-shop-shelf]')!.textContent).not.toContain('Bits');
  }, 60_000);

  it('comprar na aba de Emblemas manda o id do prêmio (a moeda é decidida pelo item, no App)', () => {
    const onBuy = vi.fn(() => true);
    abrir({ stall: 'decoracao', onBuy });
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    fireEvent.click(screen.getByRole('button', { name: `${emblemFurn.nameEn} — ${emblemFurn.price} Honor` }));
    fireEvent.click(screen.getByRole('button', { name: 'Buy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onBuy).toHaveBeenCalledWith(emblemFurn.id);
  }, 60_000);

  it('Itens tem só Bits (a troca de Créditos mudou para o Cambista, 30/10/2026); nunca Emblemas nem Créditos', () => {
    abrir({ stall: 'itens' });
    expect(screen.queryByRole('tab', { name: 'Honor' })).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Diamonds' })).toBeNull();
    expect(document.querySelector('[data-credit-exchange]')).toBeNull();
  });
});

import { ALL_ELEMENT_IDS, BASE_ELEMENT_IDS, ESSENCE_ELEMENT_IDS } from '../../utils/elementDex';
import { elementsMatchingBases } from '../../utils/elementPotion';
import { ESSENCE_MAX_PER_ELEMENT } from '../../utils/essences';

describe('Cambista (30/10/2026): abas Bits, Essências e Outros', () => {
  const abrirC = (p: Partial<Parameters<typeof CambistaSheet>[0]> = {}) =>
    renderWithCss(<CambistaSheet language="en-US" credits={3} onExchangeCredits={async () => true} {...p} />);

  it('abre na aba Bits: diamante turquesa dos Créditos + a troca, e nenhum item à venda', () => {
    const { container } = abrirC();
    expect(screen.getByRole('tab', { name: 'Bits' }).getAttribute('aria-selected')).toBe('true');
    expect(container.querySelector('[data-credit-icon]')).not.toBeNull();
    // §373: três pacotes lado a lado, preço em Créditos e desconto derivado; com 3 Créditos nenhum cabe
    expect(screen.getByRole('button', { name: 'Pouch: 200 Bits for 200 Diamonds' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Purse: 500 Bits for 460 Diamonds, ~8% off' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Chest: 1000 Bits for 800 Diamonds, ~20% off' }).hasAttribute('disabled')).toBe(true);
    expect(container.querySelector('[data-exchange-room]')!.textContent).toBe('Up to 1000 Bits a day in packs. 1000 Bits still fit today.');
    expect(container.querySelector('[data-shop-item]')).toBeNull();
  });

  it('Essências: lista todos os elementos com preço; sem onBuyEssence não há botão (só vitrine)', () => {
    const { container } = abrirC();
    fireEvent.click(screen.getByRole('tab', { name: 'Essences' }));
    expect(container.querySelectorAll('[data-essence-row]').length).toBe(ESSENCE_ELEMENT_IDS.length);
    expect(container.querySelector('[data-credit-exchange]')).toBeNull();
    expect(container.querySelector('[data-essence-buy]')).toBeNull();
    expect(container.textContent).toMatch(/1 per base element, 2 per pair/);
  });

  const abrirModal = (id: string, p: Partial<Parameters<typeof CambistaSheet>[0]> = {}) => {
    const r = abrirC({ unlockedElements: [id], onBuyEssence: async () => true, ...p });
    fireEvent.click(screen.getByRole('tab', { name: 'Essences' }));
    fireEvent.click(r.container.querySelector(`[data-essence-row="${id}"] [data-essence-buy]`)!);
    return { ...r, dlg: screen.getByRole('dialog', { name: 'Confirm purchase' }) };
  };
  const q = (dlg: HTMLElement, sel: string) => dlg.querySelector(sel) as HTMLElement;

  it('Essências: a lista mostra só item e preço unitário, sem ×N possuído; trancado (???) sem compra', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const par = ALL_ELEMENT_IDS.find(id => !BASE_ELEMENT_IDS.includes(id))!;
    const trancado = BASE_ELEMENT_IDS[1];
    const { container } = abrirC({ credits: 4, unlockedElements: [fogo, par], essences: { [fogo]: 10 }, onBuyEssence: async () => true });
    fireEvent.click(screen.getByRole('tab', { name: 'Essences' }));
    const row = (id: string) => container.querySelector(`[data-essence-row="${id}"]`)!;
    expect(row(fogo).querySelector('[data-essence-price]')!.textContent).toBe('8');
    expect(row(par).querySelector('[data-essence-price]')!.textContent).toBe('30');
    expect(row(fogo).textContent).not.toMatch(/×\s*\d/);
    expect(container.querySelector('[data-essence-owned]')).toBeNull();
    expect(row(trancado).querySelector('[data-essence-buy]')).toBeNull();
    expect(row(trancado).textContent).toMatch(/\?\?\?/);
  });

  it('Essências: tocar na linha abre o modal com imagem, nome, custo unitário e "You have N" (só aqui)', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const { dlg } = abrirModal(fogo, { credits: 90, essences: { [fogo]: 7 } });
    expect(q(dlg, '[data-essence-art] img')).not.toBeNull();
    expect(q(dlg, '[data-essence-unit]').textContent).toBe('8');
    expect(q(dlg, '[data-essence-have]').textContent).toBe('7');
    expect(dlg.textContent).toMatch(/You have 7/);
  });

  it('Essências: seletor − / + atualiza o custo total (desconto por grupo de 5) e o botão "Buy N · custo"', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const { dlg } = abrirModal(fogo, { credits: 100 });
    const qty = q(dlg, '[data-essence-qty]') as HTMLInputElement;
    expect(qty.getAttribute('role')).toBe('spinbutton');
    expect(qty.value).toBe('1');
    expect((q(dlg, '[data-essence-minus]') as HTMLButtonElement).disabled).toBe(true);
    expect(q(dlg, '[data-purchase-ok]').textContent).toBe('Buy 1 · 8 Diamonds');
    for (let i = 0; i < 4; i++) fireEvent.click(q(dlg, '[data-essence-plus]'));
    expect(qty.value).toBe('5');
    expect(q(dlg, '[data-essence-total]').textContent).toBe('38 Diamonds');
    expect(q(dlg, '[data-purchase-ok]').textContent).toBe('Buy 5 · 38 Diamonds');
    fireEvent.click(q(dlg, '[data-essence-minus]'));
    expect(qty.getAttribute('aria-valuenow')).toBe('4');
    expect(q(dlg, '[data-essence-total]').textContent).toBe('32 Diamonds');
    fireEvent.change(qty, { target: { value: '12' } });
    expect(qty.getAttribute('aria-valuenow')).toBe('12');
    expect(q(dlg, '[data-essence-total]').textContent).toBe('92 Diamonds');
    fireEvent.change(qty, { target: { value: '1000' } });
    expect(qty.getAttribute('aria-valuenow')).toBe('13'); // 100 Diamantes pagam 13 (2×38 + 3×8)
  });

  it('Essências: digitar N grande vale até o que o saldo paga, sem limite por compra', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const { dlg } = abrirModal(fogo, { credits: 8000 });
    const qty = q(dlg, '[data-essence-qty]') as HTMLInputElement;
    fireEvent.change(qty, { target: { value: '1000' } });
    expect(qty.getAttribute('aria-valuenow')).toBe('1000');
    expect(q(dlg, '[data-essence-total]').textContent).toBe('7,600 Diamonds');
  });

  it('Essências: o máximo respeita o saldo e o teto de estoque; + desabilita no limite', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const a = abrirModal(fogo, { credits: 24 });
    expect(q(a.dlg, '[data-essence-qty]').getAttribute('aria-valuemax')).toBe('3');
    fireEvent.change(q(a.dlg, '[data-essence-qty]'), { target: { value: '99' } });
    expect(q(a.dlg, '[data-essence-qty]').getAttribute('aria-valuenow')).toBe('3');
    expect((q(a.dlg, '[data-essence-plus]') as HTMLButtonElement).disabled).toBe(true);
    a.unmount();
    const b = abrirModal(fogo, { credits: 50, essences: { [fogo]: ESSENCE_MAX_PER_ELEMENT - 2 } });
    expect(q(b.dlg, '[data-essence-qty]').getAttribute('aria-valuemax')).toBe('2');
  });

  it('Essências: max 0 desabilita Comprar com o motivo (estoque cheio / sem Créditos)', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const a = abrirModal(fogo, { credits: 0 });
    expect((q(a.dlg, '[data-purchase-ok]') as HTMLButtonElement).disabled).toBe(true);
    expect(q(a.dlg, '[data-essence-blocked]').textContent).toBe('Not enough Diamonds');
    a.unmount();
    const b = abrirModal(fogo, { credits: 50, essences: { [fogo]: ESSENCE_MAX_PER_ELEMENT } });
    expect((q(b.dlg, '[data-purchase-ok]') as HTMLButtonElement).disabled).toBe(true);
    expect(q(b.dlg, '[data-essence-blocked]').textContent).toBe('Stock full');
  });

  it('Essências: Cancelar não cobra; Comprar chama o servidor com a quantidade escolhida', async () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const onBuyEssence = vi.fn(async () => true);
    const { dlg, container } = abrirModal(fogo, { credits: 100, onBuyEssence });
    const btns = [...dlg.querySelectorAll('button[data-purchase-cancel], button[data-purchase-ok]')];
    expect(btns.map(b => b.hasAttribute('data-purchase-cancel'))).toEqual([false, true]); // D-87: Comprar em cima
    fireEvent.click(q(dlg, '[data-purchase-cancel]'));
    expect(onBuyEssence).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector(`[data-essence-row="${fogo}"] [data-essence-buy]`)!);
    const dlg2 = screen.getByRole('dialog', { name: 'Confirm purchase' });
    for (let i = 0; i < 6; i++) fireEvent.click(q(dlg2, '[data-essence-plus]'));
    fireEvent.click(q(dlg2, '[data-purchase-ok]'));
    await Promise.resolve();
    expect(onBuyEssence).toHaveBeenCalledWith(fogo, 7);
  });

  it('Essências em PT: botão Comprar e regra de preço', () => {
    const [fogo] = BASE_ELEMENT_IDS;
    const { container } = abrirC({ language: 'pt-BR', unlockedElements: [fogo], onBuyEssence: async () => true });
    fireEvent.click(screen.getByRole('tab', { name: 'Essências' }));
    expect(container.querySelector(`[data-essence-row="${fogo}"] [data-essence-buy]`)!.textContent).toMatch(/Comprar/);
    expect(container.textContent).toMatch(/1 por elemento base, 2 por par/);
  });

  it('Essências: três espaços filtram em E (base sozinha = ela + todo par que a contém)', () => {
    const { container } = abrirC();
    fireEvent.click(screen.getByRole('tab', { name: 'Essences' }));
    const ids = () => [...container.querySelectorAll('[data-essence-row]')].map(e => e.getAttribute('data-essence-row'));
    expect(container.querySelectorAll('[data-slot]').length).toBe(3);
    const [a, b] = BASE_ELEMENT_IDS;
    fireEvent.click(container.querySelector('[data-slot="0"]')!);
    fireEvent.click(container.querySelector(`[data-base="${a}"]`)!);
    expect(ids()).toEqual(elementsMatchingBases([a], ESSENCE_ELEMENT_IDS));
    expect(ids().length).toBeGreaterThan(1);
    fireEvent.click(container.querySelector('[data-slot="1"]')!);
    fireEvent.click(container.querySelector(`[data-base="${b}"]`)!);
    expect(ids()).toEqual(elementsMatchingBases([a, b], ESSENCE_ELEMENT_IDS));
    expect(ids().length).toBeLessThan(elementsMatchingBases([a], ESSENCE_ELEMENT_IDS).length);
    expect(container.querySelector('[data-cambista-essence-list]')).not.toBeNull();
  });

  it('Outros (24/11/2026): Recuperar energia/vida, 150 Créditos cada, energia até 5 por semana e vida 1; "cheio" e saldo bloqueiam; teto semanal vem do servidor', async () => {
    const buy = vi.fn(async () => ({ ok: false, reason: 'weekly-cap' }));
    const st = { energy: 2, maxEnergy: 10, hp: 1, maxHp: 3 };
    const { container } = abrirC({ language: 'pt-BR', credits: 300, onBuyRecovery: buy, recoveryState: st });
    fireEvent.click(screen.getByRole('tab', { name: 'Outros' }));
    const en = container.querySelector('[data-recovery-buy="energy"]') as HTMLButtonElement;
    const lf = container.querySelector('[data-recovery-buy="life"]') as HTMLButtonElement;
    expect(container.querySelector('[data-recovery-item="energy"]')!.textContent).toContain('Recuperar energia');
    expect(en.textContent).toContain('150'); expect(lf.textContent).toContain('150');
    expect(en.disabled).toBe(false);
    await act(async () => { fireEvent.click(en); });
    expect(buy).toHaveBeenCalledWith('energy');
    expect(container.querySelector('[data-recovery-msg]')!.textContent).toBe('Limite semanal atingido: volta na próxima semana.');
  });

  it('Outros: sem Créditos ou com energia/coração cheio o botão fica desabilitado (EN)', () => {
    const base = { energy: 10, maxEnergy: 10, hp: 3, maxHp: 3 };
    const a = abrirC({ credits: 300, onBuyRecovery: async () => ({ ok: true }), recoveryState: base });
    fireEvent.click(screen.getByRole('tab', { name: 'Other' }));
    expect((a.container.querySelector('[data-recovery-buy="energy"]') as HTMLButtonElement).disabled).toBe(true);
    expect((a.container.querySelector('[data-recovery-buy="life"]') as HTMLButtonElement).disabled).toBe(true);
    a.unmount();
    const b = abrirC({ credits: 100, onBuyRecovery: async () => ({ ok: true }), recoveryState: { energy: 1, maxEnergy: 10, hp: 1, maxHp: 3 } });
    fireEvent.click(screen.getByRole('tab', { name: 'Other' }));
    expect((b.container.querySelector('[data-recovery-buy="energy"]') as HTMLButtonElement).disabled).toBe(true); // 100 < 150
  });
});

describe('convite passivo (WP5.1)', () => {
  const convite = /stays here whenever you want to look/i;
  const abrirC = (p: Partial<Parameters<typeof CambistaSheet>[0]> = {}) =>
    renderWithCss(<CambistaSheet language="en-US" credits={3} onExchangeCredits={async () => true} {...p} />);

  it('mora na aba Bits do Cambista, DEPOIS da troca', () => {
    const { container } = abrirC({ accountTier: 'demo', onUnlock: () => {} });
    const troca = container.querySelector('[data-credit-exchange]')!;
    const card = screen.getByText(convite);
    expect(troca.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Essences' }));
    expect(screen.queryByText(convite)).toBeNull();
  });

  it('nunca na aba de Emblemas', () => {
    abrir({ stall: 'decoracao' });
    fireEvent.click(screen.getByRole('tab', { name: 'Honor' }));
    expect(screen.queryByText(convite)).toBeNull();
  });

  it('quem já pagou não vê; sem onUnlock não há botão que não leva a lugar nenhum', () => {
    const a = abrirC({ accountTier: 'paid', onUnlock: () => {} });
    expect(screen.queryByText(convite)).toBeNull();
    a.unmount();
    abrirC({ accountTier: 'demo' });
    expect(screen.queryByText(convite)).toBeNull();
  });
});

describe('Conquistas — filtro por categoria, sem coluna de zeros (WP4.12)', () => {
  const COM_CONTAGEM = MISSIONS.filter(m => m.target > 1);
  const zerado = Object.fromEntries(MISSIONS.map(m => [m.id, 0]));

  it('AUTOVERIFICAÇÃO: existem missões com alvo maior que 1', () => {
    expect(COM_CONTAGEM.length).toBeGreaterThan(0);
  });

  it('as abas são categorias, e cada uma mostra só as missões dela', () => {
    const { container } = renderWithCss(<ConquistasSheet language="pt-BR" missionProgress={zerado} />);
    for (const tab of screen.getAllByRole('tab')) {
      fireEvent.click(tab);
      const ids = Array.from(container.querySelectorAll('[data-mission]')).map(el => el.getAttribute('data-mission'));
      const cats = new Set(ids.map(id => MISSIONS.find(m => m.id === id)!.category));
      expect(ids.length).toBeGreaterThan(0);
      expect(cats.size).toBe(1);
    }
    // Nenhuma moeda nesta folha: Conquistas não vende.
    expect(container.textContent).not.toMatch(/Bits|Honra|Diamantes/);
  });

  it('sem progresso nenhum, nenhum "0/" aparece — e a condição em palavras sim', () => {
    const { container } = renderWithCss(<ConquistasSheet language="pt-BR" missionProgress={zerado} />);
    for (const tab of screen.getAllByRole('tab')) {
      fireEvent.click(tab);
      expect(container.textContent ?? '').not.toContain('0/');
    }
    // A condição em PALAVRAS é o que substitui o número.
    const m = COM_CONTAGEM[0];
    for (const tab of screen.getAllByRole('tab')) {
      fireEvent.click(tab);
      if (container.querySelector(`[data-mission="${m.id}"]`)) break;
    }
    // K6: a condição mora atrás do "?" do card.
    fireEvent.click(container.querySelector(`[data-mission="${m.id}"] [data-info-tip]`)!);
    expect(document.body.querySelector('[data-mission-how]')!.textContent).toContain(m.descPt);
  });

  it('com progresso real, o número VOLTA', () => {
    const m = COM_CONTAGEM[0];
    const andando = { ...zerado, [m.id]: 1 };
    const { container } = renderWithCss(<ConquistasSheet language="pt-BR" missionProgress={andando} />);
    for (const tab of screen.getAllByRole('tab')) {
      fireEvent.click(tab);
      if (container.querySelector(`[data-mission="${m.id}"]`)) break;
    }
    const li = container.querySelector(`[data-mission="${m.id}"]`)!;
    expect(li.textContent).toContain(`1/${m.target}`);
    fireEvent.click(li.querySelector('[data-info-tip]')!);
    expect(document.body.querySelector('[data-mission-how]')!.textContent).toContain(m.descPt);
  });

  it('concluída = anel primary-ink + check, e diz o que liberou', () => {
    const m = MISSIONS[0];
    const { container } = renderWithCss(<ConquistasSheet language="en-US" missionProgress={{ [m.id]: m.target }} />);
    const li = container.querySelector(`[data-mission="${m.id}"]`) as HTMLElement;
    expect(li.getAttribute('data-done')).toBe('true');
    expect(li.style.border).toContain('var(--sm2-primary-ink)');
    expect(li.textContent).toContain('Claimed'); // 14/10/2026 (§56): cumprida sem campo de resgate (save não migrado) vale como resgatada e diz onde comprar
  });
});

describe('L4 M4: "Do bosque" no TOPO do segmento, antes dos ~20 cenários da loja', () => {
  it('Background (D-27): com cenário do Bosque na posse, a seção "From the grove" volta (arte nova) antes da lista da loja', () => {
    const { container } = abrir({ stall: 'background', ownedBackgrounds: ['bg-room', 'bg-guild-copa'] });
    expect(container.querySelector('[data-guild-owned="bg"]')).toBeTruthy();
    expect(container.querySelector('[data-guild-owned-item="bg-guild-copa"]')).toBeTruthy();
    expect(container.querySelector(`[aria-label*="${bitsBg.nameEn}"]`)).toBeTruthy();
  });

  it('Decoração: a Concha da Maré também vem antes da lista; sem nada na posse, silêncio (nem o título)', () => {
    const { container, unmount } = abrir({ stall: 'decoracao', ownedFurniture: ['trophy-concha-mare'] });
    const stall = container.querySelector('[data-mercado-stall]') as HTMLElement;
    // P3 7.2: sem regra da decoração; a peça da roda mora dentro da prateleira, logo depois de "Já são seus".
    expect(container.querySelector('[data-decor-rule]')).toBeNull();
    const guild = container.querySelector('[data-guild-owned="furniture"]')!;
    expect(stall.querySelector('[data-shop-shelf]')!.contains(guild)).toBe(true);
    unmount();
    const vazio = abrir({ stall: 'decoracao' });
    expect(vazio.container.querySelector('[data-guild-owned]')).toBeNull();
  });
});
