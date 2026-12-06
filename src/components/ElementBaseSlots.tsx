import { useState } from 'react';
import { sm2Hint } from './form/FormKit';
import { elementIcon } from '../utils/elementIconArt';
import { elementLabel } from '../utils/arena';
import { elementoNomeDe } from '../utils/soulProfile/ficha/elementoNome';
import { BASE_ELEMENT_IDS } from '../utils/elementDex';
import { POTION_MAX_BASES } from '../utils/elementPotion';
import '../styles/lazy/ElementBaseSlots.css';
import { tx } from '../utils/i18n';

/**
 * Filtro de elementos BASE em três espaços lado a lado (dropdown). Dono único da UI do filtro: a Poção de Elemento (Laboratório) e as
 * Essências do Cambista usam este mesmo componente; a regra (E entre as bases) é `elementsMatchingBases` em `utils/elementPotion.ts`.
 */
export const elName = (id: string, isPt: boolean) => (BASE_ELEMENT_IDS.includes(id) ? elementLabel(id, isPt) : (isPt ? elementoNomeDe(id).pt : elementoNomeDe(id).en));

export function ElementIcon({ id, size }: { id: string; size: number }) {
  const src = elementIcon(id);
  return src ? <img src={src} alt="" aria-hidden="true" width={size} height={size} draggable={false} style={{ width: size, height: size, imageRendering: 'pixelated' }} /> : null;
}

export const emptySlots = (): (string | null)[] => Array.from({ length: POTION_MAX_BASES }, () => null);

export interface ElementBaseSlotsProps {
  slots: (string | null)[];
  isPt: boolean;
  /** Chamado com o índice e o novo valor (`null` limpa). */
  onChange: (index: number, id: string | null) => void;
}

export function ElementBaseSlots({ slots, isPt, onChange }: ElementBaseSlotsProps) {
  const [menu, setMenu] = useState<number | null>(null);
  const placeholder = tx('Escolher', 'Select');
  const placeholderLong = tx('Escolha um elemento', 'Select an element');
  const clear = tx('Limpar', 'Clear');
  const set = (i: number, id: string | null) => { onChange(i, id); setMenu(null); };
  return (
    <div style={{ position: 'relative' }}>
      {/* Campos de seleção (caixa com borda arredondada, como um dropdown): tocar abre o menu logo abaixo; a 1ª opção é sempre "Limpar". */}
      <div style={{ display: 'flex', gap: 8 }} data-potion-slots>
        {slots.map((id, i) => (
          <button key={i} type="button" data-slot={i} aria-haspopup="listbox" aria-expanded={menu === i}
            aria-label={`${i + 1}: ${id ? elName(id, isPt) : placeholderLong}`}
            onClick={() => setMenu(menu === i ? null : i)} className="sm2-lab-field">
            {id && <ElementIcon id={id} size={20} />}
            <span style={{ ...sm2Hint, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: id ? 'var(--sm2-ink)' : 'var(--sm2-muted)' }}>
              {id ? elName(id, isPt) : placeholder}
            </span>
            <span aria-hidden="true" className="sm2-lab-caret">{menu === i ? '▴' : '▾'}</span>
          </button>
        ))}
      </div>
      {menu !== null && (
        <ul role="listbox" data-potion-menu className="sm2-lab-menu">
          <li><button type="button" data-clear onClick={() => set(menu, null)} className="sm2-lab-option" data-muted="true">{clear}</button></li>
          {BASE_ELEMENT_IDS.filter(id => !slots.includes(id) || slots[menu] === id).map(id => (
            <li key={id}>
              <button type="button" role="option" aria-selected={slots[menu] === id} data-base={id} onClick={() => set(menu, id)} className="sm2-lab-option">
                <ElementIcon id={id} size={24} /><span>{elName(id, isPt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
