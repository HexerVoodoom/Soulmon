import { sanitizeGlitchtamaBuy } from '../utils/glitchtamaTeste';
import { sanitizeBonusTask, type BonusTaskState } from '../utils/bonusTask';
import { avisarRegressao } from '../utils/cloudRegression';
import { sanitizeCuidado, type CuidadoState } from '../utils/cuidado';
import { sanitizeWeeklyBonus, sanitizeStageByWeek, type WeeklyBonusState, type StageWeekEntry } from '../utils/weeklyRetro';
import { sanitizeGlitchtamaUsadoEm, sanitizeGlitchtamaCarry } from '../utils/glitchtamaBuff';
import { sanitizeGoldenUsadoEm, sanitizeGoldenCarry } from '../utils/goldenGlitchtama';
import { sanitizeJourneyCredited } from '../utils/focusBoard';
import { sanitizeMailClaimed } from '../utils/mensageiro';
import { sanitizeBalaoDourado, type BalaoDispensados } from '../utils/balaoDourado';
import { sanitizeTarefaAuto } from '../utils/tarefaLink';
import { sanitizeFunSession } from '../utils/funSession';
import { sanitizeFunTickets, type FunTickets } from '../utils/funTickets';
import { normalizeGuildMission } from '../utils/guildMission';
import { sanitizeCrystal } from '../utils/evolutionCrystal';
import { sanitizePocaoEmCurso } from '../utils/potionForm';
import { sanitizeFormaSnapshots, forcarOriginal } from '../utils/formaSnapshot';
import { sanitizeFormasAlt, sanitizeFormaAltEquipada, spriteVisorOf } from '../utils/formasAlternativas';
import { sanitizeRogueRun, type RogueRun } from '../utils/rogueDungeonSave';
import { sanitizeDungeonReturnSummary, type DungeonReturnSummary } from '../utils/dungeonReturnSummary';
import { sanitizeFocusKeyDay } from '../utils/focusKey';
import { sanitizeRefugioEnergyDay } from '../utils/refugio/energia';
import { sanitizeClaReceipts } from '../utils/claCredit';
import { sanitizeBosqueArvores, type BosqueArvores } from '../utils/bosqueArvoresSave';
import { sanitizeFichaJornada, type FichaJornada } from '../utils/fichaJornada';
import { sanitizeElementoJornada } from '../utils/elementoJornada';
import { sanitizeSpritePose, mergeSpritePose, registerSpritePoseWriter, registerSpritePoseReader, type SpritePose } from '../utils/spritePose';
import { sanitizeChipsStage } from '../utils/specialItemUse';
import { sanitizeGlitchtamaDrop } from '../utils/glitchtamaDrop';
import { sanitizeStatFloor } from '../utils/combate/level';
import { createContext, useContext, useState, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { type ActivityCategory } from '../types/attributes';
import { normalizeCategory } from '../types/categories';

/** Categoria de um save: id antigo (`Health`…) vira o equivalente de hoje; o desconhecido passa intacto (a UI já tolera). */
const migrateCategory = (raw: unknown): ActivityCategory => (normalizeCategory(raw) ?? raw) as ActivityCategory;
import { MAX_HP_BY_FORM, getStageLevel, FORM_REQUIREMENTS, BB_MAX_HP } from '../types/progression';
import { isBBStage, sanitizeStageId } from '../utils/bbStage';
import { devolverPocoes, sanitizeDungeonPotions } from '../utils/dungeonPotions';
import { sanitizeDungeonAway, sanitizeDungeonDaily, type DungeonAway } from '../utils/dungeonIdle';
import { sanitizeHunger, sanitizeEnergyClock, type EnergyClock } from '../utils/hunger';
import { sanitizeHungerPenalty } from '../utils/hungerPenalty';
import { sanitizeCheckIns } from '../utils/checkIns';
import { sanitizeArenaReroll, type ArenaReroll } from '../utils/arenaReroll';
import { arenaRollover, sanitizeArenaLadder } from '../utils/arenaLadder';
import { hydrateEvolutionPoints } from '../utils/evolutionGauge';
import { STORAGE_KEYS } from '../utils/storageKeys';
import type { SeasonProgressState } from '../utils/seasons';
import { cloudSaveComRetry, reagirContaExcluida } from '../utils/cloudSave';
import { quarentenarSaveLocal } from '../utils/saveQuarantine';
import type { MotivoReconciliacao } from '../utils/saveReconcile';
import { sessaoEncerrando, marcarMudancaPendente, marcarSincronizado } from '../utils/sessionReset';
import { petElementOf } from '../utils/starterElements';
// `community.ts` (cliente do Torneio/Guilda) só serve DEPOIS do primeiro paint e
// só no `.then` do perfil: fora do chunk de entrada (`entradaEnxuta.contract`).
type PushProfileArg = Parameters<typeof import('../utils/community').pushProfile>[0];
const pushProfile = (p: PushProfileArg) => import('../utils/community').then(m => m.pushProfile(p));
import { DEMO_CHARACTER_IDS, migrateEggType, type DemoCharacterId, type StarterId } from '../utils/sprites';
import { isDemoMode } from '../utils/demoMode';
import type { CreatureStage, ElementId, AlignmentId, RealmId } from '../utils/oracle';
import type { StageSkills } from '../utils/soulProfile/ficha/skills';
import type { ClassTitle } from '../utils/soulProfile/ficha/classTitle';
import type { CompanheiroVisivel } from '../utils/soulProfile/ficha/companheiro';
import { sanitizeEvocacao, type EvocacaoPorEstagio } from '../utils/companheiroInvocado';
import { sanitizeManifestacao, type Manifestacao } from '../utils/soulProfile/ficha/manifestacaoSave';
import type { FichaStage } from '../utils/soulProfile/ficha/types';
import type { SlotId } from '../utils/petStage';
import { ALL_SHOP_ITEMS } from '../utils/shop';
import { rollPetPassive } from '../utils/passives';
import { normalizeConsent, type ConsentRecord } from '../utils/consent';
import { migrateBranchIds } from '../utils/branchMigration';
import { normalizeSpriteLibrary, type SpriteLibrary } from '../utils/spriteLibrary';
import { spriteDoPerfilUrl } from '../utils/spriteDoPerfil';
import { mergeCareCaps, type CareCaps } from '../utils/careCaps';
import type { BondDailyLedger, BondDailyXP } from '../utils/bond';
import { meetsPvpBond, bondLevelFor } from '../utils/bond';
import { sanitizeCelebratedLevel, curarCelebradoAposReset } from '../utils/levelUp';
import { sanitizeTalentPicks } from '../utils/talents';
import { sanitizeEquipment, type EquipmentState } from '../utils/equipment';
import { sanitizeForge, type ForgeState } from '../utils/forge';
import { sanitizeHexsmith, type HexsmithState } from '../utils/hexsmith';
import { sanitizeBitsOrigin, type BitsOrigin } from '../utils/bitsOrigin';
import { ACHIEVEMENT_IDS, gatilhoAntigoTasks100, sanitizeConquistasPagas, sanitizeConquistasNiveisPagas, sanitizeConquistasExtrasPagas, sanitizeConquistaBase, sanitizeConquistaContagem, type AchievementId, type AchievementKey, type AchievementLevelKey, type ConquistaBase, type ConquistaContagem } from '../utils/achievements';
import {
  resolvePlayerDayAnchor, sanitizePlayerDayAnchor, deviceOffsetMs, playerDayKey,
  type PlayerDayAnchor,
} from '../utils/playerDay';
import type { Schedule, HabitAnchor, Effort, TaskStatus } from '../types/taskModel';
import type { HabitRhythm } from '../utils/habitRhythm';
import { sanitizeValores } from '../utils/habitRhythm';
import { sanitizeDiaAtipico, type DiaAtipico } from '../utils/diaAtipico';
import type { RestState } from '../utils/restWindow';
import { createRestState, MAX_NIGHTS } from '../utils/restWindow';
import type { NightmareState } from '../utils/nightmares';
import { createNightmareState, sanitizeNightmareState } from '../utils/nightmares';
import type { PlayLog } from '../utils/petNeeds';
import type { StepsRecord } from '../utils/steps';
import { sanitizeStepGoal } from '../utils/steps';
import { sanitizeIce, type Ice } from '../utils/iceScore';
import { sanitizeMercMission, type MercMissionState } from '../utils/mercMissionSave';
import { sanitizeBossShards } from '../utils/bossShards';
import { sanitizeSpecialMission, type SpecialMissionState } from '../utils/specialMissions';
import { resolveLanguage } from '../utils/i18n';
import { soulmonDisplayName } from '../utils/petName';
import { normalizeFirstDay } from '../utils/firstDay';
import { sanitizeReview, type ReviewState } from '../utils/mente/revisao';
import { sanitizeRefugeInvite, type RefugeInviteState } from '../utils/refugio/convite';
import { sanitizeMealRhythm, sanitizeMealRitual, type MealRhythmSettings, type MealRitualRecord } from '../utils/mealRhythm';
import { normalizeCrossings } from '../utils/travessiasSave';
import type { CrossingsState } from '../types/travessias';
import { migrateWeeklyLegacy, type WeeklyMissionProgress } from '../utils/weeklyMissions';
import { sanitizeBuildingQuests, settleRetiredListed, type BuildingQuestState } from '../utils/buildingQuests';
import { migrateFairMission, sanitizeMissionsClaimed } from '../utils/missions';
import { sanitizeFeats, type Feats } from '../utils/feats';
import { sanitizeDailyMissions, sanitizeFirstTimes, seedFirstTimes, FIRST_TIMES_EMPTY, type DailyMissionsState, type FirstTimesState } from '../utils/dailyMissions';
import { sanitizeBuildingIntrosSeen, seedBuildingIntrosSeen } from '../utils/buildingIntro';
import { sanitizeMindGameTutorials, type MindGameTutorials } from '../utils/mente/mindTutorials';
import { sanitizeMapTutorialSeen } from '../utils/welcomeTourGate';
import { sanitizeCoachSeen } from '../utils/coachSeen';
import { sanitizeAreaIntrosSeen } from '../utils/areaIntro';
import { sanitizeFocusLoot, type FocusLootLedger } from '../utils/focusExpedition';
import { sanitizeDayPlan, type DayPlan } from '../utils/dayPlan';
import { sanitizeMarkKitchen, type MarkKitchen } from '../utils/markKitchen';
import {
  readLocal,
  writeLocal,
  readJson,
  removeLocal,
  onStorageDegraded,
  storageDegradedMessage,
} from '../utils/safeStorage';
import { toast } from 'sonner';
import { onboardingProfileFrom } from '../utils/catalogOnboarding';
import { aplicarResetGeral } from '../../functions/api/_resetGeral.js';
import { applyBetaResetGrant, sanitizeGrants, type Grants } from '../utils/betaResetGrant';
import { normalizeEntries, type CadernoEntry } from '../utils/cadernoSave';
import { normalizeAgenda, type AgendaState } from '../utils/agendaSave';
import { normalizeLista, type ListaItem } from '../utils/listaCompras';
import { sanitizeEquippedFrame, sanitizeOwnedFrames } from '../utils/frames';
import { sanitizeEquippedHomeSkin, sanitizeOwnedHomeSkins } from '../utils/homeSkin';
import { sanitizeOwnedWidgetFrames, sanitizeSelectedWidgetFrame } from '../utils/widgetFrames';
import { spriteLineOf, isCorvo } from '../utils/corvoPet';
import { newUuid } from '../utils/uuid';
import { sanitizeAvatarId } from '../utils/avatar';
import { migrateBestiary } from '../utils/bestiaryMigrate';
import { migrateCatalogHabitDaily } from '../utils/catalogHabitMigrate';
import { loadCatalog } from '../data/catalogoCarga';
import { concederFundador, sanitizeFundadorAvisados, sanitizeFundadorDias, sanitizeFundadorPremios, sanitizeFundadorUltimoDia } from '../utils/fundador';
import { curarPosseEarlyAccess, sanitizeEaDias, sanitizeEaIds } from '../utils/earlyAccess';
import { curarPosseNatal, sanitizeNatalDias, sanitizeNatalIds, sanitizeNatalPresentes, sanitizeNatalConvidados } from '../utils/natal';
import { sanitizeDefeatedElements } from '../utils/elementDex';
import { sanitizeLibraryAck, type LibraryAck } from '../utils/libraryNew';
import { sanitizeStrayPlayersSeen, type StrayPlayerSeen } from '../utils/strayPlayers';
import { unionSeenIds } from '../utils/librarySeen';
import { unionFormsMaps, type SeenForm } from '../utils/libraryForms';
import { sanitizeRestaurant, type RestaurantState } from '../utils/restaurantState';
import { sanitizeEssences, sanitizeEssenceSpent, sanitizeEssenceAway, type EssenceAway } from '../utils/essences';
import { sanitizeElementId, curarPocaoOrfa, devolverPocaoPendente } from '../utils/elementPotion';
import { sanitizeSoulTestAnswers } from '../utils/soulTestAnswers';
import { sanitizeRookieExclusivo, type RookieExclusivo } from '../utils/freeRookie';
import { SURVEY_GRANT } from '../utils/vescaSurvey';
import { sanitizeVoiceMode, type SoulmonVoiceMode } from '../utils/soulmonCharacter';
import type { Answers } from '../utils/soulProfile/personality/types';
import { sanitizeBitsCat } from '../utils/currencies';
import { sanitizeDuelInvites, type DuelInvites } from '../utils/duelInvites';

/**
 * Save antigo guardava UMA decoração (`equippedFurniture`) que aparecia como
 * badge no canto. Agora cada decoração ocupa um espaço do palco. A migração
 * coloca o item antigo no espaço que ele declara — quem tinha um sofá continua
 * com o sofá, agora apoiado no chão.
 *
 * Roda uma vez, no load. O campo antigo é APAGADO do estado logo em seguida
 * (ver o `equippedFurniture: undefined` abaixo), senão ele fica no save para
 * sempre e a migração reaparece.
 *
 * A checagem é pela PRESENÇA de `equippedDecor`, não por ele estar cheio: um
 * mapa vazio é uma decisão do jogador ("desequipei tudo"), não ausência de
 * migração. Confundir os dois foi um bug real — quem tinha save antigo
 * desequipava o item, recarregava e ele voltava sozinho.
 */
export function migrateDecor(loaded: Partial<GameState>): Partial<Record<SlotId, string>> {
  if (loaded.equippedDecor !== undefined) return loaded.equippedDecor;
  const legacy = loaded.equippedFurniture;
  if (!legacy) return {};
  const item = ALL_SHOP_ITEMS.find(i => i.id === legacy);
  if (!item?.slot) return {};
  return { [item.slot]: legacy };
}

export interface Step {
  id: string;
  label: string;
  completed: boolean;
}

/**
 * HÁBITO — contrato de CONSTÂNCIA (ver types/taskModel.ts e utils/habitRhythm.ts).
 *
 * `weekDays` continua existindo e continua sendo escrito: é a interface com o
 * widget Android e com o app de desktop, que não carregam o motor novo. Quem
 * manda de verdade é `schedule`; `normalizeSchedule` lê um a partir do outro,
 * então save antigo (que só tem `weekDays`) funciona sem migração destrutiva.
 */
export interface Activity {
  id: string;
  name: string;
  category: ActivityCategory;
  emoji: string;
  steps: Step[];
  weekDays: number[];
  alarm?: { time: string };
  completedToday?: boolean;
  lastCompletedDate?: string;
  /** Recorrência flexível: dias da semana, N× por semana, ou a cada N dias
   *  (contando da conclusão — o `every!` do Todoist, que impede acúmulo). */
  schedule?: Schedule;
  /** Implementation intention: "depois do café, na mesa da cozinha". */
  anchor?: HabitAnchor;
  /** Id do item do catálogo (`src/data/activityCatalog.ts`) que originou esta
   *  atividade. OPCIONAL: ausente = legado/custom ("criar do zero"). Save
   *  antigo hidrata sem este campo e continua funcionando exatamente como
   *  antes — nenhuma migração destrutiva (docs/PLANO-CATALOGO-ATIVIDADES.md §1). */
  catalogId?: string;
  /** Nível 1–3 do hábito (02/12/2026: vale também para hábito criado pela pessoa; 1 = nada na tela). Ausente = 1. */
  level?: 1 | 2 | 3;
  /** O que aumentou em cada subida (`utils/habitoNivel.ts`). Ausente = nenhuma. */
  levelPassos?: import('../utils/habitoNivel').PassoNivel[];
  /** dayKey: "Agora não" no convite de subir; só reperguntar a partir deste dia (`REPERGUNTAR_DIAS`). */
  nivelAdiadoAte?: string;
  /** ISO de quando `level` foi definido (onboarding ou aceite de convite).
   *  Ausente = "não observado" — `catalogLevelSignal` nunca assume tempo que
   *  não foi visto, então sem isto o item nunca sugere SUBIR (CAT-7,
   *  docs/PERGUNTAS-DO-DONO.md). Descer não depende deste campo. */
  catalogLevelSetAt?: string;
  /** ISO da última vez que a pessoa RECUSOU o convite de "deixar mais leve"
   *  para este item — cooldown de `LEVEL_DOWN_COOLDOWN_DAYS` antes de
   *  oferecer de novo (`utils/catalogLevel.ts`). */
  catalogLevelDeclinedAt?: string;
  /** XP por etapa (REGISTRO §44): quantas etapas já pagaram XP em `stepXpDay`. As etapas voltam
   *  desmarcadas todo dia, então o contador zera sozinho quando o dia do jogador muda. */
  stepXpPaid?: number;
  stepXpDay?: string;
  /** ISO de quando a atividade NASCEU (gravado no portão `commitHabitCreate`, §371). Opcional: save antigo não tem e lê como
   *  "não nasceu hoje". Serve para o hábito criado antes da reafirmação do dia aparecer na hora e para a âncora do
   *  "a cada N dias" contado do calendário sem histórico (`habitRhythm.ts`). */
  createdAt?: string;
}

/**
 * TAREFA — contrato de EXECUÇÃO (ver utils/taskTriage.ts).
 *
 * Todos os campos novos são OPCIONAIS e têm padrão seguro: uma tarefa de save
 * antigo lê como `effort 1`, `status 'open'`, sem adiamentos e sem idade — ou
 * seja, exatamente o comportamento de antes. Isso é deliberado: se `daysStale`
 * caísse para uma data qualquer, o backlog inteiro de quem já joga apareceria
 * assombrado na primeira abertura depois do update, que é justamente a tela de
 * culpa que este trabalho existe para eliminar.
 */
export interface Task {
  id: string;
  name: string;
  category: ActivityCategory;
  emoji: string;
  completed: boolean;
  deadline?: { date: string; time: string };
  alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
  steps?: Step[];
  /** 1 rápida · 2 média · 3 projeto. A recompensa escala com ISTO, nunca com a
   *  quantidade de itens — senão o jogo premia cadastrar tarefa trivial. */
  effort?: Effort;
  /** 'open' | 'someday' (inerte, não cobra) | 'dropped' (Won't Do, reversível). */
  status?: TaskStatus;
  /** Quando pretendo fazer — separado do prazo (Things 3). Só isto traz a
   *  tarefa para o Hoje; prazo distante não polui a tela. */
  startDate?: string;
  /** Contador de adiamentos, exibido na tarefa (Sunsama). Torna a evitação
   *  crônica um dado em vez de um sentimento. */
  postponedCount?: number;
  createdAt?: string;
  lastTouchedAt?: string;
  /** dayKey em que esta tarefa é um dos 3 focos do dia. */
  focusDate?: string;
  /** Repete a cada N dias CONTADOS DA CONCLUSÃO (o `every!` do Todoist): ao
   *  concluir nasce a próxima, guardada (`someday` + `wakeOn`) até a data —
   *  nunca acumula atrasadas. Ex.: "Pagar contas" = 30. */
  repeatEveryDays?: number;
  /** `YYYY-MM-DD` em que uma tarefa guardada pela repetição volta a `open`. */
  wakeOn?: string;
  /** XP por subtarefa (REGISTRO §44): quantas subtarefas desta tarefa JÁ pagaram XP. Só sobe; teto
   *  `XP_STEP_MAX_PAID`. Ausente (save antigo) = as subtarefas já feitas contam como pagas. */
  stepXpPaid?: number;
  /** PRIORIDADES (12/11/2026, modelo ICE adaptado — `utils/iceScore.ts`): as 4 notas de 1 a 5. Ausente = não classificada (save antigo lê assim). */
  ice?: Ice;
}

export interface CompletedTask {
  id: string;
  name: string;
  category: ActivityCategory;
  emoji: string;
  completedAt: string;
  /** Carregado da tarefa para o histórico: a meta do dia é ponderada por
   *  esforço e `completeTask` REMOVE a tarefa da lista — sem guardar o peso
   *  aqui, concluir uma tarefa de projeto derrubaria o total do dia de 3 para
   *  1 e a virada cobraria coração de quem fez tudo. */
  effort?: Effort;
  /** Era uma tarefa assombrada quando foi concluída (bônus de alívio). */
  wasHaunted?: boolean;
  /** O que a conclusão rendeu — o estorno do "Desmarcar" (`utils/taskUncomplete.ts`). Ausente em entrada antiga. */
  receipt?: import('../utils/taskUncomplete').TaskCompletionReceipt;
}

export interface ActivityStats {
  [activityId: string]: {
    name: string;
    emoji: string;
    category: ActivityCategory;
    completionCount: number;
  };
}

export interface GameState {
  activities: Activity[];
  tasks: Task[];
  completedTasks: CompletedTask[];
  activityStats: ActivityStats;
  healthPoints: number;
  maxHealthPoints: number;
  /** Energia: REGENERA com o tempo (`energyClock`), na velocidade que a FOME (`hunger`) permite — comer NÃO a enche (beta-2 3.5, REGISTRO §40). Lida sempre acertada: `settleEnergy`/`energyStatus` (`utils/hunger.ts`). Zera na virada. */
  energyPoints: number;
  perfectDays: number;
  /** 🧬 Gauge de evolução: PESO DE ESFORÇO creditado no estágio atual (teto
   *  diário, nunca decresce, zera ao evoluir). Dono: `utils/evolutionGauge.ts`.
   *  Save sem o campo migra de `perfectDays` na hidratação. */
  evolutionPoints: number;
  /** Pontos de Mega guardados enquanto o pet está abaixo da Mega; voltam ao entrar numa Mega (`pontosAoMudarDeEstagio`). */
  megaPoints?: number;
  totalXP: number;
  /** 🔗 Vínculo — as recompensas COSMÉTICAS da escada (`utils/bond.ts`) já
   *  entregues. É a única coisa que a escada persiste: o NÍVEL nunca vai para
   *  o save (invariante 4 do módulo), é sempre `bondLevelFor(totalXP)`. */
  bondRewardsClaimed?: string[];
  /** 🔗 Ledger do teto diário SUAVE das fontes repetíveis (masmorra/torneio).
   *  Zera na virada como a energia — e o que zera é o TETO, nunca o `totalXP`.
   *  `day` é o dia do JOGADOR (`utils/playerDay.ts`), não o do aparelho. */
  bondDaily?: BondDailyLedger;
  powerPoints: number;
  harmonyPoints: number;
  benevolencePoints: number;
  lastResetDate: string;
  /** Id da forma atual na árvore do Soulmon: 'rookie' | '{champion|ultimate|mega}-{power|harmony|benevolence}' | 'ultra'
   *  (ver types/progression.ts). Único por jogador — o NOME de exibição vem de soulmonStages. */
  evolutionStage: string;
  /* ⚰️ `digivolutionSegments` e `digivolutionSegmentsNeeded` saíram em
     06/09/2026 (D5/WP4.1). Eram escritos em todo save e lidos por ninguém —
     o único consumidor era um par de props do `CompanionHUD` que o componente
     nunca desenhava. A chave continua no `localStorage` de quem já jogou; ela
     é órfã inofensiva, e está registrada aqui para ninguém reaproveitar o nome
     achando que herda um número vivo. O gate de evolução é
     o gauge (`evolutionPoints` × `gaugeGoalFor`, desde 11/10/2026). */
  poopEventsScheduled: number[];
  poopEventsCompleted: number[];
  unlockedEvolutions: string[];
  degeneratedByHP: boolean;
  /**
   * WP1.12 — MICRO-POSSE NO DEMO.
   *
   * Quem entra pelo caminho grátis recebe um personagem PRÉ-PRONTO: os três
   * são iguais para todo mundo, e "meu bichinho" começa sendo o bichinho de
   * todo mundo. O tint é a menor coisa que transforma um personagem
   * emprestado em algo escolhido — e é COSMÉTICO, zero mecânica: nenhuma
   * regra, nenhum atributo e nenhum preço olham para ele.
   *
   * 0 = sem tint (o original). 1..3 = as três tonalidades.
   */
  demoTint?: number;
  /** WP4.8 — marcos de memória (30/90) já mostrados. Um "momento" que
   *  acontece duas vezes deixa de ser um momento. */
  memoriesShown?: number[];
  /** WP5.1 — semana ISO em que a oferta do value moment foi mostrada. O cap é
   *  sobre ter OFERECIDO, não sobre ter comprado. */
  offerShownWeek?: string;
  /** WP5.1 — o jogador dispensou o convite PARA SEMPRE (o `×` do card). É
   *  terminal de propósito: um "não" que o app pergunta de novo não era um
   *  não. Só o canal PROATIVO obedece; o card permanente da Loja fica, porque
   *  ele é a porta de descoberta VOLUNTÁRIA e ninguém tropeça nela. */
  offerDismissed?: boolean;
  /** WP4.10 — quando cada FORMA foi alcançada (dia do jogador). Insumo do
   *  álbum: a coleção deixa de ser lista e vira história. Save antigo não
   *  tem, e aí a forma aparece sem data — nunca com uma data inventada. */
  formReachedAt?: Record<string, string>;
  /** WP4.6 — inimigos da masmorra já enfrentados. Só cresce. */
  bestiary?: string[];
  /** Dex de elementos (27/10/2026): ids (20 base + 190 derivados) de elementos de inimigos identificados já VENCIDOS. Começa vazio para todos (sem retroativo), só cresce. Dono: `utils/elementDex.ts`. */
  defeatedElements?: string[];
  /** Aviso "NEW" da Biblioteca (01/11/2026, `utils/libraryNew.ts`): tamanhos de bestiary/defeatedElements/strayPlayersSeen na última abertura. */
  libraryAck?: LibraryAck;
  /** Desgarrados de JOGADORES vistos (01/11/2026, REGISTRO §213, `utils/strayPlayers.ts`): só cresce; aba Desgarrado da Biblioteca. */
  strayPlayersSeen?: StrayPlayerSeen[];
  /** "Já vistos" da Biblioteca (10/11/2026, `utils/librarySeen.ts`): ids de jogadores/simulados vistos, ≤ 500. Migra da chave local `LIBRARY_SEEN` por união; vai na nuvem (aba Other players, filtro H17). */
  librarySeen?: string[];
  /** Formas já vistas de cada Soulmon de outro jogador (10/11/2026, `utils/libraryForms.ts`): `{ id: SeenForm[] }`, ≤ 500 jogadores × ≤ 8 formas. Migra da chave local `LIBRARY_FORMS` por união. */
  libraryForms?: Record<string, SeenForm[]>;
  /** 💧 Essências dos elementos (28/10/2026, `utils/essences.ts`, REGISTRO §183): `{ elementId: quantidade }`, só cresce, só coleta (sem uso). Servidor: monotônico por elemento (`_essences.js`). */
  essences?: Record<string, number>;
  /** 💧 Acumulado GASTO por essência (30/10/2026, Poção de Elemento): só cresce; o servidor só deixa `essences` baixar pelo aumento dele. */
  essenceSpent?: Record<string, number>;
  /** 🧪 Elemento da poção dada ao Soulmon, pendente para a PRÓXIMA evolução (`utils/elementPotion.ts`). Outra poção sobrescreve. */
  /** 🧪 Elemento que o Soulmon passou a carregar pela última poção consumida numa evolução (lido por `petElementOf`). */
  potionElement?: string;
  /** §232: o elemento de cada estágio e a sorte fixa do Soulmon (`utils/elementoJornada.ts`). Ausente = save antigo, até a próxima evolução. */
  elementoJornada?: import('../utils/elementoJornada').ElementoJornada;
  /** Quanto a descida AUTOMÁTICA da Fenda já rendeu de essência no dia do jogador (teto diário `ESSENCE_AWAY_DAILY_CAP`). Servidor: monotônico no dia (`_dayCounters.js`). */
  essenceAway?: EssenceAway;
  /**
   * WP4.29 — A INCUBAÇÃO (D-G8b/D-G8c, 22/09/2026). `formId` → instante em que
   * aquela forma começou a incubar. Ficar apto abre a espera de
   * `INCUBATION_MIN_MS`; o gesto de evoluir só completa depois dela.
   *
   * **É "apto desde X", não "gerando desde X"** — não tem relação com o acervo
   * de sprites, de propósito (ver o efeito no `App.tsx` e a trava 2 de
   * `utils/spriteTrigger.ts`). E **o `since` de uma forma nunca é apagado
   * enquanto a criatura for a mesma**: degenerar e re-subir reaproveita o
   * relógio que já correu, senão o HP — única punição sancionada — passaria a
   * cobrar tempo sobre progresso (parecer R-L).
   *
   * Ausente = save anterior a esta versão, e `incubationReady` responde `true`
   * para forma sem registro: quem já estava apto não ganha um relógio novo.
   */
  incubation?: import('../utils/spriteTrigger').Incubation;
  /** O CRISTAL da evolução (31/10/2026, `utils/evolutionCrystal.ts`): o jogador tocou Evoluir e a forma nova está sendo desenhada. */
  evolutionCrystal?: import('../utils/evolutionCrystal').EvolutionCrystal;
  /** Poção de elemento confirmada, no cristal até a arte chegar (`utils/potionForm.ts`). */
  pocaoEmCurso?: import('../utils/potionForm').PocaoEmCurso;
  /** FORMAS ALTERNATIVAS (05/11/2026, `utils/formasAlternativas.ts`): por forma, os elementos já desbloqueados (o 1º é a original). */
  formasAlt?: import('../utils/formasAlternativas').FormasAlt;
  /** Qual forma alternativa está equipada em cada forma (ausente = a original). Cosmético. */
  formaAltEquipada?: import('../utils/formasAlternativas').FormaAltEquipada;
  /** O QUE CADA FORMA CARREGA (09/11/2026, `utils/formaSnapshot.ts`): poção, elemento do nível e skills de cada forma já vivida. */
  formaSnapshots?: import('../utils/formaSnapshot').FormaSnapshots;
  /** WP1.3 — os três gestos do primeiro dia (`utils/firstDay.ts`). Some
   *  sozinho na virada; nunca vira lista de pendências. */
  firstDay?: import('../utils/firstDay').FirstDayProgress | null;
  /** WP4.19 — o pet já caiu por HP 0 e SUBIU de novo. É cosmético e só existe
   *  no sentido positivo: nada no app lê isto como "já caiu". */
  redeemed?: boolean;
  /** WP4.19 — exibir a marca da volta é escolha do jogador (padrão: não).
   *  O app não decide contar isso por ninguém. */
  showRedeemed?: boolean;
  /** TORC-5 (02/10/2026) — opt-out da lista PÚBLICA do Torneio (apelido +
   *  Soulmon). `true` = a pessoa saiu. O padrão é APARECER (ausente = false):
   *  o sistema inteiro assume PvP automático, e quem quiser sai em
   *  Configurações → Seus dados. O servidor é quem faz valer (`publicHidden`). */
  hideFromPublicList?: boolean;
  currentBranch: 'power' | 'harmony' | 'benevolence';
  lastDayWasPerfect: boolean;
  maxActivityCap: number;
  /** Não é mais escolha do jogador (era o "tipo de ovo") — hoje é a linha de
   *  sprite GENÉRICO sorteada uma vez no onboarding (utils/sprites.ts), usada
   *  como visual provisório até a Fase 2 (imagem gerada por IA) assumir. */
  eggType?: StarterId;
  /** A árvore de 11 formas ÚNICA do jogador, gerada pelo oráculo no onboarding
   *  (utils/oracle.ts generateOracle().creature.stages) e congelada — nomes,
   *  descrições e prompts de imagem de cada forma. */
  soulmonStages?: CreatureStage[];
  /** Acervo de sprites GERADOS por forma + estado da adoção do visor
   *  (`utils/spriteLibrary.ts`, spec `soulmon-02/spec-geracao-incremental.md`).
   *  Guarda **só a URL** de cada forma (~120 bytes): base64 aqui iria ao
   *  localStorage e subiria à KV a cada
   *  debounce de 3 s (`custo-geracao-sprite.md` §4). */
  spriteLibrary?: SpriteLibrary;
  /** As duas skills de cada estágio. Persistidas junto das formas porque o
   *  perfil do oráculo (`soulmon-profile`) vive só no localStorage e NÃO vai
   *  na nuvem: num aparelho novo a página do Pet perdia metade do conteúdo
   *  em silêncio. Determinísticas — recomputáveis, mas não a partir de nada. */
  soulmonSkills?: Record<FichaStage, StageSkills>;
  /** PR15b: a janela de comportamento (o que se fez no estágio ANTERIOR) gravada na evolução, por estágio que nasceu.
   *  Imutável depois de gravada (anti-reroll ao degenerar/reevoluir). Ausente = save de antes do PR15: nada muda até
   *  a próxima evolução. Dono: `utils/fichaJornada.ts`; derivação: `soulProfile/ficha/fromInput.ts`. */
  fichaJornada?: FichaJornada;
  /** A classe de cada estágio — arquétipo REAL do class-system (emergido da
   *  ficha, nunca escolhido), mesmo motivo de cache que `soulmonSkills`. */
  soulmonClassTitles?: Record<FichaStage, ClassTitle>;
  /** O companheiro capturado pela ficha (`ficha/capture.ts`, mecânica real do
   *  class-system), reduzido ao que se MOSTRA — id e nome PT+EN, nunca poder
   *  nem afinidade (`ficha/companheiro.ts`). Mesmo motivo de cache que
   *  `soulmonSkills`: determinístico pela identidade, recomputável só de um
   *  perfil que não vai à nuvem. Decisão 2 do PLANO-ORACULO.md §9. */
  soulmonCompanheiro?: CompanheiroVisivel;
  /** Companheiro invocado (16/11/2026, PR 1, atrás da flag `COMPANHEIRO_INVOCADO`): por estágio, se a forma é de um evocador
   *  (arquétipo da lista OU escola dominante = Evocação) e o id do arquétipo de origem. Cache ADITIVO, primeiro valor vence
   *  (`migrarEvocacao`); ausente = nada decidido ainda. Dono: `utils/companheiroInvocado.ts`. Rollback: ignorar o campo. */
  soulmonEvocacao?: EvocacaoPorEstagio;
  /** Nome do especial escolhido pelo jogador (público; `''` = padrão). O servidor filtra e limita a troca a 1/semana
   *  (`functions/api/_especialNomeRegra.js`); este campo reflete a resposta dele. `especialNomeAt` = quando o servidor aceitou. */
  especialNome?: string;
  especialNomeAt?: number;
  /** D-95: trocas pagas/grátis do nome do Soulmon na Hexsmith (o servidor só deixa subir). */
  hexPetRenames?: number;
  /** Talento e profissão da ficha por estágio (`ficha/manifestacao.ts`) — o
   *  que o class-system MANIFESTA (fala do pet, jeito na masmorra) sem que a
   *  ficha apareça. Cache pelo mesmo motivo de `soulmonSkills`; preenchido
   *  pelo `App` a partir do perfil local na primeira abertura. */
  soulmonManifestacao?: Manifestacao;
  /** Metadados do oráculo usados fora da árvore (fallback de sprite genérico,
   *  telas de perfil etc.). */
  soulmonMeta?: {
    seed?: number;
    baseName: string;
    /** O nome que o JOGADOR deu à criatura no cadastro (`utils/petName.ts`).
     *  Ausente nos saves antigos e em quem manteve a sugestão — quem lê usa
     *  `soulmonDisplayName`, que cai no `baseName`. Nunca sobrescreve o
     *  `baseName`: a bio, a linhagem e a página do Oráculo continuam falando
     *  do nome da espécie. */
    petName?: string;
    dominantElement?: ElementId;
    dominantAlignment?: AlignmentId;
    dominantRealm?: RealmId;
    /** Criatura de arte fixa adotada no lugar da gerada. Hoje só existe o
     *  corvinho do administrador (`utils/corvoPet.ts` › `adoptCorvo`);
     *  qualquer outro valor é descartado no load. */
    creature?: 'corvo';
  };
  /**
   * O DIA em que esta criatura nasceu — dia do JOGADOR (`utils/playerDay.ts`),
   * gravado UMA vez no fim do onboarding (WP1.16).
   *
   * Ausente nos saves anteriores a 06/09/2026, e nesses **nunca é inferido**:
   * "há 40 dias" calculado de uma data que não é a do nascimento é pior que
   * não dizer nada, e o app não tem como saber. Sem `bornAt` não há cartão de
   * nascimento e não há aniversário — e isso é aceitável, porque o campo só
   * alimenta coisas que ninguém sente falta de não ter.
   *
   * **O upgrade NÃO reescreve este campo** (decisão D17: "trocou de pele",
   * não "nasceu de novo"): quem joga há 40 dias continua tendo 40 dias juntos
   * depois de comprar. É o único número do produto que só sobe, e comprar não
   * pode zerá-lo.
   */
  bornAt?: string;
  /** Concessões únicas já entregues (`utils/betaResetGrant.ts`) — flag no save em nuvem para nunca dar 2×. */
  grants?: Grants;
  /** Attribute points accumulated since the last evolution — drives branch selection */
  attributesSinceLastEvolution: { power: number; harmony: number; benevolence: number };
  /** Version B: food stockpile keyed by food emoji */
  foodInventory: Record<string, number>;
  /** Indices of scheduled poop events that actually appeared on screen (so sleep-skipped ones don't penalize). */
  poopEventsShown: number[];
  /** Epoch ms clock for the "uncleaned poop drains 1 heart / 6h" penalty (0 = inactive). */
  poopPenaltyClockAt: number;
  /** Quanto o dreno de cocô já cobrou no dia civil — é o que faz o teto ser
   *  DIÁRIO (regra em `utils/poopDrain.ts`). */
  poopDrainCharge?: { day: string; hearts: number };
  /** 🌀 Instante (ms) do último uso do Glitchtama: buff de +10% na progressão e cooldown de 7 dias (`utils/glitchtamaBuff.ts`). Espelhado no servidor. */
  glitchtamaUsadoEm?: number;
  /** Fração (0..1) do +10% do buff ainda não creditada em ponto inteiro (`utils/glitchtamaBuff.ts`). */
  glitchtamaCarry?: number;
  /** 🌟 Golden Glitchtama (Membership): instante do último uso — buff de +5% por 30 dias, soma com o 🌀 (`utils/goldenGlitchtama.ts`). */
  goldenGlitchtamaUsadoEm?: number;
  /** Fração (0..1) do +5% do Golden ainda não creditada em ponto inteiro. */
  goldenGlitchtamaCarry?: number;
  /** A conta ficou com o bebê GENÉRICO por escolha (§P5-BB-DEMORA): a troca automática pelo exclusivo não roda mais. */
  bbGenerico?: boolean;
  /** Recusou o Soul Link sem vaga do brinde (D-27): o summon é RECEPTÁCULO, um selvagem do elemento do Oráculo (`data/rookiesSelvagens.ts`). */
  receptaculo?: { elemento: string };
  /** D-32: o ritual terminou sem imagem; Evoluir espera a Rookie própria (`utils/inicioBB.ts`). */
  aguardaRookiePropria?: boolean;
  /** ⚠️ TESTE (`utils/glitchtamaTeste.ts`): compras do 🌀 no Desfeito hoje — dia do jogador, no save. */
  glitchtamaBuy?: { day: string; used: number };
  /** O drop RARO do 🌀 na masmorra: semana (segunda) do último drop e quantos caíram (teto 1/semana — `utils/glitchtamaDrop.ts`). */
  glitchtamaDrop?: { week: string; dropped: number };
  /** Tetos da comida premium (drop por dia/semana, uso por dia) — `utils/premiumFood.ts`. */
  premiumFood?: { day: string; dropped: number; used: number; week: string; weekDropped: number };
  /** 🍲 Restaurante do Mercado (05/11/2026, `utils/restaurant.ts`): o buff do prato (um por vez, 24 h) e os pratos do dia do jogador. */
  restaurant?: RestaurantState;
  /** Chips usados no ESTÁGIO atual, todos os tipos (D-97, limite 3 — `utils/specialItemUse.ts`). */
  chipsStage?: { stage: string; used: number };
  /** Chips de REDUÇÃO usados no estágio (limite próprio, `REDUCE_CHIPS_PER_STAGE`). */
  chipsReduceStage?: { stage: string; used: number };
  /** Piso de atributo da evolução (REGISTRO §229, "Evoluir nunca reduz"): gravado pelo `handleEvolve`, vale só no estágio `s`. */
  evoStatFloor?: { s: number; atk: number; def: number; spd: number };
  /** Bits de MINIJOGO já creditados no DIA DO JOGADOR — o teto que a decisão
   *  #61/#63 pede (`utils/currencies.ts` › `MINIGAME_BITS_PER_DAY`). Os Bits do
   *  dia completo NÃO passam por aqui. */
  minigameBits?: { day: string; earned: number; /** §456: Bits do dia por categoria (aditivo; ausente = zero). */ cat?: Partial<Record<'minigames' | 'explorar' | 'arena', number>> };
  /** O HP do jogador na Masmorra (descida idle, 08/10/2026): fração do máximo + instante da medida.
   *  NUNCA se lê direto — `hpAgora(state, now)` (`utils/dungeonIdle.ts`) soma a regeneração por timestamp.
   *  Ausente = cheio. Não compra vantagem (só limita a descida), então é do cliente como Emblemas/placar. */
  dungeonHp?: { frac: number; at: number; deadAt?: number };
  /** A camada mais funda já LIMPA na masmorra (0..999; REGISTRO §31). Só sobe; é o ponto de retorno da descida
   *  (`startLayerFor`) e o gatilho dos marcos de profundidade. Dono: `utils/dungeonIdle.ts` (`recordLayerCleared`). */
  dungeonDepthRecord?: number;
  /** O ponto de largada escolhido no MAPA DE ANDARES do Rift (1º andar, ímpar, de um conjunto já visitado; REGISTRO §462). Só vale uma descida: quem larga
   *  dele o consome. O recorde NÃO desce com ele. Dono: `utils/riftMap.ts` (`rewindToSet`, `consumeResume`). */
  dungeonResumeLayer?: number;
  /** Quantos PORTAIS do mapa do Rift (um a cada 50 andares) o jogador já foi avisado que desbloqueou (0..10; REGISTRO §471). O desbloqueio sai do recorde; isto guarda só o aviso "Portal desbloqueado", 1× por portal. Dono: `utils/riftMap.ts` (`markPortalsSeen`). */
  riftPortalsSeen?: number;
  /** ENDLESS RIFT (M6): score MENSAL da masmorra — `{ m: 'YYYY-MM' UTC, best: camada mais funda do mês, claimed: maior faixa de
   *  recompensa já paga no mês }`. Ausente/velho = score 0 no mês atual. Dono: `utils/endlessRift.ts`. Só do cliente; os Créditos do
   *  top 3 são pagos pelo servidor (`functions/api/_riftPayout.js`), nunca lidos daqui. */
  riftMonth?: { m: string; best: number; claimed: number; /** 1ª camada limpa do mês (ponto de retomada): as faixas pagam por progresso além dela. */ base?: number };
  /** A DESCIDA QUE CONTINUA SOZINHA (11/10/2026, REGISTRO §36): a posição da descida na masmorra (camada, lugar na escada, HP, energia do
   *  especial, semente, instantâneo do jogador). Presente = o Soulmon está NA MASMORRA (ocupado; a Home mostra a plaquinha) e o avanço
   *  fora do app é calculado por `utils/dungeonAway.ts` › `applyDungeonAway` ao voltar. Ausente = em casa. Tipo e higienização: `utils/dungeonIdle.ts`. */
  dungeonAway?: DungeonAway;
  /** 🧪 As poções de cura que o jogador DEIXOU com o Soulmon na masmorra (08/11/2026): o Soulmon usa uma sozinho a cada queda da descida
   *  fora do app; o que sobra volta ao inventário quando a descida acaba. Dono: `utils/dungeonPotions.ts`. Ausente = nada deixado. */
  dungeonPotions?: Record<string, number>;
  /** 🍽️ A FOME (beta-2 3.5, REGISTRO §40): nível 0..100 + o instante da medida. NUNCA se lê direto — `hungerAt`/`energyStatus` (`utils/hunger.ts`)
   *  somam a queda por timestamp. Comer SOBE a fome (não a energia). Ausente = cheia (sem dívida retroativa). Fome não tira coração nem Bits. */
  hunger?: { v: number; at: number };
  /** ⏱️ O relógio da regeneração da ENERGIA (`utils/hunger.ts`): até onde a regeneração foi contada e o progresso até a próxima unidade.
   *  Moram no save para fechar o app, navegar ou trocar de aparelho NÃO reiniciarem o timer. Ausente = nasce na próxima leitura. */
  energyClock?: EnergyClock;
  /** 🍽️ Penalidade de fome (REGISTRO §45, `utils/hungerPenalty.ts`): meio coração a cada 12 h CONTÍNUAS de faminto. `since` = a âncora da fome, `paid` = janelas já resolvidas (anti-dupla), `unreported` = o que o resumo do dia ainda vai contar. Ausente = nada cobrado. */
  hungerPenalty?: { since: number; paid: number; unreported: number };
  /** 🚧 Camadas da masmorra COMEÇADAS no dia do jogador (beta-2 6.1): o limite diário (REMOVIDO em beta3 F2; o contador segue) morava no
   *  save — reabrir o app, entrar/sair ou retirar o Soulmon não devolvem camada. O servidor só aceita o contador monotônico no dia. */
  dungeonDaily?: { day: string; layers: number };
  /** 🎟️ Sessão dos minijogos de diversão (04/11/2026, `utils/funSession.ts`): 1 energia = 3 rodadas em 30 min. Ausente = nenhuma sessão. */
  funSession?: { startedAt: number; rounds: number };
  /** 🎫 Tickets dos minijogos do Salão (09/11/2026, `utils/funTickets.ts`): 1 energia = 3 tickets, teto 5, 24 h por lote. Ausente = nenhum ticket. Substitui a `funSession`. */
  funTickets?: FunTickets;
  /** ⚔️ Convites de Duelo (REGISTRO §458, `utils/duelInvites.ts`): estoque 0..7 + carimbo da última troca. Ausente = estoque inicial 7. */
  duelInvites?: DuelInvites;
  /** ☀️🌤️🌙 Check-ins do dia já resgatados (beta-2 4.1, `utils/checkIns.ts`): UMA recompensa por janela por dia do jogador; sem histórico. */
  checkIns?: { day: string; claimed: Array<'morning' | 'afternoon' | 'night'> };
  /** 🎲 Rerolls dos `ARENA_CHOICES` cards da Arena livre (4 desde o §370) feitos no dia do jogador (28/10/2026, `utils/arenaSorteio.ts`): 3 grátis, depois Bits. O contador (dia ISO + n) também é a semente dos cards, então reabrir mostra os mesmos. Servidor: monotônico no dia (`_dayCounters.js`). */
  arenaReroll?: ArenaReroll;
  /** 🔁 Runs da Arena TERMINADAS no dia (04/11/2026, `applyArenaRunEnd`): cada fim de run re-sorteia os `ARENA_CHOICES` cards de graça (entra na semente), sem tocar no `arenaReroll`. Sem valor econômico: o servidor só repassa. */
  arenaRuns?: ArenaReroll;
  /** 🪜 A escada da Arena (04/11/2026, REGISTRO §222): vitórias de run acumuladas; decide a forma por rodada e a força dos inimigos. Ausente = 0. Servidor: só cresce (`_dayCounters.js`). */
  arenaLadder?: number;
  /** Temporada mensal da Arena em UTC ("AAAA-MM", 22/11/2026): na virada `arenaLadder` volta a 0. Ausente em save antigo = adota o mês atual sem zerar. */
  arenaSeason?: string;
  /**
   * P2 — a folga da semana (`REST_DAYS_PER_WEEK`, `utils/dailyReset.ts`).
   *
   * Opcionais porque save antigo não os tem, e a ausência tem de significar
   * "folga inteira", nunca "folga já gasta": quem já jogava não pode herdar uma
   * dívida retroativa de um mecanismo que nem existia.
   */
  restDaysLeft?: number;
  /** A semana (segunda, `AAAA-MM-DD`) a que `restDaysLeft` pertence. */
  restWeekKey?: string;
  /**
   * O diário de aventuras (`utils/adventure.ts`) — o que a criatura trouxe de
   * cada noite, com a data da PRIMEIRA vez. É coleção narrativa e **não paga
   * nada**: nenhum Bit, item ou atributo depende deste campo, e nada no jogo o
   * lê para conceder recompensa. Se um dia alguém amarrar economia aqui, terá
   * transformado o relatório noturno num lugar onde a pessoa perde coisa por
   * não abrir.
   */
  adventures?: Array<{ id: string; day: string }>;
  /**
   * Tetos de cuidado — comida por hora e carinho por dia (`utils/careCaps.ts`).
   *
   * Moravam no `localStorage`, ou seja, UM contador por APARELHO: com PWA e APK
   * o mesmo jogador tinha 2 corações/dia e 12 comidas/hora em vez de 1 e 6. No
   * save eles são um contador por JOGADOR. As regras seguem em
   * `utils/careRules.ts` — aqui só mudou de onde o estado vem.
   */
  careCaps?: CareCaps;
  /** Bits (🪙): minigame currency earned in the Activities games, spent in the shop. */
  gamePoints: number;
  /** Emblemas: moeda do Torneio (utils/currencies.ts). Só compra itens da aba
   *  de torneio da loja — não se mistura com Bits nem Créditos. */
  emblems?: number;
  /** WP4.7 — progresso das 3 missões da semana (`utils/weeklyMissions.ts`).
   *  Semana nova zera sozinha na leitura (`forWeek`), então não há migração. */
  weeklyMissions?: WeeklyMissionProgress;
  /** Missão por prédio + materiais (07/10/2026, `utils/buildingQuests.ts`): UM objeto — o dia do jogador, os prédios
   *  visitados/resgatados hoje e o estoque de materiais (0..99). Dia novo zera a parte diária na leitura. */
  buildingQuests?: BuildingQuestState;
  /** Missões diárias dos outros recursos (14/10/2026, `utils/dailyMissions.ts`, REGISTRO §52): contagem por evento do dia e as já pagas. Dia novo zera na leitura. */
  dailyMissions?: DailyMissionsState;
  /** Primeiras vezes (missões únicas, 14/10/2026, REGISTRO §54): cumpridas e resgatadas, 1× na vida. Save de quem já jogava é semeado como feito e resgatado, sem pagar. */
  firstTimes?: FirstTimesState;
  /** Conquistas (`MISSIONS`) já RESGATADAS (14/10/2026, REGISTRO §56): resgatar libera a COMPRA do item no Mercado, nunca o concede. Ausente = save anterior; o `App` migra marcando as já cumpridas (ninguém perde acesso). */
  missionsClaimed?: string[];
  /** Feitos vitalícios dos recursos (rodada 6, `utils/feats.ts`): alimentam as conquistas de reconhecimento. Ausente = zero. */
  feats?: Feats;
  /** Lista legada das apresentações por lote (08/10/2026; as intros por lote saíram em 29/11/2026). Hoje só a do mensageiro (`npc.mensageiro`) a usa. */
  buildingIntrosSeen?: string[];
  /** O tutorial do MAPA já abriu (14/10/2026, `utils/welcomeTour.ts` › `MAP_TOUR_STEPS`): ele abre UMA vez, na 1ª abertura do Mapa,
   *  e visto OU pulado grava `true`. Campo ausente na carga: `sanitizeMapTutorialSeen` — save com progresso (ou com o tour de
   *  boas-vindas já visto) vira `true` e nunca re-dispara; save vazio (jogador novo) vira `false`. */
  mapTutorialSeen?: boolean;
  /** Tutoriais de apontar já vistos (`utils/coachSeen.ts`, ex.: `'home:ambra'`), gravados AO MOSTRAR. Ausente/lixo na carga = `[]`; quem pode ver o da Home é decidido por `shouldStartHomeCoach` (só o dia do onboarding, sem progresso). */
  coachSeen?: string[];
  /** Prédios do Mapa cuja intro de 1ª visita já apareceu (`utils/areaIntro.ts`): ids de área. Gravado AO MOSTRAR; ausente = `[]`. */
  areaIntrosSeen?: string[];
  /** Tutorial da 1ª abertura de Eco/Trilha/Colcha (26/10/2026, `utils/mente/mindTutorials.ts`): `{ eco?: true, zip?: true, patches?: true }`, gravado AO MOSTRAR. Ausente/lixo na carga = `{}` (mostra 1× por jogo, pulável). */
  mindGameTutorials?: MindGameTutorials;
  /** O último nível do Vínculo CELEBRADO (display de level up, 11/10/2026, `utils/levelUp.ts`). O nível em si
   *  nunca vai ao save (`bondLevelFor(totalXP)`); este campo só diz até onde a pessoa JÁ VIU a celebração —
   *  assim o evento sobrevive a fechar o app. Ausente = save anterior: a linha de base é o nível de agora. */
  lastCelebratedLevel?: number;
  /** Recompensas diárias da Oficina (dia do jogador, itens creditados e eventos idempotentes). */
  focusLoot?: FocusLootLedger;
  /** Reafirmar o dia (15/10/2026, `utils/dayPlan.ts`, REGISTRO §66): o que a pessoa marcou para HOJE entre o que já cadastrou. Só o marcado aparece no Hoje; o não marcado não aparece e a virada não o julga. Ausente = save anterior: a 1ª abertura grava o plano de hoje como já reafirmado (a lista do dia já estava montada). */
  dayPlan?: DayPlan;
  /** D-115 (`utils/markKitchen.ts`): ingredientes de sapo/grilo e os reforços dos dois pratos. */
  markKitchen?: MarkKitchen;
  /** Shop: pet-box backgrounds owned (ids from utils/shop.ts). */
  ownedBackgrounds: string[];
  /** Shop: equipped pet-box background id, or null for the default. */
  equippedBackground: string | null;
  /** Shop: furniture (kind:'furniture') owned — purely cosmetic decoration for the pet box. */
  ownedFurniture?: string[];
  /**
   * Decoração equipada, UM item por espaço do palco (utils/petStage.ts):
   * `{ 'floor-left': 'furn-sofa', trophy: 'furniture-podium', … }`.
   * Substituiu `equippedFurniture` (um item só, num badge de canto); saves
   * antigos são migrados no load — ver `migrateDecor`.
   */
  equippedDecor?: Partial<Record<SlotId, string>>;
  /** Item de decoração que a pessoa pôs na CASA DA GUILDA (um por pessoa). Enquanto está lá NÃO está em
   *  `ownedFurniture` nem em `equippedDecor` (`utils/guildHouse.ts`). O servidor é a fonte (`casa.mine.slot`). */
  guildDonatedItem?: string | null;
  /** beta3 F1: dia do jogador (AAAA-MM-DD) em que o "Prepare to Focus" deu a chave que libera a Focus Workshop (`utils/focusKey.ts`). */
  focusKeyDay?: string;
  /** Cartas do Mensageiro já creditadas (§241). */
  mailClaimed?: string[];
  /** Dia do jogador em que concluiu uma sessão da Oficina: abre o Calabouço naquele dia (§239). */
  dungeonKeyDay?: string;
  /** Recibos da jornada do foco já creditados no dia (§247). */
  journeyCredited?: { day: string; ids: string[]; older?: { day: string; ids: string[] } };
  /** beta12 §G: balões dourados já tocados HOJE (`balaoDourado:<tipo>:<AAAA-MM-DD>` → true; só o dia corrente; `utils/balaoDourado.ts`). Opcional: save antigo não tem. */
  balaoDourado?: BalaoDispensados;
  /** beta12 §J: check automático por recurso já feito (`<AAAA-MM-DD>|<id da atividade>`; só o dia corrente; `utils/tarefaLink.ts`). Garante 1×/dia e nunca desmarca. Opcional. */
  tarefaAuto?: string[];
  /** 02/11/2026: dia do jogador (AAAA-MM-DD) em que o Refúgio já devolveu a energia do dia (`utils/refugio/energia.ts`; 1×/dia). */
  refugioEnergyDay?: string;
  /** beta3 M7: incursão do Calabouço roguelike do dia (`utils/rogueDungeon.ts`) (outro dia = incursão nova na leitura, via `runForDay`). */
  rogueDungeon?: RogueRun;
  /** beta3: resumo da volta SOZINHA do Soulmon da masmorra, guardado até o jogador fechar o aviso (sobrevive a fechar o app). Opcional: save antigo não tem. */
  dungeonReturnPending?: DungeonReturnSummary;
  /** Recibos de prêmio dos prédios do clã (Praça, Plantio, Mistério) JÁ creditados — os últimos ~50. Credita UMA vez por recibo (`utils/claCredit.ts`). */
  claReceipts?: string[];
  /** As 4 árvores do Bosque: o pico de cada estação e o ano-ciclo em que completou/aperfeiçoou (`utils/bosqueArvores.ts`). */
  bosqueArvores?: BosqueArvores;
  /** MISSÃO da guilda (PR3): o Soulmon foi investigar e some da Home até `returnAt` (`utils/guildMission.ts`). */
  guildMission?: { day: string; returnAt: number } | null;
  /** @deprecated Só sobrevive para migrar saves antigos. Use `equippedDecor`. */
  equippedFurniture?: string | null;
  /** Evolution lock (padlock on the Evolution page): while true the pet never evolves at the day turn. */
  evolutionLocked?: boolean;
  /** Tournament: PvP assíncrono (aparece como oponente pra outros e pode desafiar).
   *  ⚠️ Desde 02/10/2026 (H13) NÃO é mais interruptor: todo personagem nasce com
   *  `true` e o load força `true` (REGISTRO §20.6). O que decide se a pessoa
   *  entra de fato no diretório é o gate de Vínculo 5, do SERVIDOR. O campo
   *  fica no save/no tipo para o servidor e os testes seguirem lendo-o. */
  pvpEnabled?: boolean;
  /** Troféus de season do Tournament (top 3 no fim de cada season). */
  trophies?: Array<{ season: string; place: 1 | 2 | 3 }>;
  /** Amigos aceitos (até 5) — ids de perfil público (mesmo id do cloud save). */
  friends?: string[];
  /** Mission counters (lifetime, cloud-synced) — see utils/missions.ts. */
  dungeonKills?: number;
  dungeonRunsCompleted?: number;
  dinoBest?: number;
  /** 🧠 Revisão da Malha (Ateliê da Mente, 30/09/2026): os cartões que o
   *  jogador escreve e a caixa de Leitner de cada um. Dono único da regra e da
   *  higienização: `utils/mente/revisao.ts`. Mora no save (e não no aparelho)
   *  porque é conteúdo da pessoa — perder ao trocar de celular seria perder
   *  o que ela escreveu. */
  review?: ReviewState;
  /** 🫧 Convite ao Refúgio (30/09/2026): só DATAS e a contagem de dispensas —
   *  nunca o humor que o disparou (dado sensível). Dono: `utils/refugio/convite.ts`. */
  refugeInvite?: RefugeInviteState;
  /** 🍽️ Ritmo das refeições (`utils/mealRhythm.ts`): horários locais das três
   *  janelas e os dois interruptores (cartão no app: ligado; push: LIGADO por
   *  padrão, `DEFAULT_MEAL_RHYTHM`). Mora no save para viajar entre aparelhos. Lixo → padrão. */
  mealRhythm?: MealRhythmSettings;
  /** 🍽️ Quais janelas de HOJE já foram atendidas/dispensadas. Do DIA do jogador
   *  e se esvazia na virada — sem histórico, sem sequência, sem contador. */
  mealRitual?: MealRitualRecord;
  /** Pose do sprite (11/10/2026): `flipX` (espelha) e `altitude` ('ground' | 'air'). Preferência
   *  do jogador — nenhuma regra de jogo a lê. Dono único: `utils/spritePose.ts` (`applySpritePose`).
   *  Lixo → padrão (pés no chão, sem espelho); campo novo com `??`, sem subir `SAVE_SCHEMA_VERSION`. */
  spritePose?: SpritePose;
  /** 🧭 Passeio e Travessias (30/09/2026, `docs/REGISTRO-DE-DECISOES.md` §5.6):
   *  regiões abertas, a Travessia escolhida, os "Fiz" guardados, o destino do
   *  Passeio e o interruptor. Só ids, enum e `dayKey` — nada de texto livre,
   *  lugar ou foto (parecer 04 R-4). Dono: `utils/travessias.ts`. **Nenhum
   *  sistema do núcleo lê este campo** (meta, HP, `perfectDays`, evolução,
   *  Vínculo, missões, Bits, Emblemas) — há contrato. Leitura: `?? CROSSINGS_EMPTY`. */
  crossings?: CrossingsState;
  /** 📓 O CADERNO (04/10/2026, decisão do dono: vai para o save na nuvem do titular). As anotações de
   *  journaling — texto livre, até 120 entradas de 2000 caracteres. ⚠️ **DADO SENSÍVEL**: nunca entra
   *  em payload de IA/chat, telemetria, métricas, perfil público ou guilda (contrato
   *  `cadernoSensivel.contract.test.ts`); entra na exportação e some com a exclusão da conta. Nada
   *  rende (sem Bits/XP/selo). Dono: `utils/cadernoSave.ts`. Leitura: `?? []`. */
  caderno?: CadernoEntry[];
  /** 🗓️ AGENDA DO DIA (06/12/2026, `utils/agendaSave.ts`): a grade "o que fazer em cada horário". Separada de hábitos e tarefas (sem check, sem pontos);
   *  NÃO é o `dayPlan` acima. DADO SENSÍVEL como o Caderno (nunca em IA/chat/telemetria/perfil/guilda; entra na exportação e some com a exclusão da conta). Leitura: `normalizeAgenda` (ausente = vazia). */
  agenda?: AgendaState;
  /** 📝 LISTA (D-134, `utils/listaCompras.ts`): lista de compras da 3ª aba do widget; só nome e check. Dado do titular (nunca IA/telemetria). Ausente = vazia. */
  lista?: ListaItem[];
  /** O hábito "Planejar o dia" já foi adotado UMA vez (conta nova e existente); removido, nunca volta. */
  agendaSeeded?: boolean;
  /** 🖼️ MOLDURAS de avatar (R8, 04/10/2026) — COSMÉTICA (`utils/frames.ts`; nunca vantagem). Posse das de loja/conquista/evento
   *  (as de rank vêm da faixa e não ficam aqui). Leitura: `?? []`. O servidor só confere a FORMA (`functions/api/save.js`). */
  ownedFrames?: string[];
  /** CONJUNTO FUNDADOR (23/11/2026, `utils/fundador.ts`): dias acumulados com ≥1 tarefa/atividade, último dia (ISO do jogador) e ids concedidos. Ausente = save anterior (conta existente recebe os 4 na carga). */
  fundadorDias?: number;
  fundadorUltimoDia?: string;
  fundadorPremios?: string[];
  /** Prêmios do Fundador cujo popup já foi mostrado (aditivo; ausente = nenhum). */
  fundadorAvisados?: string[];
  /** EARLY ACCESS (29/11/2026, `utils/earlyAccess.ts`): dias ativos e prêmios CONFIRMADOS PELO SERVIDOR, e popups já vistos. */
  eaDias?: string[];
  eaPremios?: string[];
  eaAvisados?: string[];
  /** NATAL (§P3-NATAL, `utils/natal.ts`): dias de dezembro, prêmios e presentes CONFIRMADOS PELO SERVIDOR, e popups já vistos. */
  natalDias?: string[];
  natalPremios?: string[];
  natalPresentes?: number;
  natalConvidados?: number;
  natalAvisados?: string[];
  /** 🌳 TALENTOS do usuário (Combate v3 / PR7). Um id por GRAU comprado (`utils/talents.ts`); o resto (pontos, bônus) é
   *  derivado do Vínculo (`bondLevelFor(totalXP)`, nunca persistido). Vetor inválido é descartado na carga e no servidor
   *  (`functions/api/save.js`). Sobrevive à degeneração. Leitura: `?? []`. */
  talentPicks?: string[];
  /** 🛡️ EQUIPAMENTO (Combate v3 / PR8, `utils/equipment.ts`): posse, o que está em cada slot e os fragmentos. O bônus é derivado
   *  (percentual, canal único de 5%). Lixo é descartado peça a peça na carga e no servidor. Leitura: `?? EMPTY_EQUIPMENT`. */
  equipment?: EquipmentState;
  /** 🔨 O SOULSMITH (07/10/2026, `utils/forge.ts`): UM objeto — o nível 1..5 de cada peça e as escolhas A/B dos níveis 2..N. Peça possuída sem
   *  registro vale o nível equivalente do tier (compra antiga, sem confisco). O bônus é derivado; materiais ficam em `buildingQuests`. */
  forge?: ForgeState;
  /** 🔣 A HEXSMITH (01/11/2026, `utils/hexsmith.ts`): itens que reescrevem elemento/especial/alcance do Soulmon. Posse só cresce (nunca
   *  se perde nem se vende); UM equipado por slot. Lixo sai item a item na carga e no servidor (`_hexsmith.js`). Leitura: `?? EMPTY_HEXSMITH`. */
  hexsmith?: HexsmithState;
  /** 💠 PROCEDÊNCIA dos Bits (PR8, `utils/bitsOrigin.ts`): quanto do saldo veio de Crédito e o câmbio do dia (teto de +25%).
   *  Sem o campo todo Bit conta como ganho. */
  bitsOrigin?: BitsOrigin;
  /** Id da moldura EQUIPADA (qualquer origem) ou `null` = sem moldura. Leitura: `?? null`; se deixou de valer (lugar de Mestre
   *  perdido), a tela desenha sem moldura (`resolveEquippedFrame`) e o id fica guardado. */
  equippedFrame?: string | null;
  /** 🎨 SKINS DA HOME (02/12/2026, `utils/homeSkin.ts`) — COSMÉTICA. `ownedHomeSkins` = só as COMPRADAS; as grátis e as de conquista são derivadas
   *  na leitura. `equippedHomeSkin` = id ou `null` (a Home de sempre). Leitura: `?? []` / `?? null`. O servidor só confere a FORMA. */
  ownedHomeSkins?: string[];
  equippedHomeSkin?: string | null;
  /** 🖼️ MOLDURAS DO WIDGET V-PET (04/11/2026, `utils/widgetFrames.ts`) — COSMÉTICA. Elementos base cuja moldura a EVOLUÇÃO liberou
   *  (as COMPRADAS vivem no servidor, `ent.frames`). Leitura: `?? []`; save antigo entra vazio. */
  widgetFramesOwned?: string[];
  /** Moldura do widget ESCOLHIDA (id de elemento base) ou `null`/ausente = a padrão. Se a posse some (reembolso), o widget cai na padrão. */
  widgetFrame?: string | null;
  /** 🧑 FOTO DE PERFIL (Tarefa C, 06/10/2026): id de um NPC da lista fechada (`assets/avatares/catalogo.json`; `utils/avatar.ts`). Só o ID vai
   *  para o save e o servidor (`functions/api/save.js` confere contra a lista). Ausente/`null` = o padrão determinístico do saveId. Leitura: `?? null`. */
  avatarId?: string | null;
  /** Dias completos REAIS (virada). ⚠️ Desde a decisão #41/#60 (22/09/2026) o
   *  🌀 Glitchtama NÃO entra aqui — é ele que `utils/achievements.ts` lê. */
  totalPerfectDays?: number;
  /** Dias completos para a MISSÃO `mission-perfect-30`: reais + 🌀 (#41/#60).
   *  Chave NOVA — linha vermelha #20 (save só ACRESCENTA). */
  missionPerfectDays?: number;
  /** Conquistas abertas por um gatilho que NÃO existe mais, gravadas UMA vez na
   *  migração do load (`hydrateSave`) para quem já as tinha. Hoje só
   *  `'dias-completos-30'` (ex-`tasks-100`, decisão #30, 21/09/2026). É a única
   *  conquista persistida — todas as outras são derivadas (`utils/achievements.ts`). */
  conquistasHerdadas?: AchievementId[];
  /** Conquistas (`utils/achievements.ts`) cujo prêmio em Bits JÁ foi pago (30/10/2026). Ausente = save anterior: o App semeia com as já abertas, sem Bits retroativos. Os Pontos de Conquista são DERIVADOS, nunca gravados. */
  conquistasPagas?: AchievementId[];
  /** Níveis 2 e 3 (`id@2`) já pagos. Campo à parte porque o app antigo apaga ids com `@` de `conquistasPagas`. Ausente = semear sem Bits. */
  conquistasNiveisPagas?: AchievementLevelKey[];
  /** Os 3 níveis das conquistas de 20/12/2026 (`id`, `id@2`, `id@3`). Campo à parte pelo mesmo motivo. Ausente = `acertarConquistas` decide. */
  conquistasExtrasPagas?: AchievementKey[];
  /** Foto dos contadores no reset geral de 01/12: as conquistas contam a partir daqui. Ausente = contam desde zero. */
  conquistaBase?: ConquistaBase;
  /** Evoluções, chegadas à mega e elementos vencidos desde o reset (o que a foto não permite derivar). */
  conquistaContagem?: ConquistaContagem;
  /** Guilda dos Mercenários (plano do onboarding velado §11): a missão de UM dia, de UMA Ordem. Ausente = nunca escolheu. Leitura tolerante via `sanitizeMercMission`. */
  mercMission?: MercMissionState;
  /** Fragmento de Boss (03/11/2026): +1 por BOSS vencido no Elemental Fusion; ainda sem uso. Ausente = 0. Leitura tolerante via `sanitizeBossShards`. */
  bossShards?: number;
  /** Estado da estação corrente (`utils/seasons.ts`). Fiado em 06/09/2026
   *  (WP4.16): o módulo existia inteiro e nunca era chamado por ninguém. */
  season?: SeasonProgressState;
  /** Shop item ids that have EVER dropped — unlocks their purchase (utils/shop.ts unlock:'drop'). */
  droppedItems?: string[];
  /** Summary of the previous day, written at the daily reset and shown once as a report. */
  lastDayReport?: {
    date: string;
    done: number;
    total: number;
    required: number;
    heartsLost: number;
    wasPerfect: boolean;
    energyWasFull?: boolean;
    /** Corações que a FOME tirou (meio por 12 h faminto, REGISTRO §45) desde o resumo anterior. Ausente/0 = nada. */
    hungerHeartsLost?: number;
    perfectDays: number;
    /** 🧬 Pontos que a virada creditou no gauge e o total depois dela. */
    gaugeGain?: number;
    evolutionPoints?: number;
    degenerated: boolean;
    /** Voltou depois de ≥ABSENCE_FORGIVENESS_DAYS fora: relatório em modo acolhida. */
    welcomeBack?: boolean;
    /** Escudos de descanso consumidos na virada (WP2.15). */
    shieldsSpent?: number;
    daysAway?: number;
    /** Virada de segunda: ganhou o meio coração do alívio semanal. */
    weeklyRelief?: boolean;
    /** Já usou o "esqueci de marcar" deste relatório (1× por dia). */
    heartsRecovered?: boolean;
    /** A animação de quebra dos corações (tremor → coração preto) já rodou neste relatório (beta-2, 4.2):
     *  reabrir o resumo do MESMO dia não a repete. Mora DENTRO do relatório de propósito — a virada do dia
     *  grava um relatório novo e a marca some sozinha ("uma vez por dia"), e o save não ganha campo de topo. */
    heartsAnimSeen?: boolean;
    /** A chave do Soulmon descoberto no Passeio deste relatório (`utils/strollDiscovery.ts`): presente = o dia já descobriu. */
    strollDiscovered?: string;
    /** P2 — a folga da semana absorveu a perda desta virada. A UI CONTA isso:
     *  perdão que a pessoa não soube que recebeu não acalma, e faz a cobrança
     *  da semana seguinte parecer arbitrária. */
    restDayUsed?: boolean;
    /** Folgas restantes na semana, depois desta virada. */
    restDaysLeft?: number;
    /** Qual perdão agiu na virada (utils/pardonReason.ts). Ausente em save antigo. */
    pardonReason?: 'restDay'|'absence'|'returnGrace'|'newSave'|'stubborn'|'rootFloor'|'partialGoal'|'mondayRelief'|'noneRegistered'|'none';
  };
  /**
   * O "porquê" do usuário, respondido no onboarding ANTES de qualquer mecânica
   * de jogo (Goal-Setting Theory + autonomia da SDT: a razão para mudar precisa
   * vir da pessoa, não do app). O pet devolve isso em momentos-chave, que é o
   * que separa "app que mede" de "avatar que acompanha".
   */
  soulGoal?: string;
  soulStruggle?: string;
  /**
   * 01/10/2026 — as FORÇAS e o que ATRAPALHA escolhidos no onboarding, como
   * ids do catálogo (`types/activityCatalog.ts`). Lido por `derivePersonality`
   * (a personalidade do Soulmon). Opcional: save de antes do onboarding novo
   * não tem, e o upgrade não pergunta. Dono do formato:
   * `onboardingProfileFrom` (`utils/catalogOnboarding.ts`).
   */
  onboardingProfile?: { strengths: string[]; struggles: string[] };
  /**
   * 01/10/2026 (decisão do dono) — as 20 respostas do teste longo, gravadas
   * nos DOIS caminhos (no grátis eram descartadas). Formato `Answers`, o mesmo
   * que o ritual pago entrega a `buildSoulProfile`. Lido pelo ritual de
   * upgrade, que pula o teste quando as 20 existem. Opcional: save anterior
   * não tem. Dono do formato: `utils/soulTestAnswers.ts`. Declarado em
   * `public/privacidade.html`.
   */
  soulTestAnswers?: Answers;
  /** Prompt do rookie exclusivo grátis, só de quem o servidor confirmou vaga (`utils/freeRookie.ts`). Opcional. */
  rookieExclusivo?: RookieExclusivo;
  /**
   * 12/11/2026 (beta12, B2) — como o Soulmon se relaciona com o jeito do
   * jogador: `complementar` (padrão; o que equilibra) ou `similar` (o mesmo
   * jeito). Escolha das Configurações; o rótulo nunca revela o tipo. Opcional:
   * save anterior não tem = complementar. Em `similar` o veto de
   * vulnerabilidade prevalece (`utils/soulmonCharacter.ts`).
   */
  soulmonVoiceMode?: SoulmonVoiceMode;
  /**
   * Prova do consentimento aceito no onboarding: quando (ISO) e QUAL versão de
   * cada documento. Um booleano não diz a que texto a pessoa disse sim.
   * **Opcional de propósito**: save anterior aos Termos não tem o campo, e
   * ausência aqui nunca pode virar bloqueio (utils/consent.ts).
   */
  consent?: ConsentRecord;
  /**
   * Check-in de humor, opcional e curto. Só o histórico recente é guardado —
   * é registro de acompanhamento, NUNCA insumo de pontuação ou de penalidade.
   */
  moodLog?: Array<{ date: string; mood: 1 | 2 | 3 | 4 | 5 }>;
  /**
   * Timestamps ISO das ATIVIDADES concluídas. Existe porque `completedTasks` só
   * recebe tarefas avulsas — atividades recorrentes guardam `completedToday` e
   * `lastCompletedDate`, que somem na virada do dia. Sem isto, o ritmo de
   * cuidado (utils/carePattern.ts) ficava cego justamente para o mecanismo
   * principal de hábito do app.
   */
  activityLog?: string[];
  /**
   * Traço único sorteado no nascimento do pet (utils/passives.ts). É o que
   * transforma "meu bichinho" em *o meu* bichinho — dois Soulmon do mesmo
   * estágio se comportam de um jeito ligeiramente diferente.
   */
  petPassive?: string;
  /** Monetização (utils/monetization.ts) — 'demo': personagem pré-pronto,
   *  1 atividade nova/dia; 'paid': jogo completo (compra única). Saves
   *  antigos (antes desse campo existir) são adotados como 'paid'. */
  accountTier?: 'demo' | 'paid';
  /** Renascimento (utils/rebirth.ts). Existe UMA vez por save e nunca é
   *  apagado: é o próprio registro que impede a segunda vez. Ausente =
   *  jamais renasceu (nunca inferido de estágio nem de nada). */
  rebirth?: import('../utils/rebirth').RebirthRecord | null;
  /** Modo demo: qual personagem pré-pronto foi escolhido (utils/monetization.ts). */
  demoCharacterId?: DemoCharacterId;
  /** DEMO LOCAL (07/10/2026, `utils/demoMode.ts` — dono único do predicado `isDemoMode`):
   *  save que nunca sai do aparelho, sem XP, sem compra, sem PvP. NÃO é `accountTier:'demo'`
   *  (esse é o plano grátis, com conta). Só `demoStart.buildDemoPatch` grava `true`. */
  demoLocal?: boolean;
  /** Créditos (moeda premium, dinheiro real) — reroll de personagem, cura
   *  instantânea de coração, itens/cenários da loja. */
  credits?: number;
  /**
   * Histórico de constância por hábito (utils/habitRhythm.ts), chaveado pelo id
   * da Activity. Fica SEPARADO da `Activity` de propósito: a virada do dia
   * reescreve o array inteiro de atividades (`resetActivities`), e um histórico
   * morando lá dentro seria reconstruído a cada dia sob risco de perder o
   * acumulado — que é justamente o único dado que não pode se perder, porque é
   * o que sustenta os 66 dias de maturidade.
   */
  habitRhythms?: Record<string, HabitRhythm>;
  /**
   * Janela de Descanso + coleção de Sonhos (utils/restWindow.ts). Guarda só
   * agregados por noite (deitou/acordou/entrou na janela) — nunca série bruta
   * de sensor. Isso mantém o app fora do escopo de dado sensível da LGPD e
   * fora das exigências de health app do Google Play.
   */
  rest?: RestState;
  /**
   * O FUSO FIXO em que o dia do jogador é contado (`utils/playerDay.ts`).
   *
   * Gravado uma vez, no primeiro load, e daí em diante ESTÁVEL: é a estabilidade
   * que faz dois aparelhos concordarem sobre qual dia é hoje. Consumido só pelos
   * quatro registros diários que moram no save e têm teto — `careCaps.rubHeal`,
   * `lastCheckInDate`, `moodLog` e `poopDrainCharge`. O motor de hábitos, a
   * streak e a virada continuam em `dayKeyOf`, que NÃO pode mudar.
   */
  playerDayTz?: PlayerDayAnchor;
  /** dayKey do último check-in matinal concluído (evita repetir no mesmo dia). */
  lastCheckInDate?: string;
  /** dayKey do último relatório semanal mostrado. */
  lastWeeklyReportDate?: string;
  /** dayKey do último "recomeço" (fresh start) proposto e aceito. */
  lastFreshStartDate?: string;
  /**
   * Combate a pesadelos (utils/nightmares.ts) — a face JOGÁVEL da noite, ao
   * lado do sonho, que é a coleção. Guarda só as manhãs já combatidas (teto de
   * 30): pesadelo não combatido EXPIRA sem custo, então não há fila, dívida nem
   * contador que zera para persistir.
   */
  nightmares?: NightmareState;
  /** Dia atípico (SPEC-v5 §4.4, `utils/diaAtipico.ts`): uma entrada por uso; contadores derivados. Ausente = []. O cliente grava a partir do PR5. */
  diaAtipico?: DiaAtipico[];
  /**
   * Brincar (utils/petNeeds.ts): a data da última brincadeira e o buff de Bits
   * do próximo minijogo. NUNCA pode ser lido por dia perfeito, HP ou evolução —
   * no instante em que for, a oferta vira obrigação diária.
   */
  playLog?: PlayLog;
  /**
   * Passos (utils/steps.ts). SÓ o agregado do dia (`{date, baseline, today}`) —
   * nunca a série bruta, nunca horário, nunca localização. Passo não pontua
   * sozinho: ele só confirma um hábito de saúde já marcado como feito.
   */
  steps?: StepsRecord;
  /**
   * Missão especial diária (utils/specialMissions.ts, REGISTRO §106). 1 por dia:
   * passos (só com sensor) alterna com descanso. Vale 1 hábito SÓ no gauge de
   * evolução, como bônus acima do teto; fora do selo, do coração e da meta.
   */
  specialMission?: SpecialMissionState;
  /**
   * ⭐ Tarefa bônus do dia (utils/bonusTask.ts, 13/11/2026): o hábito aceito na
   * oferta reduzida. NÃO vem concluído; concluir rende +1 Fragmento de Alma
   * acima do teto diário, na virada (que limpa o campo).
   */
  bonusTask?: BonusTaskState[];
  /** Cuidado com humor baixo + tarefas Special (D-101, `utils/cuidado.ts`). Ausente = nada aberto, modal nunca visto. */
  cuidado?: CuidadoState;
  /** 🔥 Bônus de retorno da semana (utils/weeklyRetro.ts, 16/11/2026): o hábito mais difícil da semana passada rende +1 Fragmento por dia concluído, de segunda a domingo. */
  weeklyBonus?: WeeklyBonusState;
  /** dayKey da segunda cuja retrospectiva já foi mostrada. */
  lastWeeklyRetroDate?: string;
  /** Mês (`YYYY-MM`) cuja retrospectiva mensal já foi mostrada (`utils/monthlyRetro.ts`). */
  lastMonthlyRetro?: string;
  /** A forma do Soulmon no início de cada semana (últimas 3): é daqui que sai "evoluiu na semana". */
  stageByWeek?: StageWeekEntry[];
  /** O modal de apresentação da tarefa bônus já foi visto (mostrado uma vez só). */
  bonusIntroSeen?: boolean;
  /** Meta de passos escolhida pelo jogador. Ausente = DEFAULT_STEP_GOAL (ler com `??`). */
  stepGoal?: number;
  /**
   * Resposta do usuário à tela de consentimento de passos. `'declined'` é
   * PERMANENTE de propósito: sem esta marca o app perguntaria de novo a cada
   * abertura para quem já recusou, o que é assédio — e uma recusa que não é
   * respeitada não é uma recusa.
   */
  stepsConsent?: 'granted' | 'declined';
}

export function getMaxHPForStage(stage: GameState['evolutionStage']): number {
  if (isBBStage(stage)) return BB_MAX_HP; // Forma BB: HP 1, e nada o tira (utils/bbStage.ts)
  return MAX_HP_BY_FORM[getStageLevel(stage)];
}

interface GameStateContextType {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}

const GameStateContext = createContext<GameStateContextType | null>(null);

/**
 * `?? padrão` só corrige AUSÊNCIA. O save vem do localStorage E da nuvem, e
 * `/api/save` valida apenas que `state` é um objeto — o TIPO de cada campo é
 * dado não confiável. Um `tasks: {}` ou um `activities: 3` passa direto por
 * `??` e só explode lá na frente, dentro do updater da virada do dia (que roda
 * no mount): a árvore do React desmonta e o usuário fica na tela branca
 * PERMANENTE, porque toda carga seguinte lê o mesmo save.
 *
 * Estes dois helpers fazem o que o `??` não faz: garantem o TIPO.
 */
const arr = <T,>(v: unknown, fallback: T[] = []): T[] => (Array.isArray(v) ? (v as T[]) : fallback);
const num = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
/** Mapa simples (nunca array, nunca null) — mesma defesa do `arr` para records. */
const obj = <T,>(v: unknown): Record<string, T> =>
  (v && typeof v === 'object' && !Array.isArray(v)) ? (v as Record<string, T>) : {};

/**
 * Pesadelos: `fought` PRECISA ser array de string — `hasPendingNightmare` faz
 * `.includes` nele já no primeiro render da manhã, e um `fought: {}` vindo da
 * nuvem derrubaria a árvore antes de qualquer tela aparecer.
 */
function hydrateNightmares(v: unknown): NightmareState {
  // O ciclo do sonho bom (`lurkDays`/`goodDream`/`goodDreams`, 15/10/2026) é saneado pelo MESMO dono que o servidor espelha.
  return sanitizeNightmareState(v);
}

/**
 * Brincar: sem `date` válido não existe registro (o campo é obrigatório em
 * `PlayLog`, e um log sem data faria `playedToday` mentir nos dois sentidos).
 * Buff com `expiresAt` inválido é descartado — `activeBuff` já trata isso, mas
 * um multiplicador não-numérico multiplicaria Bits por `NaN`.
 */
function hydratePlayLog(v: unknown): PlayLog | undefined {
  const raw = obj<unknown>(v);
  if (typeof raw.date !== 'string' || !raw.date) return undefined;
  const b = obj<unknown>(raw.buff);
  const okBuff = b.kind === 'minigame'
    && typeof b.expiresAt === 'string'
    && typeof b.multiplier === 'number' && Number.isFinite(b.multiplier)
    && (b.attribute === 'power' || b.attribute === 'harmony' || b.attribute === 'benevolence');
  return okBuff
    ? { date: raw.date, buff: b as unknown as NonNullable<PlayLog['buff']> }
    : { date: raw.date };
}

/** String opcional: qualquer outra coisa vira `undefined` (= "não tem"). */
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

/** Lista de strings — descarta silenciosamente item que não é string. */
const strArr = (v: unknown): string[] =>
  arr<unknown>(v).filter((x): x is string => typeof x === 'string');

/**
 * 🔗 O ledger do teto diário do Vínculo, higienizado.
 *
 * Tudo que não for número finito e positivo vira ZERO — nunca `NaN` e nunca
 * negativo. O sentido é assimétrico de propósito: teto gasto que o save não
 * consegue provar é teto NÃO gasto. Um `spent` corrompido que virasse `NaN`
 * faria `applyBondXP` devolver `room = NaN` e o jogador perderia o XP do dia
 * inteiro por causa de um campo torto — o oposto de um teto suave.
 *
 * Fonte desconhecida no `spent` é descartada: o ledger guarda SÓ as fontes com
 * teto, e é isso que o impede de virar histórico (nada de streak aqui).
 */
const hydrateBondDaily = (v: unknown): BondDailyLedger => {
  const raw = obj<unknown>(v);
  const spentRaw = obj<unknown>(raw.spent);
  const spent: BondDailyXP = {};
  for (const fonte of ['dungeon', 'tournament'] as const) {
    const n = num(spentRaw[fonte], 0);
    if (n > 0) spent[fonte] = n;
  }
  return { day: typeof raw.day === 'string' ? raw.day : '', spent };
};

/**
 * Um passo de checklist. `completed` só é `true` quando o save diz `true` —
 * `activity.steps.every(s => s.completed)` decide conclusão de hábito, então
 * inventar `true` a partir de lixo daria dia perfeito de graça.
 */
function hydrateStep(v: unknown, i: number): Step {
  const raw = obj<unknown>(v);
  return {
    id: str(raw.id) ?? `step-${i}`,
    label: str(raw.label) ?? '',
    completed: raw.completed === true,
  };
}

/**
 * Uma ATIVIDADE do save.
 *
 * `computeDailyReset` faz `activity.steps.length` e `activity.steps.map(...)`
 * na virada — uma atividade sem `steps` (save de cliente antigo, que é
 * literalmente uma das fixtures do fuzz) lança DENTRO do updater, no mount:
 * mesma tela branca permanente dos outros dois buracos. Item sem `id` string é
 * DESCARTADO — sem id ele não pode ser marcado, editado nem apagado pela UI, e
 * `habitRhythms` não teria chave para ele.
 */
function hydrateActivity(v: unknown): Activity | null {
  const raw = obj<unknown>(v);
  const id = str(raw.id);
  if (!id) return null;
  return {
    ...(raw as object),
    id,
    name: str(raw.name) ?? '',
    category: migrateCategory(raw.category),
    emoji: str(raw.emoji) ?? '⭐',
    steps: arr<unknown>(raw.steps).map(hydrateStep),
    // A ponte com o widget Android e o desktop lê `weekDays` direto.
    weekDays: numArr(raw.weekDays),
    completedToday: raw.completedToday === true,
    lastCompletedDate: str(raw.lastCompletedDate),
  } as Activity;
}

/** Uma TAREFA. Mesmo motivo: `steps` é percorrido sem checagem na UI. */
function hydrateTask(v: unknown): Task | null {
  const raw = obj<unknown>(v);
  const id = str(raw.id);
  if (!id) return null;
  return {
    ...(raw as object),
    id,
    name: str(raw.name) ?? '',
    category: migrateCategory(raw.category),
    emoji: str(raw.emoji) ?? '⭐',
    completed: raw.completed === true,
    ...(raw.steps !== undefined ? { steps: arr<unknown>(raw.steps).map(hydrateStep) } : {}),
    /* ice: lixo/incompleto vira "não classificada" (nunca derruba a lista). */
    ice: sanitizeIce(raw.ice),
  } as Task;
}

/**
 * Histórico de tarefas concluídas — alimenta `carePattern`, o foco do dia e a
 * contagem do ranking público.
 *
 * Aqui a régua é DELIBERADAMENTE mais frouxa que a de `activities`/`tasks`:
 * este array é HISTÓRICO, e histórico descartado não volta. Saves antigos
 * guardavam entradas com formatos diferentes (até só o id) e nenhum consumidor
 * lança em cima delas — ler `.completedAt` de uma string devolve `undefined`,
 * não um erro. Só o que é NULLISH é removido, porque só isso lança de fato
 * (`null.completedAt`).
 */
function hydrateCompletedTask(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (typeof v !== 'object' || Array.isArray(v)) return v;
  const raw = v as Record<string, unknown>;
  return {
    ...raw,
    ...(raw.category !== undefined ? { category: migrateCategory(raw.category) } : {}),
    ...(str(raw.emoji) === undefined ? { emoji: '⭐' } : {}),
    ...(str(raw.name) === undefined ? { name: '' } : {}),
  };
}

/** Lista de números finitos — descarta o resto (índices, ids numéricos). */
const numArr = (v: unknown): number[] =>
  arr<unknown>(v).filter((x): x is number => typeof x === 'number' && Number.isFinite(x));

/** Decoração equipada: um id de item (string) por espaço do palco. */
function hydrateDecor(v: unknown): Partial<Record<SlotId, string>> {
  const out: Partial<Record<SlotId, string>> = {};
  for (const [slot, id] of Object.entries(obj<unknown>(v))) {
    if (typeof id === 'string') out[slot as SlotId] = id;
  }
  // 14/12/2026: a Fiação com Musgo saiu da parede para o canto esquerdo.
  if (out.wall === 'furn-ruinas-fiacao-com-musgo') {
    delete out.wall;
    out['floor-left'] ??= 'furn-ruinas-fiacao-com-musgo';
  }
  return out;
}

/**
 * Descanso: `nights`, `dreams` e `window` PRECISAM existir com o tipo certo.
 *
 * Um `rest: {}` vindo da nuvem (ou de um cliente antigo) passava pelo teste de
 * "é objeto" e explodia no PRIMEIRO render: `restConstancy` faz
 * `state.nights.filter(...)` e roda a cada render via `tiredness`;
 * `hasPendingNightmare` faz `rest.nights.find(...)` já no efeito da manhã. Como
 * `hydrateSave` não lança nesse caminho, o try/catch do inicializador não
 * resgata — a árvore desmonta no render e toda carga seguinte lê o mesmo save,
 * que é a tela branca PERMANENTE deste arquivo.
 *
 * Noite malformada é DESCARTADA (item sem `date` string não é registro de nada);
 * `onTime` inválido vira `false`, que é o valor NEUTRO — jamais inventar um
 * "dormiu no horário" que não aconteceu.
 */
export function hydrateRest(v: unknown, anchor?: PlayerDayAnchor): RestState {
  const base = createRestState();
  const raw = obj<unknown>(v);

  const w = obj<unknown>(raw.window);
  const window = (typeof w.start === 'string' && typeof w.end === 'string')
    ? { start: w.start, end: w.end }
    : base.window;

  const nights = arr<unknown>(raw.nights)
    .map((n) => obj<unknown>(n))
    .filter((n) => typeof n.date === 'string' && n.date)
    .map((n) => ({
      date: n.date as string,
      ...(typeof n.sleptAt === 'string' ? { sleptAt: n.sleptAt } : {}),
      ...(typeof n.wokeAt === 'string' ? { wokeAt: n.wokeAt } : {}),
      onTime: n.onTime === true,
    }))
    .slice(-MAX_NIGHTS);

  return {
    window,
    nights,
    dreams: strArr(raw.dreams),
    // ⚠️ `dreamDates` (WP4.10, a PRIMEIRA data de cada sonho) era descartado
    // AQUI a cada load: `rollDream` carimbava, o save gravava, e a próxima
    // abertura do app apagava — a coleção inteira voltava a "sem data"
    // (achado em 20/09/2026, ao ligar o "#NN · data" do Dex). Só entradas
    // string→string; o resto some, nunca vira data inventada.
    ...(() => {
      const d = Object.fromEntries(Object.entries(obj<unknown>(raw.dreamDates))
        .filter((e): e is [string, string] => typeof e[1] === 'string' && e[1].length > 0));
      return Object.keys(d).length ? { dreamDates: d } : {};
    })(),
    // `lastDream`: só {id,dayKey} string não vazias; senão some (dreamOfNight cai no dreamDates).
    ...(() => {
      const l = obj<unknown>(raw.lastDream);
      return typeof l.id === 'string' && l.id && typeof l.dayKey === 'string' && l.dayKey
        ? { lastDream: { id: l.id, dayKey: l.dayKey } } : {};
    })(),
    // `hideMetrics` é switch de apresentação: só o `true` explícito o liga.
    ...(raw.hideMetrics === true ? { hideMetrics: true } : {}),
    // D-24: horário de dormir confirmado pela pessoa. Save antigo sem o campo = false (migração idempotente).
    windowConfirmed: raw.windowConfirmed === true,
    // D-37: dia do último bônus de energia da manhã (teto 1x/dia, no save).
    ...(typeof raw.nightBonusDay === 'string' && raw.nightBonusDay ? { nightBonusDay: raw.nightBonusDay } : {}),
    // S45: contador vitalício de noites na janela; lixo/ausente = sem campo (cai no piso de `nightsTotalOf`).
    ...(typeof raw.nightsTotal === 'number' && Number.isFinite(raw.nightsTotal) && raw.nightsTotal > 0 ? { nightsTotal: Math.min(100000, Math.floor(raw.nightsTotal)) } : {}),
    // A âncora do load VENCE a que veio no save do `rest`: a do `GameState` é a
    // resolvida (e é ela que persiste), e ter duas discordando dentro do mesmo
    // save seria pior que não ter nenhuma.
    ...(anchor ? { playerDayTz: anchor } : {}),
  };
}

/**
 * Uma entrada de `habitRhythms`.
 *
 * `obj()` validava só o CONTÊINER, então `{ "a": {} }` ou `{ "a": 5 }` passavam
 * inteiros. `computeDailyReset` faz `rhythms[id] ?? emptyRhythm()` — e `{}` não
 * é nullish, logo flui direto para `applyMissedDay`, que faz
 * `rhythm.done.includes(...)` e lança DENTRO do updater da virada, no mount.
 * Mesma tela branca. Aqui cada campo é normalizado; entrada que não é objeto
 * simples vira ritmo vazio (nunca é propagada).
 */
function hydrateRhythm(v: unknown): HabitRhythm {
  const raw = obj<unknown>(v);
  const done = strArr(raw.done);
  return {
    done,
    missed: strArr(raw.missed),
    shielded: strArr(raw.shielded),
    shields: Math.max(0, Math.floor(num(raw.shields, 0))),
    // Nunca menor que o histórico visível: `totalDone` alimenta os marcos e a
    // poda dos 120 dias só pode fazê-lo crescer em relação a `done`.
    totalDone: Math.max(done.length, Math.floor(Math.max(0, num(raw.totalDone, 0)))),
    ...(typeof raw.lastCompletedDate === 'string' ? { lastCompletedDate: raw.lastCompletedDate } : {}),
    // D-36: sem isto a cadência do escudo zerava a cada load e `earnShield` voltava a dar escudo todo dia.
    ...(typeof raw.lastShieldAt === 'string' ? { lastShieldAt: raw.lastShieldAt } : {}),
    ...(raw.valores !== undefined ? { valores: sanitizeValores(raw.valores, Date.now()) } : {}),
  };
}

function hydrateRhythms(v: unknown): Record<string, HabitRhythm> {
  const out: Record<string, HabitRhythm> = {};
  for (const [id, r] of Object.entries(obj<unknown>(v))) out[id] = hydrateRhythm(r);
  return out;
}

/**
 * O fuso IANA que o onboarding já colheu — a cidade de NASCIMENTO declarada no
 * ritual, que o mapa astral consome (`SoulOnboardingData.timeZone`).
 *
 * Reuso deliberado: é o único fuso que o jogador já declarou explicitamente, ele
 * sabe de horário de verão, e não custa nenhuma pergunta nova. O perfil mora no
 * `localStorage` deste aparelho, mas o que sai daqui vai para o SAVE — é a
 * PRIMEIRA leitura que importa; da segunda em diante o save manda.
 *
 * Todo o corpo é defensivo porque o perfil é JSON de disco: ausente, de versão
 * antiga, ou de quem pulou o caminho pago (`birthCity` indefinido → sem
 * `soulProfile`). Nesses casos devolve `undefined` e a âncora cai no offset do
 * aparelho, que é o fallback previsto.
 */
function onboardingTimeZone(): string | undefined {
  try {
    const saved = readJson<unknown>(STORAGE_KEYS.SOULMON_PROFILE, undefined);
    const perfil = obj<unknown>(obj<unknown>(saved).soulProfile);
    const tz = obj<unknown>(perfil.onboarding).timeZone;
    return typeof tz === 'string' && tz.length > 0 ? tz : undefined;
  } catch {
    return undefined;
  }
}

/** Passos: só o agregado do dia, e só com os três campos no tipo certo. */
function hydrateSteps(v: unknown): StepsRecord | undefined {
  const raw = obj<unknown>(v);
  if (typeof raw.date !== 'string' || !raw.date) return undefined;
  return {
    date: raw.date,
    baseline: Math.max(0, num(raw.baseline, 0)),
    today: Math.max(0, num(raw.today, 0)),
  };
}

/**
 * Nuvem adotada (409/boot/visível/carga degradada) = a nuvem vence o save INTEIRO, mas a memória da Biblioteca só CRESCE: o que o
 * aparelho já tinha (`atual`) entra por UNIÃO em cima do que a nuvem trouxe — nunca perde um id nem uma forma (dois aparelhos).
 * Idempotente (união de união = a mesma) e sem efeito se `atual` não tem nada a somar.
 */
/**
 * Porta única do load (envolve `hydrateSave`). Depois de higienizar tudo, reaplica o INVARIANTE da forma equipada: a forma ORIGINAL é sempre o elemento base
 * (e, por ele, o tipo de ataque). Antes o `potionElement` base posto ao equipar era descartado como "órfão" ao reabrir e o app caía
 * no registro do nível — o elemento da última evolução paralela (bug do dono, 11/11/2026). Saves já afetados se curam aqui, sem apagar dado.
 */
function carregarSave(rawState: Partial<GameState>): GameState {
  const s = hydrateSave(rawState);
  // Reset geral de 01/12/2026 (uma vez; mesma regra do servidor). Cobre quem não tem nuvem.
  return forcarOriginal(curarCelebradoAposReset(aplicarResetGeral(s, s.bornAt ? Date.parse(s.bornAt) : undefined)));
}

export function hidratarNuvem(nuvem: Partial<GameState>, atual?: GameState): GameState {
  const h = carregarSave(nuvem);
  if (!atual) return h;
  return { ...h, librarySeen: unionSeenIds(h.librarySeen, atual.librarySeen), libraryForms: unionFormsMaps(h.libraryForms, atual.libraryForms) };
}

/**
 * Migra/completa um save carregado. Isolada da leitura de propósito: o
 * inicializador precisa poder cair para o estado novo se QUALQUER coisa aqui
 * lançar, e para isso o corpo tem que ser uma expressão que ele possa embrulhar.
 *
 * ATENÇÃO: todo campo NÃO-opcional de `GameState` precisa de linha aqui. Faltou
 * `activities` e `healthPoints` por muito tempo, e o resultado era literalmente
 * a tela branca acima para qualquer save que não os trouxesse — inclusive um
 * `{}` adotado da nuvem (`adoptCloudSave` grava qualquer objeto simples).
 * Há guard travando isso em `GameStateContext.hydrate.fuzz.test.tsx`.
 */
function hydrateSave(rawState: Partial<GameState>): GameState {
  // Ids de caminho antigos (29/09/2026) → novos. Porta única do load: o
  // localStorage e a nuvem passam os dois por aqui.
  const loadedState = migrateBranchIds(rawState);
  const savedEggType = readLocal(STORAGE_KEYS.EGG_TYPE) as GameState['eggType'] | null;
  const maxHP = getMaxHPForStage(loadedState.evolutionStage ?? 'rookie');
  // A âncora é resolvida UMA vez e distribuída — ver a nota longa em
  // `playerDayTz`, abaixo. `rest` recebe a MESMA referência de propósito: duas
  // âncoras resolvidas em pontos diferentes do load poderiam divergir (basta o
  // relógio virar entre as duas linhas) e passariam a nomear a mesma noite de
  // dois jeitos, que é exatamente o defeito que esta família fecha.
  const ancoraDoDia = resolvePlayerDayAnchor(
    sanitizePlayerDayAnchor(loadedState.playerDayTz),
    onboardingTimeZone(),
    new Date(),
  );
  // 🔄 Concessão única do beta (`utils/betaResetGrant.ts`): idempotente pela flag `grants`.
  return devolverPocaoPendente(curarPosseNatal(curarPosseEarlyAccess(concederFundador(applyBetaResetGrant({
        ...loadedState,
        // Não basta ser array: cada ITEM é percorrido sem checagem (a virada faz
        // `activity.steps.length`). Item irrecuperável é DESCARTADO.
        activities: arr<unknown>(loadedState.activities)
          .map(hydrateActivity).filter((a): a is Activity => a !== null)
          .map(a => migrateCatalogHabitDaily(a)),
        tasks: arr<unknown>(loadedState.tasks)
          .map(hydrateTask).filter((t): t is Task => t !== null),
        completedTasks: arr<unknown>(loadedState.completedTasks)
          .map(hydrateCompletedTask).filter((t) => t !== null) as CompletedTask[],
        // Só a entrada NULLISH sai (`null.completionCount` lança); o resto é
        // completado, nunca descartado. Uma forma antiga guardava um NÚMERO
        // cru por atividade (`{a1: 12}`); a leitura defensiva fica porque save
        // é dado NÃO CONFIÁVEL (vem da nuvem, pode ter sido editado à mão),
        // e ninguém lança lendo `.completionCount` de um número.
        // ⚠️ A justificativa antiga era "perder histórico de quem já joga" —
        // não havia quem (07/09/2026). O motivo que sobra é robustez, e ele
        // basta.
        activityStats: Object.fromEntries(
          Object.entries(obj<unknown>(loadedState.activityStats))
            .filter(([, s]) => s !== null && s !== undefined)
            .map(([id, s]) => {
              if (typeof s !== 'object' || Array.isArray(s)) return [id, s];
              const e = s as Record<string, unknown>;
              return [id, {
                ...e,
                ...(e.category !== undefined ? { category: migrateCategory(e.category) } : {}),
                name: str(e.name) ?? id,
                emoji: str(e.emoji) ?? '⭐',
                completionCount: Math.max(0, num(e.completionCount, 0)),
              }];
            }),
        ) as ActivityStats,
        maxHealthPoints: maxHP,
        // Save sem HP é save corrompido, não save de quem estava mal: começa
        // cheio. O oposto (0) degeneraria o pet na primeira virada por causa de
        // um campo ausente.
        healthPoints: Math.min(maxHP, Math.max(0, num(loadedState.healthPoints, maxHP))),
        totalXP: num(loadedState.totalXP, 0),
        // 🔗 Vínculo. Padrão `?? vazio` — save de quem já joga não pode chegar
        // com recompensa marcada como entregue nem com o teto do dia já gasto.
        // `bondLevel` é apagado de propósito: se um save (ou um cliente
        // adulterado) trouxer o nível gravado, ele NÃO entra no estado — nível
        // é derivado, sempre (footgun 9).
        bondRewardsClaimed: strArr(loadedState.bondRewardsClaimed),
        bondDaily: hydrateBondDaily(loadedState.bondDaily),
        bondLevel: undefined,
        powerPoints: num(loadedState.powerPoints, 0),
        harmonyPoints: num(loadedState.harmonyPoints, 0),
        benevolencePoints: num(loadedState.benevolencePoints, 0),
        lastResetDate: typeof loadedState.lastResetDate === 'string'
          ? loadedState.lastResetDate : new Date().toDateString(),
        // Leitura tolerante + migração idempotente do id (`'bb'` e variantes → `'bb'`; resto intacto).
        evolutionStage: typeof loadedState.evolutionStage === 'string'
          ? sanitizeStageId(loadedState.evolutionStage) : 'rookie',
        energyPoints: num(loadedState.energyPoints, 0),
        perfectDays: num(loadedState.perfectDays, 0),
        evolutionPoints: hydrateEvolutionPoints(loadedState),
        megaPoints: num(loadedState.megaPoints, 0),
        lastDayWasPerfect: loadedState.lastDayWasPerfect === true,
        // Índices de evento: só números finitos. Um `'x'` aqui vira `NaN` em
        // toda comparação de agendamento e o cocô nunca mais aparece.
        poopEventsScheduled: numArr(loadedState.poopEventsScheduled),
        poopEventsCompleted: numArr(loadedState.poopEventsCompleted),
        unlockedEvolutions: (() => {
          const u = strArr(loadedState.unlockedEvolutions);
          return u.length > 0 ? u : ['rookie'];
        })(),
        degeneratedByHP: loadedState.degeneratedByHP === true,
        firstDay: normalizeFirstDay(loadedState.firstDay) ?? undefined,
        // WP4.10/WP4.6 — coleções novas. `?? {}` / `?? []` porque save antigo
        // não tem: ausência é "ainda não", nunca erro.
        formReachedAt: (loadedState.formReachedAt as Record<string, string>) ?? {},
        bestiary: migrateBestiary(strArr(loadedState.bestiary)), // QA: chaves antigas linha-tier ganham as novas id-estágio
        defeatedElements: sanitizeDefeatedElements(loadedState.defeatedElements), // dex de elementos: ausente/lixo = lista vazia
        strayPlayersSeen: sanitizeStrayPlayersSeen(loadedState.strayPlayersSeen), // §213: ausente/lixo = lista vazia
        libraryAck: sanitizeLibraryAck(loadedState.libraryAck, { bestiary: migrateBestiary(strArr(loadedState.bestiary)), defeatedElements: sanitizeDefeatedElements(loadedState.defeatedElements), strayPlayersSeen: sanitizeStrayPlayersSeen(loadedState.strayPlayersSeen) }), // ausente = tamanhos atuais (sem NEW retroativo)
        librarySeen: unionSeenIds(loadedState.librarySeen, readJson<unknown>(STORAGE_KEYS.LIBRARY_SEEN, [])), // save vence na ordem; a chave local (aparelho) entra por UNIÃO, idempotente, e não é apagada
        libraryForms: unionFormsMaps(loadedState.libraryForms, readJson<unknown>(STORAGE_KEYS.LIBRARY_FORMS, {})), // idem: união por jogador, ≤ 500 × ≤ 8
        essences: sanitizeEssences(loadedState.essences), // essências: ausente/lixo = objeto vazio
        essenceSpent: sanitizeEssenceSpent(loadedState.essenceSpent), // gasto acumulado: ausente/lixo = objeto vazio
        potionElement: curarPocaoOrfa(sanitizeElementId(loadedState.potionElement), typeof loadedState.evolutionStage === 'string' ? loadedState.evolutionStage : undefined, sanitizeFormaAltEquipada(loadedState.formaAltEquipada)),
        essenceAway: sanitizeEssenceAway(loadedState.essenceAway),
        offerShownWeek: typeof loadedState.offerShownWeek === 'string' ? loadedState.offerShownWeek : undefined,
        offerDismissed: loadedState.offerDismissed === true,
        demoTint: num(loadedState.demoTint, 0),
        memoriesShown: Array.isArray(loadedState.memoriesShown)
          ? loadedState.memoriesShown.filter((n: unknown) => typeof n === 'number')
          : [],
        redeemed: loadedState.redeemed === true,
        showRedeemed: loadedState.showRedeemed === true,
        // Só `true` literal esconde: string "false", 1 ou lixo não podem tirar
        // alguém da lista nem, pior, deixar a pessoa achando que saiu.
        hideFromPublicList: loadedState.hideFromPublicList === true,
        // Enum de 3 valores: qualquer outra coisa cairia em `getStageLevel`/
        // sprites como galho inexistente.
        currentBranch: (loadedState.currentBranch === 'power' || loadedState.currentBranch === 'harmony'
          || loadedState.currentBranch === 'benevolence') ? loadedState.currentBranch : 'harmony',
        maxActivityCap: num(
          loadedState.maxActivityCap,
          FORM_REQUIREMENTS[getStageLevel(typeof loadedState.evolutionStage === 'string' ? loadedState.evolutionStage : 'rookie')].cap,
        ),
        /* ⚠️ Havia aqui uma migração de um id de espécie de outra franquia
           para a linha genérica, apagada em 07/09/2026: os três ids de linha
           também ERAM nomes de franquia, então o migrador traduzia um nome
           proibido em outro. Ignar/Lumel/Serah foram aposentados em 20/10/2026 e `migrateEggType` os leva ao
           inicial de reserva (`RETIRED_LINE_STAND_IN`) e não há save de terceiro para
           migrar — em 07/09/2026 ninguém tinha usado o app (desde 20/10/2026 há
           usuários reais na Play; ver CLAUDE.md › Compatibilidade). Um id que a arte não
           conheça cai em `fallbackSpriteForStage`, que responde com arte
           NOSSA por hash do id. */
        eggType: migrateEggType(loadedState.eggType ?? savedEggType), // 20/10/2026: ignar/lumel/serah -> inicial de reserva
        attributesSinceLastEvolution: {
          power: num(loadedState.attributesSinceLastEvolution?.power, 0),
          harmony: num(loadedState.attributesSinceLastEvolution?.harmony, 0),
          benevolence: num(loadedState.attributesSinceLastEvolution?.benevolence, 0),
        },
        // Contagem por emoji: valor não-numérico vira `NaN` no primeiro `-1` e
        // a pastinha exibe item fantasma que nunca acaba.
        foodInventory: Object.fromEntries(
          Object.entries(obj<unknown>(loadedState.foodInventory))
            .map(([k, v]) => [k, Math.max(0, Math.floor(num(v, 0)))])
            .filter(([, v]) => (v as number) > 0),
        ) as Record<string, number>,
        poopEventsShown: numArr(loadedState.poopEventsShown),
        // O relógio do dreno NÃO sobrevive ao save: é um timestamp absoluto,
        // então restaurá-lo cru fazia o dreno da montagem cobrar as horas em
        // que a pessoa não estava lá — exatamente o que
        // `ABSENCE_FORGIVENESS_DAYS` existe para impedir. Zerar aqui também
        // elimina a corrida com a virada (`dailyReset.ts`, que só zera quando
        // roda). O relógio recomeça sozinho no primeiro tick com cocô na tela.
        poopPenaltyClockAt: 0,
        // Quanto o dreno já cobrou HOJE (utils/poopDrain.ts). Persiste para o
        // teto diário não ser zerado por um reload.
        poopDrainCharge: (() => {
          const c = obj<unknown>(loadedState.poopDrainCharge);
          return typeof c.day === 'string' ? { day: c.day, hearts: num(c.hearts, 0) } : undefined;
        })(),
        // Buff/cooldown semanal do Glitchtama. Save antigo não tem o campo (`undefined` = nunca usou, ninguém fica travado);
        // timestamp absurdamente no futuro é saneado para "agora" (`sanitizeGlitchtamaUsadoEm`).
        glitchtamaUsadoEm: sanitizeGlitchtamaUsadoEm(loadedState.glitchtamaUsadoEm),
        glitchtamaCarry: sanitizeGlitchtamaCarry(loadedState.glitchtamaCarry),
        goldenGlitchtamaUsadoEm: sanitizeGoldenUsadoEm(loadedState.goldenGlitchtamaUsadoEm),
        goldenGlitchtamaCarry: sanitizeGoldenCarry(loadedState.goldenGlitchtamaCarry),
        bbGenerico: loadedState.bbGenerico === true ? true : undefined,
        aguardaRookiePropria: loadedState.aguardaRookiePropria === true ? true : undefined,
        receptaculo: typeof loadedState.receptaculo?.elemento === 'string' && loadedState.receptaculo.elemento ? { elemento: loadedState.receptaculo.elemento } : undefined,
        glitchtamaBuy: sanitizeGlitchtamaBuy(loadedState.glitchtamaBuy),
        // Teto semanal do drop do Glitchtama. Save antigo entra `undefined` = nenhum drop na semana (nunca fica travado).
        glitchtamaDrop: sanitizeGlitchtamaDrop(loadedState.glitchtamaDrop),
        // D-97: chips por estágio. Ausente/lixo → `undefined` (0 usados): o save antigo
        // não registra uso de chip, então não há como saber quem já usou — ninguém é
        // bloqueado por dado que não existe. Presente e válido: mantém (idempotente).
        chipsStage: sanitizeChipsStage(loadedState.chipsStage),
        chipsReduceStage: sanitizeChipsStage(loadedState.chipsReduceStage),
        evoStatFloor: sanitizeStatFloor(loadedState.evoStatFloor),
        // Tetos da comida premium. Save antigo entra `undefined` = tudo livre.
        premiumFood: (() => {
          const p = obj<unknown>(loadedState.premiumFood);
          return typeof p.day === 'string' && typeof p.week === 'string'
            ? { day: p.day, dropped: num(p.dropped, 0), used: num(p.used, 0), week: p.week, weekDropped: num(p.weekDropped, 0) }
            : undefined;
        })(),
        // 🍲 Restaurante: ausente/lixo → `undefined` (sem buff, nenhum prato hoje). Idempotente.
        restaurant: sanitizeRestaurant(loadedState.restaurant),
        // Teto diário de Bits de minijogo (#61/#63). Mesmo argumento do
        // Glitchtama: save antigo entra `undefined` e ganha o dia inteiro.
        minigameBits: (() => {
          const m = obj<unknown>(loadedState.minigameBits);
          const cat = sanitizeBitsCat(m.cat);
          return typeof m.day === 'string' ? { day: m.day, earned: num(m.earned, 0), ...(cat ? { cat } : {}) } : undefined;
        })(),
        // HP da descida idle: lixo/ausente → `undefined` (cheio). Mesma regra de `sanitizeDungeonHp`
        // (`utils/dungeonIdle.ts`), inline para não puxar a masmorra para o chunk de entrada.
        dungeonHp: (() => {
          const d = obj<unknown>(loadedState.dungeonHp);
          return typeof d.frac === 'number' && Number.isFinite(d.frac) && typeof d.at === 'number' && Number.isFinite(d.at)
            ? { frac: Math.min(1, Math.max(0, d.frac)), at: Math.max(0, d.at), ...(typeof d.deadAt === 'number' && Number.isFinite(d.deadAt) ? { deadAt: Math.max(0, d.deadAt) } : {}) } : undefined;
        })(),
        // Recorde de profundidade da masmorra: inteiro em [0, 999]; ausente = 0. Mesma regra de `sanitizeDepthRecord`
        // (`utils/dungeonIdle.ts`), inline para não puxar a masmorra para o chunk de entrada.
        dungeonDepthRecord: typeof loadedState.dungeonDepthRecord === 'number' && Number.isFinite(loadedState.dungeonDepthRecord)
          ? Math.min(999, Math.max(0, Math.floor(loadedState.dungeonDepthRecord))) : undefined,
        // Ponto de largada do mapa do Rift: inteiro ímpar em [1, 999] (mesma regra de `sanitizeResumeLayer`, `utils/riftMap.ts`; inline pelo mesmo motivo).
        dungeonResumeLayer: typeof loadedState.dungeonResumeLayer === 'number' && Number.isFinite(loadedState.dungeonResumeLayer)
          && loadedState.dungeonResumeLayer >= 1 && loadedState.dungeonResumeLayer <= 999 && Math.floor(loadedState.dungeonResumeLayer) % 2 === 1
          ? Math.floor(loadedState.dungeonResumeLayer) : undefined,
        // Portais avisados do mapa do Rift: inteiro em [1, 10] (mesma regra de `sanitizePortalsSeen`, `utils/riftMap.ts`); ausente/0/lixo = nenhum.
        riftPortalsSeen: typeof loadedState.riftPortalsSeen === 'number' && Number.isFinite(loadedState.riftPortalsSeen) && loadedState.riftPortalsSeen >= 1
          ? Math.min(10, Math.floor(loadedState.riftPortalsSeen)) : undefined,
        // Endless Rift (M6): score mensal. Registro bom ou nada (mesma regra de `sanitizeRiftMonth`, `utils/endlessRift.ts`; inline
        // para não puxar a masmorra para o chunk de entrada). Save antigo sem o campo = score 0 do mês atual.
        riftMonth: (() => {
          const r = obj<unknown>(loadedState.riftMonth) as Record<string, unknown>;
          if (typeof r.m !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(r.m)) return undefined;
          const n = (v: unknown, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, Math.floor(v))) : 0);
          const base = typeof r.base === 'number' && Number.isFinite(r.base) ? Math.min(999, Math.max(1, Math.floor(r.base))) : undefined;
          return { m: r.m, best: n(r.best, 999), claimed: n(r.claimed, 3), ...(base !== undefined ? { base } : {}) };
        })(),
        // A descida que continua sozinha: registro inteiro ou nada (campo ruim → `undefined`, o Soulmon volta para casa). Mesma regra de
        // `sanitizeDungeonAway` (`utils/dungeonIdle.ts`).
        dungeonAway: sanitizeDungeonAway(loadedState.dungeonAway),
        dungeonPotions: sanitizeDungeonPotions(loadedState.dungeonPotions),
        // Fome, relógio da energia, camadas do dia e check-ins (beta-2): registro bom ou nada (lixo → ausente = cheia / relógio novo /
        // nenhuma camada / nenhuma janela). Mesmas regras de `utils/hunger.ts`, `dungeonIdle.ts` e `checkIns.ts`.
        hunger: sanitizeHunger(loadedState.hunger),
        energyClock: sanitizeEnergyClock(loadedState.energyClock),
        hungerPenalty: sanitizeHungerPenalty(loadedState.hungerPenalty),
        dungeonDaily: sanitizeDungeonDaily(loadedState.dungeonDaily),
        funSession: sanitizeFunSession(loadedState.funSession),
        funTickets: sanitizeFunTickets(loadedState.funTickets),
        duelInvites: sanitizeDuelInvites(loadedState.duelInvites),
        checkIns: sanitizeCheckIns(loadedState.checkIns),
        arenaReroll: sanitizeArenaReroll(loadedState.arenaReroll),
        arenaRuns: sanitizeArenaReroll(loadedState.arenaRuns),
        arenaLadder: arenaRollover(loadedState.arenaLadder, loadedState.arenaSeason).ladder,
        arenaSeason: arenaRollover(loadedState.arenaLadder, loadedState.arenaSeason).season,
        // Folga da semana (P2). `undefined` é o certo para save antigo: a
        // virada lê isso como "a folga daquela semana estava inteira".
        restDaysLeft: typeof loadedState.restDaysLeft === 'number'
          ? Math.max(0, num(loadedState.restDaysLeft, 0)) : undefined,
        restWeekKey: str(loadedState.restWeekKey) ?? undefined,
        // Diário de aventuras. Entrada malformada é DESCARTADA em vez de
        // derrubar o load: é coleção, e perder uma linha vale infinitamente
        // menos que perder o save.
        adventures: arr<unknown>(loadedState.adventures)
          .map(e => (e ?? {}) as { id?: unknown; day?: unknown })
          .filter((e): e is { id: string; day: string } =>
            typeof e.id === 'string' && typeof e.day === 'string'),
        // Migração dos tetos de cuidado (D-33): o que sobrou no localStorage
        // deste aparelho é fundido com o que já está no save. `mergeCareCaps` é
        // idempotente, então rodar aqui no save local E de novo quando a nuvem
        // for adotada dá o mesmo resultado — é o que permite apagar as chaves
        // antigas logo abaixo sem criar ponto de não retorno.
        careCaps: (() => {
          // O `now` da higienização é o relógio DESTE aparelho no instante do
          // load: é ele que `recentFeeds` vai usar depois para medir a janela
          // de 1h, e é o único relógio confiável aqui. Timestamp de comida no
          // FUTURO (relógio adiantado do outro aparelho, que agora viaja no
          // save) some na fusão — senão travaria a comida por horas. Ver
          // `utils/careCaps.ts`, `sanitizeFeedTimes` (achado X-5).
          const merged = mergeCareCaps(loadedState.careCaps, {
            feedTimes: readJson<unknown>(STORAGE_KEYS.FOOD_FEED_TIMES, undefined),
            rubHeal: readJson<unknown>(STORAGE_KEYS.RUB_HEAL_DAY, undefined),
          }, Date.now());
          removeLocal(STORAGE_KEYS.FOOD_FEED_TIMES);
          removeLocal(STORAGE_KEYS.RUB_HEAL_DAY);
          return merged;
        })(),
        gamePoints: num(loadedState.gamePoints, 0),
        emblems: num(loadedState.emblems, 0),
        // Higienização mínima: se a semana não for string o registro inteiro
        // cai fora, e `forWeek` devolve uma semana vazia na leitura seguinte.
        weeklyMissions: (() => {
          const w = obj<unknown>(loadedState.weeklyMissions);
          if (typeof w.week !== 'string') return undefined;
          return migrateWeeklyLegacy({
            week: w.week,
            counts: obj<number>(w.counts) as WeeklyMissionProgress['counts'],
            claimed: Array.isArray(w.claimed) ? (w.claimed.filter(x => typeof x === 'string') as WeeklyMissionProgress['claimed']) : [],
            ...(w.last && typeof w.last === 'object' && !Array.isArray(w.last) ? { last: Object.fromEntries(Object.entries(w.last as Record<string, unknown>).filter(([, v]) => typeof v === 'string' && v.length <= 40)) as WeeklyMissionProgress['last'] } : {}),
          });
        })(),
        // Caderno saiu das diárias (12/11/2026): o que estava pronto e sem resgate é pago aqui (`settleRetiredListed`), nada pendente se perde.
        buildingQuests: settleRetiredListed(sanitizeBuildingQuests(loadedState.buildingQuests), playerDayKey(new Date(), ancoraDoDia), bondLevelFor(num(loadedState.totalXP, 0))),
        dailyMissions: sanitizeDailyMissions(loadedState.dailyMissions),
        // `missionsClaimed` e `feats` passam pela migração da diária da Feira que virou conquista (29/11/2026).
        missionsClaimed: migrateFairMission(sanitizeDailyMissions(loadedState.dailyMissions), sanitizeFeats(loadedState.feats), sanitizeMissionsClaimed(loadedState.missionsClaimed)).missionsClaimed,
        feats: migrateFairMission(sanitizeDailyMissions(loadedState.dailyMissions), sanitizeFeats(loadedState.feats), undefined).feats,
        firstTimes: sanitizeFirstTimes(loadedState.firstTimes)
          ?? (num(loadedState.totalXP, 0) > 0 ? seedFirstTimes(bondLevelFor(num(loadedState.totalXP, 0))) : FIRST_TIMES_EMPTY),
        buildingIntrosSeen: sanitizeBuildingIntrosSeen(loadedState.buildingIntrosSeen, bondLevelFor(num(loadedState.totalXP, 0))),
        mapTutorialSeen: sanitizeMapTutorialSeen(loadedState.mapTutorialSeen, loadedState as Record<string, any>, readLocal(STORAGE_KEYS.WELCOME_TOUR_SHOWN) === 'true'),
        mindGameTutorials: sanitizeMindGameTutorials(loadedState.mindGameTutorials),
        coachSeen: sanitizeCoachSeen(loadedState.coachSeen ?? []),
        areaIntrosSeen: sanitizeAreaIntrosSeen(loadedState.areaIntrosSeen ?? []),
        lastCelebratedLevel: sanitizeCelebratedLevel(loadedState.lastCelebratedLevel),
        focusLoot: sanitizeFocusLoot(loadedState.focusLoot),
        dayPlan: sanitizeDayPlan(loadedState.dayPlan),
        markKitchen: sanitizeMarkKitchen(loadedState.markKitchen),
        // H13 (02/10/2026): o personagem JÁ NASCE no PvP e o interruptor saiu da
        // tela. Quem tem `false` gravado (save antigo, ou quem desligou antes)
        // passa a ligado — migração segura: o que de fato publica o perfil é o
        // gate de Vínculo 5 (`publicarPerfil`, e o servidor confere de novo).
        pvpEnabled: true,
        // `PetStageDecor` lê `.place`/`.season` de cada troféu para desenhar
        // 🥇🥈🥉 — item que não é objeto vira medalha fantasma.
        trophies: arr<unknown>(loadedState.trophies).filter(
          (t): t is { season: string; place: 1 | 2 | 3 } => {
            const e = obj<unknown>(t);
            return typeof e.season === 'string' && (e.place === 1 || e.place === 2 || e.place === 3);
          },
        ),
        friends: strArr(loadedState.friends),
        // 'bg-room' e o Cherry Grove são grátis — sempre na posse, mesmo em save antigo.
        // `arr()` e não `?? []`: um `ownedBackgrounds` NÃO-array fazia o spread
        // LANÇAR, o try/catch do inicializador caía para `freshGameState()` e o
        // jogador perdia o save inteiro em silêncio.
        ownedBackgrounds: Array.from(new Set([...strArr(loadedState.ownedBackgrounds), 'bg-room', 'bg-cerejeira-bosque-de-cerejeiras'])),
        equippedBackground: str(loadedState.equippedBackground) ?? null,
        ownedFurniture: strArr(loadedState.ownedFurniture),
        // `migrateDecor` devolve `loaded.equippedDecor` CRU quando ele existe —
        // um array ou um número passaria. O palco indexa por espaço e espera id
        // de item (string) em cada um.
        equippedDecor: hydrateDecor(migrateDecor(loadedState)),
        guildMission: normalizeGuildMission(loadedState.guildMission),
        claReceipts: sanitizeClaReceipts(loadedState.claReceipts),
        bosqueArvores: sanitizeBosqueArvores(loadedState.bosqueArvores),
        focusKeyDay: sanitizeFocusKeyDay(loadedState.focusKeyDay),
        mailClaimed: sanitizeMailClaimed(loadedState.mailClaimed),
        dungeonKeyDay: sanitizeFocusKeyDay(loadedState.dungeonKeyDay),
        journeyCredited: sanitizeJourneyCredited(loadedState.journeyCredited),
        refugioEnergyDay: sanitizeRefugioEnergyDay(loadedState.refugioEnergyDay),
        balaoDourado: sanitizeBalaoDourado(loadedState.balaoDourado),
        tarefaAuto: sanitizeTarefaAuto(loadedState.tarefaAuto),
        rogueDungeon: sanitizeRogueRun(loadedState.rogueDungeon),
        dungeonReturnPending: sanitizeDungeonReturnSummary(loadedState.dungeonReturnPending),
        guildDonatedItem: (() => { const v = str(loadedState.guildDonatedItem); return v && /^[a-z0-9][a-z0-9_-]{1,39}$/.test(v) ? v : null; })(),
        // Campos novos: saves antigos não os têm, então o fallback é obrigatório.
        // Sem `?? padrão` de valor: aqui o padrão É a ausência. Save antigo
        // continua sem consentimento registrado — e continua jogando.
        consent: normalizeConsent(loadedState.consent),
        // `soulmonDisplayName` faz `.trim()` em `petName`/`baseName` em TODO
        // render (HUD, widget, aniversário). Um `petName: 5` vindo da nuvem
        // era `TypeError` no primeiro render — tela branca permanente
        // (achado do fuzz de 89 campos, QA rodada 2, 22/09/2026). Campo
        // não-string sai; o objeto só sobrevive se for objeto.
        soulmonMeta: (() => {
          const m = loadedState.soulmonMeta;
          if (!m || typeof m !== 'object' || Array.isArray(m)) return undefined;
          const e = m as Record<string, unknown>;
          return {
            ...e,
            baseName: str(e.baseName) ?? '',
            petName: str(e.petName),
            creature: e.creature === 'corvo' ? 'corvo' : undefined,
          } as GameState['soulmonMeta'];
        })(),
        // 04-dados R2 §2: os quatro campos que passavam pelo spread cru.
        // `soulmonMeta` está acima; os três abaixo têm forma própria:
        // objeto (não array) ou ausente — é o `?? padrão` do CLAUDE.md, e o
        // mesmo padrão que já produziu tela branca quando faltou.
        soulmonSkills: (() => {
          const v = loadedState.soulmonSkills;
          return v && typeof v === 'object' && !Array.isArray(v) ? v as GameState['soulmonSkills'] : undefined;
        })(),
        fichaJornada: sanitizeFichaJornada(loadedState.fichaJornada),
        elementoJornada: sanitizeElementoJornada(loadedState.elementoJornada),
        soulmonClassTitles: (() => {
          const v = loadedState.soulmonClassTitles;
          return v && typeof v === 'object' && !Array.isArray(v) ? v as GameState['soulmonClassTitles'] : undefined;
        })(),
        soulmonCompanheiro: (() => {
          const v = loadedState.soulmonCompanheiro as { id?: unknown; nome?: { pt?: unknown; en?: unknown } } | undefined;
          if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
          if (typeof v.id !== 'string' || typeof v.nome?.pt !== 'string' || typeof v.nome?.en !== 'string') return undefined;
          return { id: v.id, nome: { pt: v.nome.pt, en: v.nome.en } };
        })(),
        soulmonEvocacao: sanitizeEvocacao(loadedState.soulmonEvocacao),
        soulmonManifestacao: sanitizeManifestacao(loadedState.soulmonManifestacao),
        especialNome: typeof loadedState.especialNome === 'string' ? loadedState.especialNome.slice(0, 20) : undefined,
        especialNomeAt: typeof loadedState.especialNomeAt === 'number' && Number.isFinite(loadedState.especialNomeAt) ? loadedState.especialNomeAt : undefined,
        hexPetRenames: typeof loadedState.hexPetRenames === 'number' && Number.isFinite(loadedState.hexPetRenames) ? loadedState.hexPetRenames : undefined,
        evolutionLocked: loadedState.evolutionLocked === true,
        evolutionCrystal: sanitizeCrystal(loadedState.evolutionCrystal),
        pocaoEmCurso: sanitizePocaoEmCurso(loadedState.pocaoEmCurso),
        formasAlt: sanitizeFormasAlt(loadedState.formasAlt),
        formaAltEquipada: sanitizeFormaAltEquipada(loadedState.formaAltEquipada),
        formaSnapshots: sanitizeFormaSnapshots(loadedState.formaSnapshots),
        incubation: (() => {
          const v = loadedState.incubation as { v?: unknown; since?: unknown } | undefined;
          if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
          const since = v.since;
          if (!since || typeof since !== 'object' || Array.isArray(since)) return undefined;
          // Higieniza o que vem da nuvem: só par forma→string sobrevive. Data
          // inválida não é filtrada aqui de propósito — `incubationReady` já
          // responde `true` para relógio corrompido, e um relógio quebrado
          // nunca pode prender ninguém fora da evolução.
          const limpo: Record<string, string> = {};
          for (const [k, val] of Object.entries(since as Record<string, unknown>)) {
            if (typeof val === 'string') limpo[k] = val;
          }
          // `notified` NÃO é copiado de propósito (⚰️ 27/09/2026 — ver a lápide
          // em `utils/spriteTrigger.ts`): o aviso é marcador PERSISTENTE, não
          // one-shot. Save antigo que ainda tenha a chave a perde aqui, em
          // silêncio, que é o certo — ela nunca foi lida por ninguém.
          return { v: 1 as const, since: limpo };
        })(),
        soulGoal: str(loadedState.soulGoal) ?? '',
        soulStruggle: str(loadedState.soulStruggle) ?? '',
        // Vem da nuvem também: só listas de texto passam, e sem o campo ele
        // continua AUSENTE (nunca um perfil vazio inventado).
        onboardingProfile: loadedState.onboardingProfile
          ? onboardingProfileFrom(obj<unknown[]>(loadedState.onboardingProfile))
          : undefined,
        // As 20 do teste (01/10/2026): só resposta bem formada passa; sem o
        // campo, continua ausente.
        soulTestAnswers: sanitizeSoulTestAnswers(loadedState.soulTestAnswers),
        rookieExclusivo: sanitizeRookieExclusivo(loadedState.rookieExclusivo),
        // Beta12: só os dois valores conhecidos passam; ausente = padrão (complementar).
        soulmonVoiceMode: sanitizeVoiceMode(loadedState.soulmonVoiceMode),
        moodLog: arr<unknown>(loadedState.moodLog).filter(
          (m): m is { date: string; mood: 1 | 2 | 3 | 4 | 5 } => {
            const e = obj<unknown>(m);
            return typeof e.date === 'string' && typeof e.mood === 'number';
          },
        ),
        // `carePattern` faz `new Date(iso)` em cada item: um número ou objeto
        // aqui não lança, mas envenena o ritmo com `Invalid Date`.
        activityLog: strArr(loadedState.activityLog),
        petPassive: str(loadedState.petPassive) ?? rollPetPassive(),
        // Campo antigo some do save no próximo gravar (JSON.stringify descarta
        // undefined). Sem isto ele sobreviveria para sempre e voltaria a
        // reequipar o item toda vez que o jogador desequipasse tudo.
        equippedFurniture: undefined,
        // Saves from before accountTier existed are grandfathered as 'paid' —
        // they already have a real oracle character and full functionality,
        // so they must never be retroactively downgraded to demo.
        accountTier: loadedState.accountTier === 'demo' ? 'demo' : 'paid',
        // Sem validação de forma aqui de propósito: `applyRebirth` já recusa
        // escolha fora do catálogo na ENTRADA, e um registro presente só
        // pode ter saído dele. O que importa no load é a PRESENÇA — é ela
        // que trava a segunda vez.
        rebirth: (loadedState.rebirth as GameState['rebirth']) ?? undefined,
        // Os 5 iniciais + os 6 ANTIGOS (save antigo continua renderizando).
        demoCharacterId: DEMO_CHARACTER_IDS.find(id => id === loadedState.demoCharacterId),
        // Só `true` literal sobrevive; qualquer outra coisa é "não é demo".
        demoLocal: loadedState.demoLocal === true ? true : undefined,
        credits: num(loadedState.credits, 0),
        // Sistema de missões: contadores LIFETIME. `Math.max(prev ?? 0, x)` e a
        // aritmética de incremento em `App.tsx` transformam um valor não-numérico
        // em `NaN` permanente no save — a missão fica impossível para sempre.
        dungeonKills: num(loadedState.dungeonKills, 0),
        dungeonRunsCompleted: num(loadedState.dungeonRunsCompleted, 0),
        dinoBest: num(loadedState.dinoBest, 0),
        // Cartão malformado é DESCARTADO pelo dono (`sanitizeReview`), nunca
        // derruba o load; save sem o campo entra vazio.
        review: sanitizeReview(loadedState.review),
        refugeInvite: sanitizeRefugeInvite(loadedState.refugeInvite),
        // Ritmo das refeições: lixo vira o padrão (`DEFAULT_MEAL_RHYTHM`: push LIGADO), nunca derruba o load.
        mealRhythm: sanitizeMealRhythm(loadedState.mealRhythm),
        mealRitual: sanitizeMealRitual(loadedState.mealRitual),
        // Pose do sprite: lixo vira o padrão (`sanitizeSpritePose`), nunca derruba o load.
        spritePose: sanitizeSpritePose(loadedState.spritePose),
        // Travessias: lixo é descartado pelo dono (`normalizeCrossings`), nunca derruba o load.
        crossings: normalizeCrossings(loadedState.crossings),
        // Caderno: lixo é descartado, teto de 120 × 2000 (`normalizeEntries`); nunca derruba o load.
        caderno: normalizeEntries(loadedState.caderno),
        diaAtipico: sanitizeDiaAtipico(loadedState.diaAtipico, Date.now()),
        agenda: normalizeAgenda(loadedState.agenda),
        lista: normalizeLista(loadedState.lista),
        agendaSeeded: loadedState.agendaSeeded === true ? true : undefined,
        // Molduras: lixo é descartado (`utils/frames.ts`), nunca derruba o load; save antigo entra vazio / sem moldura.
        ownedFrames: sanitizeOwnedFrames(loadedState.ownedFrames),
        equippedFrame: sanitizeEquippedFrame(loadedState.equippedFrame),
        ownedHomeSkins: sanitizeOwnedHomeSkins(loadedState.ownedHomeSkins),
        equippedHomeSkin: sanitizeEquippedHomeSkin(loadedState.equippedHomeSkin),
        // Molduras do widget: lixo é descartado, save antigo entra vazio / padrão (`utils/widgetFrames.ts`).
        widgetFramesOwned: sanitizeOwnedWidgetFrames(loadedState.widgetFramesOwned),
        widgetFrame: sanitizeSelectedWidgetFrame(loadedState.widgetFrame),
        // Foto de perfil: só id bem formado (`utils/avatar.ts`); o catálogo é conferido na tela e no servidor.
        avatarId: sanitizeAvatarId(loadedState.avatarId),
        // Talentos: vetor inválido para o Vínculo do save é DESCARTADO (`utils/talents.ts`), nunca corrigido.
        talentPicks: sanitizeTalentPicks(loadedState.talentPicks, bondLevelFor(num(loadedState.totalXP, 0))),
        // Equipamento e procedência dos Bits (PR8): lixo é descartado peça a peça (`utils/equipment.ts`, `utils/bitsOrigin.ts`).
        equipment: sanitizeEquipment(loadedState.equipment),
        forge: sanitizeForge(loadedState.forge),
        hexsmith: sanitizeHexsmith(loadedState.hexsmith),
        bitsOrigin: sanitizeBitsOrigin(loadedState.bitsOrigin),
        totalPerfectDays: num(loadedState.totalPerfectDays, 0),
        // #41/#60: save anterior à decisão não tem o campo, e o vitalício antigo
        // JÁ somava os 🌀 — herdar `totalPerfectDays` é o que impede a missão de
        // andar para trás para quem já usou o item.
        missionPerfectDays: num(loadedState.missionPerfectDays, num(loadedState.totalPerfectDays, 0)),
        // Migração #30 (21/09/2026): `tasks-100` virou `dias-completos-30`. Save
        // que JÁ tem o campo mantém (mesmo `[]`); save sem o campo ganha a
        // conquista se o gatilho antigo estava batido — e só nessa hora, porque
        // `activityLog`/`completedTasks` são podados e a leitura derivada fecharia.
        conquistasHerdadas: Array.isArray(loadedState.conquistasHerdadas)
          ? loadedState.conquistasHerdadas.filter((id): id is AchievementId => (ACHIEVEMENT_IDS as readonly string[]).includes(id))
          : (gatilhoAntigoTasks100(loadedState) ? ['dias-completos-30'] : []),
        conquistasPagas: sanitizeConquistasPagas(loadedState.conquistasPagas), // ausente/lixo = undefined (o App semeia)
        conquistasNiveisPagas: sanitizeConquistasNiveisPagas(loadedState.conquistasNiveisPagas),
        conquistasExtrasPagas: sanitizeConquistasExtrasPagas<AchievementKey>(loadedState.conquistasExtrasPagas),
        conquistaBase: sanitizeConquistaBase(loadedState.conquistaBase),
        conquistaContagem: sanitizeConquistaContagem(loadedState.conquistaContagem),
        mercMission: sanitizeMercMission(loadedState.mercMission),
        bossShards: sanitizeBossShards(loadedState.bossShards),
        // `?? undefined`: save antigo simplesmente não tem estação, e a
        // primeira virada tira a foto. Nada a migrar.
        season: (loadedState as { season?: SeasonProgressState }).season ?? undefined,
        // `?? undefined` e NUNCA um fallback calculado: ver o comentário do campo.
        bornAt: typeof (loadedState as { bornAt?: unknown }).bornAt === 'string'
          ? (loadedState as { bornAt: string }).bornAt : undefined,
        droppedItems: strArr(loadedState.droppedItems),
        // A árvore do oráculo: cada forma é lida por `creatureFormId(s)`, que
        // acessa campos do objeto — um item primitivo aqui derruba a tela do Pet.
        // Acervo de sprites: o save vem do localStorage E da nuvem, os dois são
        // dado não confiável. `normalizeSpriteLibrary` devolve acervo vazio para
        // qualquer coisa estranha — e acervo vazio é a arte de RESERVA, que
        // nunca é erro (Invariante nº 1 da spec).
        spriteLibrary: normalizeSpriteLibrary(loadedState.spriteLibrary),
        soulmonStages: Array.isArray(loadedState.soulmonStages)
          ? (loadedState.soulmonStages as unknown[]).filter(
              (s): s is CreatureStage => !!s && typeof s === 'object' && !Array.isArray(s),
            )
          : undefined,
        // Relatório do dia: só sobrevive como OBJETO com data. Lixo aqui é
        // truthy e abriria o modal do relatório com campos vazios.
        lastDayReport: (() => {
          const r = obj<unknown>(loadedState.lastDayReport);
          if (typeof r.date !== 'string') return undefined;
          const rep = loadedState.lastDayReport as NonNullable<GameState['lastDayReport']>;
          // `heartsAnimSeen` só vale como `true` literal: lixo no save não pode calar a animação nem quebrar a tela.
          if ('heartsAnimSeen' in rep && rep.heartsAnimSeen !== true) {
            const { heartsAnimSeen: _lixo, ...resto } = rep;
            return resto;
          }
          return rep;
        })(),
        // Motor de tarefas (docs/PLANO-TAREFAS.md). Todos opcionais, mas com
        // linha aqui por regra: campo sem linha em `hydrateSave` já produziu a
        // tela branca permanente.
        // `obj()` valida só o CONTÊINER — cada ENTRADA também precisa de tipo,
        // senão `{a:{}}` chega em `applyMissedDay` e lança na virada (ver
        // `hydrateRhythm`).
        habitRhythms: hydrateRhythms(loadedState.habitRhythms),
        // A Janela de Descanso leva a âncora DENTRO dela: `recordNight`,
        // `restConstancy` e `nightmares.ts` leem `rest.playerDayTz` do ESTADO,
        // nunca por parâmetro (ver a nota em `RestState`). Sem esta linha a
        // âncora existiria no save e não chegaria a quem nomeia a noite — o bug
        // de FIAÇÃO de sempre, e há guard de AST travando esta linha.
        rest: hydrateRest(loadedState.rest, ancoraDoDia),
        // A ÂNCORA DO DIA DO JOGADOR, resolvida no load e gravada no save.
        //
        // A que já está no save VENCE — recalcular a cada load faria o dia do
        // jogador andar junto com o avião de quem viaja, que é o bug com mais
        // código. Save sem âncora (todos os existentes) ganha a dele agora:
        // primeiro o fuso IANA da cidade de nascimento do onboarding, que o mapa
        // astral já consome e que sabe de horário de verão; sem perfil, o offset
        // DESTE aparelho, congelado.
        //
        // MIGRAÇÃO: no aparelho do fuso de casa a chave sai IDÊNTICA à que já
        // estava gravada — nenhum teto devolvido, nenhum ritual reaberto,
        // migração invisível. Fora dele, o pior caso é UM teto extra concedido
        // uma única vez, no primeiro load. Forçar zero pediria carimbar o
        // instante nos quatro registros e migrá-los; complexidade que só serviria
        // para não presentear um coração a quem trocou de continente.
        // Idempotente por construção — "a que já está VENCE" é o primeiro
        // degrau de `resolvePlayerDayAnchor`, então isto devolve `ancoraDoDia`
        // (a MESMA referência) sem resolver nada de novo. A chamada fica
        // escrita aqui de propósito: o guard de AST de
        // `playerDay.contract.test.ts` pergunta ao campo, não ao arquivo, e um
        // save que perdesse esta linha nunca mais ganharia âncora.
        playerDayTz: resolvePlayerDayAnchor(ancoraDoDia, onboardingTimeZone(), new Date()),
        lastCheckInDate: str(loadedState.lastCheckInDate),
        lastWeeklyReportDate: str(loadedState.lastWeeklyReportDate),
        lastFreshStartDate: str(loadedState.lastFreshStartDate),
        // Sono jogável, brincar e passos. Mesma regra dos campos acima: TODO
        // campo novo tem linha aqui, mesmo sendo opcional — campo sem linha em
        // `hydrateSave` já produziu a tela branca permanente.
        nightmares: hydrateNightmares(loadedState.nightmares),
        playLog: hydratePlayLog(loadedState.playLog),
        steps: hydrateSteps(loadedState.steps),
        specialMission: sanitizeSpecialMission(loadedState.specialMission),
        bonusTask: sanitizeBonusTask(loadedState.bonusTask),
        cuidado: sanitizeCuidado(loadedState.cuidado),
        weeklyBonus: sanitizeWeeklyBonus(loadedState.weeklyBonus),
        lastWeeklyRetroDate: str(loadedState.lastWeeklyRetroDate),
        lastMonthlyRetro: str(loadedState.lastMonthlyRetro),
        stageByWeek: sanitizeStageByWeek(loadedState.stageByWeek),
        bonusIntroSeen: loadedState.bonusIntroSeen === true ? true : undefined,
        stepGoal: loadedState.stepGoal === undefined ? undefined : sanitizeStepGoal(loadedState.stepGoal),
        // Só os dois valores conhecidos sobrevivem: qualquer outra coisa vira
        // "ainda não perguntei", que é o estado seguro (perguntar de novo é
        // recuperável; tratar lixo como 'granted' leria sensor sem consentimento).
        stepsConsent: loadedState.stepsConsent === 'granted' || loadedState.stepsConsent === 'declined'
          ? loadedState.stepsConsent
          : undefined,
        grants: sanitizeGrants(loadedState.grants),
        // Fundador: ausente = conta existente (a concessão roda logo abaixo, idempotente); lixo vira o saneado.
        fundadorDias: sanitizeFundadorDias(loadedState.fundadorDias),
        fundadorUltimoDia: sanitizeFundadorUltimoDia(loadedState.fundadorUltimoDia),
        fundadorPremios: sanitizeFundadorPremios(loadedState.fundadorPremios),
        fundadorAvisados: sanitizeFundadorAvisados(loadedState.fundadorAvisados),
        eaDias: sanitizeEaDias(loadedState.eaDias),
        eaPremios: sanitizeEaIds(loadedState.eaPremios),
        eaAvisados: sanitizeEaIds(loadedState.eaAvisados),
        natalDias: sanitizeNatalDias(loadedState.natalDias),
        natalPremios: sanitizeNatalIds(loadedState.natalPremios),
        natalPresentes: sanitizeNatalPresentes(loadedState.natalPresentes),
        natalConvidados: sanitizeNatalConvidados(loadedState.natalConvidados),
        natalAvisados: sanitizeNatalIds(loadedState.natalAvisados),
      } as GameState)))));
}

