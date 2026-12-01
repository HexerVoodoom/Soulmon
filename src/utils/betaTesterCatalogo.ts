// Moldura de avatar de beta tester: catálogo visual (chunk lazy, entra por `catalogosNovos.ts`).
// Arte: `assets/soulmon/molduras/beta-tester-moldura.png` (192², abertura 96; ver REGISTRO, seção "Carta de pré-lançamento"). Nunca à venda.
import type { AvatarFrame } from './frames';
import { BETA_AVATAR_FRAME_ID } from './betaTester';

export const BETA_TESTER_MOLDURA: AvatarFrame = {
  id: BETA_AVATAR_FRAME_ID, namePt: 'Beta Tester', nameEn: 'Beta Tester', origin: 'event',
  howPt: 'Dada a quem jogou o beta do Soulmon.', howEn: 'Given to those who played the Soulmon beta.',
  look: { ring: '#3FB8C8', accent: '#F0C25A', line: 'double', width: 3 },
};
