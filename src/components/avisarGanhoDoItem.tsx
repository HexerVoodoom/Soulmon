/**
 * O aviso depois de usar um item: quanto de cada tipo entrou e quanto a fome encheu (valor REAL, com os tetos). Item sem efeito
 * mensurável (buff semanal, poção, zerador) não avisa aqui: eles têm o próprio texto. Chamar FORA de updater de estado.
 */
import { toast } from 'sonner';
import { applyItem, nominalEffect, type ItemState } from '../utils/itemEffects';
import { ItemEffects } from './ItemEffects';
import { getFoodName } from './ItemsWindow';
import type { Language } from '../utils/i18n';

export function avisarGanhoDoItem(antes: ItemState, key: string, now: number, language: Language, extra?: string): void {
  const nominal = nominalEffect(key, antes.petPassive, now);
  const { effect, refused } = applyItem(antes, key, now);
  if (!nominal || !effect || refused) return;
  toast(getFoodName(key, language), {
    description: <ItemEffects itemKey={key} nominal={nominal} applied={effect} notes={extra ? [extra] : []} isPt={language === 'pt-BR'} />,
  });
}