/** Estado de instalação nova. Também é o fallback de qualquer falha de carga. */
function freshGameState(): GameState {
  const savedEggType = readLocal(STORAGE_KEYS.EGG_TYPE) as GameState['eggType'] | null;
  return {
      activities: [],
      tasks: [],
      completedTasks: [],
      activityStats: {},
      // Derivado do estagio, nunca literal. Nascia 1/1 enquanto rookie vale 3:
      // quem fechava o app no meio do onboarding voltava com 1/3 e nao tinha
      // como saber por que. O onboarding ainda grava a vida cheia ao terminar
      // (o nascimento e ritual), mas o estado inicial deixa de MENTIR enquanto
      // ele nao termina. Decisao do dono em 07/09/2026.
      healthPoints: getMaxHPForStage('rookie'),
      maxHealthPoints: getMaxHPForStage('rookie'),
      buildingIntrosSeen: seedBuildingIntrosSeen(1),
      mapTutorialSeen: false,
      mindGameTutorials: {},
      coachSeen: [],
      areaIntrosSeen: [],
      energyPoints: 0,
      perfectDays: 0,
      evolutionPoints: 0,
      totalXP: 0,
      bondRewardsClaimed: [],
      bondDaily: { day: '', spent: {} },
      powerPoints: 0,
      harmonyPoints: 0,
      benevolencePoints: 0,
      lastResetDate: new Date().toDateString(),
      evolutionStage: 'rookie',
      poopEventsScheduled: [],
      poopEventsCompleted: [],
      unlockedEvolutions: ['rookie'],
      degeneratedByHP: false,
      currentBranch: 'harmony',
      lastDayWasPerfect: false,
      maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
      eggType: migrateEggType(savedEggType),
      attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
      foodInventory: {},
      poopEventsShown: [],
      poopPenaltyClockAt: 0,
      careCaps: {},
      // Save novo já nasce ancorado. Sem perfil ainda (o onboarding vem depois),
      // o offset deste aparelho é o melhor palpite sobre onde o jogador vive.
      playerDayTz: { offsetMs: deviceOffsetMs(new Date()) },
      gamePoints: 0,
      emblems: 0,
      pvpEnabled: true,
      trophies: [],
      friends: [],
      ownedBackgrounds: ['bg-room', 'bg-cerejeira-bosque-de-cerejeiras'],
      equippedBackground: null,
      ownedFurniture: [],
      equippedDecor: {},
      // Conta NOVA: já nasce com a lista do Fundador (vazia), então nunca cai no critério de conta existente.
      fundadorDias: 0,
      fundadorPremios: [],
      eaDias: [],
      eaPremios: [],
      eaAvisados: [],
      natalDias: [],
      natalPremios: [],
      natalPresentes: 0,
      natalConvidados: 0,
      natalAvisados: [],
      guildDonatedItem: null,
      claReceipts: [],
      bosqueArvores: {},
      guildMission: null,
      soulGoal: '',
      soulStruggle: '',
      consent: undefined,
      moodLog: [],
      activityLog: [],
      petPassive: rollPetPassive(),
      // Fresh installs start in demo — the onboarding gate (SoulmonOnboarding)
      // upgrades this to 'paid' once the (currently placeholder) one-time
      // purchase completes.
      accountTier: 'demo',
      credits: 0,
      habitRhythms: {},
      // Save novo já nasce com a noite ancorada, pela mesma razão do
      // `playerDayTz` logo abaixo: quem nomeia a noite é `rest.playerDayTz`.
      rest: { ...createRestState(), playerDayTz: { offsetMs: deviceOffsetMs(new Date()) } },
      // Instalação nova: nenhuma noite combatida, nenhuma brincadeira, nenhum
      // passo e nenhuma resposta sobre passos ainda (`stepsConsent` ausente é o
      // "ainda não perguntei" — só o `declined` é definitivo).
      nightmares: createNightmareState(),
  };
}

