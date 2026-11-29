/**
 * O efeito de um item em tela: a caixa Poder/Harmonia/Benevolência (a mesma do criar tarefa) + as linhas de fome, energia, vida e
 * reforço. Sem `applied` mostra o que o item DÁ (card de usar); com `applied` mostra o que ENTROU. Os números vêm de `itemEffects.ts`.
 */
import { AttributePointsRow } from './ui/AttributePointsRow';
import { effectLines, type ItemEffect } from '../utils/itemEffects';

export function ItemEffects({ itemKey, nominal, applied, notes = [], isPt }: {
  itemKey: string; nominal: ItemEffect; applied?: ItemEffect; notes?: string[]; isPt: boolean;
}) {
  const p = nominal.points;
  const temPontos = !!(p.power || p.harmony || p.benevolence);
  const linhas = [...effectLines(itemKey, nominal, isPt, applied), ...notes];
  return (
    <span data-item-effects={applied ? 'applied' : 'preview'} style={{ display: 'flex', flexDirection: 'column', gap: 4, inlineSize: '100%', minInlineSize: 0 }}>
      {temPontos && <AttributePointsRow attributes={applied?.points ?? p} isPt={isPt} />}
      {linhas.map(l => <span key={l} data-effect-line>{l}</span>)}
    </span>
  );
}
