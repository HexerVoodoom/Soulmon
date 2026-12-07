import { useState } from 'react';
import { sm2Button } from './form/FormKit';
import { ConfirmDialog } from './ConfirmDialog';
import { CreditIcon } from './ui/CreditIcon';
import { ITEM_ART } from '../utils/itemArt';
import { FLASK_KEY, FLASK_PRICE } from '../utils/potionCosts';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/**
 * Comprar Frasco de Alma (dono, 02/12/2026): só o ícone do frasco, "x60" e o diamante dos Créditos, sem texto. O toque abre a MESMA
 * confirmação de antes; quem cobra é o servidor (`onBuy`). Usado no Centro de Evolução e no modal da Vesca.
 */
export function FlaskBuyButton({ language, onBuy }: { language: Language; onBuy: () => Promise<unknown> }) {
  const isPt = language === 'pt-BR';
  const [ask, setAsk] = useState(false);
  const [buying, setBuying] = useState(false);
  const rotulo = isPt ? `Comprar frasco (${FLASK_PRICE} Diamantes)` : `Buy flask (${FLASK_PRICE} Diamonds)`;
  return (
    <>
      <button type="button" data-flask-buy aria-label={rotulo} title={rotulo} disabled={buying} onClick={() => setAsk(true)}
        style={{ ...sm2Button('outline', buying, 'sm'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={24} height={24} draggable={false} />
        <span className="sm2-num">x{FLASK_PRICE}</span>
        <CreditIcon size={20} />
      </button>
      <ConfirmDialog isOpen={ask} language={language} title={tx('Frasco de Alma', 'Soul Flask')}
        message={isPt ? `Comprar 1 Frasco de Alma por ${FLASK_PRICE} Diamantes?` : `Buy 1 Soul Flask for ${FLASK_PRICE} Diamonds?`}
        onClose={() => setAsk(false)}
        onConfirm={() => { setAsk(false); if (buying) return; setBuying(true); void onBuy().finally(() => setBuying(false)); }} />
    </>
  );
}
