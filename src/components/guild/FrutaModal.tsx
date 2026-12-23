/**
 * O pop-up da fruta do Grove: confirmar a colheita ("Colher" / "Cancelar") e o "item ganho". Os dois são o `ForgeResultModal`
 * (o mesmo da poção elemental), com a arte e o nome da fruta. Sem texto de ajuda (dono).
 */
import { ForgeResultModal } from '../ForgeResultModal';
import { FRUIT_FOOD, type FruitSpecies } from '../../constants/labels';
import { FRUIT_ART } from '../../utils/frutaArt';
import { fruitRewards } from '../../utils/claCredit';
import type { PlantSpecies } from '../../utils/plantSpecies';
import { tx, type Language } from '../../utils/i18n';

/** A espécie do fruto que o servidor REALMENTE entregou (id desconhecido: nenhum pop-up de ganho). */
export function especieDoFruto(fruitId: string): PlantSpecies | null {
  const r = fruitRewards(fruitId).find(x => x.kind === 'fruit');
  return r && 'key' in r ? (r.key.split(':')[1] as PlantSpecies) : null;
}

export function FrutaModal({ language, especie, onClose, onColher }: {
  language: Language;
  especie: PlantSpecies;
  onClose: () => void;
  /** Presente = confirmação da colheita; ausente = a fruta já é do jogador ("item ganho"). */
  onColher?: () => void;
}) {
  const nome = FRUIT_FOOD[especie as FruitSpecies][language === 'pt-BR' ? 'pt' : 'en'];
  return (
    <ForgeResultModal language={language} zIndex={260} name={nome} onClose={onClose}
      title={onColher ? tx('Fruto', 'Fruit') : tx('Fruto colhido', 'Fruit harvested')}
      art={<img src={FRUIT_ART[especie]} alt="" width={96} height={96} draggable={false} style={{ imageRendering: 'pixelated' }} />}
      primary={onColher ? { label: tx('Colher', 'Harvest'), onClick: onColher } : undefined}
      closeLabel={onColher ? tx('Cancelar', 'Cancel') : tx('Fechar', 'Close')} />
  );
}
