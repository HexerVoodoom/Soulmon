// As 9 CONQUISTAS exibíveis (emblemas de arte — `utils/emblemArt.ts`), todas
// DERIVADAS do save na leitura (3 níveis, contados a partir de `conquistaBase`); o nível não é persistido (footgun 9: duas fontes
// para o mesmo fato) — a ÚNICA exceção é `conquistasHerdadas`, abaixo. Cada uma
// lê um contador que já existe e nunca decresce, então uma conquista, uma vez
// lida como aberta, não fecha.
//
// ⚠️ Nenhuma é "streak que zera" — a tese do produto proíbe (habitRhythm.ts):
// `habit-7`/`habit-21`/`habit-66` leem `totalDone` (os marcos de `HABIT_MILESTONES`), não sequência.
// Nenhuma premia CONTAGEM DE TAREFAS — nem cosmética. ⚰️ 21/09/2026 (QA GERAL,
// decisão do dono #30): `tasks-100` ("Cem tarefas", `completedTasks + activityLog
// ≥ 100`) virou `dias-completos-30` — 30 dias completos (`totalPerfectDays`, o
// vitalício da regra §7 "dia completo"), que é COMPORTAMENTO, não contagem.
// Quem já tinha a antiga aberta mantém: `hydrateSave` grava
// `conquistasHerdadas: ['dias-completos-30']` UMA vez (só quando o campo não
// existe e o gatilho antigo estava batido) e este módulo lê o campo abaixo.
import type { GameState } from '../contexts/GameStateContext';
import { nightsTotalOf } from './restWindow';
import { bondLevelFor } from './bond';
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS, dexUnlockedSet } from './elementDex';
import { ACHIEVEMENT_POINTS as PONTOS, CONQUISTAS_EXTRAS, marcoDaFrasco, marcosAlcancados, pontosPagos, sanitizeConquistasPagas as pagasDoServidor } from '../../functions/api/_conquistas.js';
export { marcoDaFrasco, marcoDePontos, marcosAlcancados, sanitizeConquistasExtrasPagas, sanitizeConquistasNiveisPagas, sanitizeConquistaBase, sanitizeConquistaContagem } from '../../functions/api/_conquistas.js';

/** A foto do reset geral (`functions/api/_resetGeral.js`). Ausente = conta que nunca passou pelo reset: conta desde zero. */
import type { ConquistaBase, ConquistaContagem } from '../../functions/api/_conquistas.js';
export type { ConquistaBase, ConquistaContagem };

/** O gatilho ANTIGO de `tasks-100`, mantido só para a migração no load. */
export const gatilhoAntigoTasks100 = (s: Partial<Pick<GameState, 'completedTasks' | 'activityLog'>>) =>
  (s.completedTasks?.length ?? 0) + (s.activityLog?.length ?? 0) >= 100;

/** Dias completos vitalícios que abrem `dias-completos-30`. */
export const DIAS_COMPLETOS_PARA_CONQUISTA = 30;

export const ACHIEVEMENT_IDS = [
  'perfect-day',
  'habit-7',
  'habit-21',
  'habit-66',
  'first-evolution',
  'mega-form',
  'dungeon-10',
  'tournament-champion',
  'dias-completos-30',
  'dex-base-all',
  'dex-fused-25',
  'dex-fused-50',
  'dex-fused-100',
  'dex-fused-all',
  'dex-all',
  // S45 (dono, 06/12/2026): 8 novas; só Bits nos níveis 1/2 e cosmético no 3 (PR à parte), sem servidor.
  'rift-depth',
  'rift-kills',
  'forms',
  'puzzles',
  'fair-regular',
  'clan-shop',
  'focus-prep',
  'rest-nights',
  // 20/12/2026 (dono, "mais conquistas pra mais features"): 13 novas, todas sobre contadores que o save já tinha. Pagas em `conquistasExtrasPagas`.
  'wild-drive',
  'dreams',
  'rank-climb',
  'soul-barrage',
  'obstacle-run',
  'rps-wins',
  'dungeon-floors',
  'soulsmith',
  'bond-level',
  'boss-shards',
  'hex-collector',
  'decorator',
  'tournament-regular',
] as const;
export type AchievementId = typeof ACHIEVEMENT_IDS[number];

