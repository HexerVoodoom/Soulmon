// @vitest-environment jsdom
/**
 * A assinatura cosmética NA TELA (D10): divulgação pré-compra, "Gerenciar
 * assinatura" e a vitrine "Do trimestre" — PT e EN, voz do app.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';

vi.mock('../utils/playBilling', () => ({
  isBillingAvailable: vi.fn(() => true),
  getSubscriptionOffer: vi.fn(async () => ({ price: 'R$ 9,90', period: 'P3M' })),
  purchaseSubscription: vi.fn(),
  useStoreOpen: vi.fn(() => true),
  useMembershipSaleOpen: vi.fn(() => true),
  billingDisabledMessage: (isPt: boolean) => (isPt ? 'A lojinha está fechada por um tempinho' : 'The shop is closed for a little while'),
}));

import { isBillingAvailable, getSubscriptionOffer, purchaseSubscription, useStoreOpen, useMembershipSaleOpen } from '../utils/playBilling';
import { SubscriptionSection } from './SubscriptionSection';
import { MercadoStallSheet } from './mercado/MercadoSheets';
import { SUBSCRIPTION_ITEMS } from '../utils/shop';
import { _resetSubscriptionStatus, setSubscriptionFromEntitlement } from '../utils/subscription';

beforeEach(() => {
  _resetSubscriptionStatus();
  vi.mocked(isBillingAvailable).mockReturnValue(true);
  vi.mocked(getSubscriptionOffer).mockResolvedValue({ price: 'R$ 9,90', period: 'P3M' });
  vi.mocked(purchaseSubscription).mockReset();
  vi.mocked(useStoreOpen).mockReturnValue(true);
  vi.mocked(useMembershipSaleOpen).mockReturnValue(true);
});

describe('kill-switch BILLING_DISABLED na tela da assinatura', () => {
  it('loja fechada: o "Assinar" SOME, a mensagem amigável aparece e "Gerenciar" continua', async () => {
    vi.mocked(useStoreOpen).mockReturnValue(false);
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    await waitFor(() => expect(document.querySelector('[data-subscription-closed]')).toBeTruthy());
    expect(document.querySelector('[data-subscription-closed]')!.textContent).toMatch(/lojinha está fechada/);
    expect(document.querySelector('[data-subscription-subscribe]')).toBeNull();
    expect(document.querySelector('[data-subscription-manage]')).toBeTruthy();
  });
});

describe('Configurações — SubscriptionSection', () => {
  it('PT: mostra a divulgação pré-compra com o preço da Play e o botão de assinar', async () => {
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    await waitFor(() => expect(document.querySelector('[data-subscription-disclosure]')).toBeTruthy());
    const t = document.querySelector('[data-subscription-disclosure]')!.textContent!;
    expect(t).toContain('R$ 9,90 a cada 3 meses');
    expect(t).toMatch(/renova sozinha/);
    expect(t).toMatch(/cancelar/i);
    expect(screen.getByRole('button', { name: 'Assinar por R$ 9,90' })).toBeTruthy();
  });

  it('EN: price, every 3 months, renews automatically, how to cancel', async () => {
    vi.mocked(getSubscriptionOffer).mockResolvedValue({ price: '$1.99', period: 'P3M' });
    renderWithCss(<SubscriptionSection language="en-US" />);
    await waitFor(() => expect(document.querySelector('[data-subscription-disclosure]')).toBeTruthy());
    const t = document.querySelector('[data-subscription-disclosure]')!.textContent!;
    expect(t).toContain('$1.99 every 3 months');
    expect(t).toMatch(/renews automatically/);
    expect(screen.getByRole('button', { name: 'Subscribe for $1.99' })).toBeTruthy();
  });

  it('"Gerenciar assinatura" abre a Central de assinaturas da Play no SKU certo', async () => {
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    const a = (await screen.findByRole('link', { name: 'Gerenciar assinatura' })) as HTMLAnchorElement;
    expect(a.getAttribute('href')).toBe('https://play.google.com/store/account/subscriptions?sku=soulmon_member_1m&package=com.soulmon');
    expect(a.getAttribute('rel')).toContain('noopener');
  });

  it('EN: "Manage subscription"', async () => {
    renderWithCss(<SubscriptionSection language="en-US" />);
    expect(await screen.findByRole('link', { name: 'Manage subscription' })).toBeTruthy();
  });

  it('sem preço da Play (produto ainda não existe no Console): NÃO oferece a compra e não inventa preço', async () => {
    vi.mocked(getSubscriptionOffer).mockResolvedValue(null);
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    await waitFor(() => expect(screen.getByText(/não está disponível agora/)).toBeTruthy());
    expect(document.querySelector('[data-subscription-subscribe]')).toBeNull();
    expect(document.body.textContent).not.toMatch(/9,90/);
  });

  it('na web: diz que é do app Android, sem botão de assinar nem de gerenciar', () => {
    vi.mocked(isBillingAvailable).mockReturnValue(false);
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(screen.getByText(/disponível no app Android/)).toBeTruthy();
    expect(document.querySelector('[data-subscription-subscribe]')).toBeNull();
    expect(document.querySelector('[data-subscription-manage]')).toBeNull();
  });

  it('assinatura ativa: mostra o período, esconde o "Assinar" e mantém "Gerenciar"', async () => {
    setSubscriptionFromEntitlement({ subActive: true, subUntil: Date.UTC(2027, 0, 15) });
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(document.querySelector('[data-subscription-status="active"]')?.textContent).toMatch(/Assinatura ativa/);
    expect(document.querySelector('[data-subscription-subscribe]')).toBeNull();
    expect(screen.getByRole('link', { name: 'Gerenciar assinatura' })).toBeTruthy();
  });

  it('vencida: diz que o resgatado continua seu e volta a oferecer, sem culpa', async () => {
    setSubscriptionFromEntitlement({ subActive: false, subUntil: Date.UTC(2026, 5, 1) });
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(document.querySelector('[data-subscription-status="ended"]')?.textContent).toMatch(/continua seu/);
    await waitFor(() => expect(document.querySelector('[data-subscription-subscribe]')).toBeTruthy());
  });

  it('assinar com sucesso abre a vitrine (store) e avisa onde está', async () => {
    vi.mocked(purchaseSubscription).mockResolvedValue({ ok: true, ent: { tier: 'demo', credits: 0, adsLeft: 3, admin: false, subActive: true, subUntil: Date.now() + 1e9 } });
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Assinar por R$ 9,90' }));
    await waitFor(() => expect(screen.getByText(/O pacote do mês aparece em Arquivos/)).toBeTruthy());
    expect(purchaseSubscription).toHaveBeenCalledWith('soulmon_member_1m');
  });

  it('fechar a janela da Play é silêncio; pendente e erro têm texto próprio', async () => {
    vi.mocked(purchaseSubscription).mockResolvedValue({ ok: false, reason: 'cancelled' });
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Assinar por R$ 9,90' }));
    await waitFor(() => expect(purchaseSubscription).toHaveBeenCalledTimes(1));
    expect(document.querySelector('p[aria-live]')?.textContent).toBe('');

    vi.mocked(purchaseSubscription).mockResolvedValue({ ok: false, reason: 'pending' });
    fireEvent.click(screen.getByRole('button', { name: 'Assinar por R$ 9,90' }));
    await waitFor(() => expect(screen.getByText(/Pagamento em análise/)).toBeTruthy());
  });

  it('nada de trial nem de pressão na tela', async () => {
    renderWithCss(<SubscriptionSection language="pt-BR" />);
    await waitFor(() => expect(document.querySelector('[data-subscription-disclosure]')).toBeTruthy());
    expect(document.body.textContent).not.toMatch(/gr[aá]tis|teste|trial|só hoje|última chance/i);
  });
});

const base = {
  language: 'pt-BR' as const, points: 0, emblems: 0, credits: 0,
  ownedBackgrounds: ['bg-room'] as string[], equippedBackground: 'bg-room' as string | null,
  ownedFurniture: [] as string[], equippedDecor: {} as Record<string, string>,
  missionProgress: {} as Record<string, number>,
  onBuy: () => true, onExchangeCredits: async () => true, onEquip: () => {}, onEquipFurniture: () => {},
};
type Props = Parameters<typeof MercadoStallSheet>[0];
const abrir = (props: Partial<Props> & { stall: Props['stall'] }) => renderWithCss(<MercadoStallSheet {...base} {...props} />);
const shelf = (kind: 'bg' | 'furniture') => document.querySelector(`[data-subscription-shelf="${kind}"]`) as HTMLElement | null;

describe('Mercado — a vitrine "Do trimestre"', () => {
  const bgItem = SUBSCRIPTION_ITEMS.find(i => i.kind === 'bg')!;
  const furn = SUBSCRIPTION_ITEMS.find(i => i.kind === 'furniture')!;

  it('sem assinatura: o item APARECE escurecido e diz o porquê — nunca some em silêncio', () => {
    vi.mocked(useMembershipSaleOpen).mockReturnValue(false);
    abrir({ stall: 'background' });
    const s = shelf('bg')!;
    // P3 7.2: sem título visível; só o rótulo neutro de acessibilidade.
    expect(within(s).queryByRole('heading')).toBeNull();
    expect(s.getAttribute('aria-label')).toBe('Conjunto da assinatura');
    const row = s.querySelector(`[data-subscription-item="${bgItem.id}"]`)!;
    expect(row.getAttribute('data-state')).toBe('locked');
    expect(row.getAttribute('role')).toBe('group');
    expect(row.getAttribute('aria-label')).toMatch(/bloqueado/);
    expect(row.textContent).toMatch(/ainda não está à venda/);
    expect(within(s).queryByRole('button', { name: /Resgatar/ })).toBeNull();
  });

  it.each([false, null])('EN: sale open = %s says it is not on sale yet', open => {
    vi.mocked(useMembershipSaleOpen).mockReturnValue(open);
    abrir({ stall: 'background', language: 'en-US' });
    expect(shelf('bg')!.textContent).toMatch(/not on sale yet/);
  });

  it('venda aberta: diz que faz parte da assinatura e onde assinar', () => {
    vi.mocked(useMembershipSaleOpen).mockReturnValue(true);
    abrir({ stall: 'background' });
    const row = shelf('bg')!.querySelector('[data-state="locked"]')!;
    expect(row.textContent).toMatch(/Faz parte da assinatura\. Assine em Configurações, Sua conta\./);
    expect(row.getAttribute('aria-label')).toMatch(/Assine em Configurações/);
    expect(shelf('bg')!.textContent).not.toMatch(/ainda não está à venda/);
  });

  it('com assinatura: "Resgatar" chama o resgate com o id — sem preço, sem Bits', () => {
    const onClaimSubscription = vi.fn(() => true);
    abrir({ stall: 'background', subscriptionActive: true, onClaimSubscription });
    const s = shelf('bg')!;
    const btn = within(s).getByRole('button', { name: new RegExp(`${bgItem.namePt} — Resgatar`) });
    fireEvent.click(btn);
    expect(onClaimSubscription).toHaveBeenCalledWith(bgItem.id);
    expect(s.textContent).not.toMatch(/Bits|Honra/);
  });

  it('já resgatado: sai do Mercado (D-55; equipa em Editar Home), com ou sem assinatura', () => {
    abrir({ stall: 'background', ownedBackgrounds: ['bg-room', bgItem.id] });
    expect(document.querySelector(`[data-subscription-item="${bgItem.id}"]`)).toBeNull();
  });

  it('decoração já resgatada também sai', () => {
    abrir({ stall: 'decoracao', ownedFurniture: [furn.id] });
    expect(document.querySelector(`[data-subscription-item="${furn.id}"]`)).toBeNull();
  });

  it('a vitrine da assinatura não aparece na aba de Emblemas nem na de Créditos', () => {
    abrir({ stall: 'background', subscriptionActive: true });
    expect(shelf('bg')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Honra' }));
    expect(shelf('bg')).toBeNull();
  });
});

describe('venda fechada (MEMBERSHIP_SALE_OPEN desligada)', () => {
  it('quem nunca assinou não vê a seção; quem assina continua vendo o estado', async () => {
    vi.mocked(useMembershipSaleOpen).mockReturnValue(false);
    const { container, unmount } = renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(container.querySelector('[data-subscription-section]')).toBeNull();
    unmount();
    setSubscriptionFromEntitlement({ tier: 'demo', credits: 0, adsLeft: 0, subActive: true, subUntil: Date.now() + 86400000, subPlan: '1m' } as never);
    const r = renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(r.container.querySelector('[data-subscription-section]')).not.toBeNull();
  });
  it('venda fechada: quem assinou e venceu vê o estado, mas NÃO vê o botão Assinar', async () => {
    vi.mocked(useMembershipSaleOpen).mockReturnValue(false);
    setSubscriptionFromEntitlement({ tier: 'demo', credits: 0, adsLeft: 0, subActive: false, subUntil: Date.now() - 86400000, subPlan: '1m' } as never);
    const { container } = renderWithCss(<SubscriptionSection language="pt-BR" />);
    expect(container.querySelector('[data-subscription-status="ended"]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: /Assinar/ })).toBeNull();
  });
});
