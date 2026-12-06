import { useEffect, useRef, useState } from 'react';
import { SEGUNDOS_PARA_CONTINUAR } from '../../utils/loadingMinimo';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/**
 * A tela de loading PRONTA: botão "Toque para continuar" embaixo e a contagem 5→1 no canto superior direito; no zero
 * segue sozinha. O botão cobre a tela inteira (o toque vale em qualquer lugar). A contagem é `aria-hidden` (o leitor de tela não a ouve); o botão é focável.
 */
export function Continuar({ language, onContinuar }: { language: Language; onContinuar: () => void }) {
  const [resta, setResta] = useState(SEGUNDOS_PARA_CONTINUAR);
  const feito = useRef(false);
  const seguir = useRef(onContinuar);
  seguir.current = onContinuar;
  const continuar = () => { if (!feito.current) { feito.current = true; seguir.current(); } };
  useEffect(() => {
    if (resta === 0) { continuar(); return; }
    const t = setTimeout(() => setResta(resta - 1), 1000);
    return () => clearTimeout(t);
  }, [resta]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {resta > 0 && <span className="sm2-contagem" data-conta aria-hidden="true">{resta}</span>}
      <button type="button" className="sm2-continuar" data-continuar onClick={e => { e.stopPropagation(); continuar(); }}>
        {tx('Toque para continuar', 'Tap to continue')}
      </button>
    </>
  );
}