export const ACHIEVEMENT_LABELS: Record<AchievementId, { pt: string; en: string }> = {
  'perfect-day': { pt: 'Primeiro dia completo', en: 'First complete day' },
  'habit-7': { pt: 'Broto — 7 dias de hábito', en: 'Sprout — 7-day habit' },
  'habit-21': { pt: 'Arvoreta — 21 dias', en: 'Sapling — 21 days' },
  'habit-66': { pt: 'Árvore — 66 dias', en: 'Tree — 66 days' },
  'first-evolution': { pt: 'Primeira evolução', en: 'First evolution' },
  'mega-form': { pt: 'Forma mega', en: 'Mega form' },
  'dungeon-10': { pt: 'Dez descidas da Fenda', en: 'Ten Endless Rift runs' },
  'tournament-champion': { pt: 'Campeão do torneio', en: 'Tournament champion' },
  'dias-completos-30': { pt: 'Trinta dias completos', en: 'Thirty complete days' },
  'dex-base-all': { pt: 'Todos os elementos simples', en: 'Every simple element' },
  'dex-fused-25': { pt: 'Compostos — 25 elementos', en: 'Fused — 25 elements' },
  'dex-fused-50': { pt: 'Compostos — 50 elementos', en: 'Fused — 50 elements' },
  'dex-fused-100': { pt: 'Compostos — 100 elementos', en: 'Fused — 100 elements' },
  'dex-fused-all': { pt: 'Todos os elementos compostos', en: 'Every fused element' },
  'dex-all': { pt: 'Todos os elementos', en: 'Every element' },
  'rift-depth': { pt: 'Fundo da Fenda', en: 'Rift depth' },
  'rift-kills': { pt: 'Caçador da Fenda', en: 'Rift hunter' },
  'forms': { pt: 'Formas do Soulmon', en: 'Soulmon forms' },
  'puzzles': { pt: 'Mente afiada', en: 'Sharp mind' },
  'fair-regular': { pt: 'Freguês da Feira', en: 'Fair regular' },
  'clan-shop': { pt: 'Do clã', en: 'Of the clan' },
  'focus-prep': { pt: 'Preparo de foco', en: 'Focus prep' },
  'rest-nights': { pt: 'Noites de descanso', en: 'Rest nights' },
  'wild-drive': { pt: 'Olhos da Malha', en: 'Eyes on the Mesh' },
  'dreams': { pt: 'Colecionador de sonhos', en: 'Dream collector' },
  'rank-climb': { pt: 'Escalada', en: 'Climber' },
  'soul-barrage': { pt: 'Sob a chuva', en: 'Under the barrage' },
  'obstacle-run': { pt: 'Pés leves', en: 'Light feet' },
  'rps-wins': { pt: 'Mão certeira', en: 'Sure hand' },
  'dungeon-floors': { pt: 'Andar por andar', en: 'Floor by floor' },
  'soulsmith': { pt: 'Mãos da Vitra', en: 'Vitra’s hands' },
  'bond-level': { pt: 'Laço antigo', en: 'Old bond' },
  'boss-shards': { pt: 'Quebra-chefes', en: 'Boss breaker' },
  'hex-collector': { pt: 'Ateliê da Hexsmith', en: 'Hexsmith collector' },
  'decorator': { pt: 'Casa com história', en: 'A lived-in home' },
  'tournament-regular': { pt: 'Nome na chave', en: 'Name on the bracket' },
};

/**
 * COMO se abre cada conquista, em palavras — I12 (02/10/2026): o emblema da
 * Ficha é tocável e diz isto. Texto de posse/instrução, nunca "faltam N" e
 * nunca sequência (a tese do produto proíbe streak que zera).
 */
