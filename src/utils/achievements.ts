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
import { BASE_ELEMENT_IDS, DERIVED_ELEMENT_IDS, dexUnlockedSet } from './elementDex';
export { sanitizeConquistasNiveisPagas, sanitizeConquistaBase, sanitizeConquistaContagem } from '../../functions/api/_conquistas.js';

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
};

/** Conquistas novas ainda SEM emblema de arte (a arte vem do P6, aprovada pelo dono). A UI cai no rótulo; ao entrar a arte, tire o id daqui. */
export const EMBLEMAS_SEM_ARTE: readonly AchievementId[] = ['rift-depth', 'rift-kills', 'forms', 'puzzles', 'fair-regular', 'clan-shop', 'focus-prep', 'rest-nights'];

/** Nome CURTO para a legenda do emblema: o que vem antes do " — " do rótulo. */
export const achievementShortName = (id: AchievementId, isPt: boolean): string =>
  (isPt ? ACHIEVEMENT_LABELS[id].pt : ACHIEVEMENT_LABELS[id].en).split(' — ')[0];

type Slice = Pick<GameState,
  'totalPerfectDays' | 'perfectDays' | 'habitRhythms' | 'unlockedEvolutions'
  | 'evolutionStage' | 'dungeonRunsCompleted' | 'trophies' | 'conquistasHerdadas' | 'defeatedElements'
  | 'conquistaBase' | 'conquistaContagem' | 'dungeonDepthRecord' | 'dungeonKills' | 'feats' | 'rest'>;

/** CONQUISTAS EM 3 NÍVEIS (30/11/2026, dono): meta, 3x e 6x. */
export const NIVEL_MULTIPLOS = [1, 3, 6] as const;
const TOTAL_ELEMENTOS = BASE_ELEMENT_IDS.length + DERIVED_ELEMENT_IDS.length;

/** A meta do nível 1 de cada conquista. */
export const ACHIEVEMENT_GOAL: Record<AchievementId, number> = {
  'perfect-day': 1, 'habit-7': 7, 'habit-21': 21, 'habit-66': 66, 'first-evolution': 1, 'mega-form': 1, 'dungeon-10': 10,
  'tournament-champion': 1, 'dias-completos-30': DIAS_COMPLETOS_PARA_CONQUISTA, 'dex-base-all': BASE_ELEMENT_IDS.length,
  'dex-fused-25': 25, 'dex-fused-50': 50, 'dex-fused-100': 100, 'dex-fused-all': DERIVED_ELEMENT_IDS.length, 'dex-all': TOTAL_ELEMENTOS,
  'rift-depth': 100, 'rift-kills': 1500, 'forms': 3, 'puzzles': 150, 'fair-regular': 30, 'clan-shop': 4, 'focus-prep': 30, 'rest-nights': 30,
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
  return { pt: 'vezes', en: 'times' };
}

/**
 * PONTOS DE CONQUISTA (30/10/2026): moeda NÃO gastável, só prestígio — sem ranking por enquanto. O total é DERIVADO das conquistas
 * abertas (nunca persistido: duas fontes para o mesmo número, footgun 9). Valor por dificuldade.
 */
export const ACHIEVEMENT_POINTS: Record<AchievementId, number> = {
  'perfect-day': 5, 'habit-7': 5, 'first-evolution': 10, 'habit-21': 10, 'dungeon-10': 15,
  'habit-66': 25, 'mega-form': 25, 'dias-completos-30': 25, 'tournament-champion': 30,
  'dex-base-all': 20, 'dex-fused-25': 15, 'dex-fused-50': 25, 'dex-fused-100': 40, 'dex-fused-all': 80, 'dex-all': 100,
  'rift-depth': 30, 'rift-kills': 25, 'forms': 20, 'puzzles': 20, 'fair-regular': 15, 'clan-shop': 15, 'focus-prep': 15, 'rest-nights': 15,
};

/** Bits pagos UMA vez ao abrir a conquista (pequeno, por dificuldade). */
export const ACHIEVEMENT_BITS: Record<AchievementId, number> = {
  'perfect-day': 10, 'habit-7': 10, 'first-evolution': 10, 'habit-21': 20, 'dungeon-10': 20,
  'habit-66': 30, 'mega-form': 30, 'dias-completos-30': 30, 'tournament-champion': 50,
  'dex-base-all': 30, 'dex-fused-25': 20, 'dex-fused-50': 30, 'dex-fused-100': 50, 'dex-fused-all': 100, 'dex-all': 150,
  'rift-depth': 40, 'rift-kills': 30, 'forms': 30, 'puzzles': 25, 'fair-regular': 20, 'clan-shop': 20, 'focus-prep': 20, 'rest-nights': 20,
};

/** O nível 2 paga 2x e o 3 paga 3x os Bits do nível 1 (dono, 30/11/2026). */
export const achievementBitsOf = (k: AchievementKey): number => ACHIEVEMENT_BITS[achievementOfKey(k)] * Number(k.split('@')[1] ?? 1);

/** Soma dos pontos do que está aberto; cada nível vale o mesmo que o primeiro. */
export const achievementPointsTotal = (unlocked: readonly AchievementKey[]): number =>
  unlocked.reduce((n, k) => n + (ACHIEVEMENT_POINTS[achievementOfKey(k)] ?? 0), 0);

/** Ids que o save aceita em `conquistasPagas` (lista fechada, sem repetir). */
export function sanitizeConquistasPagas(raw: unknown): AchievementId[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return ACHIEVEMENT_IDS.filter(id => raw.includes(id));
}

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
