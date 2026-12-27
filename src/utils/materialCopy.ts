/**
 * A TABELA ÚNICA dos 6 materiais, as MATÉRIAS DA MALHA (dono, 20/12/2026; lore em `docs/NARRATIVA-E-UNIVERSO.md`): nome, frase de lore, arte
 * e emoji de reserva. Nenhum outro arquivo escreve o nome de um material: trocar aqui troca em todas as telas. O id é só a chave do save.
 *
 * `art` é o arquivo em `src/assets/soulmon/materiais/<art>.png` (64x64, aprovados pelo dono em 20/12/2026).
 */
import type { MaterialId } from './buildingQuests';

export interface MaterialCopy { nameEn: string; namePt: string; loreEn: string; lorePt: string; art: string; /** Emoji de reserva. */ icon: string }

export const MATERIAL_COPY: Readonly<Record<MaterialId, MaterialCopy>> = {
  spark: { nameEn: 'Laughcap', namePt: 'Riso-de-chapéu', loreEn: 'A mushroom that opens when someone laughs nearby.', lorePt: 'Um cogumelo que abre quando alguém ri por perto.', art: 'laughcap', icon: '🍄' },
  ink: { nameEn: 'Memory Copper', namePt: 'Cobre-memória', loreEn: 'It carried so many voices that it kept one.', lorePt: 'Carregou tantas vozes que guardou uma.', art: 'memory-copper', icon: '🔶' },
  ore: { nameEn: 'Riftglass', namePt: 'Vidro de fenda', loreEn: 'Look through it and the layer below looks back.', lorePt: 'Olhe através dele e a camada de baixo olha de volta.', art: 'riftglass', icon: '🪟' },
  fang: { nameEn: 'Titanbone', namePt: 'Osso de titã', loreEn: 'From the beasts the arenas were built on.', lorePt: 'Das feras sobre as quais as arenas foram erguidas.', art: 'titanbone', icon: '🦴' },
  cipher: { nameEn: 'Formdew', namePt: 'Orvalho de forma', loreEn: 'Drips from crystals before they decide a shape.', lorePt: 'Pinga dos cristais antes de decidirem uma forma.', art: 'formdew', icon: '💧' },
  crest: { nameEn: 'Bondroot', namePt: 'Raiz de laço', loreEn: 'Grows only between two things that stayed close.', lorePt: 'Só cresce entre duas coisas que ficaram perto.', art: 'bondroot', icon: '🌱' },
};
