/**
 * O ritmo do foco: mostra o atual ("25/5" = foco/descanso) com um lápis; o lápis abre as faixas prontas.
 * Faixas fixas de propósito (o baú depende delas, `JOURNEY_MODES`): nada de minuto livre, que viraria farm.
 */
import { useRef, useState } from 'react';
import { Segment, sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { Icon } from '../ui/Icon';
import { tx } from '../../utils/i18n';
import { FOCO_MODE_IDS, type FocoModeId } from '../../utils/focoModos';
import { lengthLabel } from '../../utils/focoSessao';

export function FocoRitmo({ mode, onChange }: { mode: FocoModeId; onChange: (m: FocoModeId) => void }) {
  const [open, setOpen] = useState(false);
  const pencil = useRef<HTMLButtonElement>(null);
  const pick = (m: FocoModeId) => { onChange(m); setOpen(false); requestAnimationFrame(() => pencil.current?.focus()); };
  return <div data-focus-rhythm style={{ display: 'grid', gap: 8 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ ...sm2Hint, margin: 0, flex: 1 }}>{tx('Foco / descanso (min)', 'Focus / rest (min)')}</span>
      <strong data-focus-rhythm-value className="sm2-num" style={{ ...sm2Text, fontSize: 'var(--sm2-text-lg, 20px)' }}>{lengthLabel(mode)}</strong>
      <button ref={pencil} type="button" data-focus-rhythm-edit aria-expanded={open} aria-label={tx('Editar ritmo', 'Edit rhythm')} onClick={() => setOpen(o => !o)}
        style={{ ...sm2Button(open ? 'primary' : 'outline'), minWidth: 44, minHeight: 44, padding: 0, justifyContent: 'center' }}>
        <Icon name="edit" size={20} tone="inherit" />
      </button>
    </div>
    {open && <div role="radiogroup" aria-label={tx('Ritmo', 'Rhythm')} style={{ display: 'flex', gap: 8 }}>
      {FOCO_MODE_IDS.map(m => <Segment key={m} alvo={m} selected={mode === m} onSelect={() => pick(m)} label={lengthLabel(m).replace('/', ' / ')} />)}
    </div>}
  </div>;
}
