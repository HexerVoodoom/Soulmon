import sapoArt from '../../assets/day-marks/sapo.png';
import griloArt from '../../assets/day-marks/grilo.png';
import sapoDepois from '../../assets/day-marks/sapo-depois.png';
import griloDepois from '../../assets/day-marks/grilo-depois.png';
import { tx } from '../../utils/i18n';
import type { MarkKind } from '../../utils/dayMarks';

/** Ícones do sapo e do grilo (P6, 64px com alfa; o navegador reduz a 56/32 com pixelated; D-39: 32 na linha da Home). */
const MARK_ART: Record<MarkKind, string | undefined> = { frog: sapoArt, cricket: griloArt };

/** D-98: o ícone de 'depois' (tarefa/hábito concluído na linha do Hoje). */
const MARK_ART_DONE: Record<MarkKind, string | undefined> = { frog: sapoDepois, cricket: griloDepois };

/** Textos por marcador (as chamadas `tx` precisam de literais para o contrato de i18n enxergar). */
export function markText(k: MarkKind, w: 'tray' | 'aria' | 'apply' | 'chosen' | 'held' | 'applied'): string {
  if (k === 'frog') {
    switch (w) {
      case 'tray': return tx('Sapo: a mais difícil, primeiro', 'Frog: hardest one first');
      case 'aria': return tx('Sapo: a mais difícil, faça primeiro', 'Frog: the hardest one, do it first');
      case 'apply': return tx('Marcar como sapo', 'Mark as frog');
      case 'chosen': return tx('Sapo: escolher tarefa', 'Frog: choose a task');
      case 'held': return tx('Sapo: na mão, toque numa tarefa marcada', 'Frog: in hand, tap a checked task');
      case 'applied': return tx('Sapo: aplicado, escolher outra tarefa', 'Frog: applied, choose another task');
    }
  }
  switch (w) {
    case 'tray': return tx('Grilo: leva 2 minutos', 'Cricket: takes 2 minutes');
    case 'aria': return tx('Grilo: leva 2 minutos', 'Cricket: takes 2 minutes');
    case 'apply': return tx('Marcar como grilo', 'Mark as cricket');
    case 'chosen': return tx('Grilo: escolher tarefa', 'Cricket: choose a task');
    case 'held': return tx('Grilo: na mão, toque numa tarefa marcada', 'Cricket: in hand, tap a checked task');
    case 'applied': return tx('Grilo: aplicado, escolher outra tarefa', 'Cricket: applied, choose another task');
  }
}

export function MarkIcon({ kind, size, label, done }: { kind: MarkKind; size: number; label?: string; done?: boolean }) {
  return <img src={(done ? MARK_ART_DONE : MARK_ART)[kind]} alt={label ?? ''} data-mark-icon={kind} data-mark-done={done ? '' : undefined} width={size} height={size} draggable={false} style={{ display: 'block', imageRendering: 'pixelated', flex: 'none' }} />;
}
