/**
 * SKINS DE INTERFACE DA HOME (pedido do dono, 02/12/2026; REGISTRO §P5-SKIN-HOME) — dono único. COSMÉTICA pura: nunca dá ponto nem vantagem.
 * Um slot novo ao lado de moldura e fundo: `equippedHomeSkin` (id ou `null` = a Home de sempre) e `ownedHomeSkins` (só as COMPRADAS).
 * As de origem grátis e de conquista são DERIVADAS na leitura (`homeSkinsDoJogador`), como as conquistas: uma fonte só, nada a migrar.
 * Não confundir com a "pele" arte/minimal (`uiSkin.ts`, modo global das molduras) nem com a skin do widget V-Pet (`earlyAccess.ts`).
 *
 * INTERRUPTOR `HOME_SKINS_ATIVAS` religado (D-73, 07/12/2026) só com `HOME_SKINS_LIBERADAS` (Padrão e Rosa); as demais seguem ocultas
 * ("as skins não estão boas", dono 02/12): fora do carrossel, da Panora e da Home. Posse, catálogo e arte ficam guardados; liberar = pôr o id na lista.
 * Aplicação hoje: tokens de cor por skin (`index.css`, `[data-home-skin]`). A arte fatiada de cada skin entra depois, pelo campo `arte`.
 */
import { HOME_SKINS_MAX, clampOwnedHomeSkins, homeSkinIdOrNull } from '../../functions/api/_homeSkins.js';
import { unlockedAchievements, type AchievementId } from './achievements';
import { spendBitsPaidFirst, type BitsOrigin } from './bitsOrigin';
import { talentPrice, type TalentState } from './talents';

export const HOME_SKINS_ATIVAS = true;
export { HOME_SKINS_MAX };
/** Ids do catálogo, na ordem de exibição (a Rosa primeiro). Derivado: skin nova entra só em `HOME_SKINS`. */
export const HOME_SKIN_IDS: readonly string[] = [];

/** `event`: RESERVADA para um evento temático futuro (inativa: sem preço, fora da loja e do carrossel, ninguém a tem). */
export type HomeSkinOrigin = 'free' | 'shop' | 'achievement' | 'plano12m' | 'event';

export interface HomeSkin {
  id: string;
  namePt: string;
  nameEn: string;
  origin: HomeSkinOrigin;
  /** Bits (só `shop`). PROPOSTA, sem valor até o OK. */
  price?: number;
  /** Conquista que a abre (só `achievement`). */
  achievementId?: AchievementId;
  /** 'free' com condição (ex.: Win98 abre no primeiro dia completo): a conquista que a abre. */
  freeVia?: AchievementId;
  /** Plano de 12 meses (`plano12m`): concedida pelo servidor; ainda sem concessão (pendente). */
  howPt?: string;
  howEn?: string;
  /** Cores da Home (tokens). */
  accent: string;
  bg: string;
  /** Há arte fatiada instalada (`false` = só os tokens). */
  arte: boolean;
}

