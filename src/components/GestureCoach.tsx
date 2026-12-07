import { useLayoutEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './ui/Icon';
import { usePrefersReducedMotion } from './ui/Viewport';
import { sm2Button } from './form/FormKit';
import { tx } from '../utils/i18n';
import maoArt from '../assets/day-marks/mao.png';

interface Props {
  from: RefObject<HTMLElement | null>;
  to: RefObject<HTMLElement | null>;
  gesture: 'drag' | 'tap';
  /** Termina no "Pular" ou quando o dono do coach chama (1º gesto real). Quem persiste "já viu" é o pai. */
  onDone: () => void;
  text: string;
}

const PAD = 6;
type Box = { x: number; y: number; w: number; h: number };
const box = (el: HTMLElement | null): Box | null => { const r = el?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; };

/**
 * Tutorial de gesto reutilizável: véu a 60% com "buracos" sobre a origem e o destino (o véu não bloqueia toques, então os dois
 * seguem clicáveis), mão em loop de 1,6s e "Pular". Com movimento reduzido: seta estática.
 */
export function GestureCoach({ from, to, gesture, onDone, text }: Props) {
  const reduced = usePrefersReducedMotion();
  const [boxes, setBoxes] = useState<{ a: Box; b: Box } | null>(null);
  useLayoutEffect(() => {
    const measure = () => { const a = box(from.current), b = box(to.current); setBoxes(a && b ? { a, b } : null); };
    measure();
    window.addEventListener('resize', measure); window.addEventListener('scroll', measure, true);
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [from, to]);
  if (!boxes) return null;
  const { a, b } = boxes;
  const hole = (r: Box) => <rect x={r.x - PAD} y={r.y - PAD} width={r.w + PAD * 2} height={r.h + PAD * 2} rx={12} fill="black" />;
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const dx = gesture === 'drag' ? bx - ax : 0, dy = gesture === 'drag' ? by - ay : 0;
  return createPortal(
    <div data-gesture-coach role="group" aria-label={text} style={{ position: 'fixed', inset: 0, zIndex: 10000, pointerEvents: 'none' }}>
      <svg width="100%" height="100%" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        <defs><mask id="gesture-coach-mask"><rect width="100%" height="100%" fill="white" />{hole(a)}{hole(b)}</mask></defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.6)" mask="url(#gesture-coach-mask)" />
      </svg>
      {reduced ? (
        <span data-gesture-coach-arrow aria-hidden="true" style={{ position: 'absolute', left: ax, top: (ay + by) / 2, transform: 'translate(-50%, -50%)', color: 'white' }}><Icon name="arrow_forward" size={32} tone="inherit" /></span>
      ) : (
        <>
          <style>{`@keyframes sm-coach-hand{0%{transform:translate(0,0) scale(1);opacity:0}15%{opacity:1}25%{transform:translate(0,0) scale(.85)}75%{transform:translate(var(--dx),var(--dy)) scale(.85);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}`}</style>
          <span data-gesture-coach-hand aria-hidden="true" style={{ position: 'absolute', left: ax - 16, top: ay - 16, animation: 'sm-coach-hand 1.6s ease-in-out infinite', ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px` }}><img src={maoArt} alt="" width={32} height={32} draggable={false} style={{ display: 'block', imageRendering: 'pixelated' }} /></span>
        </>
      )}
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, pointerEvents: 'auto' }}>
        <p role="status" data-gesture-coach-text style={{ margin: 0, color: 'white', textAlign: 'center', fontWeight: 600 }}>{text}</p>
        <button type="button" data-gesture-coach-skip onClick={onDone} style={{ ...sm2Button('outline'), minHeight: 44 }}>{tx('Pular', 'Skip')}</button>
      </div>
    </div>,
    document.body,
  );
}
