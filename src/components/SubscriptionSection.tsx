import { isDesktopStore } from '../utils/desktopStore';
import { useEffect, useState } from 'react';
import { sm2ButtonSimples, sm2Hint, sm2Text } from './form/FormKit';
import type { Language } from '../utils/i18n';
import { isBillingAvailable, getSubscriptionOffer, purchaseSubscription, useStoreOpen, useMembershipSaleOpen, billingDisabledMessage, type SubscriptionOffer } from '../utils/playBilling';
import { formatarData, localeAtivo } from '../utils/formato';
import { tx } from '../utils/i18n';
import {
  MEMBER_SKUS, SUBSCRIPTION_SKU, manageSubscriptionUrl, subscriptionDisclosure,
  setSubscriptionFromEntitlement, useSubscriptionStatus,
} from '../utils/subscription';

/** Mesmo marco do servidor (`functions/api/_betaFull.js` › BETA_MEMBER_UNTIL): período até 2100 = vitalícia de beta tester. */
const BETA_MEMBER_UNTIL = Date.UTC(2100, 0, 1);

/**
 * Soulmon Membership, dentro de "Sua conta": quatro planos (mensal, 3, 6 e 12 meses).
 *
 * O que a tela precisa dizer ANTES da compra (política de assinaturas da Play):
 * o preço (o do ProductDetails, na moeda de quem olha — nunca escrito à mão), de
 * quanto em quanto tempo cobra, que renova sozinha e como cancelar. Sem teste
 * grátis, sem urgência, sem "melhor oferta": a voz é a do app, que diz o que é e
 * deixa a pessoa decidir.
 *
 * Sem preço real da Play (web, Play fora, produto ainda não criado) NÃO se oferece
 * a compra. Quem já é membro não compra outro plano aqui (o app não faz a troca:
 * um segundo plano cobraria em dobro); troca e cancelamento são na Play.
 */
const PLANOS: Record<string, { pt: string; en: string }> = {
  soulmon_member_1m: { pt: '1 mês', en: '1 month' },
  soulmon_member_3m: { pt: '3 meses', en: '3 months' },
  soulmon_member_6m: { pt: '6 meses', en: '6 months' },
  soulmon_member_12m: { pt: '12 meses', en: '12 months' },
};