export const ACHIEVEMENT_HOW: Record<AchievementId, { pt: string; en: string }> = {
  'perfect-day': { pt: 'Conclua todas as tarefas de um mesmo dia.', en: 'Finish every task of a single day.' },
  'habit-7': { pt: 'Cumpra um hábito 7 vezes no total — não precisa ser em sequência.', en: 'Do a habit 7 times in total — no streak needed.' },
  'habit-21': { pt: 'Cumpra um hábito 21 vezes no total — não precisa ser em sequência.', en: 'Do a habit 21 times in total — no streak needed.' },
  'habit-66': { pt: 'Cumpra um hábito 66 vezes no total — não precisa ser em sequência.', en: 'Do a habit 66 times in total — no streak needed.' },
  'first-evolution': { pt: 'Evolua o seu Soulmon pela primeira vez.', en: 'Evolve your Soulmon for the first time.' },
  'mega-form': { pt: 'Chegue à forma mega.', en: 'Reach the mega form.' },
  'dungeon-10': { pt: 'Complete 10 descidas da Fenda.', en: 'Complete 10 Endless Rift runs.' },
  'tournament-champion': { pt: 'Fique em 1º lugar num torneio.', en: 'Place first in a tournament.' },
  'dias-completos-30': { pt: 'Feche 30 dias completos — não precisam ser seguidos.', en: 'Finish 30 complete days — they need not be consecutive.' },
  'dex-base-all': { pt: 'Encontre todos os elementos simples.', en: 'Find every simple (base) element.' },
  'dex-fused-25': { pt: 'Encontre 25 elementos compostos de dois elementos base.', en: 'Find 25 elements fused from two base elements.' },
  'dex-fused-50': { pt: 'Encontre 50 elementos compostos de dois elementos base.', en: 'Find 50 elements fused from two base elements.' },
  'dex-fused-100': { pt: 'Encontre 100 elementos compostos de dois elementos base.', en: 'Find 100 elements fused from two base elements.' },
  'dex-fused-all': { pt: 'Encontre todos os elementos compostos de dois elementos base.', en: 'Find every element fused from two base elements.' },
  'dex-all': { pt: 'Encontre todos os elementos.', en: 'Find every element.' },
  'rift-depth': { pt: 'Chegue cada vez mais fundo na Fenda.', en: 'Reach ever deeper floors of the Rift.' },
  'rift-kills': { pt: 'Derrote inimigos na Fenda, ao longo do tempo.', en: 'Defeat enemies in the Rift over time.' },
  'forms': { pt: 'Desbloqueie formas diferentes do seu Soulmon.', en: 'Unlock different forms of your Soulmon.' },
  'puzzles': { pt: 'Resolva quebra-cabeças do Ateliê da Mente.', en: 'Solve Mind Atelier puzzles.' },
  'fair-regular': { pt: 'Compre na Feira.', en: 'Shop at the Fair.' },
  'clan-shop': { pt: 'Use as compras do clã.', en: 'Use the clan shop.' },
  'focus-prep': { pt: 'Prepare suas sessões de foco.', en: 'Prepare your focus sessions.' },
  'rest-nights': { pt: 'Durma dentro do seu horário de descanso, noite após noite — não precisam ser seguidas.', en: 'Sleep within your rest window, night after night — they need not be consecutive.' },
  'wild-drive': { pt: 'Encontre Soulmons selvagens diferentes.', en: 'Find different wild Soulmons.' },
  'dreams': { pt: 'Guarde sonhos diferentes do seu Soulmon.', en: 'Collect different dreams of your Soulmon.' },
  'rank-climb': { pt: 'Chegue à faixa de prata, ouro e diamante em qualquer ranking.', en: 'Reach the silver, gold and diamond bands in any ranking.' },
  'soul-barrage': { pt: 'Aumente o seu recorde na Chuva de Almas.', en: 'Raise your best score in Soul Barrage.' },
  'obstacle-run': { pt: 'Aumente o seu recorde na Corrida com obstáculos.', en: 'Raise your best score in the Obstacle Run.' },
  'rps-wins': { pt: 'Vença partidas de Pedra, papel e tesoura no Normal.', en: 'Win Rock, paper, scissors matches on Normal.' },
  'dungeon-floors': { pt: 'Conclua andares do Calabouço.', en: 'Finish Dungeon floors.' },
  'soulsmith': { pt: 'Suba o nível das suas peças no Soulsmith. Vale a soma das peças.', en: 'Raise your Soulsmith pieces. The sum of their levels counts.' },
  'bond-level': { pt: 'Aumente o Vínculo com o seu Soulmon.', en: 'Raise the Bond with your Soulmon.' },
  'boss-shards': { pt: 'Vença Bosses no Elemental Fusion.', en: 'Beat Bosses in Elemental Fusion.' },
  'hex-collector': { pt: 'Colecione itens da Hexsmith.', en: 'Collect Hexsmith items.' },
  'decorator': { pt: 'Colecione decorações e cenários.', en: 'Collect decorations and scenes.' },
  'tournament-regular': { pt: 'Termine torneios entre os premiados.', en: 'Finish tournaments among the prize places.' },
};

