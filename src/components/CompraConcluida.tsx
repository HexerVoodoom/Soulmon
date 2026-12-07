import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CtaButton } from './ui/CtaButton';
import { CreditIcon } from './ui/CreditIcon';
import { sigilArt } from '../utils/sigilArt';
import { useBackLayer } from '../utils/backStack';
import { tx } from '../utils/i18n';
import '../styles/lazy/PocaoCriada+PratoFeito.css';

/** Cores do confete: festa neutra, sem a paleta de identidade (sem turquesa/cobre). */
const CONFETE = ['#ffd84d', '#ff6b8b', '#ffffff', '#8fb3ff', '#ffa94d', '#c89bff'];

/**
 * "Compra concluída" (D-17 créditos / D-31 item desbloqueado, 07/12/2026): o MESMO molde de `PocaoCriada` (véu escuro, luz girando,
 * ícone grande, texto, OK; classes `sm2-potion-*`) + confete saindo de trás do ícone. Só é montado DEPOIS de o servidor confirmar a
 * compra (`purchase()` devolve `ok` com o entitlement). Fecha com um toque em qualquer ponto, Esc ou voltar.
 */
export function CompraConcluida({ kind, amount, onClose }: { kind: 'credits' | 'unlock'; /** Créditos comprados (kind="credits"). */ amount?: number; onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useBackLayer(true, onClose);
  useEffect(() => { ok.current?.focus(); }, []);
  const texto = kind === 'credits'
    ? tx('Parabéns, sua compra foi concluída com sucesso', 'Congratulations, your purchase was completed successfully')
    : tx('Parabéns, você desbloqueou o item', 'Congratulations, you unlocked the item');
  const art = kind === 'unlock' ? sigilArt('soullink') : undefined;
  const node = (
    <div role="dialog" aria-modal="true" aria-label={texto} data-compra-concluida={kind} className="sm2-potion-made" onClick={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="sm2-potion-stage" aria-hidden="true">
        <div className="sm2-potion-rays" data-potion-rays />
        <div className="sm2-confete" data-confete>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ '--a': `${i * 20}deg`, '--d': `${(i % 3) * 0.12}s`, background: CONFETE[i % CONFETE.length] } as React.CSSProperties} />
          ))}
        </div>
        {art
          ? <img src={art} alt="" width={160} height={160} draggable={false} data-compra-art className="sm2-potion-icon" />
          : <CreditIcon size={160} className="sm2-potion-icon" />}
      </div>
      {kind === 'credits' && amount != null && (
        <p data-compra-qtd className="sm2-potion-text">{tx('+{n} créditos', '+{n} credits').replace('{n}', String(amount))}</p>
      )}
      <p role="status" data-compra-texto className="sm2-potion-text">{texto}</p>
      <CtaButton ref={ok} width="auto" data-compra-ok>OK</CtaButton>
    </div>
  );
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
