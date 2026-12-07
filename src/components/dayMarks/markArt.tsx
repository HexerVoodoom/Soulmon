import sapoArt from '../../assets/day-marks/sapo.png';
import griloArt from '../../assets/day-marks/grilo.png';
import { tx } from '../../utils/i18n';
import type { MarkKind } from '../../utils/dayMarks';

/** Ícones do sapo e do grilo (P6, 64px com alfa; o navegador reduz a 56/16 com pixelated). */
const MARK_ART: Record<MarkKind, string | undefined> = { frog: sapoArt, cricket: griloArt };

/** Textos por marcador (as chamadas `tx` precisam de literais para o contrato de i18n enxergar). */
export function markText(k: MarkKind, w: 'tray' | 'aria' | 'apply' | 'chosen' | 'held' | 'applied' | 'key'): string {
  if (k === 'frog') {
    switch (w) {
      case 'tray': return tx('Sapo: a mais difícil, primeiro', 'Frog: hardest one first');
      case 'aria': return tx('Sapo: a mais difícil, faça primeiro', 'Frog: the hardest one, do it first');
      case 'apply': return tx('Marcar como sapo', 'Mark as frog');
      case 'chosen': return tx('Sapo: escolher tarefa', 'Frog: choose a task');
      case 'held': return tx('Sapo: na mão, toque numa tarefa marcada', 'Frog: in hand, tap a checked task');
      case 'applied': return tx('Sapo: aplicado, escolher outra tarefa', 'Frog: applied, choose another task');
      case 'key': return tx('+1 Chave do Brejo', '+1 Marsh Key');
    }
  }
  switch (w) {
    case 'tray': return tx('Grilo: leva 2 minutos', 'Cricket: takes 2 minutes');
    case 'aria': return tx('Grilo: leva 2 minutos', 'Cricket: takes 2 minutes');
    case 'apply': return tx('Marcar como grilo', 'Mark as cricket');
    case 'chosen': return tx('Grilo: escolher tarefa', 'Cricket: choose a task');
    case 'held': return tx('Grilo: na mão, toque numa tarefa marcada', 'Cricket: in hand, tap a checked task');
    case 'applied': return tx('Grilo: aplicado, escolher outra tarefa', 'Cricket: applied, choose another task');
    case 'key': return tx('+1 Chave Relâmpago', '+1 Lightning Key');
  }
}

export function MarkIcon({ kind, size, label }: { kind: MarkKind; size: number; label?: string }) {
  return <img src={MARK_ART[kind]} alt={label ?? ''} data-mark-icon={kind} width={size} height={size} draggable={false} style={{ display: 'block', imageRendering: 'pixelated', flex: 'none' }} />;
}