/** Conquistas ainda SEM emblema de arte: a UI põe o ícone dos Pontos no lugar. Vazia desde 21/12/2026 (os 36 têm arte); conquista nova sem arte entra aqui. */
export const EMBLEMAS_SEM_ARTE: readonly AchievementId[] = [];

type Slice = Pick<GameState,
  'totalPerfectDays' | 'perfectDays' | 'habitRhythms' | 'unlockedEvolutions'
  | 'evolutionStage' | 'dungeonRunsCompleted' | 'trophies' | 'conquistasHerdadas' | 'defeatedElements'
  | 'conquistaBase' | 'conquistaContagem' | 'dungeonDepthRecord' | 'dungeonKills' | 'feats' | 'rest'
  | 'bestiary' | 'dinoBest' | 'forge' | 'totalXP' | 'bossShards' | 'hexsmith' | 'ownedFurniture' | 'ownedBackgrounds'>;

/** CONQUISTAS EM 3 NÍVEIS (30/11/2026, dono): meta, 3x e 6x. */
export const NIVEL_MULTIPLOS = [1, 3, 6] as const;
const TOTAL_ELEMENTOS = BASE_ELEMENT_IDS.length + DERIVED_ELEMENT_IDS.length;

/** A meta do nível 1 de cada conquista. */
export const ACHIEVEMENT_GOAL: Record<AchievementId, number> = {
  'perfect-day': 1, 'habit-7': 7, 'habit-21': 21, 'habit-66': 66, 'first-evolution': 1, 'mega-form': 1, 'dungeon-10': 10,
  'tournament-champion': 1, 'dias-completos-30': DIAS_COMPLETOS_PARA_CONQUISTA, 'dex-base-all': BASE_ELEMENT_IDS.length,
  'dex-fused-25': 25, 'dex-fused-50': 50, 'dex-fused-100': 100, 'dex-fused-all': DERIVED_ELEMENT_IDS.length, 'dex-all': TOTAL_ELEMENTOS,
  'rift-depth': 100, 'rift-kills': 1500, 'forms': 3, 'puzzles': 150, 'fair-regular': 30, 'clan-shop': 4, 'focus-prep': 30, 'rest-nights': 30,
  'wild-drive': 50, 'dreams': 10, 'rank-climb': 3, 'soul-barrage': 1000, 'obstacle-run': 500, 'rps-wins': 20, 'dungeon-floors': 20, 'soulsmith': 12, 'bond-level': 10, 'boss-shards': 5, 'hex-collector': 3, 'decorator': 5, 'tournament-regular': 2,
};

/**
 * Metas dos 3 níveis QUANDO NÃO são 1x/3x/6x (S45). Constante única por conquista: ajustar o tempo é mudar uma linha.
 * ⚠️ Tempo real PRECISA DE PLAYTEST: `rift-depth` depende da parede da Fenda; as de contagem foram estimadas por modelo
 * (21 energia/dia; alvo: nível 3 de todas em ~1 ano de jogo diário), não medidas. `mega-form` 1/2/3 = as 3 megas (dono, 06/12).
 */
