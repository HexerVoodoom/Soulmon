import { forwardRef, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { sm2Hint } from '../form/FormKit';
import { tx } from '../../utils/i18n';
import { MARK_KINDS, markIds, MAX_CRICKETS, type MarkKind } from '../../utils/dayMarks';
import type { DayMarks } from '../../utils/dayPlan';
import { markText, MarkIcon } from './markArt';

export interface MarkDragState { kind: MarkKind; x: number; y: number; overId: string | null }

/**
 * Arrastar por pointer events. Mouse: começa após 6px. Toque: só depois de segurar 150ms (para não brigar com a rolagem da lista);
 * mexer antes disso cancela. Ao soltar, `onDrop(kind, id da linha sob o dedo | null)`; `null` = fora da lista.
 * `direto` (tutorial do gesto, D-40): toque arrasta na hora, sem segurar — como o `arrastoDireto` da Mochila no tutorial de dar comida.
 */
export function useMarkDrag(onDrop: (kind: MarkKind, rowId: string | null) => void, direto = false) {
  const [drag, setDrag] = useState<MarkDragState | null>(null);
  const suppressClick = useRef(false);
  const drop = useRef(onDrop);
  drop.current = onDrop;
  const diretoRef = useRef(direto);
  diretoRef.current = direto;
  const unmount = useRef<(() => void) | null>(null);
  useEffect(() => () => unmount.current?.(), []);

  const begin = (kind: MarkKind, e: RPointerEvent) => {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY, t0 = Date.now(), touch = e.pointerType === 'touch' && !diretoRef.current;
    let active = false;
    const hit = (x: number, y: number) => (document.elementFromPoint?.(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-day-goal]')?.dataset.dayGoal ?? null;
    const end = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      unmount.current = null; setDrag(null);
    };
    const move = (ev: PointerEvent) => {
      if (!active) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        if (touch && Date.now() - t0 < 150) return end();
        active = true;
      }
      setDrag({ kind, x: ev.clientX, y: ev.clientY, overId: hit(ev.clientX, ev.clientY) });
    };
    const up = (ev: PointerEvent) => {
      end();
      if (!active) return;
      suppressClick.current = true; setTimeout(() => { suppressClick.current = false; }, 0);
      drop.current(kind, hit(ev.clientX, ev.clientY));
    };
    const cancel = () => end();
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    unmount.current = end;
  };
  return { drag, begin, suppressClick };
}

interface TrayProps {
  marks: DayMarks;
  held: MarkKind | null;
  onHold: (k: MarkKind) => void;
  onPointerDown: (k: MarkKind, e: RPointerEvent) => void;
  suppressClick: { current: boolean };
}

/** A bandeja: 2 quadrados de 56px (sapo e grilo). Contador "usados/limite"; cheio = esmaecido. */
export const DayMarksTray = forwardRef<HTMLButtonElement, TrayProps>(function DayMarksTray({ marks, held, onHold, onPointerDown, suppressClick }, frogRef) {
  return (
    <section data-day-marks-tray aria-label={tx('Sapo e grilo', 'Frog and cricket')} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <p style={{ ...sm2Hint, margin: 0 }}>{held ? tx('Toque numa tarefa marcada.', 'Tap a checked task.') : tx('Escolha 1 sapo ou até {n} grilos.', 'Pick 1 frog or up to {n} crickets.').replace('{n}', String(MAX_CRICKETS))}</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {MARK_KINDS.map(k => {
          const max = k === 'frog' ? 1 : MAX_CRICKETS;
          const used = markIds(marks, k).length;
          const applied = used >= max;
          return (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 140px', minWidth: 0 }}>
              <button
                type="button"
                ref={k === 'frog' ? frogRef : undefined}
                data-mark-square={k}
                data-applied={applied ? 'true' : undefined}
                aria-pressed={held === k}
                aria-label={markText(k, held === k ? 'held' : applied ? 'applied' : 'chosen')}
                onPointerDown={e => onPointerDown(k, e)}
                onClick={() => { if (!suppressClick.current) onHold(k); }}
                style={{
                  width: 56, height: 56, flex: 'none', display: 'grid', placeItems: 'center', position: 'relative', cursor: 'grab', touchAction: 'none',
                  background: 'var(--sm2-surface)', border: `2px solid ${held === k ? 'var(--sm2-primary)' : 'var(--sm2-line)'}`, borderRadius: 12, opacity: applied ? 0.5 : 1,
                }}
              >
                <MarkIcon kind={k} size={32} />
                {used > 0 && <span aria-hidden="true" style={{ position: 'absolute', right: 2, bottom: 0, fontSize: 'var(--sm2-text-xs)' }}>{used}/{max}</span>}
              </button>
              <span style={{ ...sm2Hint, margin: 0, minWidth: 0 }}>{markText(k, 'tray')}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
});

/** O ícone que acompanha o dedo durante o arrasto. */
export function DragGhost({ drag }: { drag: MarkDragState | null }) {
  if (!drag) return null;
  return <div aria-hidden="true" data-mark-ghost style={{ position: 'fixed', left: drag.x - 16, top: drag.y - 16, zIndex: 10001, pointerEvents: 'none' }}><MarkIcon kind={drag.kind} size={32} /></div>;
}
