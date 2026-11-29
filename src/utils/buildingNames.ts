/** O NOME de cada prédio do Mapa (EN + PT-BR). Dono único: o balão "desbloqueado" (`UnlockToast`) e o tutorial do mapa (`welcomeTour.ts`) leem daqui. */
import type { BuildingId } from './gates';
import type { Language } from './i18n';

export const BUILDING_PLACE: Record<BuildingId, { en: string; pt: string }> = {
  'mercado.itens': { en: 'Item Shop', pt: 'Loja de Itens' },
  'mercado.conquistas': { en: 'Achievements', pt: 'Conquistas' },
  'mercado.decoracao': { en: 'Decor', pt: 'Decoração' },
  'mercado.background': { en: 'Backdrops', pt: 'Cenários' },
  'forja.ferreiro': { en: 'Soulsmith', pt: 'Soulsmith' },
  'forja.hexsmith': { en: 'Hexsmith', pt: 'Hexsmith' },
  'jogos.salao': { en: 'Game Hall', pt: 'Salão de Jogos' },
  'forja.refugio': { en: 'Refuge', pt: 'Refúgio' },
  'exploracao.dungeon': { en: 'Dungeon', pt: 'Calabouço' },
  'jogos.mente': { en: 'Mind Workshop', pt: 'Ateliê da Mente' },
  'arena.duelo': { en: 'Duel', pt: 'Duelo' },
  'arena.torneio': { en: 'Tournament', pt: 'Torneio' },
  'arena.guerra': { en: 'Clan War', pt: 'Guerra de Clãs' },
  'hall.feira': { en: 'Fair', pt: 'Feira' },
  'exploracao.passeio': { en: 'Stroll', pt: 'Passeio' },
  'exploracao.fenda': { en: 'Endless Rift', pt: 'Fenda Sem Fim' },
  'forja.caderno': { en: 'Journal', pt: 'Caderno' },
  'forja.oficina': { en: 'Focus Workshop', pt: 'Oficina do Foco' },
  'laboratorio.evolucao': { en: 'Evolution', pt: 'Evolução' },
  'laboratorio.pet': { en: 'Archive', pt: 'Arquivo' },
  'laboratorio.stats': { en: 'Bond Sanctum', pt: 'Santuário do Vínculo' },
  'laboratorio.perfil': { en: 'Profile', pt: 'Perfil' },
  'laboratorio.biblioteca': { en: 'Drive', pt: 'Drive' },
  'laboratorio.amigos': { en: 'Friends Circle', pt: 'Círculo de Amigos' },
  'hall.grove': { en: 'Grove', pt: 'Grove' },
  'hall.guilda': { en: 'Clan Hall', pt: 'Salão do Clã' },
};

export function buildingPlaceName(id: BuildingId, language: Language): string {
  return language === 'pt-BR' ? BUILDING_PLACE[id].pt : BUILDING_PLACE[id].en;
}