export function SubscriptionSection({ language }: { language: Language }) {
  const isPt = language === 'pt-BR';
  const status = useSubscriptionStatus();
  const available = isBillingAvailable();
  /** Kill-switch `BILLING_DISABLED`: esconde o "Assinar"; gerenciar continua. */
  const lojaAberta = useStoreOpen();
  const vendaAberta = useMembershipSaleOpen();
  const lojaFechada = available && lojaAberta === false;
  /** `undefined` = ainda consultando; `null` = a Play não deu preço. */
  const [offers, setOffers] = useState<Record<string, SubscriptionOffer> | undefined>(available ? undefined : {});
  const [escolhido, setEscolhido] = useState(SUBSCRIPTION_SKU);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!available) return;
    let cancelled = false;
    void Promise.all(MEMBER_SKUS.map(async sku => [sku, await getSubscriptionOffer(sku)] as const)).then(pares => {
      if (cancelled) return;
      setOffers(Object.fromEntries(pares.filter((x): x is readonly [typeof x[0], SubscriptionOffer] => !!x[1])));
    });
    return () => { cancelled = true; };
  }, [available]);

  const date = (ms: number) => formatarData(ms, { day: 'numeric', month: 'long', year: 'numeric' }, localeAtivo(isPt));
  const aVenda = MEMBER_SKUS.filter(sku => offers?.[sku] && subscriptionDisclosure(language, offers[sku].price, offers[sku].period));
  const sku = (aVenda as readonly string[]).includes(escolhido) ? escolhido : aVenda[0];
  const offer = sku ? offers?.[sku] : undefined;
  const disclosure = offer ? subscriptionDisclosure(language, offer.price, offer.period) : null;

  const subscribe = async () => {
    if (busy || !sku) return;
    setBusy(true);
    setMessage('');
    const r = await purchaseSubscription(sku);
    setBusy(false);
    if (r.ok) {
      setSubscriptionFromEntitlement(r.ent);
      setMessage(tx('Assinatura ativa. O pacote do mês aparece em Arquivos.', 'Subscription active. Your monthly pack shows up in Files.'));
      return;
    }
    if (r.reason === 'cancelled') return; // fechar a janela da Play não é erro
    if (r.reason === 'pending') {
      setMessage(tx('Pagamento em análise na Google Play. Quando confirmar, a assinatura abre sozinha.', 'Payment is being reviewed by Google Play. Once confirmed, the subscription opens by itself.'));
    } else if (r.reason === 'order-in-use') {
      setMessage(tx('Esta assinatura já está ligada a outra conta Soulmon. Entre com o e-mail usado na compra.', 'This subscription is already linked to another Soulmon account. Sign in with the email used at purchase.'));
    } else if (r.reason === 'no-base-offer' || r.reason === 'offer-not-allowed') {
      setMessage(tx('Essa assinatura não está disponível agora.', 'This subscription is not available right now.'));
    } else {
      setMessage(tx('Não deu para concluir agora. Se a cobrança saiu, a assinatura aparece sozinha quando o app abrir de novo.', 'Could not finish right now. If you were charged, the subscription shows up by itself next time the app opens.'));
    }
  };

  if (isDesktopStore()) return null;
  // Venda fechada: quem nunca assinou não vê nada; quem assina (ou assinou) segue vendo o estado e o "Gerenciar".
  if (vendaAberta !== true && status.until === 0) return null;

  return (
    <div data-subscription-section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p style={{ ...sm2Text, margin: 0, fontWeight: 500 }}>
        Soulmon Membership
      </p>

      {status.until > 0 && (
        <p data-subscription-status={status.active ? 'active' : 'ended'} style={{ ...sm2Hint, margin: 0 }}>
          {status.active && status.until >= BETA_MEMBER_UNTIL
            ? (isPt ? 'Assinatura vitalícia de beta tester. Obrigado por testar o Soulmon!' : 'Lifetime membership for beta testers. Thanks for testing Soulmon!')
            : status.active
            ? (isPt ? `Assinatura ativa${status.sku ? ` (${PLANOS[status.sku].pt})` : ''}. Período atual até ${date(status.until)}.` : `Subscription active${status.sku ? ` (${PLANOS[status.sku].en})` : ''}. Current period until ${date(status.until)}.`)
            : (isPt ? `Sua assinatura terminou em ${date(status.until)}. O que você resgatou continua seu.` : `Your subscription ended on ${date(status.until)}. What you claimed is still yours.`)}
        </p>
      )}

      {status.active && (
        <p data-subscription-flask style={{ ...sm2Hint, margin: 0 }}>{tx('Inclui 1 Frasco de Alma extra por mês. Receba no Laboratório.', 'Includes 1 extra Soul Flask each month. Claim it in the Laboratory.')}</p>
      )}

      {!available && (
        <p style={{ ...sm2Hint, margin: 0 }}>
          {tx('A assinatura fica disponível no app Android (Google Play).', 'The subscription is available in the Android app (Google Play).')}
        </p>
      )}

      {vendaAberta === true && available && !status.active && offers === undefined && (
        <p style={{ ...sm2Hint, margin: 0 }}>{tx('Consultando o preço na Google Play…', 'Checking the price on Google Play…')}</p>
      )}

      {vendaAberta === true && available && !status.active && offers !== undefined && !disclosure && (
        <p style={{ ...sm2Hint, margin: 0 }}>
          {tx('A assinatura não está disponível agora. Tente de novo mais tarde.', 'The subscription is not available right now. Try again later.')}
        </p>
      )}

      {lojaFechada && !status.active && (
        <p data-subscription-closed style={{ ...sm2Hint, margin: 0 }}>{billingDisabledMessage(isPt)}</p>
      )}

      {vendaAberta === true && available && !lojaFechada && !status.active && disclosure && (
        <>
          <div role="radiogroup" aria-label={tx('Plano', 'Plan')} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {aVenda.map(id => (
              <button key={id} type="button" role="radio" aria-checked={id === sku} data-subscription-plan={id} onClick={() => setEscolhido(id)} disabled={busy}
                style={{ ...sm2ButtonSimples(id === sku ? 'primary' : 'outline'), width: '100%', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span>{isPt ? PLANOS[id].pt : PLANOS[id].en}</span>
                <span>{offers![id].price}</span>
              </button>
            ))}
          </div>
          <div data-subscription-disclosure style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {disclosure.map(line => <p key={line} style={{ ...sm2Hint, margin: 0 }}>{line}</p>)}
          </div>
          <button type="button" data-subscription-subscribe onClick={subscribe} disabled={busy} style={{ ...sm2ButtonSimples('primary', busy), width: '100%' }}>
            {busy
              ? tx('Abrindo a Google Play…', 'Opening Google Play…')
              : (isPt ? `Assinar por ${offer!.price}` : `Subscribe for ${offer!.price}`)}
          </button>
        </>
      )}

      {(available || status.until > 0) && (
        <a
          data-subscription-manage
          href={manageSubscriptionUrl(status.sku)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...sm2ButtonSimples('outline'), width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box' }}
        >
          {tx('Gerenciar assinatura', 'Manage subscription')}
        </a>
      )}

      <p aria-live="polite" style={{ ...sm2Hint, margin: 0, minHeight: 18 }}>{message}</p>
    </div>
  );
}
