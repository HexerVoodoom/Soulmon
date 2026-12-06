import type { CSSProperties } from 'react';
import { tx } from '../../utils/i18n';

/** Regressivo discreto das atividades do Refúgio (30/11/2026, pedido do dono). `role="timer"` não anuncia sozinho. */
export function TempoRestante({ ms, isPt, style }: { ms: number; isPt: boolean; style?: CSSProperties }) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const texto = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <p role="timer" data-refugio-timer aria-label={`${tx('Tempo restante', 'Time left')}: ${texto}`} className="sm2-num"
      style={{ margin: 0, textAlign: 'center', fontSize: 'var(--sm2-text-sm)', opacity: 0.6, ...style }}>
      {texto}
    </p>
  );
}