export const NIVEL_METAS: Partial<Record<AchievementId, readonly [number, number, number]>> = {
  'mega-form': [1, 2, 3],
  'rift-depth': [100, 400, 999], 'rift-kills': [1500, 6000, 20000], 'forms': [3, 6, 11],
  // Campeão do torneio vai de 1/3/6 a 1/4/12 (≤52 torneios/ano; é habilidade, não tempo). Quem já pagou o nível 2 mantém.
  'tournament-champion': [1, 4, 12],
  'puzzles': [150, 800, 3000], 'fair-regular': [30, 120, 400], 'clan-shop': [4, 20, 50], 'focus-prep': [30, 120, 365], 'rest-nights': [30, 100, 300],
  // 20/12/2026: nível 3 em ~1 ano de jogo diário, por estimativa; os dois recordes de minijogo PRECISAM DE PLAYTEST.
  'wild-drive': [50, 200, 500], 'dreams': [10, 20, 30], 'rank-climb': [3, 4, 6], 'soul-barrage': [1000, 3000, 8000], 'obstacle-run': [500, 1500, 3000], 'rps-wins': [20, 100, 300], 'dungeon-floors': [20, 120, 500], 'soulsmith': [12, 28, 45], 'bond-level': [10, 20, 35], 'boss-shards': [5, 30, 120], 'hex-collector': [3, 15, 50], 'decorator': [5, 25, 60], 'tournament-regular': [2, 10, 30],
};

/** O máximo que o contador alcança; só o dex é finito. */
const TETO: Partial<Record<AchievementId, number>> = {
  'dex-base-all': BASE_ELEMENT_IDS.length, 'dex-fused-25': DERIVED_ELEMENT_IDS.length, 'dex-fused-50': DERIVED_ELEMENT_IDS.length,
  'dex-fused-100': DERIVED_ELEMENT_IDS.length, 'dex-fused-all': DERIVED_ELEMENT_IDS.length, 'dex-all': TOTAL_ELEMENTOS,
};

/** Meta do nível (1 a 3). `null` = inalcançável: passa do total de elementos, e nunca abre. */
export function achievementTargetAt(id: AchievementId, nivel: 1 | 2 | 3): number | null {
  const meta = NIVEL_METAS[id]?.[nivel - 1] ?? ACHIEVEMENT_GOAL[id] * NIVEL_MULTIPLOS[nivel - 1];
  return meta > (TETO[id] ?? Infinity) ? null : meta;
}

/** Contador de cada conquista, desde a foto do reset (sem foto, desde zero). */
function contadores(s: Slice): Record<AchievementId, number> {
  const base = s.conquistaBase;
  const desde = (agora: number | undefined, antes: number | undefined) => Math.max(0, (agora ?? 0) - (antes ?? 0));
  const habito = Math.max(0, ...Object.entries(s.habitRhythms ?? {}).map(([id, r]) => desde(r.totalDone, base?.habitos[id])));
  const stage = s.evolutionStage ?? '';
  // Piso para quem ainda não tem a contagem: formas novas desde a foto.
  const novas = (s.unlockedEvolutions ?? []).filter(id => id !== 'rookie' && id !== 'bb' && !base?.formas.includes(id));
  const dex = dexUnlockedSet(base ? s.conquistaContagem?.elementos : s.defeatedElements);
  const simples = BASE_ELEMENT_IDS.filter(id => dex.has(id)).length;
  const fundidos = DERIVED_ELEMENT_IDS.filter(id => dex.has(id)).length;
  const dias = desde(s.totalPerfectDays, base?.diasCompletos);
  const herdada = !base && (s.conquistasHerdadas ?? []).includes('dias-completos-30');
  return {
    'perfect-day': Math.max(dias, (s.perfectDays ?? 0) >= 1 ? 1 : 0),
    'habit-7': habito, 'habit-21': habito, 'habit-66': habito,
    'first-evolution': Math.max(s.conquistaContagem?.evolucoes ?? 0, novas.length),
    'mega-form': Math.max(s.conquistaContagem?.megas ?? 0, novas.filter(id => id.startsWith('mega')).length,
      stage.startsWith('mega') || stage === 'ultra' ? 1 : 0),
    'dungeon-10': desde(s.dungeonRunsCompleted, base?.fendas),
    'tournament-champion': desde((s.trophies ?? []).filter(t => t.place === 1).length, base?.campeoes),
    'dias-completos-30': herdada ? Math.max(dias, DIAS_COMPLETOS_PARA_CONQUISTA) : dias,
    'dex-base-all': simples, 'dex-fused-25': fundidos, 'dex-fused-50': fundidos, 'dex-fused-100': fundidos, 'dex-fused-all': fundidos,
    'dex-all': simples + fundidos,
    'rift-depth': s.dungeonDepthRecord ?? 0, 'rift-kills': s.dungeonKills ?? 0,
    // Formas distintas (as de nascença não contam); mesma fonte que `first-evolution`, mas por forma única e não por evolução.
    'forms': novas.length,
    'puzzles': (s.feats?.zipSolved ?? 0) + (s.feats?.patchesSolved ?? 0) + (s.feats?.seloSolved ?? 0),
    'fair-regular': s.feats?.fairBuys ?? 0, 'clan-shop': s.feats?.clanShopBuys ?? 0, 'focus-prep': s.feats?.focusPrepared ?? 0, 'rest-nights': nightsTotalOf(s.rest),
    'wild-drive': new Set(s.bestiary ?? []).size,
    'dreams': new Set(s.rest?.dreams ?? []).size,
    'rank-climb': s.feats?.rankTier ?? 0,
    'soul-barrage': s.feats?.barrageBest ?? 0,
    'obstacle-run': Math.max(s.feats?.dinoNormalBest ?? 0, s.dinoBest ?? 0),
    'rps-wins': s.feats?.pptNormalWins ?? 0,
    'dungeon-floors': s.feats?.rogueFloors ?? 0,
    'soulsmith': Object.values(s.forge?.levels ?? {}).reduce((n, v) => n + v, 0),
    'bond-level': bondLevelFor(s.totalXP ?? 0),
    'boss-shards': s.bossShards ?? 0,
    'hex-collector': s.hexsmith?.owned.length ?? 0,
    'decorator': new Set([...(s.ownedFurniture ?? []), ...(s.ownedBackgrounds ?? [])]).size,
    'tournament-regular': new Set((s.trophies ?? []).map(t => t.season)).size,
  };
}