/**
 * Debounce de CAUDA do cloud save. Continua 3 s, e isso agora é DECISÃO, não
 * detalhe: o preparo da fatia 1 (§A.3.2) mediu que é este amortecedor que
 * impede a densidade de gesto de virar densidade de escrita — as ~23 mutações
 * de uma sessão cheia colapsam em ~14 POSTs. Reduzi-lo "para encurtar a janela
 * de conflito" PIORA o 409 e o custo. Não otimize isto sem refazer a conta.
 */
export const CLOUD_SAVE_DEBOUNCE_MS = 3000;

/**
 * R-4 — teto absoluto de espera. Ver o comentário longo no efeito de save: sem
 * ele, um fluxo sustentado de mutações a menos de 3 s adia o POST para sempre
 * e o cloud save para em silêncio. 15 s é 5× o debounce — longe o bastante
 * para nunca atrapalhar a rajada normal, curto o bastante para o jogador não
 * perder uma sessão inteira.
 */
export const CLOUD_SAVE_MAX_WAIT_MS = 15000;

/**
 * Aviso por CLASSE de falha, PT + EN. Só chega ao jogador o que ele pode
 * entender ou resolver — 5xx e offline se resolvem sozinhos e não aparecem
 * (ver `CLOUD_SAVE_POLICY.avisaJogador`).
 *
 * A copy final é do `alpha-redator-ux` (item 0.4 do roteiro de corte). Estes
 * textos são funcionais e existem para o caminho não nascer mudo.
 */
