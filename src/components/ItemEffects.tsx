/**
 * O efeito de um item em tela: a caixa Poder/Harmonia/Benevolência (a mesma do criar tarefa) + as linhas de fome, energia, vida e
 * reforço. Sem `applied` mostra o que o item DÁ (card de usar); com `applied` mostra o que ENTROU. Os números vêm de `itemEffects.ts`.
 */
import { AttributePointsRow } from './ui/AttributePointsRow';
import { effectLines, HUNGER_TOKEN, type ItemEffect } from '../utils/itemEffects';
import { fomeCheio } from '../assets/soulmon/icones-ui';
import { tx } from '../utils/i18n';

/** Texto com o ícone da fome no lugar de `HUNGER_TOKEN`; o leitor de tela ouve o nome. */
export function HungerText({ text, isPt }: { text: string; isPt: boolean }) {
  const nome = tx('Fome', 'Hunger');
  return <>{text.split(HUNGER_TOKEN).flatMap((parte, i) => i === 0 ? [parte] : [
    <img key={i} data-hunger-icon src={fomeCheio} alt={nome} aria-label={nome} width={16} height={16} draggable={false}
      style={{ display: 'inline', imageRendering: 'pixelated', verticalAlign: 'text-bottom' }} />,
    parte,
  ])}</>;
}

export function ItemEffects({ itemKey, nominal, applied, notes = [], desc, isPt }: {
  itemKey: string; nominal: ItemEffect; applied?: ItemEffect; notes?: string[]; isPt: boolean;
  /** Descrição do item (card de usar): vai no topo, depois de "[fome] +N". */
  desc?: string;
}) {
  const p = nominal.points;
  const temPontos = !!(p.power || p.harmony || p.benevolence);
  const todas = [...effectLines(itemKey, nominal, isPt, applied), ...notes];
  const fome = desc ? todas.find(l => l.startsWith(HUNGER_TOKEN)) : undefined;
  const linhas = todas.filter(l => l !== fome);
  return (
    <span data-item-effects={applied ? 'applied' : 'preview'} style={{ display: 'flex', flexDirection: 'column', gap: 4, inlineSize: '100%', minInlineSize: 0 }}>
      {desc && (
        <span data-item-head style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
          {fome && <span data-effect-line className="sm2-num" style={{ whiteSpace: 'nowrap' }}><HungerText text={fome} isPt={isPt} /></span>}
          <span style={{ minInlineSize: 0 }}>{desc}</span>
        </span>
      )}
      {temPontos && <AttributePointsRow attributes={applied?.points ?? p} isPt={isPt} />}
      {linhas.map(l => <span key={l} data-effect-line><HungerText text={l} isPt={isPt} /></span>)}
    </span>
  );
}
