import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CtaButton } from './ui/CtaButton';
import { sm2Button } from './form/FormKit';
import { CreditIcon } from './ui/CreditIcon';
import { SOUL_LINK_ARTE } from './SoulLinkCard';
import { useBackLayer } from '../utils/backStack';
import { tx } from '../utils/i18n';
import '../styles/lazy/PocaoCriada+PratoFeito.css';
import { useDialogA11y } from '../hooks/useDialogA11y';

/**
 * "Compra concluída" (D-17 créditos / D-31 item desbloqueado, 07/12/2026): o MESMO molde de `PocaoCriada` (véu escuro, luz girando,
 * ícone grande, texto, OK; classes `sm2-potion-*`). Só é montado DEPOIS de o servidor confirmar a
 * compra (a Play devolve `ok` com o entitlement). Fecha com um toque em qualquer ponto, Esc ou voltar.
 */
export function CompraConcluida({ kind, amount, onClose, onDepois }: { kind: 'credits' | 'unlock'; /** Diamantes comprados (kind="credits"). */ amount?: number; onClose: () => void;
  /** D-32b: saída que NÃO segue para o ritual (fica pendente; a Home e o Evoluir o retomam). Ausente = só OK. */ onDepois?: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  const sair = onDepois ?? onClose; // com "Depois", voltar/Esc/fundo adiam; só o OK segue
  useBackLayer(true, sair);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, sair);
  useEffect(() => { ok.current?.focus(); }, []);
  const texto = kind === 'credits'
    ? tx('Parabéns, sua compra foi concluída com sucesso', 'Congratulations, your purchase was completed successfully')
    : tx('Parabéns, você desbloqueou o item', 'Congratulations, you unlocked the item');
  const art = kind === 'unlock' ? SOUL_LINK_ARTE : undefined; // D-32: o item desbloqueado é o Soul Link (a arte da oferta)
  const node = (
    <div role="dialog" aria-modal="true" aria-label={texto} data-compra-concluida={kind} className="sm2-potion-made" onClick={sair} ref={dialogRef}>
      <div className="sm2-potion-stage" aria-hidden="true">
        <div className="sm2-potion-rays" data-potion-rays />
        {art
          ? <img src={art} alt="" width={160} height={160} draggable={false} data-compra-art className="sm2-potion-icon" />
          : <CreditIcon size={160} className="sm2-potion-icon" />}
      </div>
      {kind === 'credits' && amount != null && (
        <p data-compra-qtd className="sm2-potion-text">{tx('+{n} diamantes', '+{n} diamonds').replace('{n}', String(amount))}</p>
      )}
      <p role="status" data-compra-texto className="sm2-potion-text">{texto}</p>
      <CtaButton ref={ok} width="auto" data-compra-ok onClick={(e) => { e.stopPropagation(); onClose(); }}>{onDepois ? tx('Fazer o ritual', 'Do the ritual') : 'OK'}</CtaButton>
      {onDepois && (
        <button type="button" data-compra-depois style={{ ...sm2Button('ghost', false, 'sm'), color: '#fff' /* mesmo branco do .sm2-potion-text: o véu é escuro nos dois temas */ }}
          onClick={(e) => { e.stopPropagation(); onDepois(); }}>
          {tx('Depois', 'Later')}
        </button>
      )}
    </div>
  );
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
