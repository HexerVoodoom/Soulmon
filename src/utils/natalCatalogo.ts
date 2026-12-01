// Catálogo visual dos prêmios de Natal (chunk lazy, entra por `catalogosNovos.ts`; a lógica é `natal.ts`). Arte PLACEHOLDER
// (`docs/design/ARTE-NATAL-PLACEHOLDERS.md`): a final entra com os MESMOS nomes de arquivo (a moldura é achada pelo id nas duas pastas).
// NUNCA à venda: a posse vem só do servidor (`unlock` aponta para missão inexistente).
import type { ShopItem } from './shop';
import type { AvatarFrame } from './frames';
import fundo from '../assets/backgrounds/natal-fundo.webp';
import caixa from '../assets/decor/furn-natal-caixa.png';
import caixas from '../assets/decor/furn-natal-caixas.png';
import { NATAL_CAIXA_ID, NATAL_CAIXAS_ID, NATAL_FUNDO_ID, NATAL_MOLDURA_ID } from './natal';

export const NATAL_FUNDO: ShopItem = {
  id: NATAL_FUNDO_ID, kind: 'bg', icon: '🎄',
  namePt: 'Fundo de Natal', nameEn: 'Christmas Background',
  descPt: 'Ganho no evento de Natal de 2026', descEn: 'Earned in the 2026 Christmas event',
  price: 0, unlock: { kind: 'mission', missionId: 'natal-fundo-grant' },
};
export const NATAL_FUNDO_CENARIO = {
  id: NATAL_FUNDO_ID, namePt: NATAL_FUNDO.namePt, nameEn: NATAL_FUNDO.nameEn, css: `url(${fundo})`, baseColor: '#0b1630',
};
export const NATAL_MOLDURA: AvatarFrame = {
  id: NATAL_MOLDURA_ID, namePt: 'Moldura Guirlanda', nameEn: 'Garland Frame', origin: 'event',
  howPt: 'Dada no evento de Natal de 2026.', howEn: 'Given in the 2026 Christmas event.',
  look: { ring: '#2F7D4A', accent: '#D6453D', line: 'double', width: 3 },
};
const peca = (id: string, namePt: string, nameEn: string): ShopItem => ({
  id, kind: 'furniture', icon: '🎁', slot: 'floor-right', slotsPermitidos: 'chao', fits: 'any', namePt, nameEn,
  descPt: 'Ganho presenteando amigos no Natal de 2026', descEn: 'Earned by gifting friends during Christmas 2026',
  price: 0, unlock: { kind: 'mission', missionId: `${id}-grant` },
});
export const NATAL_CAIXA = peca(NATAL_CAIXA_ID, 'Caixa de presente', 'Gift Box');
export const NATAL_CAIXAS = peca(NATAL_CAIXAS_ID, 'Pilha de presentes', 'Gift Stack');
export const ARTE_NATAL_DECOR: Readonly<Record<string, string>> = { [NATAL_CAIXA_ID]: caixa, [NATAL_CAIXAS_ID]: caixas };
