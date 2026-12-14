import { useRef, type ReactNode } from 'react';
import { Icon } from './ui/Icon';
import { ModalInfo } from './ui/InfoTip';
import { useDialogA11y } from '../hooks/useDialogA11y';
import CAPA from '../assets/soulmon/ui/agenda/caderno-capa.webp';
import ESPIRAL from '../assets/soulmon/ui/agenda/caderno-espiral.webp';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/** A capa de couro (9-slice da arte) com X | título | (i) no topo, a folha com espiral no meio e o botão no rodapé. Substitui o ModalSheet aqui. */
export function Capa({ title, onClose, language, info, footer, children, pop, zIndex, dismissOnBackdrop = true }: {
  title: string; onClose: () => void; language: Language; info?: { label: string; content: ReactNode }; footer: ReactNode; children: ReactNode;
  pop?: boolean; zIndex: number; dismissOnBackdrop?: boolean;
}) {
  const ref = useDialogA11y<HTMLDivElement>(true, onClose);
  const comecouNoVeu = useRef(false);
  return (
    <div data-modal-backdrop className="sm2-sheet-fade sm2-capa-veu" data-pop={pop ? '' : undefined} style={{ zIndex }}
      onPointerDown={e => { comecouNoVeu.current = e.target === e.currentTarget; }}
      onClick={e => { if (dismissOnBackdrop && comecouNoVeu.current && e.target === e.currentTarget) onClose(); comecouNoVeu.current = false; }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="sm2-capa" style={{ borderImageSource: `url(${CAPA})` }}>
        <div className="sm2-capa-topo">
          <button type="button" className="sm2-capa-bt" onClick={onClose} aria-label={tx('Fechar', 'Close')}><Icon name="close" size={24} tone="inherit" /></button>
          <h2 className="sm2-capa-titulo">{title}</h2>
          {info ? <span className="sm2-capa-info"><ModalInfo language={language} label={info.label}>{info.content}</ModalInfo></span> : <span style={{ width: 44, flex: 'none' }} />}
        </div>
        <div className="sm2-capa-folha sm2-caderno">
          <div aria-hidden data-caderno-espiral className="sm2-capa-espiral" style={{ backgroundImage: `url(${ESPIRAL})` }} />
          <div aria-hidden className="sm2-capa-furos" />
          {children}
        </div>
        <div className="sm2-capa-pe">{footer}</div>
      </div>
    </div>
  );
}