/** Nível alcançado (0 a 3) de cada conquista. Função pura. */
export function achievementLevels(s: Slice): Record<AchievementId, number> {
  const c = contadores(s);
  return Object.fromEntries(ACHIEVEMENT_IDS.map(id => [id,
    ([1, 2, 3] as const).filter(n => { const meta = achievementTargetAt(id, n); return meta !== null && c[id] >= meta; }).length,
  ])) as Record<AchievementId, number>;
}

/** Conquistas abertas (nível 1 ou mais), na ordem canônica. */
export function unlockedAchievements(s: Slice): AchievementId[] {
  const n = achievementLevels(s);
  return ACHIEVEMENT_IDS.filter(id => n[id] >= 1);
}

/** `id@2` / `id@3`: os níveis acima do primeiro, como `conquistasNiveisPagas` os grava. */
export type AchievementLevelKey = `${AchievementId}@${2 | 3}`;
export type AchievementKey = AchievementId | AchievementLevelKey;
export const achievementOfKey = (k: AchievementKey) => k.split('@')[0] as AchievementId;
export function unlockedLevelKeys(s: Slice): AchievementLevelKey[] {
  const n = achievementLevels(s);
  return ACHIEVEMENT_IDS.flatMap(id => ([2, 3] as const).filter(l => n[id] >= l).map(l => `${id}@${l}` as const));
}

/** Uma evolução entra na contagem (nascer em `rookie`/`bb` não conta). Chamado por quem evolui. */
export function contarEvolucao<T extends { conquistaContagem?: ConquistaContagem }>(s: T, stage: string): T {
  if (stage === 'rookie' || stage === 'bb') return s;
  const c = s.conquistaContagem ?? { evolucoes: 0, megas: 0, elementos: [] };
  return { ...s, conquistaContagem: { ...c, evolucoes: c.evolucoes + 1, megas: c.megas + (stage.startsWith('mega') ? 1 : 0) } };
}

const UNIDADE_EXTRA: Partial<Record<AchievementId, { pt: string; en: string }>> = {
  'wild-drive': { pt: 'selvagens', en: 'wild Soulmons' },
  'dreams': { pt: 'sonhos', en: 'dreams' },
  'rank-climb': { pt: 'faixas', en: 'bands' },
  'soul-barrage': { pt: 'pontos', en: 'points' },
  'obstacle-run': { pt: 'pontos', en: 'points' },
  'rps-wins': { pt: 'vitórias', en: 'wins' },
  'dungeon-floors': { pt: 'andares', en: 'floors' },
  'soulsmith': { pt: 'níveis', en: 'levels' },
  'bond-level': { pt: 'níveis de Vínculo', en: 'Bond levels' },
  'boss-shards': { pt: 'Bosses', en: 'Bosses' },
  'hex-collector': { pt: 'itens', en: 'items' },
  'decorator': { pt: 'itens', en: 'items' },
  'tournament-regular': { pt: 'torneios', en: 'tournaments' },
};

