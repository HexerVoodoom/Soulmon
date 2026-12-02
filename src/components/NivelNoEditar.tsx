import { useState } from 'react';
import { Chip, Field, sm2Button, sm2Hint, sm2Label, sm2Text } from './form/FormKit';
import { Icon } from './ui/Icon';
import { ATRIBUTOS_NIVEL, OBS_MAX, atributoAumentado, editarPassoAtual, nivelDe, passoAtual, rotuloAtributo, type AtributoNivel, type ComNivel, type PassoNivel } from '../utils/habitoNivel';
import type { Language } from '../utils/i18n';

/**
 * O nível na tela Editar (dono, 02/12/2026): abaixo do nome, "Nível N" + o que aumentou + a observação, com um botãozinho de editar
 * (muda o atributo e a observação do nível atual; não muda o nível). Nível 1 não mostra nada.
 */
export function NivelNoEditar({ habito, language, onChange }: { habito: ComNivel; language: Language; onChange: (passos: PassoNivel[]) => void }) {
  const isPt = language === 'pt-BR';
  const n = nivelDe(habito);
  const p = passoAtual(habito);
  const [editando, setEditando] = useState(false);
  const [atributo, setAtributo] = useState<AtributoNivel | undefined>(p?.atributo);
  const [obs, setObs] = useState(p?.obs ?? '');
  if (n === 1) return null;
  const abrir = () => { setAtributo(p?.atributo); setObs(p?.obs ?? ''); setEditando(true); };
  const salvar = () => { onChange(editarPassoAtual(habito, { atributo, obs }, new Date())); setEditando(false); };

  if (editando) {
    return (
      <section data-nivel-edicao aria-label={isPt ? 'Editar o nível' : 'Edit the level'} style={{ display: 'grid', gap: 8 }}>
        <div role="group" aria-label={isPt ? 'O que aumentou' : 'What was raised'} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ATRIBUTOS_NIVEL.map(a => <Chip key={a} selected={atributo === a} onToggle={() => setAtributo(a)}>{rotuloAtributo(a, isPt)}</Chip>)}
        </div>
        <label style={sm2Label} htmlFor="sm-nivel-edit-obs">{isPt ? 'Observação (opcional)' : 'Note (optional)'}</label>
        <Field id="sm-nivel-edit-obs" type="text" autoComplete="off" maxLength={OBS_MAX} value={obs} onChange={e => setObs(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" data-nivel-salvar onClick={salvar} style={{ ...sm2Button('primary'), flex: 1 }}>{isPt ? 'Salvar' : 'Save'}</button>
          <button type="button" onClick={() => setEditando(false)} style={{ ...sm2Button('outline'), flex: 1 }}>{isPt ? 'Cancelar' : 'Cancel'}</button>
        </div>
      </section>
    );
  }
  return (
    <div data-nivel-linha style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600, color: 'var(--sm2-gold-ink)' }}>{isPt ? `Nível ${n}` : `Level ${n}`}</p>
        {p?.atributo && <p style={{ ...sm2Hint, margin: 0 }}>{atributoAumentado(p.atributo, isPt)}</p>}
        {p?.obs && <p style={{ ...sm2Hint, margin: 0, fontStyle: 'italic' }}>{p.obs}</p>}
      </div>
      <button type="button" data-nivel-editar onClick={abrir} aria-label={isPt ? 'Editar o nível' : 'Edit the level'}
        style={{ border: 0, background: 'none', minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sm2-primary-ink)', cursor: 'pointer' }}>
        <Icon name="edit" size={20} tone="inherit" />
      </button>
    </div>
  );
}
