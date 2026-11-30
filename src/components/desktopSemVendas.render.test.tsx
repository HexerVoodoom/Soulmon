// @vitest-environment jsdom
/**
 * Steam/desktop: nenhum preço, botão de compra/restauração ou menção a outra loja.
 * A web (sem a ponte do Electron) continua mostrando a oferta.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, screen, act } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { UnlockAccountModal } from './UnlockAccountModal';
import { UnlockNudge } from './UnlockNudge';
import { CreditsModal } from './CreditsModal';
import { SubscriptionSection } from './SubscriptionSection';
import { AccountSection } from './AccountSection';
import { CreditExchange } from './mercado/ShopShelf';
import { OvoCristal, OVO_TOQUES_PARA_BOTOES } from './OnboardingOvo';
import { RevealContaNaoPaga } from './RevealContaNaoPaga';

const VENDA = /R\$|US\$|Google|Play|Desbloque|Unlock|Restaurar compras|Restore|Assin|Subscri|Comprar Créditos|Get Credits|dinheiro real|real money/i;
const desktop = () => { (window as unknown as { soulmonDesktopAuth?: unknown }).soulmonDesktopAuth = { isDesktop: true, publish() {} }; };
const nada = () => {};

afterEach(() => { cleanup(); delete (window as unknown as { soulmonDesktopAuth?: unknown }).soulmonDesktopAuth; });

function superficies(language: 'pt-BR' | 'en-US') {
  return [
    <UnlockAccountModal key="u" language={language} reason="ovo" onUnlocked={nada} onClose={nada} />,
    <UnlockNudge key="n" language={language} reason="shop" onOpen={nada} />,
    <CreditsModal key="c" language={language} credits={0} accountTier="demo" canReroll={false}
      onWatchAd={async () => false} onBuyPack={async () => false} onReroll={nada} onClose={nada} />,
    <SubscriptionSection key="s" language={language} />,
    <AccountSection key="a" language={language} />,
    <CreditExchange key="e" language={language} credits={0} onExchangeCredits={async () => false} onGetCredits={nada} say={nada} />,
    <RevealContaNaoPaga key="r" isPt={language === 'pt-BR'} onDesbloquear={nada} />,
  ];
}

describe('desktop (Steam): sem superfície de venda', () => {
  for (const language of ['pt-BR', 'en-US'] as const) {
    it(`nenhum preço, compra ou loja (${language})`, async () => {
      desktop();
      for (const el of superficies(language)) {
        await act(async () => { renderWithCss(el); });
        expect(document.body.textContent).not.toMatch(VENDA);
        cleanup();
      }
    });
  }

  it('o modal de desbloqueio ainda fecha', () => {
    desktop();
    let fechou = 0;
    renderWithCss(<UnlockAccountModal language="en-US" reason="ovo" onUnlocked={nada} onClose={() => { fechou++; }} />);
    fireEvent.click(screen.getByText('Close'));
    expect(fechou).toBe(1);
  });

  it('o ovo não trava: sobra o guia, sem o botão de compra', () => {
    desktop();
    let guia = 0;
    renderWithCss(<OvoCristal language="en-US" comprado={false} ocupado={false} onConhecer={nada} onGuia={() => { guia++; }} onChocar={nada} />);
    for (let i = 0; i < OVO_TOQUES_PARA_BOTOES; i++) fireEvent.click(document.querySelector('[data-ovo-cristal]')!);
    expect(document.querySelector('[data-ovo-conhecer]')).toBeNull();
    fireEvent.click(document.querySelector('[data-ovo-guia]')!);
    expect(guia).toBe(1);
  });

  it('controle: na web a oferta continua com preço e compra', () => {
    renderWithCss(<UnlockAccountModal language="pt-BR" reason="ovo" onUnlocked={nada} onClose={nada} />);
    expect(document.body.textContent).toMatch(/Desbloquear — R\$/);
  });
});