/** Unidade do alvo, para a linha de detalhe do emblema. */
export function achievementUnit(id: AchievementId): { pt: string; en: string } {
  if (id.startsWith('dex-')) return { pt: 'elementos', en: 'elements' };
  if (id === 'perfect-day' || id === 'dias-completos-30') return { pt: 'dias completos', en: 'complete days' };
  if (id === 'dungeon-10') return { pt: 'descidas', en: 'runs' };
  if (id === 'rift-depth') return { pt: 'andares', en: 'floors' };
  if (id === 'rift-kills') return { pt: 'inimigos', en: 'enemies' };
  if (id === 'forms') return { pt: 'formas', en: 'forms' };
  if (id === 'puzzles') return { pt: 'quebra-cabeças', en: 'puzzles' };
  if (id === 'fair-regular' || id === 'clan-shop') return { pt: 'compras', en: 'purchases' };
  if (id === 'focus-prep') return { pt: 'preparos', en: 'preps' };
  if (id === 'rest-nights') return { pt: 'noites', en: 'nights' };
  const extra = UNIDADE_EXTRA[id];
  if (extra) return extra;
  return { pt: 'vezes', en: 'times' };
}

/**
 * PONTOS DE CONQUISTA (30/10/2026): moeda NÃO gastável, só prestígio — sem ranking por enquanto. O total é DERIVADO das conquistas
 * abertas (nunca persistido: duas fontes para o mesmo número, footgun 9). Valor por dificuldade.
 * A tabela mora em `functions/api/_conquistas.js`: o servidor soma os mesmos pontos para dar os Frascos de Alma (1 a cada 100).
 */
export const ACHIEVEMENT_POINTS = PONTOS as Readonly<Record<AchievementId, number>>;

/** Bits pagos UMA vez ao abrir o nível 1 (por dificuldade). 20/12/2026 (dono): 3x os valores de antes, só para o que abrir daqui em diante. */
export const ACHIEVEMENT_BITS: Record<AchievementId, number> = {
  'perfect-day': 30, 'habit-7': 30, 'first-evolution': 30, 'habit-21': 60, 'dungeon-10': 60,
  'habit-66': 90, 'mega-form': 90, 'dias-completos-30': 90, 'tournament-champion': 150,
  'dex-base-all': 90, 'dex-fused-25': 60, 'dex-fused-50': 90, 'dex-fused-100': 150, 'dex-fused-all': 300, 'dex-all': 450,
  'rift-depth': 120, 'rift-kills': 90, 'forms': 90, 'puzzles': 75, 'fair-regular': 60, 'clan-shop': 60, 'focus-prep': 60, 'rest-nights': 60,
  'wild-drive': 90, 'dreams': 75, 'rank-climb': 120, 'soul-barrage': 75, 'obstacle-run': 60, 'rps-wins': 60, 'dungeon-floors': 90, 'soulsmith': 90, 'bond-level': 90, 'boss-shards': 75, 'hex-collector': 60, 'decorator': 60, 'tournament-regular': 75,
};

/** O nível 2 paga 2x e o 3 paga 3x os Bits do nível 1 (dono, 30/11/2026). */
export const achievementBitsOf = (k: AchievementKey): number => ACHIEVEMENT_BITS[achievementOfKey(k)] * Number(k.split('@')[1] ?? 1);

/** Soma dos pontos do que está aberto; cada nível vale o mesmo que o primeiro. */
export const achievementPointsTotal = (unlocked: readonly AchievementKey[]): number =>
  unlocked.reduce((n, k) => n + (ACHIEVEMENT_POINTS[achievementOfKey(k)] ?? 0), 0);

/** Ids que o save aceita em `conquistasPagas` (lista fechada, sem repetir; as de 20/12/2026 moram em `conquistasExtrasPagas`). */
/** Soma de todos os niveis alcancaveis: quem tem isso tem todas as outras conquistas. */
export const PONTOS_MAXIMOS: number = ACHIEVEMENT_IDS.reduce((n, id) =>
  n + ACHIEVEMENT_POINTS[id] * ([1, 2, 3] as const).filter(l => achievementTargetAt(id, l) !== null).length, 0);