function cloudSaveWarning(kind: string, pt: boolean): string {
  switch (kind) {
    case 'identity':
      return pt
        ? 'Este aparelho está apontando para outra conta. Entre com seu e-mail para religar o progresso à nuvem.'
        : 'This device is pointing at another account. Sign in with your email to reconnect your progress to the cloud.';
    case 'auth':
      return pt
        ? 'Sua sessão expirou e o progresso não está indo para a nuvem. Entre de novo com seu e-mail.'
        : 'Your session expired and progress is not reaching the cloud. Sign in again with your email.';
    case 'too-large':
      return pt
        ? 'Seu save ficou grande demais para a nuvem. O progresso continua salvo neste aparelho.'
        : 'Your save is too large for the cloud. Progress is still saved on this device.';
    default:
      return pt
        ? 'Não consegui salvar na nuvem. O progresso continua neste aparelho.'
        : "Couldn't save to the cloud. Progress is still on this device.";
  }
}

/** UM só ponto de `import()` do corpo da reconciliação (cada site custa um preload no chunk de entrada). */
const carregarReconcileRun = () => import('../utils/saveReconcileRun');

export function GameStateProvider({ children }: { children: ReactNode }) {
  // Um aviso por sessão, com par PT/EN. O idioma é lido pelo mesmo caminho
  // defensivo — num storage bloqueado, `readLocal` devolve null e cai no padrão.
  useEffect(() => {
    onStorageDegraded((kind) => {
      const language = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE));
      toast.warning(storageDegradedMessage(kind, language), { duration: 10000 });
    });
    return () => onStorageDegraded(null);
  }, []);

  /**
   * L08 — CARGA DEGRADADA. `true` quando o aparelho aponta para uma conta (SAVE_ID)
   * mas o estado carregado NÃO é o que a conta tem: o texto local não virou estado
   * (corrompido), o GAME_STATE sumiu, ou o local ficou atrás (flag LOCAL_STALE, cota
   * cheia). Enquanto `true`: grava local, NÃO posta. Um `freshGameState` (totalXP 0)
   * subindo para o saveId de uma conta existente apagava aparelho E nuvem.
   * Ref, não estado: mudar isto não pode reagendar o efeito de save (R-1).
   * A saída é o efeito de mount abaixo (lê a nuvem; 'encontrado' adota).
   * ADR-004 (revision + 409) é o que fecha o caso geral; isto só cobre o que não precisa dela.
   * Caso residual: se nem a flag LOCAL_STALE couber no storage cheio, o boot seguinte não sabe
   * que o local ficou atrás — fica para a ADR-004.
   */
  const cargaDegradada = useRef<string | null>(null);

  const [gameState, setGameState] = useState<GameState>(() => {
    // Nada aqui pode lançar. Um save corrompido, um storage bloqueado
    // (`SecurityError` do Safari em modo privado) ou um campo com tipo hostil
    // vindo da nuvem precisam degradar para estado novo — nunca virar a tela
    // branca permanente que este provider já produziu uma vez.
    let loadedState: Partial<GameState> | null = null;
    const saved = readLocal(STORAGE_KEYS.GAME_STATE);
    const temConta = !!readLocal(STORAGE_KEYS.SAVE_ID);
    let motivoQuarentena: string | null = null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Save tem que ser um OBJETO. Array/primitivo viram `{...}` vazio e o
        // jogador perde tudo em silêncio — recusar é o comportamento certo.
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          loadedState = parsed as Partial<GameState>;
        } else {
          motivoQuarentena = 'nao-e-objeto';
          console.warn('[GameState] save ignorado: não é objeto', { type: typeof parsed });
        }
      } catch (err) {
        motivoQuarentena = 'json-ilegivel';
        console.warn('[GameState] save ilegível, começando do zero', {
          error: (err as Error)?.name,
        });
      }
    }
    let resultado: GameState | null = null;
    if (loadedState) {
      try {
        resultado = carregarSave(loadedState);
      } catch (err) {
        motivoQuarentena = 'hydrate-lancou';
        console.error('[GameState] falha ao migrar o save; caindo para estado novo', {
          error: (err as Error)?.name,
          message: (err as Error)?.message,
        });
      }
    }
    // L08-01: o texto original vai para a quarentena ANTES de o efeito de save
    // (que roda no 1º render) gravar o estado novo por cima dele.
    if (saved && motivoQuarentena) {
      quarentenarSaveLocal(saved, motivoQuarentena);
      if (temConta) cargaDegradada.current = motivoQuarentena;
    } else if (!saved && temConta) {
      cargaDegradada.current = 'game-state-ausente';
    } else if (saved && resultado && readLocal(STORAGE_KEYS.LOCAL_STALE) && temConta) {
      // L08-02: o último writeLocal(GAME_STATE) falhou — o local está atrás da nuvem.
      quarentenarSaveLocal(saved, 'local-atrasado');
      cargaDegradada.current = 'local-atrasado';
    }
    if (cargaDegradada.current) removeLocal(STORAGE_KEYS.SYNC_PENDING, { silent: true });
    return resultado ?? freshGameState();
  });

  const isFirstRender = useRef(true);
  /**
   * R-4 — quando a rajada de mutações COMEÇOU. `null` = não há POST pendente.
   * É o que impede a inanição do debounce (ver a constante abaixo).
   */
  const rajadaComecouEm = useRef<number | null>(null);
  /** Q-03 — envia JÁ o POST que ainda espera o debounce. `null` = nada pendente. */
  const enviarPendente = useRef<(() => void) | null>(null);
  // Q-03: ir para segundo plano pode matar o processo antes dos 3 s. `pause` é o do Capacitor (evento do documento).
  useEffect(() => {
    const enviar = () => enviarPendente.current?.();
    const aoMudar = () => { if (document.visibilityState === 'hidden') enviar(); };
    document.addEventListener('visibilitychange', aoMudar);
    document.addEventListener('pause', enviar);
    window.addEventListener('pagehide', enviar);
    return () => {
      document.removeEventListener('visibilitychange', aoMudar);
      document.removeEventListener('pause', enviar);
      window.removeEventListener('pagehide', enviar);
    };
  }, []);
  /**
   * R-3 — a última classe de falha já avisada ao jogador. Um 403 permanente
   * dispara a cada gesto; avisar a cada gesto vira ruído que ensina a ignorar
   * o aviso. Um aviso por classe, por sessão.
   */
  const falhaJaAvisada = useRef<string | null>(null);
  /** L08-02 — a flag LOCAL_STALE já foi gravada nesta sessão (evita regravar a cada gesto). */
  const localAtrasadoMarcado = useRef(readLocal(STORAGE_KEYS.LOCAL_STALE) != null);
  const estadoRef = useRef(gameState);
  estadoRef.current = gameState;

  // L08 — saída da carga degradada. Fora do callback do POST (R-1). Só LÊ a nuvem;
  // 'encontrado' adota (a nuvem é a fonte quando o local não é confiável), 'vazio'
  // libera o POST, 'indeterminado' mantém suspenso e tenta de novo com recuo (4 vezes).
  useEffect(() => {
    if (!cargaDegradada.current) return;
    let cancelado = false;
    let parar: (() => void) | undefined;
    const liberar = () => {
      cargaDegradada.current = null;
      localAtrasadoMarcado.current = false;
      removeLocal(STORAGE_KEYS.LOCAL_STALE, { silent: true });
    };
    // Corpo em `utils/saveReconcileRun.ts` (sob demanda: orçamento de bytes do chunk de entrada).
    void carregarReconcileRun().then(m => {
      if (cancelado) return;
      parar = m.repetirComRecuo(() => m.lerParaSairDaCargaDegradada<GameState>({
        estadoAtual: () => estadoRef.current,
        hidratar: nuvem => hidratarNuvem(nuvem as Partial<GameState>, estadoRef.current),
        aplicar: setGameState,
        liberar,
        cancelado: () => cancelado,
      }));
    });
    return () => { cancelado = true; parar?.(); };
  }, []);

  // ADR-004 (D2/D3) — RECONCILIAÇÃO POR REVISÃO. Via PRÓPRIA (R-1): o callback do POST só
  // levanta `reconciliando` (ref) e `pedidoReconciliar` (estado SEPARADO do jogo); quem lê a
  // nuvem e troca o estado é o efeito abaixo, que NÃO depende de `[gameState]`.
  // Enquanto `reconciliando`, o efeito de save grava local mas não posta (como `cargaDegradada`).
  const reconciliando = useRef(false);
  const avisoSuspensoDado = useRef(false);
  const lendoD2 = useRef(false);
  const [pedidoReconciliar, setPedidoReconciliar] = useState(0);
  const montado = useRef(true);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);

  // D-23: troca de conta (A → B) sem recarregar. Antes o autosave seguia com o `saveId` de A até a próxima abertura
  // (403 em save/entitlements/billing). Agora reconcilia na hora: suspende o POST, `reconcileSaveId` troca a identidade
  // sem subir o estado de A, e o reload traz o estado da conta B.
  useEffect(() => {
    let off = () => {};
    let vivo = true;
    void import('../utils/auth').then(({ subscribeAuthState, getCurrentEmail }) => {
      if (!vivo) return;
      off = subscribeAuthState(() => { void (async () => {
        const email = (await getCurrentEmail())?.trim().toLowerCase();
        const anterior = readLocal(STORAGE_KEYS.USER_EMAIL)?.trim().toLowerCase();
        if (!email || !anterior || email === anterior) return;
        reconciliando.current = true;
        try {
          const { reconcileSaveId } = await import('../utils/cloudSave');
          if ((await reconcileSaveId(email, estadoRef.current)).estado === 'adotado') { window.location.reload(); return; }
        } catch { /* nada foi trocado */ }
        reconciliando.current = false; // sem troca: o servidor recusa (403) o id antigo; a próxima abertura tenta de novo
      })(); });
    });
    return () => { vivo = false; off(); };
  }, []);

  // Migração "hábito do catálogo = todo dia" (§295): precisa do catálogo, que mora fora do chunk de entrada (`catalogoCarga.ts`).
  // Roda quando o índice chega (e a cada save carregado que traga hábito do catálogo); idempotente: sem mudança devolve o MESMO estado.
  const temCatalogId = (gameState.activities ?? []).some((a: { catalogId?: unknown }) => !!a.catalogId);
  useEffect(() => {
    if (!temCatalogId) return;
    let vivo = true;
    void loadCatalog().then(porId => {
      if (!vivo) return;
      setGameState(s => {
        const acts = s.activities ?? [];
        const novas = acts.map(a => migrateCatalogHabitDaily(a, porId));
        return novas.some((a, i) => a !== acts[i]) ? { ...s, activities: novas } : s;
      });
    }).catch(() => {});
    return () => { vivo = false; };
  }, [temCatalogId, gameState.activities]);

  /** 409: a revisão que o servidor informou; a leitura da reconciliação abaixo dela é réplica atrasada. */
  const revisaoDo409 = useRef<number | undefined>(undefined);
  /**
   * Lê a nuvem e aplica `decidirReconciliacao`. Devolve `true` se a decisão foi final (não precisa
   * repetir). O corpo mora em `utils/saveReconcileRun.ts`, carregado sob demanda (orçamento de bytes
   * do chunk de entrada); aqui fica só a casca com o que toca o provider.
   */
  const reconciliarComNuvem = async (motivo: MotivoReconciliacao): Promise<boolean> => {
    const { reconciliarComNuvem: roda } = await carregarReconcileRun();
    return roda<GameState>({
      motivo,
      revisaoMinima: motivo === '409' ? revisaoDo409.current : undefined,
      estadoAtual: () => estadoRef.current,
      hidratar: nuvem => hidratarNuvem(nuvem as Partial<GameState>, estadoRef.current),
      aplicar: setGameState,
      rajada: rajadaComecouEm,
      montado,
      reconciliando,
      avisoSemEspacoDado: avisoSuspensoDado,
    });
  };
  const reconciliarRef = useRef(reconciliarComNuvem);
  reconciliarRef.current = reconciliarComNuvem;

  // D3 — pedido vindo do 409. Indeterminado/ilegível: tenta de novo com recuo (máx 4), POST suspenso.
  // 🧪 Invariante das poções deixadas na masmorra (08/11/2026): estoque SEM descida viva volta para o inventário (save antigo, descida
  // apagada por qualquer caminho, outro aparelho). Idempotente: sem estoque ou com descida viva o updater devolve o MESMO estado.
  const pocoesSemDescida = !!gameState.dungeonPotions && !gameState.dungeonAway;
  useEffect(() => {
    if (pocoesSemDescida) setGameState(prev => devolverPocoes(prev));
  }, [pocoesSemDescida]);

  useEffect(() => {
    if (pedidoReconciliar === 0) return;
    let cancelado = false;
    let parar: (() => void) | undefined;
    void carregarReconcileRun().then(m => {
      if (!cancelado) parar = m.repetirComRecuo(() => reconciliarRef.current('409'));
    });
    return () => { cancelado = true; parar?.(); };
  }, [pedidoReconciliar]);

  // D2 — no boot e ao voltar de >= 5 min escondido: a MESMA leitura, só adota se a revisão da
  // nuvem for maior e não houver mudança pendente. Nunca depende de `[gameState]`.
  useEffect(() => {
    // A instalação mora em `utils/saveReconcileRun.ts` (sob demanda, orçamento de bytes).
    let desfazer: (() => void) | undefined;
    let saiu = false;
    void carregarReconcileRun().then(m => {
      if (saiu) return;
      desfazer = m.instalarLeituraD2({
        degradada: cargaDegradada,
        reconciliando,
        lendo: lendoD2,
        estadoAtual: () => estadoRef.current,
        reconciliar: motivo => reconciliarRef.current(motivo),
      });
    });
    return () => { saiu = true; desfazer?.(); };
  }, []);

  useEffect(() => {
    // FIM DE SESSÃO (`utils/sessionReset.ts`): depois de "Sair da conta" o estado
    // em memória NÃO pode regravar o save que acabou de ser apagado, nem subir.
    if (sessaoEncerrando()) return;
    // Storage cheio (`QuotaExceededError`) OU bloqueado não pode derrubar a
    // árvore do React: o jogo segue em memória e o usuário é avisado uma vez.
    if (writeLocal(STORAGE_KEYS.GAME_STATE, JSON.stringify(gameState))) {
      // Voltou a gravar: o local não está mais atrás. Com adoção pendente a flag fica até ela.
      if (!cargaDegradada.current && localAtrasadoMarcado.current) {
        localAtrasadoMarcado.current = false;
        removeLocal(STORAGE_KEYS.LOCAL_STALE, { silent: true });
      }
    } else if (!cargaDegradada.current && !localAtrasadoMarcado.current) {
      // L08-02: a nuvem pode ficar à frente do aparelho; o próximo boot lê a nuvem antes de postar.
      localAtrasadoMarcado.current = writeLocal(STORAGE_KEYS.LOCAL_STALE, '1', { silent: true });
    }

    // Skip cloud backup on first render (initial load from localStorage)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // DEMO LOCAL (`utils/demoMode.ts`): salva SÓ no aparelho. Sem POST, sem
    // `saveId` gerado e sem perfil publicado — a demo não tem conta nem nuvem.
    if (isDemoMode(gameState)) return;

    // L08: carga degradada = grava local, não posta nem marca pendência (o logout
    // também posta o local se houver pendência). O efeito de mount libera.
    if (cargaDegradada.current) return;

    // Há mudança que a nuvem ainda não confirmou (o logout lê isto para tentar enviar antes de apagar).
    const versaoDaMudanca = marcarMudancaPendente();

    // Generate save ID on first use
    let saveId = readLocal(STORAGE_KEYS.SAVE_ID);
    if (!saveId) {
      saveId = newUuid();
      // Sem storage, o id vive só nesta sessão: o cloud save ainda acontece,
      // mas na próxima abertura o id é outro. Melhor que não salvar nada.
      writeLocal(STORAGE_KEYS.SAVE_ID, saveId);
    }

    // R-4 — INVARIANTE CONTRA INANIÇÃO DO DEBOUNCE.
    //
    // O `clearTimeout` do retorno faz deste um debounce de CAUDA: ele reinicia
    // a cada mutação. A propriedade que ninguém tinha escrito é que um fluxo
    // SUSTENTADO de mutações a menos de 3 s de distância **nunca dispara o
    // POST** — o save fica só em memória e no localStorage, e a nuvem para de
    // receber em silêncio, indefinidamente, enquanto o fluxo durar.
    //
    // Hoje isso não acontece, mas por ACIDENTE: o único gesto com cadência de
    // ~2 s é o carinho, e ele tem teto de 2 concessões por dia
    // (`careRules.ts`). No dia em que esse teto mudar — é discussão viva de
    // produto — o cloud save para de disparar sem ninguém ver.
    //
    // O teto de espera fecha isso por DESENHO: por mais que a rajada continue,
    // o POST sai no máximo `CLOUD_SAVE_MAX_WAIT_MS` depois da PRIMEIRA mutação
    // pendente. E o amortecedor continua inteiro — a rajada curta ainda
    // colapsa num POST só, que é o que impede a densidade de gesto de virar
    // densidade de escrita.
    if (rajadaComecouEm.current === null) rajadaComecouEm.current = Date.now();
    const esperando = Date.now() - rajadaComecouEm.current;
    const espera = Math.max(0, Math.min(CLOUD_SAVE_DEBOUNCE_MS, CLOUD_SAVE_MAX_WAIT_MS - esperando));

    // ADR-004: reconciliando = grava local, não posta. O timer se REARMA em vez de largar a
    // mudança (se a reconciliação terminar sem trocar o estado, nada mais reagendaria o POST).
    let timer: ReturnType<typeof setTimeout>;
    const disparar = () => {
      if (reconciliando.current && !sessaoEncerrando() && !cargaDegradada.current) {
        timer = setTimeout(disparar, 5000);
        return;
      }
      rajadaComecouEm.current = null;
      enviarPendente.current = null;
      if (sessaoEncerrando()) return;
      if (cargaDegradada.current) return;
      // R-3 — o retorno é LIDO. Antes este `false` era jogado fora: o servidor
      // podia recusar o dia inteiro e a única pista era um `console.warn`.
      //
      // ⚠️ R-1 — NADA neste callback pode chamar `setGameState`. Este efeito
      // depende de `[gameState]`; tocar o estado aqui reiniciaria o debounce e
      // reagendaria o POST que acabou de falhar, e **cada gesto do jogador
      // aceleraria o ciclo**. Vale em especial para o 409 que a fatia 1 vai
      // introduzir: a reconciliação de conflito precisa de uma via própria,
      // fora deste efeito. Avisar por `toast` é seguro (não é estado do jogo).
      void cloudSaveComRetry(saveId!, gameState).then(resultado => {
        if (resultado.ok) { falhaJaAvisada.current = null; marcarSincronizado(versaoDaMudanca); publicarPerfil();
          // L03-01: presente creditado só é confirmado ao servidor (ack) depois que o crédito está NA NUVEM. Não toca o estado (R-1).
          if ((readLocal(STORAGE_KEYS.GIFTS_CREDITED) ?? '').includes('"aPartirDaVersao"')) void import('../utils/giftsCredited').then(m => m.confirmarAteVersao(versaoDaMudanca)).catch(() => {});
          // Pesquisa da Vesca: só confirma se a poção está no estado que ACABOU de subir (o `gameState` deste POST).
          if (readLocal(STORAGE_KEYS.SURVEY_ACK_PENDENTE) && gameState.grants?.[SURVEY_GRANT]) void import('../utils/surveyAck').then(m => m.confirmarSurveyAck()).catch(() => {});
          return; }
        // 410: a conta foi excluída. Não é aviso — é parada: limpa, desloga e
        // volta ao portão (não toca em `setGameState`, R-1 respeitado).
        if (resultado.kind === 'deleted') { void reagirContaExcluida(); return; }
        // 409 (ADR-004): outro aparelho escreveu antes. Via PRÓPRIA — só levanta o ref e um
        // contador SEPARADO do jogo; a leitura e a troca de estado moram no efeito de reconciliação.
        if (resultado.kind === 'conflict') {
          if (resultado.revision !== undefined) revisaoDo409.current = Math.max(revisaoDo409.current ?? 0, resultado.revision);
          if (!reconciliando.current) {
            reconciliando.current = true;
            setPedidoReconciliar(n => n + 1);
          }
          return;
        }
        // Q-01: regressão recusada pelo servidor → oferece restaurar a nuvem (modal em App). 1x por sessão; pendência em módulo, não estado (R-1).
        if (resultado.kind === 'regression') {
          if (!isDemoMode(gameState) && falhaJaAvisada.current !== 'regression') {
            falhaJaAvisada.current = 'regression';
            avisarRegressao();
          }
          return;
        }
        if (!resultado.avisaJogador || isDemoMode(gameState)) return;
        if (falhaJaAvisada.current === resultado.kind) return;
        falhaJaAvisada.current = resultado.kind;
        const pt = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR';
        toast.warning(cloudSaveWarning(resultado.kind, pt), { duration: 10000 });
      });
      // O perfil público só vai para a nuvem com os recursos sociais LIGADOS.
      // Sem este gate, quem nunca ativou o PvP tinha nome, pet e atributos
      // publicados no diretório assim mesmo — `pvpEnabled: false` no corpo não
      // impede a publicação, só descreve o estado.
      //
      // E só DEPOIS do save confirmado (QA rodada 2, segurança §1.3 / dados
      // §0): em paralelo, o `pushProfile` regravava `profile:`/`pid:` no mesmo
      // tick em que o save tomava 410 — o diretório público renascia 3 s
      // depois da exclusão. Save recusado = perfil não sobe.
      function publicarPerfil() {
      if (!gameState.pvpEnabled) return;
      // H13: sem interruptor, o que segura a publicação é o Vínculo. Abaixo do
      // o nível mínimo do PvP (hoje 1, `GATES.pvp`) o servidor recusaria de qualquer jeito — não vale mandar nome e
      // pet de quem ainda não está no Torneio nem gastar a leitura do save.
      if (!meetsPvpBond(gameState.totalXP ?? 0)) return;
      pushProfile({
        id: saveId!,
        // O nome vai para o ranking da COMUNIDADE, onde outros jogadores leem.
        // O padrão precisa do par EN/PT como todo texto de UI: em inglês,
        // "Anônimo" aparecia para quem nunca escolheu português.
        name: readLocal(STORAGE_KEYS.USER_NAME)
          || (resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR' ? 'Anônimo' : 'Anonymous'),
        // É o nome ESCOLHIDO que vai para o diretório público, com o nome
        // sugerido como padrão de quem nunca batizou nada.
        petName: soulmonDisplayName(gameState.soulmonMeta),
        stage: gameState.evolutionStage,
        // Foto e moldura (só IDs de listas fechadas; `null` limpa no servidor).
        avatarId: sanitizeAvatarId(gameState.avatarId),
        frameId: sanitizeEquippedFrame(gameState.equippedFrame),
        // Linha de arte (D-60): é por ela que o oponente é desenhado com a arte DELE. `null` limpa no servidor.
        artLine: spriteLineOf(gameState) ?? null,
        // O elemento do SPRITE (inicial → o do inicial; senão o dominante do oráculo): o mesmo `petElementOf` do combate local.
        element: petElementOf(gameState) ?? null,
        // Sprite próprio gerado (quando existe): permite mostrar o Soulmon real do jogador no Torneio, Biblioteca e Bosque.
        spriteUrl: (() => {
          if (isCorvo(gameState)) return null;
          const lib = spriteVisorOf(normalizeSpriteLibrary(gameState.spriteLibrary), gameState.formasAlt, gameState.formaAltEquipada);
          const rawUrl = spriteDoPerfilUrl(lib, gameState.evolutionStage, gameState.unlockedEvolutions); // última arte alcançada, nunca a 1ª do acervo
          if (!rawUrl) return null;
          const m = /(?:^https?:\/\/[^/]+)?(\/api\/sprite-image\?k=[0-9a-f]{32})$/i.exec(rawUrl.trim());
          return m ? m[1] : rawUrl;
        })(),
        unlockedStages: gameState.unlockedEvolutions,
        pvpEnabled: !!gameState.pvpEnabled,
        // Sempre enviado (inclusive `false`): é assim que o servidor RETIRA ou
        // devolve o registro público na hora da troca (TORC-5).
        publicHidden: gameState.hideFromPublicList === true,
        attrs: { power: gameState.powerPoints, harmony: gameState.harmonyPoints, benevolence: gameState.benevolencePoints },
        tasksDone: gameState.completedTasks?.length ?? 0,
        // Nome do especial (aditivo): só vai quando a pessoa já mexeu nele (`''` = voltar ao padrão); ausente = o servidor herda.
        ...(gameState.especialNome !== undefined ? { especialNome: gameState.especialNome } : {}),
      }).then(resposta => {
        // O servidor decide o nome do especial (filtro e troca semanal): o save local passa a refletir a resposta.
        // `setGameState` só roda quando algo difere, então não reagenda o envio em loop.
        if (resposta && typeof resposta.especialNome === 'string') {
          const nome = resposta.especialNome;
          const em = typeof resposta.especialNomeAt === 'number' ? resposta.especialNomeAt : undefined;
          if (nome !== (gameState.especialNome ?? '') || em !== gameState.especialNomeAt) {
            setGameState(prev => (prev.especialNome === nome && prev.especialNomeAt === em ? prev : { ...prev, especialNome: nome, especialNomeAt: em }));
          }
          if (resposta.especialNomeRejected || resposta.especialNomeLimit) {
            const pt = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR';
            toast.warning(resposta.especialNomeRejected
              ? (pt ? 'Esse nome de especial não pôde ser usado. O nome anterior continua; tente outro.' : 'That special name could not be used. Your previous name stays; try another.')
              : (pt ? 'O nome do especial só muda uma vez por semana.' : 'The special name can only change once a week.'));
          }
        }
        // ── H13 (02/10/2026): a recusa NÃO desliga mais nada nem avisa ────────
        // Sem interruptor, `pvpEnabled` é sempre `true` e "ligar" não é um gesto
        // da pessoa — então não há o que desfazer nem o que avisar aqui (o aviso
        // dizia "o PvP não foi ligado" a quem nunca pediu nada). A recusa só
        // acontece quando o XP local já cruzou o nível 5 mas o save na NUVEM
        // ainda está atrás; o próximo cloud save reenvia o perfil e o servidor
        // aceita. Quem explica ao jogador o que falta é o Torneio
        // (`TournamentPage`, aba Desafiar), que lê o mesmo `totalXP`.
        // Nenhum `setGameState` aqui: nada reagenda o efeito (nota R-1).
        void resposta;
      }).catch(() => {});
      }
    };
    timer = setTimeout(disparar, espera);
    enviarPendente.current = () => { clearTimeout(timer); disparar(); };
    return () => { clearTimeout(timer); enviarPendente.current = null; };
  }, [gameState]);

  // `applySpritePose` (utils/spritePose.ts, único dono de escrita) escreve por aqui.
  useEffect(() => registerSpritePoseWriter(patch =>
    setGameState(prev => ({ ...prev, spritePose: mergeSpritePose(prev.spritePose, patch) })),
  ), []);
  // Leitura da pose atual (o chat alterna `flipX` a partir dela). Ref = sem re-registro a cada render.
  const spritePoseRef = useRef<unknown>(gameState.spritePose);
  spritePoseRef.current = gameState.spritePose;
  useEffect(() => registerSpritePoseReader(() => spritePoseRef.current), []);

  const value = useMemo(() => ({ gameState, setGameState }), [gameState]);

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState() {
  const ctx = useContext(GameStateContext);
  if (!ctx) throw new Error('useGameState must be used within GameStateProvider');
  return ctx;
}

/**
 * Como `useGameState`, mas devolve `null` fora do provider em vez de lançar. Para o que lê o estado só
 * para MELHORAR (o level da Arena) e precisa abrir também sem save (testes, demo): sem provider, o chamador
 * cai no estágio.
 */
export function useGameStateOptional() {
  return useContext(GameStateContext);
}
