// Catálogo visual dos prêmios de Natal (chunk lazy, entra por `catalogosNovos.ts`; a lógica é `natal.ts`). Arte final aprovada
// (`docs/design/ARTE-NATAL.md`): troca de arte mantém os MESMOS nomes de arquivo (a moldura é achada pelo id nas duas pastas).
// NUNCA à venda: a posse vem só do servidor (`unlock` aponta para missão inexistente).
import type { ShopItem } from './shop';
import type { AvatarFrame } from './frames';
import fundo from '../assets/backgrounds/natal-fundo.webp';
import caixa from '../assets/decor/furn-natal-caixa.png';
import caixas from '../assets/decor/furn-natal-caixas.png';
import fundoNeve from '../assets/backgrounds/natal-fundo-neve.webp';
import neve from '../assets/backgrounds/natal-neve.webp';
import guirlanda from '../assets/decor/furn-natal-guirlanda.png';
import arvore from '../assets/decor/furn-natal-arvore.png';
import pisca from '../assets/decor/furn-natal-pisca.png';
import piscaAceso from '../assets/decor-fx/furn-natal-pisca-aceso.png';
import arvoreLuzA from '../assets/decor-fx/natal-arvore-luz-a.png';
import arvoreLuzB from '../assets/decor-fx/natal-arvore-luz-b.png';
import piscaLuzA from '../assets/decor-fx/natal-pisca-luz-a.png';
import piscaLuzB from '../assets/decor-fx/natal-pisca-luz-b.png';
import { NATAL_ARVORE_ID, NATAL_CAIXA_ID, NATAL_CAIXAS_ID, NATAL_GUIRLANDA_ID, NATAL_FUNDO_ID, NATAL_MOLDURA_ID, NATAL_NEVE_ID, NATAL_PISCA_ID } from './natal';

export const NATAL_FUNDO: ShopItem = {
  id: NATAL_FUNDO_ID, kind: 'bg', icon: '🎄',
  namePt: 'Fundo Winterveil', nameEn: 'Winterveil Background',
  descPt: 'Ganho no evento Winterveil de 2026', descEn: 'Earned in the 2026 Winterveil event',
  price: 0, unlock: { kind: 'mission', missionId: 'natal-fundo-grant' },
};
export const NATAL_FUNDO_CENARIO = {
  id: NATAL_FUNDO_ID, namePt: NATAL_FUNDO.namePt, nameEn: NATAL_FUNDO.nameEn, css: `url(${fundo})`, baseColor: '#0b1630',
};
export const NATAL_MOLDURA: AvatarFrame = {
  id: NATAL_MOLDURA_ID, namePt: 'Moldura Guirlanda', nameEn: 'Garland Frame', origin: 'event',
  howPt: 'Dada no evento Winterveil de 2026.', howEn: 'Given in the 2026 Winterveil event.',
  look: { ring: '#2F7D4A', accent: '#D6453D', line: 'double', width: 3 },
};
const peca = (id: string, namePt: string, nameEn: string): ShopItem => ({
  id, kind: 'furniture', icon: '🎁', slot: 'floor-right', slotsPermitidos: 'chao', fits: 'any', namePt, nameEn,
  descPt: 'Ganho presenteando amigos no Winterveil de 2026', descEn: 'Earned by gifting friends during Winterveil 2026',
  price: 0, unlock: { kind: 'mission', missionId: `${id}-grant` },
});
export const NATAL_CAIXA = peca(NATAL_CAIXA_ID, 'Caixa de presente', 'Gift Box');
export const NATAL_CAIXAS = peca(NATAL_CAIXAS_ID, 'Pilha de presentes', 'Gift Stack');
export const NATAL_GUIRLANDA: ShopItem = {
  id: NATAL_GUIRLANDA_ID, kind: 'furniture', icon: '🎄', slot: 'wall', fits: 'any', namePt: 'Guirlanda Winterveil', nameEn: 'Winterveil Garland',
  price: 0, unlock: { kind: 'mission', missionId: `${NATAL_GUIRLANDA_ID}-grant` },
  descPt: 'Ganha convidando amigos no Winterveil de 2026', descEn: 'Earned by inviting friends in Winterveil 2026',
};

const PREMIUM = { descPt: 'Premium do Winterveil de 2026 (assinantes)', descEn: 'Winterveil 2026 premium (members)', price: 0 };
export const NATAL_ARVORE: ShopItem = {
  ...PREMIUM, id: NATAL_ARVORE_ID, kind: 'furniture', icon: '🎄', slot: 'floor-left', slotsPermitidos: 'chao', fits: 'any',
  namePt: 'Árvore Winterveil', nameEn: 'Winterveil Tree', unlock: { kind: 'mission', missionId: `${NATAL_ARVORE_ID}-grant` },
};
export const NATAL_PISCA: ShopItem = {
  ...PREMIUM, id: NATAL_PISCA_ID, kind: 'furniture', icon: '✨', slot: 'wall', fits: 'any',
  namePt: 'Pisca-pisca', nameEn: 'String Lights', unlock: { kind: 'mission', missionId: `${NATAL_PISCA_ID}-grant` },
};
export const NATAL_NEVE: ShopItem = {
  ...PREMIUM, id: NATAL_NEVE_ID, kind: 'bg', icon: '❄️',
  namePt: 'Winterveil com neve', nameEn: 'Snowy Winterveil', unlock: { kind: 'mission', missionId: `${NATAL_NEVE_ID}-grant` },
};
export const NATAL_NEVE_CENARIO = {
  id: NATAL_NEVE_ID, namePt: NATAL_NEVE.namePt, nameEn: NATAL_NEVE.nameEn, css: `url(${fundoNeve})`, baseColor: '#0b1630', fx: neve,
};
export const ARTE_NATAL_DECOR: Readonly<Record<string, string>> = {
  [NATAL_CAIXA_ID]: caixa, [NATAL_CAIXAS_ID]: caixas, [NATAL_GUIRLANDA_ID]: guirlanda, [NATAL_ARVORE_ID]: arvore, [NATAL_PISCA_ID]: pisca,
};
/** Quadros das luzes alternadas, derivados da arte aprovada. */
export const PISCA_NATAL: Readonly<Record<string, readonly [string, string]>> = {
  [NATAL_ARVORE_ID]: [arvoreLuzA, arvoreLuzB], [NATAL_PISCA_ID]: [piscaLuzA, piscaLuzB],
};
/** Arte usada com a luz apagada (`PetStageBrilhos`). */
export const ARTE_NATAL_ACESA: Readonly<Record<string, string>> = { [NATAL_PISCA_ID]: piscaAceso };
