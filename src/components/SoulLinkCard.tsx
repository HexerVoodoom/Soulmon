import { useState } from 'react';
import { sm2Button, sm2Hint, sm2Text, AlertLine } from './form/FormKit';
import { FULL_UNLOCK_SKU } from '../utils/monetization';
import { useUnlockPriceLabel } from '../utils/priceLabel';
import { purchase, isBillingAvailable, useStoreOpen, billingDisabledMessage } from '../utils/playBilling';
import { PLACEHOLDER_ART } from '../utils/placeholderArt';
import type { Entitlement } from '../utils/entitlements';
import { tx } from '../utils/i18n';

/** PONTO ÚNICO da arte do artefato (origem: `E:\Soulmon-assets\soul-link\soul-link.png`). Sem o arquivo, cai no cristal apagado. */
export const SOUL_LINK_ARTE = '/img/soul-link.png';

/**
 * D-30: o card grande do Soul Link, primeira coisa do "Ver evolução" da Vesca.
 * Comprar chama a Play direto (o mesmo SKU do UnlockAccountModal); fora do
 * Android, `onFallback` abre o modal de desbloqueio, que explica onde comprar.
 */
export function SoulLinkCard({ isPt, onUnlocked, onFallback, naParede = false }: { isPt: boolean; onUnlocked: (ent: Entitlement) => void; onFallback: () => void;
  /** D-29: dentro da fala do Mysterious Summon: CTA e preço em cima, sem a dica (a fala já diz), arte menor e saída para restaurar. */
  naParede?: boolean }) {
  const preco = useUnlockPriceLabel(isPt);
  const lojaAberta = useStoreOpen();
  const lojaFechada = isBillingAvailable() && lojaAberta === false;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  if (lojaFechada) return null;

  const comprar = async () => {
    if (!isBillingAvailable()) { onFallback(); return; }
    setBusy(true);
    setMessage(null);
    const result = await purchase(FULL_UNLOCK_SKU);
    setBusy(false);
    if (result.ok) { onUnlocked(result.ent); return; }
    if (result.reason === 'cancelled') return;
    setMessage(result.reason === 'billing-disabled' ? billingDisabledMessage(isPt)
      : tx('Não foi possível concluir a compra agora. Tente de novo em instantes.', "Couldn't complete the purchase right now. Please try again shortly.")
        // O código da Play (`billing-error-5`…) vai no fim: é o que o suporte precisa (mesma regra do UnlockAccountModal).
        + (result.reason && /^[a-z0-9-]{3,40}$/.test(result.reason) ? ` (${result.reason})` : ''));
  };

  const tam = naParede ? 96 : 160;
  return (
    <section data-soul-link-card className="sm2-soul-link-card">
      {naParede ? <>
      <p data-soul-link-preco style={{ ...sm2Text, fontWeight: 700, textAlign: 'center', margin: 0 }}>{preco}</p>
      <button type="button" data-soul-link-comprar style={{ ...sm2Button('primary', busy, 'lg'), width: '100%' }} disabled={busy} aria-busy={busy || undefined} onClick={comprar}>
        {busy ? tx('Abrindo a Google Play…', 'Opening Google Play…') : tx('Comprar o Soul Link', 'Buy the Soul Link')}
      </button>
      {message && <AlertLine>{message}</AlertLine>}
      <img src={SOUL_LINK_ARTE} alt="" aria-hidden="true" width={tam} height={tam}
        onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_ART.dormant; }}
        style={{ display: 'block', width: tam, height: tam, objectFit: 'contain', margin: '0 auto' }} />
      <p style={{ ...sm2Text, fontWeight: 700, textAlign: 'center', margin: 0 }}>Soul Link</p>
      {naParede && (
        <button type="button" data-soul-link-restaurar onClick={onFallback}
          style={{ ...sm2Hint, background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer', minBlockSize: 44, justifySelf: 'center' }}>
          {tx('Já comprei: restaurar compra', 'Already bought: restore purchase')}
        </button>
      )}
      </> : <>
      <img src={SOUL_LINK_ARTE} alt="" aria-hidden="true" width={tam} height={tam}
        onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_ART.dormant; }}
        style={{ display: 'block', width: tam, height: tam, objectFit: 'contain', margin: '0 auto' }} />
      <p style={{ ...sm2Text, fontWeight: 700, textAlign: 'center', margin: 0 }}>Soul Link</p>
      <p style={{ ...sm2Hint, textAlign: 'center', margin: 0 }}>
        {tx('Para evoluir além da forma rookie, o seu Soulmon precisa do Soul Link.', 'To evolve past the rookie form, your Soulmon needs the Soul Link.')}
      </p>
      <p data-soul-link-preco style={{ ...sm2Text, fontWeight: 700, textAlign: 'center', margin: 0 }}>{preco}</p>
      <button type="button" data-soul-link-comprar style={{ ...sm2Button('primary', busy, 'lg'), width: '100%' }} disabled={busy} aria-busy={busy || undefined} onClick={comprar}>
        {busy ? tx('Abrindo a Google Play…', 'Opening Google Play…') : tx('Comprar o Soul Link', 'Buy the Soul Link')}
      </button>
      {message && <AlertLine>{message}</AlertLine>}
      </>}
    </section>
  );
}