export const sanitizeConquistasPagas = (raw: unknown) => pagasDoServidor(raw) as AchievementId[] | undefined;

/**
 * O que pagar agora (ids do nível 1 OU chaves de nível; cada lista no seu campo). `paid` ausente = save anterior: SEMENTE (marca as já
 * abertas como pagas, sem Bits retroativos). PURA e idempotente: nada novo devolve `newly: []` e `bits: 0`.
 */
export function settleAchievements<K extends AchievementKey>(unlocked: readonly K[], paid: readonly K[] | undefined):
  { next: K[]; newly: K[]; bits: number } {
  if (paid === undefined) return { next: [...unlocked], newly: [], bits: 0 };
  const newly = unlocked.filter(id => !paid.includes(id));
  return { next: newly.length ? [...paid, ...newly] : [...paid], newly, bits: newly.reduce((n, k) => n + achievementBitsOf(k), 0) };
}

export type ConquistasPagasState = Pick<GameState, 'conquistasPagas' | 'conquistasNiveisPagas' | 'conquistasExtrasPagas'>;
const ehExtra = (k: AchievementKey) => CONQUISTAS_EXTRAS.includes(achievementOfKey(k));

/**
 * Acerta as TRÊS listas de pagos de uma vez (App, a cada conquista aberta). As conquistas de 20/12/2026 têm campo próprio, com os 3 níveis
 * juntos, porque o app e o servidor antigos apagam id desconhecido dos outros dois. Sem o campo, a conta que já tinha conquistas pagas
 * começa com a lista VAZIA (recebe os Bits das novas que já cumpriu: nunca foram pagas); conta sem registro nenhum é semeada, como sempre.
 */
export function acertarConquistas(s: Slice & ConquistasPagasState): { pagas: Required<ConquistasPagasState>; newly: AchievementKey[]; bits: number; muda: boolean } {
  const n1 = unlockedAchievements(s);
  const niveis = unlockedLevelKeys(s);
  const um = settleAchievements(n1.filter(k => !ehExtra(k)), s.conquistasPagas);
  const mais = settleAchievements(niveis.filter(k => !ehExtra(k)), s.conquistasNiveisPagas);
  const extras = settleAchievements<AchievementKey>([...n1, ...niveis].filter(ehExtra), s.conquistasExtrasPagas ?? (s.conquistasPagas === undefined ? undefined : []));
  const newly: AchievementKey[] = [...um.newly, ...mais.newly, ...extras.newly];
  return {
    pagas: { conquistasPagas: um.next, conquistasNiveisPagas: mais.next, conquistasExtrasPagas: extras.next },
    newly, bits: um.bits + mais.bits + extras.bits,
    muda: s.conquistasPagas === undefined || s.conquistasNiveisPagas === undefined || s.conquistasExtrasPagas === undefined || newly.length > 0,
  };
}

/** Pontos de Conquista da conta: o que já foi pago (nunca desce, nem no reset geral). É a conta que o servidor faz para os frascos. */
export const pontosDaConta = (s: ConquistasPagasState): number => pontosPagos(s);

/** Contador, meta do próximo nível e o que ele paga, para a tela. `meta: null` = último nível ou nível que ainda não existe. */
export function achievementProgress(s: Slice): Record<AchievementId, { nivel: number; agora: number; meta: number | null; bits: number; pontos: number }> {
  const c = contadores(s);
  const n = achievementLevels(s);
  return Object.fromEntries(ACHIEVEMENT_IDS.map(id => {
    const prox = n[id] + 1;
    const meta = prox <= 3 ? achievementTargetAt(id, prox as 1 | 2 | 3) : null;
    return [id, { nivel: n[id], agora: c[id], meta, bits: meta === null ? 0 : ACHIEVEMENT_BITS[id] * prox, pontos: meta === null ? 0 : ACHIEVEMENT_POINTS[id] }];
  })) as Record<AchievementId, { nivel: number; agora: number; meta: number | null; bits: number; pontos: number }>;
}