export const HOME_SKINS: readonly HomeSkin[] = [
  // PADRÃO (dono, 02/12/2026): a Home de hoje, sem skin (nenhum `data-home-skin`). É o 1º slide e o que todo jogador novo (e quem nunca escolheu) usa.
  { id: 'padrao', namePt: 'Soul Flame', nameEn: 'Soul Flame', origin: 'free', accent: '#E0904A', bg: '#1b2a2a', arte: false,
    howPt: 'A Home de sempre.', howEn: 'The usual Home.' },
  { id: 'rosa', namePt: 'Cotton Candy', nameEn: 'Cotton Candy', origin: 'free', accent: '#F29BC0', bg: '#2a1a26', arte: false,
    howPt: 'De todo jogador.', howEn: 'Everyone gets it.' },
  { id: 'win98', namePt: 'Janelinha retrô', nameEn: 'Retro window', origin: 'free', freeVia: 'perfect-day', accent: '#2FB5B5', bg: '#0f2a2a', arte: false,
    howPt: 'Conclua todas as tarefas de um dia.', howEn: 'Finish every task of a day.' },
  { id: 'minimal', namePt: 'Minimalista', nameEn: 'Minimal', origin: 'shop', price: 300, accent: '#3FD6C6', bg: '#0b1514', arte: false },
  { id: 'floresta', namePt: 'Floresta', nameEn: 'Forest', origin: 'shop', price: 3000, accent: '#8BBF4A', bg: '#14261a', arte: false },
  { id: 'aquario', namePt: 'Aquário', nameEn: 'Aquarium', origin: 'shop', price: 3000, accent: '#39D0E6', bg: '#06303c', arte: false },
  { id: 'pixel-retro', namePt: 'Pixel retrô', nameEn: 'Retro pixel', origin: 'shop', price: 3000, accent: '#3FD0E8', bg: '#0c2430', arte: false },
  { id: 'origami', namePt: 'Origami', nameEn: 'Origami', origin: 'event', accent: '#E9A0A8', bg: '#173b3c', arte: false },
  { id: 'egirl', namePt: 'E-girl', nameEn: 'E-girl', origin: 'shop', price: 3000, accent: '#FF5FB0', bg: '#1A0F1C', arte: false },
  { id: 'kawaii', namePt: 'Kawaii', nameEn: 'Kawaii', origin: 'shop', price: 3000, accent: '#FF8FC8', bg: '#26122C', arte: false },
  { id: 'lofi', namePt: 'Lo-fi', nameEn: 'Lo-fi', origin: 'shop', price: 3000, accent: '#C9A27E', bg: '#2A2233', arte: false },
  { id: 'pc-bege', namePt: 'PC bege', nameEn: 'Beige PC', origin: 'shop', price: 3000, accent: '#6BE06B', bg: '#1C1A16', arte: false },
  { id: 'esports', namePt: 'Esports', nameEn: 'Esports', origin: 'shop', price: 3000, accent: '#00E0FF', bg: '#0B0F1A', arte: false },
  { id: 'palacio-celeste', namePt: 'Palácio celeste', nameEn: 'Celestial palace', origin: 'achievement', achievementId: 'mega-form', accent: '#9AD7FF', bg: '#1B2A52', arte: false },
  { id: 'handheld-dmg', namePt: 'Portátil clássico', nameEn: 'Classic handheld', origin: 'achievement', achievementId: 'dex-base-all', accent: '#9BBC0F', bg: '#0F380F', arte: false },
  { id: 'cobre', namePt: 'Cobre', nameEn: 'Copper', origin: 'achievement', achievementId: 'habit-66', accent: '#E0904A', bg: '#1b2a2a', arte: false },
  { id: 'pedra-runica', namePt: 'Pedra rúnica', nameEn: 'Runic stone', origin: 'achievement', achievementId: 'dungeon-10', accent: '#6FD0B8', bg: '#1f2a2c', arte: false },
  { id: 'cristal-neon', namePt: 'Cristal neon', nameEn: 'Neon crystal', origin: 'achievement', achievementId: 'tournament-champion', accent: '#E34FD8', bg: '#0a0b24', arte: false },
  { id: 'vitral', namePt: 'Vitral', nameEn: 'Stained glass', origin: 'plano12m', accent: '#3FB6C8', bg: '#14304a', arte: false,
    howPt: 'Para quem completa 1 ano de assinatura.', howEn: 'For members with a full year of membership.' },
  { id: 'noite-estrelada', namePt: 'Noite estrelada', nameEn: 'Starry night', origin: 'plano12m', accent: '#F2C75C', bg: '#10143a', arte: false,
    howPt: 'Para quem completa 1 ano de assinatura.', howEn: 'For members with a full year of membership.' },
];

import { ACHIEVEMENT_LABELS } from './achievements';

/** Como a skin se abre, em palavras (carrossel e loja): origem + preço/conquista/plano. */
export function homeSkinComoAbrir(k: HomeSkin, isPt: boolean): string {
  if (k.origin === 'shop') return isPt ? `Loja da Panora · ${k.price} Bits` : `Panora's shop · ${k.price} Bits`;
  if (k.origin === 'achievement' && k.achievementId) {
    const c = ACHIEVEMENT_LABELS[k.achievementId];
    return isPt ? `Conquista: ${c.pt}` : `Achievement: ${c.en}`;
  }
  return (isPt ? k.howPt : k.howEn) ?? '';
}

HOME_SKINS.forEach(k => (HOME_SKIN_IDS as string[]).push(k.id));

/** As skins com arte aprovada (D-73): só estas aparecem e se aplicam. */
export const HOME_SKINS_LIBERADAS: ReadonlySet<string> = new Set(['padrao', 'rosa']);
/** As skins que aparecem na loja e no carrossel: as liberadas, menos as reservadas para evento. */
export const HOME_SKINS_VISIVEIS: readonly HomeSkin[] = HOME_SKINS.filter(k => k.origin !== 'event' && HOME_SKINS_LIBERADAS.has(k.id));

export const homeSkinById = (id: unknown): HomeSkin | undefined => HOME_SKINS.find(s => s.id === id);

/** Skins do catálogo remoto (D-48, `catalogoRemoto.ts`): entram liberadas e visíveis. Id que já existe fica com a embutida. Idempotente. */
export function injetarHomeSkins(skins: readonly HomeSkin[]): void {
  for (const k of skins) {
    if (homeSkinById(k.id)) continue;
    (HOME_SKINS as HomeSkin[]).push(k);
    (HOME_SKIN_IDS as string[]).push(k.id);
    (HOME_SKINS_LIBERADAS as Set<string>).add(k.id);
    if (k.origin !== 'event') (HOME_SKINS_VISIVEIS as HomeSkin[]).push(k);
  }
}

