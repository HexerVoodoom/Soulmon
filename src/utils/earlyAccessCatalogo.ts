// Catálogo visual dos prêmios do EARLY ACCESS (chunk lazy, entra por `catalogosNovos.ts`; a lógica pura é `earlyAccess.ts`).
// Arte final da P6 (kit EARLY, 30/11/2026): fundo `backgrounds/ea-fundo.webp` (1200×648, recorte da arte vertical); moldura
// `soulmon/molduras/ea-moldura.png` (192², abertura redonda 96; a P6 ainda vai refazer para caber na 256²); decoração
// `decor/furn-ea-farol.png` (168², quadro 1) + `decor-fx/furn-ea-farol-chama.png` (tira 672×168, 4 quadros inteiros); skin de widget em
// `public/widget-frames/` (576×384, `scripts/widget-frames-publish.mjs add ea_dezembro …`) + prévia `widget-molduras/ea_dezembro.webp`.
// NUNCA à venda: a posse vem só do servidor (`unlock` aponta para missão inexistente).
import type { ShopItem } from './shop';
import type { AvatarFrame } from './frames';
import fundo from '../assets/backgrounds/ea-fundo.webp';
import farol from '../assets/decor/furn-ea-farol.png';
import chama from '../assets/decor-fx/furn-ea-farol-chama.png';
import { EA_DECOR_ID, EA_FUNDO_ID, EA_MOLDURA_ID } from './earlyAccess';

export const EA_FUNDO: ShopItem = {
  id: EA_FUNDO_ID, kind: 'bg', icon: '🌌',
  namePt: 'Fundo Primeira Luz', nameEn: 'First Light Background',
  descPt: 'Ganho por constância no acesso antecipado de dezembro', descEn: 'Earned by consistency in December’s early access',
  price: 0, unlock: { kind: 'mission', missionId: 'ea-background-grant' },
};
export const EA_FUNDO_CENARIO = {
  id: EA_FUNDO_ID, namePt: EA_FUNDO.namePt, nameEn: EA_FUNDO.nameEn, css: `url(${fundo})`, baseColor: '#0b1630',
};
export const EA_MOLDURA: AvatarFrame = {
  id: EA_MOLDURA_ID, namePt: 'Moldura Primeira Luz', nameEn: 'First Light Frame', origin: 'event',
  howPt: 'Dada a quem teve 7 dias ativos no acesso antecipado (dezembro).', howEn: 'Given for 7 active days during early access (December).',
  look: { ring: '#C4763E', accent: '#AAF4E8', line: 'double', width: 3 },
};
export const EA_DECOR: ShopItem = {
  id: EA_DECOR_ID, kind: 'furniture', icon: '🏮', slot: 'floor-right', slotsPermitidos: 'chao', fits: 'any',
  namePt: 'Farol Primeira Luz', nameEn: 'First Light Beacon',
  descPt: 'Animado e sempre aceso — vai em qualquer espaço do chão', descEn: 'Animated and always lit — fits any floor spot',
  price: 0, unlock: { kind: 'mission', missionId: 'ea-decor-grant' },
};
export const ARTE_EA_DECOR: Readonly<Record<string, string>> = { [EA_DECOR_ID]: farol };
export const CHAMA_EA_DECOR = { [EA_DECOR_ID]: { src: chama, quadros: 4, substitui: true } } as const;
