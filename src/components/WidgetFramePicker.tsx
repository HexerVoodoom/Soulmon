import { isDesktopStore } from '../utils/desktopStore';
import { useEffect, useState } from 'react';
import { Icon } from './ui/Icon';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { getLocalizedPrice, isBillingAvailable, useStoreOpen, billingDisabledMessage } from '../utils/playBilling';
import {
  WIDGET_FRAME_LCD, widgetFramePreview, widgetFrameProductId, widgetFrameRows, widgetFrameUnlockHint, type WidgetFramePickerData,
} from '../utils/widgetFrames';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/**
 * SELETOR DE MOLDURA DO WIDGET V-PET (dono, 04/11/2026). Mesma peça em dois lugares: aba "Widget" da lojinha de Background
 * (Mercado) e a linha "Moldura do widget" das Configurações. A padrão é grátis e sempre a primeira; as 20 de elemento mostram
 * "Em uso" / "Usar" quando já são do jogador e, quando trancadas, COMO destravar (evoluir para o elemento OU comprar).
 *
 * Compra = dinheiro real pela Play (`moldura_<elemento>`), em dois toques (Comprar -> Confirmar). O preço vem da PRÓPRIA Play
 * (`getLocalizedPrice`): sem plugin (web), loja fechada ou produto ainda não criado no Console, o botão fica "Indisponível" —
 * nunca um preço escrito à mão. A regra de posse e de concessão mora em `utils/widgetFrames.ts` e no servidor.
 */