/** Só vale o que está no catálogo (o servidor confere só o formato). */
export const sanitizeEquippedHomeSkin = (raw: unknown): string | null => (homeSkinIdOrNull(raw) && homeSkinById(raw) ? (raw as string) : null);
export const sanitizeOwnedHomeSkins = (raw: unknown): string[] => clampOwnedHomeSkins(raw).filter(id => !!homeSkinById(id));

export interface HomeSkinState extends TalentState {
  gamePoints?: number;
  bitsOrigin?: BitsOrigin;
  ownedHomeSkins?: string[];
  equippedHomeSkin?: string | null;
}
type Conquistas = Parameters<typeof unlockedAchievements>[0];

/** Ids que o jogador pode usar agora (reservadas para evento nunca entram): as compradas, as grátis (com a conquista, se a skin pede) e as de conquista abertas. */
export function homeSkinsDoJogador(s: HomeSkinState & Partial<Conquistas>): ReadonlySet<string> {
  const abertas = new Set<string>(unlockedAchievements(s as Conquistas));
  const dono = new Set<string>(sanitizeOwnedHomeSkins(s.ownedHomeSkins));
  for (const k of HOME_SKINS) {
    if (k.origin === 'free' && (!k.freeVia || abertas.has(k.freeVia))) dono.add(k.id);
    if (k.origin === 'achievement' && k.achievementId && abertas.has(k.achievementId)) dono.add(k.id);
  }
  return dono;
}

/** A skin PADRÃO (dono, 02/12/2026): a Home de hoje, sem skin. Sem escolha, ou com uma que a pessoa não tem (perdeu o plano), a Home volta a ela. */
export const HOME_SKIN_PADRAO = 'padrao';

/** A skin que a Home DESENHA: a equipada, se o jogador a tem e não é a padrão; senão nenhuma (a Home de sempre). Desligado o interruptor, nenhuma. */
export function homeSkinAplicada(s: HomeSkinState & Partial<Conquistas>, ativas: boolean = HOME_SKINS_ATIVAS): HomeSkin | undefined {
  if (!ativas) return undefined;
  const id = sanitizeEquippedHomeSkin(s.equippedHomeSkin);
  if (!id || id === HOME_SKIN_PADRAO || !HOME_SKINS_LIBERADAS.has(id) || !homeSkinsDoJogador(s).has(id)) return undefined;
  return homeSkinById(id);
}

export type HomeSkinBuyRefusal = 'not-for-sale' | 'already-owned' | 'no-funds' | 'off';

export function homeSkinBuyRefusal(s: HomeSkinState & Partial<Conquistas>, id: string, ativas: boolean = HOME_SKINS_ATIVAS, liberadas: ReadonlySet<string> = HOME_SKINS_LIBERADAS): HomeSkinBuyRefusal | undefined {
  if (!ativas) return 'off';
  const k = homeSkinById(id);
  if (!k || !liberadas.has(id) || k.origin !== 'shop' || typeof k.price !== 'number') return 'not-for-sale';
  if (homeSkinsDoJogador(s).has(id)) return 'already-owned';
  if ((s.gamePoints ?? 0) < talentPrice(s, k.price)) return 'no-funds';
  return undefined;
}

/** Compra na Panora (Bits). Reconfere a recusa sobre o `prev`: dois toques no mesmo lote não cobram duas vezes. */
export function applyHomeSkinBuy<T extends HomeSkinState & Partial<Conquistas>>(prev: T, id: string, ativas: boolean = HOME_SKINS_ATIVAS, liberadas: ReadonlySet<string> = HOME_SKINS_LIBERADAS): { state: T; refused?: HomeSkinBuyRefusal } {
  const refused = homeSkinBuyRefusal(prev, id, ativas, liberadas);
  if (refused) return { state: prev, refused };
  const price = talentPrice(prev, homeSkinById(id)!.price!);
  const next: T = spendBitsPaidFirst({ ...prev, gamePoints: (prev.gamePoints ?? 0) - price }, price);
  next.ownedHomeSkins = [...sanitizeOwnedHomeSkins(prev.ownedHomeSkins), id];
  return { state: next };
}

/** Equipa (ou tira, com `null`) uma skin que o jogador tem. */
export function applyHomeSkinEquip<T extends HomeSkinState & Partial<Conquistas>>(prev: T, id: string | null, ativas: boolean = HOME_SKINS_ATIVAS): T {
  if (!ativas) return prev;
  if (id !== null && (!HOME_SKINS_LIBERADAS.has(id) || !homeSkinsDoJogador(prev).has(id))) return prev;
  const novo = id === null ? null : sanitizeEquippedHomeSkin(id);
  if ((prev.equippedHomeSkin ?? null) === novo) return prev;
  const next: T & { equippedBackground?: string | null } = { ...prev, equippedHomeSkin: novo };
  // Cotton Candy traz o Cherry Grove junto (dono, 14/12/2026); depois o jogador troca à vontade.
  if (novo === 'rosa') next.equippedBackground = 'bg-cerejeira-bosque-de-cerejeiras';
  return next;
}
