import { useBackLayer } from '../utils/backStack';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { dreamSceneArt } from '../utils/dreamScene';
import { hashDayKey } from '../utils/nightmares';
import { tx } from '../utils/i18n';

/**
 * D-123 (dono, 11/12/2026): Laboratório > Perfil > Arquivo, tocar num sonho salvo REABRE a cena dele. Só a cena: o panorama em tela
 * cheia que desliza para os lados (rolagem horizontal nativa), SEM Soulmon, SEM item, SEM Honra e sem fase de "pegar".
 */
export function DreamSceneViewer({ dreamId, src, label, onClose }: { dreamId: string; /** Outra pintura no lugar da do sonho (lugar já visitado). */ src?: string; label: string; onClose: () => void }) {
  const art = src ?? dreamSceneArt(hashDayKey(`dream-view|${dreamId}`), dreamId);
  useBackLayer(true, onClose);
  const ref = useDialogA11y<HTMLDivElement>(true, onClose);
  return (
    <div ref={ref} data-dream-viewer role="dialog" aria-modal="true" aria-label={label}
      style={{ position: 'fixed', inset: 0, zIndex: 210, backgroundColor: '#0b1620', overflowX: 'auto', overflowY: 'hidden', touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}>
      {art && <img data-dream-viewer-art src={art} alt={label} draggable={false} style={{ display: 'block', height: '100%', width: 'auto', maxWidth: 'none', minWidth: '100%', objectFit: 'cover' }} />}
      <button type="button" data-dream-viewer-close aria-label={tx('Fechar', 'Close')} onClick={onClose}
        style={{ position: 'fixed', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', right: 10, zIndex: 7, width: 44, height: 44, border: 0, borderRadius: 22, background: 'rgba(0,0,0,.45)', color: '#fff', lineHeight: '44px', cursor: 'pointer' }}>×</button>
    </div>
  );
}

export default DreamSceneViewer;