export function WidgetFramePicker({ language, data, shopOnly = false }: { language: Language; data: WidgetFramePickerData; /** D-55 (Mercado): só o que dá para comprar; usar/trocar fica nas Configurações. */ shopOnly?: boolean }) {
  const isPt = language === 'pt-BR';
  const storeOpen = useStoreOpen();
  const [prices, setPrices] = useState<Record<string, string | null>>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ id: string; msg: string } | null>(null);
  // shopOnly: a recém-comprada fica até sair da aba, para o aviso "comprada" ser visto.
  const rows = widgetFrameRows(data.owned, data.selected, language).filter(r => !shopOnly || r.status === 'locked' || notice?.id === r.id);

  // Preço da Play só das trancadas, uma vez por lista de posse (produto inexistente devolve null = indisponível).
  const lockedKey = rows.filter(r => r.status === 'locked').map(r => r.id).join(',');
  useEffect(() => {
    if (!isBillingAvailable() || !lockedKey) return;
    let alive = true;
    for (const id of lockedKey.split(',')) {
      void getLocalizedPrice(widgetFrameProductId(id)).then(p => { if (alive) setPrices(prev => ({ ...prev, [id]: p })); });
    }
    return () => { alive = false; };
  }, [lockedKey]);

  const buy = async (id: string, name: string) => {
    setConfirming(null);
    setBusy(id);
    setNotice(null);
    const r = await data.onBuy(id);
    setBusy(null);
    if (r.ok) { setNotice({ id, msg: isPt ? `Moldura de ${name} comprada.` : `${name} frame purchased.` }); return; }
    const msg = r.reason === 'cancelled' ? tx('Compra cancelada. Nada foi cobrado.', 'Purchase cancelled. Nothing was charged.')
      : r.reason === 'billing-disabled' ? billingDisabledMessage(isPt)
        : r.reason === 'demo' ? ''
          : tx('Não deu para concluir a compra agora.', "Couldn't complete the purchase right now.");
    if (msg) setNotice({ id, msg });
  };

  const rowBox = { display: 'flex', alignItems: 'center', gap: 10, minHeight: 64, padding: '8px 12px', boxSizing: 'border-box', borderRadius: 'var(--sm2-radius-lg)', border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)' } as const;
  const preview = (id: string | null) => {
    const url = widgetFramePreview(id);
    return url
      ? (
        <span data-widget-frame-preview={id ?? 'default'} style={{ position: 'relative', flex: 'none', width: 90, height: 60 }}>
          {data.petSrc && (
            <img src={data.petSrc} alt="" style={{
              position: 'absolute', objectFit: 'contain', imageRendering: 'pixelated',
              left: `${WIDGET_FRAME_LCD.left * 100}%`, top: `${WIDGET_FRAME_LCD.top * 100}%`,
              width: `${WIDGET_FRAME_LCD.width * 100}%`, height: `${WIDGET_FRAME_LCD.height * 100}%`,
            }} />
          )}
          <img src={url} alt="" width={90} height={60} style={{ position: 'absolute', inset: 0, objectFit: 'contain' }} />
          <span data-widget-frame-clock aria-hidden="true" style={{
            position: 'absolute', top: `${WIDGET_FRAME_LCD.top * 100}%`, right: `${(1 - WIDGET_FRAME_LCD.left - WIDGET_FRAME_LCD.width) * 100 + 2}%`,
            font: '600 8px/1.2 sans-serif', color: '#E9F5F2', textShadow: '0 0 2px #000, 0 0 2px #000',
          }}>
            {new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </span>
        </span>
      )
      : <span aria-hidden="true" style={{ flex: 'none', width: 90, height: 60, boxSizing: 'border-box', borderRadius: 6, border: '1px dashed var(--sm2-line)' }} />;
  };
  const inUse = (
    <span data-widget-frame-inuse style={{ ...sm2Hint, flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <Icon name="check_circle" size={20} fill={1} tone="primary" />{tx('Em uso', 'In use')}
    </span>
  );

  return (
    <div data-widget-frame-picker style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p style={{ ...sm2Hint, margin: 0 }}>
        {isDesktopStore()
          ? tx('O casco do widget V-Pet. Cada elemento tem o seu: ele vem sozinho quando o Soulmon evolui para esse elemento.', 'The V-Pet widget casing. Each element has its own: it comes free when your Soulmon evolves into that element.')
          : tx('O casco do widget V-Pet. Cada elemento tem o seu: ele vem sozinho quando o Soulmon evolui para esse elemento, ou dá para comprar antes.', 'The V-Pet widget casing. Each element has its own: it comes free when your Soulmon evolves into that element, or you can buy it early.')}
      </p>

      {!shopOnly && <div data-widget-frame-item="default" style={rowBox}>
        {preview(null)}
        <span style={{ ...sm2Text, flex: 1, minWidth: 0, fontWeight: 500 }}>{tx('Padrão', 'Default')}</span>
        {data.selected === '' ? inUse : (
          <button type="button" data-widget-frame-use="default" style={{ ...sm2Button('outline', false, 'sm'), flex: 'none' }} onClick={() => data.onSelect(null)}>
            {tx('Usar', 'Use')}
          </button>
        )}
      </div>}

      {shopOnly && rows.length === 0 && <p data-widget-frame-empty style={{ ...sm2Hint, textAlign: 'center', padding: '16px 0', margin: 0 }}>{tx('Tudo daqui já é seu.', 'Everything here is already yours.')}</p>}
      {rows.map(r => {
        const price = prices[r.id];
        const canBuy = isBillingAvailable() && storeOpen === true && typeof price === 'string' && price !== '';
        return (
          <div key={r.id} data-widget-frame-item={r.id} data-status={r.status} style={{ ...rowBox, ...(r.status === 'locked' ? { borderStyle: 'dashed' } : {}) }}>
            {preview(r.id)}
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ ...sm2Text, fontWeight: 500, overflowWrap: 'anywhere' }}>{r.element}</span>
              {r.status === 'locked' && !isDesktopStore() && <span data-widget-frame-hint style={sm2Hint}>{widgetFrameUnlockHint(r.id, language)}</span>}
              {notice?.id === r.id && <span role="status" style={sm2Hint}>{notice.msg}</span>}
            </span>
            {r.status === 'selected' && inUse}
            {r.status === 'owned' && (
              <button type="button" data-widget-frame-use={r.id} style={{ ...sm2Button('outline', false, 'sm'), flex: 'none' }} onClick={() => data.onSelect(r.id)}>
                {tx('Usar', 'Use')}
              </button>
            )}
            {r.status === 'locked' && !isDesktopStore() && (
              busy === r.id ? (
                <span role="status" style={{ ...sm2Hint, flex: 'none' }}>{tx('Comprando…', 'Buying…')}</span>
              ) : confirming === r.id ? (
                <button type="button" data-widget-frame-confirm={r.id} style={{ ...sm2Button('primary', false, 'sm'), flex: 'none' }} onClick={() => { void buy(r.id, r.element); }}>
                  {tx('Confirmar', 'Confirm')} · {price}
                </button>
              ) : canBuy ? (
                <button type="button" data-widget-frame-buy={r.id} style={{ ...sm2Button('primary', false, 'sm'), flex: 'none' }}
                  aria-label={isPt ? `Comprar moldura de ${r.element} por ${price}` : `Buy ${r.element} frame for ${price}`}
                  onClick={() => { setNotice(null); setConfirming(r.id); }}>
                  {tx('Comprar', 'Buy')} · {price}
                </button>
              ) : (
                <button type="button" data-widget-frame-unavailable={r.id} disabled style={{ ...sm2Button('primary', true, 'sm'), flex: 'none' }}>
                  {tx('Indisponível', 'Unavailable')}
                </button>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
