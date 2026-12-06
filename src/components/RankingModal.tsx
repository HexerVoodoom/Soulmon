import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '../utils/i18n';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { ModalFrame } from './ui/ModalFrame';
import { Icon } from './ui/Icon';
import { CristalChama } from './ui/CristalChama';
import { ModalInfo } from './ui/InfoTip';
import { useMolduraAtiva } from '../contexts/UiSkinContext';
import { tx } from '../utils/i18n';

/**
 * MODAL DO RANKING (18/11/2026, pedido do dono; REGISTRO §485): a moldura própria do ranking (`assets/soulmon/ui/ranking/`: ouro envelhecido,
 * faixas vermelhas, medalhas, placa de bronze, diamantes da alma) sobre o `ModalFrame`, como o modal Files. O conteúdo NÃO leva borda interna.
 * Os discos do topo já vêm desenhados na arte: o X (fechar, à esquerda) e o "i" (`ModalFrame info`, à direita) são SÓ glifos, centrados nos discos,
 * com alvo de toque transparente ≥ 44 px e foco visível discreto (sem círculo por cima). Geometria em `.sm2-moldura-modal--ranking` (`index.css`).
 */
export function RankingModal({ open, onClose, language, title, info, sobreTelas = false, children }: {
  open: boolean;
  onClose: () => void;
  language: Language;
  title: string;
  /** Texto do "i" (opcional; sem ele o disco fica decorativo). */
  info?: string;
  /** Abre ACIMA de telas cheias (o mapa do Rift, z 6000). */
  sobreTelas?: boolean;
  children: ReactNode;
}) {
  const isPt = language === 'pt-BR';
  const dialogRef = useDialogA11y<HTMLDivElement>(open, onClose);
  const peleComMoldura = useMolduraAtiva();
  if (!open) return null;
  // No <body>: dentro de uma folha com `transform` (AreaSheet) o `position: fixed` vira relativo a ela e o modal ficava com largura/altura erradas (texto cortado).
  const tela = (
    <div
      className={sobreTelas ? 'sm3-ranking-bg sm3-ranking-bg--sobre sm2-sheet-fade' : 'sm3-ranking-bg sm2-sheet-fade'}
      data-ranking-modal-bg=""
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {peleComMoldura ? (
      <ModalFrame
        ref={dialogRef}
        role="dialog"
        aria-modal={true}
        aria-label={title}
        title={title}
        className="sm3-ranking sm2-moldura-modal--ranking sm2-sheet-rise"
        data-ranking-modal=""
        fillOpacity={0}
        info={info ? { label: tx('Sobre o ranking', 'About the ranking'), content: info, language } : undefined}
      >
        {/* O CRISTAL-CHAMA no crescente de louro do topo (decorativo), como nos outros modais. */}
        <CristalChama tamanho={13} topo={-1.8} pulsar />
        <button type="button" className="sm3-ranking-fechar" onClick={onClose} aria-label={tx('Fechar', 'Close')}>
          <Icon name="close" size={20} tone="inherit" />
        </button>
        <div className="sm3-ranking-corpo" data-ranking-corpo="">{children}</div>
      </ModalFrame>
      ) : (
        /* Pele 'minimal' (P7 fase 2): folha lisa (`--sm2-surface`), sem arte de moldura e sem borda; ✕ à esquerda, título, "i" à direita (alvos de 44 px). */
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal={true}
          aria-label={title}
          tabIndex={-1}
          className="sm3-ranking sm3-ranking--lisa sm2-sheet-rise"
          data-ranking-modal=""
        >
          <div className="sm3-ranking-lisa__cabeca">
            <button type="button" className="sm3-ranking-lisa__fechar" data-ranking-fechar="" onClick={onClose} aria-label={tx('Fechar', 'Close')}>
              <Icon name="close" size={24} tone="inherit" />
            </button>
            <h2 className="sm2-title sm3-ranking-lisa__titulo">{title}</h2>
            {info ? <ModalInfo language={language} label={tx('Sobre o ranking', 'About the ranking')}>{info}</ModalInfo> : <span className="sm3-ranking-lisa__info-vazio" aria-hidden="true" />}
          </div>
          <div className="sm3-ranking-lisa__corpo" data-ranking-corpo="">{children}</div>
        </div>
      )}
    </div>
  );
  return typeof document === 'undefined' ? tela : createPortal(tela, document.body);
}
