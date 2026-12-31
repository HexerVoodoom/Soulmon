// Catálogo visual de janeiro de 2027 (§ALEM-DOS-PORTOES), chunk lazy (entra por `catalogosNovos.ts`): os achados dos lugares, a arte do
// conjunto do assinante (itens em `shop.ts`) e a moldura Arco do Portão. Achado e moldura NUNCA à venda (`unlock` de missão inexistente):
// o achado vem da visita (`lugares.ts`) e a moldura, só do servidor (`functions/api/_natal.js`).
import type { ShopItem } from './shop';
import type { AvatarFrame } from './frames';
import { LUGARES } from './lugares';
import { ARCO_ID } from './natal';
import margem from '../assets/backgrounds/bg-sub-2027jan-margem.webp';
import gota from '../assets/decor/furn-jan27-gota.png';
import folha from '../assets/decor/furn-jan27-folha.png';
import muda from '../assets/decor/furn-jan27-muda.png';
import luz from '../assets/decor/furn-jan27-luz.png';
import lanternas from '../assets/decor/furn-sub-2027jan-lanternas.png';

export const JANEIRO_ACHADOS: ShopItem[] = LUGARES.map((l): ShopItem => ({
  id: l.achado.id, kind: 'furniture', icon: l.achado.icon, slot: l.achado.slot, fits: 'any',
  namePt: l.achado.namePt, nameEn: l.achado.nameEn,
  descPt: 'Achado em uma visita além dos portões', descEn: 'Found on a visit beyond the gates',
  price: 0, unlock: { kind: 'mission', missionId: `${l.achado.id}-grant` },
}));
export const MARGEM_CENARIO = {
  id: 'bg-sub-2027jan-margem', namePt: 'Margem do Mar Suspenso', nameEn: 'Hanging Sea Shore', css: `url(${margem})`, baseColor: '#12303f',
};
export const ARTE_JANEIRO_DECOR: Readonly<Record<string, string>> = {
  'furn-jan27-gota': gota, 'furn-jan27-folha': folha, 'furn-jan27-muda': muda, 'furn-jan27-luz': luz, 'furn-sub-2027jan-lanternas': lanternas,
};
export const ARCO_MOLDURA: AvatarFrame = {
  id: ARCO_ID, namePt: 'Arco do Portão', nameEn: 'Gate Arch', origin: 'event',
  howPt: 'Da assinatura de janeiro de 2027.', howEn: 'From the January 2027 membership.',
  look: { ring: '#B87333', accent: '#2FA79B', line: 'double', width: 3 },
};
