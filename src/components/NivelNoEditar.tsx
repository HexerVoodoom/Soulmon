import { useEffect, useRef, useState } from 'react';
import { useCaixaAberta } from './caixaAberta';
import { Field, sm2Button, sm2Hint, sm2Label, sm2Text } from './form/FormKit';
import { Icon } from './ui/Icon';
import { ItensDoNivel, ListaDeItens } from './NivelItens';
import { OBS_MAX, atributosDoPasso, contagemAtributos, editarPassoAtual, limiteDeItens, nivelDe, passoAtual, textoDoNivel, textoMetaNivel, type AtributoNivel, type ComNivel, type PassoNivel } from '../utils/habitoNivel';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import { catalogIfLoaded } from '../data/catalogoCarga';

/**
 * O nível na tela Editar (dono, 02/12/2026): abaixo do nome, "LV2"/"LV3" + o que aumentou (com o "x2" dourado) + a observação, com um
 * botãozinho de editar (muda os itens marcados e a observação do nível atual; não muda o nível). Nível 1 não mostra nada.
 */
export function NivelNoEditar({ habito, language, onChange }: { habito: ComNivel; language: Language; onChange: (passos: PassoNivel[]) => void }) {
  const isPt = language === 'pt-BR';
  const n = nivelDe(habito);
  const p = passoAtual(habito);
  const caixa = useCaixaAberta();
  const [editandoLocal, setEditandoLocal] = useState(false);
  const editando = caixa ? caixa.aberta === 'passo' : editandoLocal;
  const setEditando = (v: boolean) => (caixa ? caixa.abrir(v ? 'passo' : null) : setEditandoLocal(v));
  const tituloRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (editando) tituloRef.current?.focus(); }, [editando]);
  const [marcados, setMarcados] = useState<AtributoNivel[]>(atributosDoPasso(p));
  const [obs, setObs] = useState(p?.obs ?? '');
  if (n === 1) return null;
  const abrir = () => { setMarcados(atributosDoPasso(p)); setObs(p?.obs ?? ''); setEditando(true); };
  const salvar = () => { onChange(editarPassoAtual(habito, { atributos: marcados, obs }, new Date())); setEditando(false); };
  const { itens, obs: obsAtual } = textoDoNivel(habito, isPt);

  if (editando) {
    return (
      <section data-nivel-edicao aria-label={tx('Mudar o passo', 'Change the step')} style={{ display: 'grid', gap: 8 }}>
        <p ref={tituloRef} tabIndex={-1} data-nivel-titulo style={{ ...sm2Hint, margin: 0, outline: 'none' }}>{limiteDeItens(n as 2 | 3) === 1 ? tx('Escolha 1', 'Pick 1') : tx('Escolha até 2', 'Pick up to 2')}</p>
        <ListaDeItens nivel={n as 2 | 3} marcados={marcados} anteriores={contagemAtributos(habito, n)} isPt={isPt} onChange={setMarcados} />
        <label style={sm2Label} htmlFor="sm-nivel-edit-obs">{tx('Observação (opcional)', 'Note (optional)')}</label>
        <Field id="sm-nivel-edit-obs" type="text" autoComplete="off" maxLength={OBS_MAX} value={obs} onChange={e => setObs(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" data-nivel-salvar onClick={salvar} style={{ ...sm2Button('primary'), flex: 1 }}>{tx('Salvar passo', 'Save step')}</button>
          <button type="button" onClick={() => setEditando(false)} style={{ ...sm2Button('outline'), flex: 1 }}>{tx('Cancelar', 'Cancel')}</button>
        </div>
      </section>
    );
  }
  return (
    <div data-nivel-linha style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>
          <span style={{ ...sm2Hint, fontWeight: 400 }}>{isPt ? 'Passo atual' : 'Current step'}</span>{' '}
          <span aria-label={isPt ? `Nível ${n}` : `Level ${n}`} style={{ color: 'var(--sm2-gold-ink)' }}>{textoMetaNivel(n, habito.catalogId ? catalogIfLoaded()?.[habito.catalogId]?.levels[n - 1]?.meta : undefined, isPt)}</span>
        </p>
        <div style={{ ...sm2Hint, margin: 0 }}><ItensDoNivel itens={itens} /></div>
        {obsAtual && <p style={{ ...sm2Hint, margin: '4px 0 0', fontStyle: 'italic' }}>{obsAtual}</p>}
      </div>
      <button type="button" data-nivel-editar onClick={abrir} aria-label={tx('Mudar o passo', 'Change the step')} title={tx('Mudar o passo', 'Change the step')}
        style={{ border: 0, background: 'none', minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sm2-primary-ink)', cursor: 'pointer' }}>
        <Icon name="edit" size={20} tone="inherit" />
      </button>
    </div>
  );
}
