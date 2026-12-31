import { isDesktopStore } from './utils/desktopStore';
import { aoDescerDeForma, capturarForma, trocarFormaCompleta } from './utils/formaSnapshot';
import { useState, useEffect, useCallback, useMemo, useRef, useId, useSyncExternalStore, lazy, Suspense, Fragment } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './components/ui/Icon';
import { lazyOverlay } from './utils/lazyOverlay';
import { syncModalFlag, watchModalLayer } from './utils/modalLayer';
import { ScreenSkeleton } from './components/ui/ScreenSkeleton';
import { OfflineSeal } from './components/ui/OfflineSeal';
import { toast } from 'sonner';
import { BitsAmount } from './components/ui/BitsAmount';
import { useProgressTracking } from './hooks/useProgressTracking';
import { useCareSystem } from './hooks/useCareSystem';
import { useDailyReset } from './hooks/useDailyReset';
import {
  track, flush as flushTelemetry, installTelemetryAutoFlush,
  setTelemetryTier, trackDayClosed, telemetryDayKey, trackSoundOff, limparOrigemDaUrl,
  TELEMETRY_UNLOCK_REASON, TELEMETRY_PURCHASE_REASON, TELEMETRY_ACTIVITY_KIND, TELEMETRY_CREATE_PATH,
  unlockReasonCode, TELEMETRY_BAD_DAY,
  openSourceFromUrl, afterBadDayGapBucket, trackRetentionOnOpen,
} from './utils/telemetry';
import { CornerLink } from './components/nav/CornerLink';
import { TopStatusBar, TopStatusBarContext, type TopStatusBarData } from './components/nav/TopStatusBar';
import { MissionsLink } from './components/nav/MissionsLink';
import { AvisosLink } from './components/nav/AvisosLink';
import { MailLink } from './components/nav/MailLink';
import { visibleBackground } from './utils/backgrounds';
import { needsWelcomeTour, needsMapTutorial } from './utils/welcomeTourGate';
import { buildingsUnlockedBetween } from './utils/buildingIntro';
import { markAreaIntroSeen, pendingAreaIntro } from './utils/areaIntro';
import { questMarks, questMarkLabel } from './utils/questMarks';
import { markMindGameTutorial } from './utils/mente/mindTutorials';
import { applyFeat, emitFeat, subscribeFeats } from './utils/feats';
import { bumpDaily, bumpDailyIn, claimDaily, claimFirst, dailyForDay, dailyMissionsMark, firstTimesMark, markFirst, markFirstForEvent, type DailyEvent } from './utils/dailyMissions';
import { lotCoins, lotMissionMarks } from './utils/lotMarks';
import { buildingMarks, claimBuildingQuest, stockOf } from './utils/buildingQuests';
import { applyForgeGrant, applyBuildingEntry } from './utils/forgeActions';
import { applyHungerPenalty } from './utils/hungerPenalty';
import { setEnergy, setSleeping, tickEnergy, tickTime, settleEnergy, hungerAt, hungerTierAt, hungryFrom, starvingSince, maxEnergyOf, HUNGER_PREMIUM_REFUSE_AT, paidArrivalVitals } from './utils/hunger';
import { availableCheckIn, checkInWindows, claimCheckIn, CHECKIN_REWARDS, CHECKINS_ENABLED, MORNING_COMMITMENT_ENABLED } from './utils/checkIns';
import { useEnergyStatus } from './hooks/useEnergyStatus';
import { useDungeonReturn } from './hooks/useDungeonReturn';
import { parseAnnounced, serializeAnnounced, mailPopupToShow, markMessengerIntroSeen } from './utils/mensageiro';
import { useMailbox } from './hooks/useMailbox';
import { applyJourneyGrants, keysCreditedOn } from './utils/focusBoard';
import { COACH_SAPO_GRILO } from './utils/dayMarks';
import type { JourneyGrants } from './utils/focusJourney';
import { hasFocusKeyOrLegacy, grantFocusKey, focusSessionStamp, hasDungeonKey, grantDungeonKey, dungeonKeyExpired, dungeonKeyExpiresAt } from './utils/focusKey';
import { grantRefugioEnergy, refugioEnergyTaken } from './utils/refugio/energia';
import { focusDescentRefusal, isFocusDescent, pauseFocusDescent, resumeFocusDescent, startFocusDescent } from './utils/focusDescent';
import { assinarTelaMasmorra, telaMasmorraAberta } from './utils/dungeonScreenOpen';
import { applyFocusLoot, rollFocusLoot, rollPlanLoot, type FocusLootRequest } from './utils/focusExpedition';
import type { BuildingId } from './utils/gates';
import { AreaTopBar } from './components/nav/AreaTopBar';
import { ProfileAvatarButton } from './components/perfil/ProfileAvatarButton';
import { readyFor, telaLivre, type PresentationId } from './utils/presentationQueue';
import { markCoachSeen, marcarSeTutorial, marcarTutorialNestaAbertura } from './utils/coachSeen';
import { FORMA_COACH_KEY, POCAO_COACH_KEY, formaParaEnsinar, pocaoParaEnsinar, type FormaParaEnsinar } from './utils/vescaCoach';
import { HOME_COACH_KEY, SKIN_COACH_KEY, ensureMeetTask, homeCoachEvent, homeCoachNext, isMeetTask, meetTask, shouldStartHomeCoach, shouldStartSkinCoach, startHomeCoach, type HomeCoachEvent, type HomeCoachState } from './utils/homeCoach';
import { evolutionStatsDelta, type EvoStatsDelta } from './utils/evolutionStatsDelta';
import {
  type ViewType, type AreaId, buildingDestination, buildingLot, areaOf, menuPageOf, viewBack, areaView, areaLabel, menuPageLabel,
} from './navigation';
import { registerAndroidBack } from './utils/androidBack';
import { closeTopBackLayer } from './utils/backStack';
import { useDestinoDaNotificacao } from './hooks/useDestinoDaNotificacao';
import { useDesktopNav } from './hooks/useDesktopNav';
import { useModalDepth } from './utils/modalDepth';
import { OPEN_FRAME_SHOP_EVENT } from './utils/frameShopNav';
import { GO_TO_BUILDING_EVENT, requestGoToBuilding } from './utils/blockedAction';
import { CompanionHUD } from './components/CompanionHUD';
import { HomeHud } from './components/pixel/HomeHud';
import { DailyRituals } from './components/DailyRituals';
import { CATEGORY_ICONS } from './types/category-icons';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Toaster } from './components/ui/sonner';
const FirstTaskCompletedPopup = lazy(() => import('./components/FirstTaskCompletedPopup').then(m => ({ default: m.FirstTaskCompletedPopup })));
import { useSpriteGeneration, libraryOf, POCAO_TIMEOUT_MS } from './hooks/useSpriteGeneration';
import { emptyIncubation, incubationFor, incubationReady } from './utils/spriteTrigger';
import { relatarFalhaGeracao, limparFalhaGeracao } from './utils/genFailReport';
import { activeCrystal, cristalPodeTentar, registrarFalhaCristal, deveRelatarFalhaCristal, crystalPhase, crystalSpriteKey, precisaRookieGratis, semArteNovaDoCristal, startCrystalFrozen, type CrystalPhase } from './utils/evolutionCrystal';
import { baseFormOfKey, chaveDaFormaEquipada, elementoDaForma, equiparFormaAlt, mapaDeSpritesProprios, registrarFormaAoEvoluir, spriteVisorOf } from './utils/formasAlternativas';
import { equiparFormaAltEstado, trocarFormaEstado } from './utils/formaEquip';
import { spriteText } from './utils/spriteCopy';
import { UNLOCK_NEEDED_EVENT } from './utils/unlockEvent';
import { useRegenAparencia } from './hooks/useRegenAparencia';
import { urlDaFormaAnterior } from './utils/referenciaVisual';
import { useReviewWatcher } from './hooks/useReviewWatcher';
import { isReviewableSpriteUrl, type ReviewReport, type ReviewSnapshot } from './utils/reviewSoulmon';
import type { ReviewRowState } from './components/ReviewSoulmonRow';
// O aviso de conclusão da revisão só monta quando há resultado: chunk lazy, fora do caminho do boot (REGISTRO §499).
const ReviewResultModal = lazy(() => import('./components/ReviewSoulmonRow').then(m => ({ default: m.ReviewResultFromReport })));
import { emptySpriteLibrary, revertVisor, displaySprite, isNewbornLibrary, isAccountCapped, isFormCapped, markTuneSeen, recordSprite, canManualRetry, type SpriteLibrary } from './utils/spriteLibrary';
import { PLACEHOLDER_ART } from './utils/placeholderArt';
import { getSpriteForStage, isStarterId, migrateEggType, setOwnSprites, STARTER_IDS, STARTER_NAMES } from './utils/sprites';
import { setPetSizeSeed, sizeSeedOf } from './utils/spriteScale';
import { sanitizeAvatarId } from './utils/avatar';
import { ContentModals } from './components/ContentModals';
// Sem UI (só agenda lembretes/push): chunk lazy, fora do caminho do boot (REGISTRO §499).
const NotificationManager = lazy(() => import('./components/NotificationManager').then(m => ({ default: m.NotificationManager })));
import { crossingsTouchMap, missionMark, strollLineState, claimStroll } from './utils/travessiasSave';
import { strollHomeTask, isStrollTaskId } from './utils/strollHomeTask';
import { clearLegacy, loadLegacyEntries, mergeEntries, type CadernoEntry } from './utils/cadernoSave';
import { carregarHomeSkin, carregarServidor } from './utils/homeSkinCarga';
import { servidorDaSkin } from './servidores';
import { HOME_SKINS_ATIVAS, applyHomeSkinBuy, applyHomeSkinEquip, homeSkinAplicada, homeSkinBuyRefusal, homeSkinsDoJogador } from './utils/homeSkin';
import type { HomeSkinsPanel } from './components/mercado/SkinShelf';
import { sanitizeEquippedFrame } from './utils/frames';
import { CROSSINGS_EMPTY, HOME_REGION, type CrossingsState } from './types/travessias';
import { IntroScreen } from './components/IntroScreen';
import { LoadingComDicas, SeguraMinimo } from './components/loading/LoadingComDicas';
import { CATEGORY_ATTRIBUTES, type ActivityCategory, XP_THRESHOLDS } from './types/attributes';
import { type CareEvent } from './components/CareSystem';
import { FORM_REQUIREMENTS, getStageLevel, canSelectWeekdays, getMaxEnergyForStage } from './types/progression';
import { gaugeFull, pontosAoMudarDeEstagio, gaugeContribution, gaugeGoalFor } from './utils/evolutionGauge';
import { addBonusTask, bonusActivityIdsOf, bonusTaskGaugeBonus, isBonusActivity } from './utils/bonusTask';
import { monthlyRetro, needsMonthlyRetro } from './utils/monthlyRetro';
import { weeklyBonusActivityToday, weeklyRetro, needsWeeklyRetro, makeWeeklyBonus, recordWeekStage, evolvedLastWeek, mondayOf } from './utils/weeklyRetro';
import { glitchtamaDiasRestantes, glitchtamaExpiraEm, glitchtamaBuffAtivo } from './utils/glitchtamaBuff';
import { type Language, useTranslation, resolveLanguage, setTxLanguage, tx, txEn } from './utils/i18n';
import { trocarIdiomaExtra } from './utils/i18nLoader';
import { TelasPorIdioma, useVersaoIdioma } from './utils/idiomaVivo';
import { idiomaEfetivo } from './utils/idiomas';
import { App as CapApp } from '@capacitor/app';
import { SoulmonWidget, widgetOwnSpriteUrl, widgetPetName, widgetPetLine, widgetGroveStage, widgetNextTask, widgetDayEndsAt, widgetBgId, widgetTaskList, widgetAgendaList, widgetAgendaDay, widgetListaList, widgetVoiceJson, WIDGET_PLAN_DAY_URL, WIDGET_LIST_URL, readWidgetEvents, ackWidgetEvents } from './plugins/SoulmonWidgetPlugin';
import { applyWidgetEvents, sanitizeApplied, sanitizeWidgetEvents, type WidgetDrainResult } from './utils/widgetEvents';
import { unlockedAchievements, unlockedLevelKeys, achievementLevels, achievementOfKey, achievementPointsTotal, achievementProgress, acertarConquistas, pontosDaConta, contarEvolucao, ACHIEVEMENT_LABELS } from './utils/achievements';
import { goldenDiasRestantes, goldenBuffAtivo, goldenExpiraEm, converterDouradoEmComum } from './utils/goldenGlitchtama';
import { useGameState, getMaxHPForStage, type GameState, type Activity, type Task, type Step } from './contexts/GameStateContext';
import { STORAGE_KEYS } from './utils/storageKeys';
import { buyGlitchtama, glitchtamaBuyRefusal, glitchtamaBuysLeft, type GlitchtamaBuyRefusal } from './utils/glitchtamaTeste';
import { canAskReview, isFirstDayComplete, isSecondDayFirstTask, isStageUp, markAccepted, markAsked, markDay2, parsePlayReview, REVIEW_MIN_VISIBLE_MS } from './utils/playReview';
import { stageLevelIndex as playReviewLevelIndex } from './utils/evolutionForecast';
import { SoulmonReview } from './plugins/SoulmonReviewPlugin';
const PlayReviewModal = lazy(() => import('./components/PlayReviewModal').then(m => ({ default: m.PlayReviewModal })));
import { AppUpdateGate } from './components/AppUpdateGate';
const CloudRegressionPrompt = lazy(() => import('./components/CloudRegressionPrompt').then(m => ({ default: m.CloudRegressionPrompt })));
import { CLOUD_REGRESSION_EVENT, regressaoPendente } from './utils/cloudRegression';
import { buildEvoRecap, parseEvoRecapSnapshot, serializeEvoRecapSnapshot, type EvoRecap } from './utils/evoRecap';
import { parseRitualOpen, serializeRitualOpen } from './utils/atividadesLista';
import { isDemoMode, demoRefusalText, isDemoBlockedView, setDemoNetworkOff } from './utils/demoMode';
import { isEmbedMode } from './utils/embedMode';
import { buildDemoPatch, leaveDemo, keepDemoVitalsFull, localizeDemoActivities } from './utils/demoStart';
import { newUuid } from './utils/uuid';
import type { StarterId } from './utils/sprites';
import { petElementOf, petBaseOf } from './utils/starterElements';
import { carregarDescritoresElemento, aoCarregarDescritores, descritoresCarregados } from './utils/elementoDescritoresStore';
import { elementoParaGerar, formasDasPocoes, pocoesDoEstado, registrarElementoDoEstagio, stagesComElemento } from './utils/elementoCombinado';
import { identityKey, perfilEhDoPet, type PerfilDoPet } from './utils/soulProfile/identity';
import {
  readFlag, readFlagOr, readFlagState, readJson, readLocal, readNumber, removeLocal, writeFlag, writeJson, writeLocal,
} from './utils/safeStorage';
import { initialNotificationsEnabled, readSystemNotificationPermission } from './utils/notificationDefault';
import { hashString, creatureFormId, ELEMENT_INFO } from './utils/oracle/base';
import type { OracleInput, OracleResult, ElementId } from './utils/oracle';
import type { Manifestacao } from './utils/soulProfile/ficha/manifestacaoSave';
import { skillsTemFamilia, fichaStageOf, stageSkillsFor } from './utils/soulProfile/ficha/stageSkillsFor';
import { hexOverrides } from './utils/hexsmith';
import type { FichaStage } from './utils/soulProfile/ficha/types';
import { comNomeDoEspecial } from './utils/soulProfile/ficha/especialNome';
import { definirEspecialDoJogador } from './utils/especialDoJogador';
import { registrarEstagio, completarEstagios, ESTAGIOS_COM_JANELA } from './utils/fichaJornada';
import { COMPANHEIRO_INVOCADO, aplicarEvocacao, migrarEvocacao } from './utils/companheiroInvocado';
import { applyDecorEquip, type SlotId } from './utils/petStage';

// Identidades estáveis: CompanionHUD é memo() e um `?? {}` inline cria um
// objeto novo a cada render, anulando a memoização (footgun conhecido).
/** Teto do log de conclusões de atividade — registro de ritmo, não arquivo.
 *  A leitura do ritmo olha 14 dias; 90 entradas cobrem isso com folga sem
 *  inchar o save (localStorage e nuvem). */
const EMPTY_ARVORES: BosqueArvores = {};
const EMPTY_DECOR: Partial<Record<SlotId, string>> = {};
const EMPTY_TROPHIES: Array<{ season: string; place: 1 | 2 | 3 }> = [];
import { applyLateralSwitch } from './utils/trocaLateral';
import { demoEvolucaoAtiva } from './utils/demoEvolucao';
import { getNextEvolution, activitiesForWeekDay, dailyGoalFor, heartGoalFor, degeneratedPerfectDays, degeneratedEvolutionPoints, registeredForDay, tasksToAvoidHeartLoss, applyRedemption, podeEvoluirDepoisDaQueda, completeDayReached, deveCelebrarDiaCompleto, settlePendingRollover } from './utils/dailyReset';
import {
  feedFood, rubHeal, rubRefusal,
  FOOD_LIMIT_PER_HOUR,
} from './utils/careRules';
import { feedTimesFor, rubHealFor } from './utils/careCaps';
import { applyRub, applyFeed, rubDecision } from './utils/careUpdaters';
/** O aviso sai com o chunk dele (bytes de entrada); sem rede, o item vale igual e só o aviso não aparece. */
const avisarGanhoDoItem = (...args: Parameters<typeof import('./components/avisarGanhoDoItem').avisarGanhoDoItem>) =>
  void import('./components/avisarGanhoDoItem').then(m => m.avisarGanhoDoItem(...args)).catch(() => {});
import { applySpecialItem, specialRefusal, chipsUsedThisStage, CHIPS_PER_STAGE, reduceChipsUsedThisStage, REDUCE_CHIPS_PER_STAGE } from './utils/specialItemUse';
import { playerDayKey, playerDayIso, dayKeyToIso } from './utils/playerDay';
import { shouldShowGroveColheitaConvite, lerGroveColheitaConvite, marcarGroveColheitaConvite } from './utils/groveColheitaConvite';
import { conviteDoLugar, entregarAchado, lugarAConvidar, lugarVisitado, lugaresAbertos, LUGARES, type LugarId } from './utils/lugares';
import { fetchServerConfig } from './utils/serverConfig';
import { WEEKEND_DAYS, WEEKEND_INVITE_GRANT, shouldShowWeekendInvite } from './utils/weekendInvite';
import { REVIEW_EMPTY } from './utils/mente/revisao';
import { shouldInviteRefuge, markRefugeShown, dismissRefugeInvite, acceptRefugeInvite } from './utils/refugio/convite';
import { MEAL_KIND_CODE, MEAL_KEYS, markMealDone, openInvite, pickMicroAction, skipMeal } from './utils/mealRhythm';
import type { MealInviteKind } from './utils/mealRhythm';
import { awardBondXP, awardStepXP, bondLevelFor, unclaimedBondRewards, applyBondRewards } from './utils/bond';
import { levelUpPending, levelUpBaseline, applyLevelUpCelebrated, levelUpToChain } from './utils/levelUp';
import { talentOf } from './utils/talents';
import { soulLevel, soulLevelLine, soulCombatant, nextStatFloor } from './utils/soulXP';
import { ROGUE_PER_FLOOR, type RogueRun } from './utils/rogueDungeonSave';
import { applyPoopDrain, cleanPoop, pendingPoopEvent, POOP_DRAIN_PERIOD_MS, remainingDrainToday } from './utils/poopDrain';
import { isMuted, setMuted, playTaskComplete, playFeed, playEvolve, playDegenerate, playSleep, playCompra, playErro } from './utils/sounds';
import { prepararSonsInterface } from './utils/sonsInterfaceCarga';
import { ouvirBotaoBloqueado } from './utils/somBotaoBloqueado';
import { pausarTrilha, retomarTrilha } from './utils/trilha';
import { entrarNaSuperficie } from './utils/musica';
import { showNotification } from './utils/notifications';
import {
  decidePermissionAction, platformForPermission, readPlatformPermission,
  requestPlatformPermission, openSystemNotificationSettings, settingsGuidance,
} from './utils/notificationPermission';
// `CHIP_BOOST`/`HEART_HEAL` saíram daqui de propósito: os números do uso de item
// especial agora são lidos uma vez só, dentro de `utils/specialItemUse.ts`.
import { ALL_SHOP_ITEMS, SPECIAL_ITEMS, HEART_ITEM_EMOJI, GLITCHTAMA_EMOJI } from './utils/shop';
import { getDungeonBest, rollDungeonHeartDrop } from './utils/dungeonBase';
import { heartDropBonus, rollPetPassive, getPassive } from './utils/passives';
import { recordMood, moodFor, moodSummary, type MoodValue } from './utils/mood';
import { computeCarePattern, resolveBranch, careHistory } from './utils/carePattern';
import { evolutionTarget } from './utils/evolutionTarget';
import { getMissionProgress, isShopItemUnlocked, completedMissionIds, claimMission, isMissionComplete } from './utils/missions';
// Fora do chunk de entrada: só rodam num efeito, depois do primeiro paint.
const resgatarPresentes = (...a: Parameters<typeof import('./utils/community').resgatarPresentes>) => import('./utils/community').then(m => m.resgatarPresentes(...a));
const getPendingTrophies = (...a: Parameters<typeof import('./utils/community').getPendingTrophies>) => import('./utils/community').then(m => m.getPendingTrophies(...a));
import {
  PREMADE_CHARACTERS, getDemoCreatureStages, canCreateActivity, activityCapFor,
  REROLL_COST_CREDITS,
  type CreditPack, type AccountTier,
} from './utils/monetization';
import { fitHabitCreates, habitCapPartialText, habitOverRecommended } from './utils/habitCreate';
import { focusCheckTarget, focusTasksFor } from './utils/focusOrigin';
import type { Ice } from './utils/iceScore';
import { contaCotaDeHabitos } from './utils/atividadesLista';
import { applyShopBuy, shopBuyRefusal, shopItemPriced } from './utils/shopBuy';
import { applyFrameBuy, frameBuyRefusal } from './utils/frameBuy';
import { soulmonDisplayName, notificationPetName, ravenName } from './utils/petName';
const CuidadoModal = lazy(() => import('./components/CuidadoModal').then(m => ({ default: m.CuidadoModal })));
import { concluirSpecial, criarSpecials, cuidadoNome, deveAbrirCuidado, marcarCuidadoVisto, mostraCheckboxMudo, silenciarCuidado, type CuidadoKind } from './utils/cuidado';
import { rolledRareCheer, setPetVoiceArchetype, dayVoice, type PetVoiceKind, type PetVoiceDayState } from './utils/petVoice';
import { soulmonCharacterFor, loadBigFive, type SoulmonCharacter, type TraitPoints } from './utils/soulmonCharacter';
import {
  emptyFirstDay, markGesture, shouldShowFirstDay, type FirstDayGesture,
} from './utils/firstDay';
import { marcaAvisoTermos, precisaAvisarTermos, qualDocMudou } from './utils/termsNotice';
import { PRIVACY_VERSION, TERMS_VERSION, buildConsentRecord } from './utils/consent';
import { useGroveWatch } from './hooks/useGroveWatch';
import { usePresentationQueue } from './hooks/usePresentationQueue';
import { useOcioso } from './hooks/useOcioso';
import { useOfertaPendente } from './hooks/useOfertaPendente';
import { nightmareGateOpen, nightmareRetryInMs, dreamMode, standaloneDreamPending } from './utils/nightmareWake';
import { dayWakePending as dayWakePendingFor, didCompleteToday, isBlockedUntilWake, wakeWarning, wakesByCompletion } from './utils/dayWake';
import { PresentationSlot, PRESENTATION_COM_LOADING_TIMEOUT_MS } from './components/PresentationSlot';
import { NoticeToast, TaskAutoTag, TaskCreatedToast, parseNoticeSeen, pickNoticeKey, recordNoticeShown, type NoticeToastKey } from './components/NoticeToast';
import { escolherBalao, dispensar, balaoDouradoText, balaoDouradoAria, BALAO_DOURADO_VISIVEL_MS, type BalaoTipo } from './utils/balaoDourado';
import { useBalaoDouradoIgnorado } from './hooks/useBalaoDouradoIgnorado';
import { useGroveEstado, bosqueDefendivel } from './hooks/useGroveAtaque';
import { useDicaDourada, useDicaVistas } from './hooks/useBalaoDica';
import { dicasPresentes, escolherDica, dicaTexto, dicaAria, ehDicaDourada, DICA_DESTINO, type DicaDouradaTipo } from './utils/balaoDica';
import { atividadesParaAutoCheck, registrarAuto, progressoDePassos, recursoDaAtividade, type AutoRecurso } from './utils/tarefaLink';
import {
  acknowledgeGroveMilestone, grantGroveScenes, grantGuildScenes, groveAvisoFor, groveStageAt, formatDayLabel,
  CEREMONY_MIN_INDEX, readGroveLocal,
} from './utils/groveLocal';
import { grantGuildTrophy } from './utils/guildClaimLocal';
import { feiraEventoAbre, feiraShownKey, type FeiraEvento } from './utils/feira';
import { feiraLojaAbre, feiraLojaShownKey, applyFeiraLojaBuy, applyServerFeiraHex, type FeiraLoja, type FeiraLojaItem } from './utils/feiraLoja';
import type { FeiraCredit } from './utils/feiraCredit';
import { guildCoreText, groveStageName, type GroveMarcoStage } from './utils/guildCopyCore';
import { canRebirth, rebirthRefusal } from './utils/rebirthGate';
import { gateLine, buildingGateFor } from './utils/gates';
import type { RebirthChoices } from './utils/rebirth';
import { anniversaryOn, daysTogether } from './utils/anniversary';
import { memoryToShow, markMemoryShown } from './utils/memories';
import { stampCollected } from './utils/collectionDates';
import { shouldPrimePush, pushPrimingLine } from './utils/pushPriming';
import { shouldOfferAtValueMoment, isoWeekKey } from './utils/offerMoment';
import {
  bumpWeekly, forWeek, claimWeekly, weeklyMissionsFor,
  type WeeklyMissionId,
} from './utils/weeklyMissions';
import { ResultExtrasContext } from './components/games/ResultExtrasContext';
import { buildResultExtras } from './utils/resultExtras';
import { bitsPackById, creditMinigameBits, minigameBitsGrantedIn, minigameBitsToday, minigameBitsCategoryToday, type BitsCategory } from './utils/currencies';
import { arenaRerollCost, arenaRerollsThisHour, applyArenaReroll, applyArenaRunEnd } from './utils/arenaReroll';
import { arenaRollover } from './utils/arenaLadder';
import { noteFreeBits, noteCreditBits, spendBitsPaidFirst, spendableBits } from './utils/bitsOrigin';
import { applyGuildDonation } from './utils/claDoacao';
import { chargeTreinoTicket, TREINO_EXTRA_TICKET_BITS } from './utils/treinoTickets';
import { applyGuildSlot } from './utils/guildHouse';
import { startGuildMission, isMissionAway, msUntilReturn } from './utils/guildMission';
import { dreamOfNight, dreamSceneSeed } from './utils/dreamScene';
import { recordedOutcome, recordOutcome, sleepOutcome, outcomeSeed, goalFraction } from './utils/sleepOutcome';
import { soulmonBusyKind, scheduledSleepDue, type BusyKind } from './utils/sleepBusy';
const SleepBusyPrompt = lazy(() => import('./components/SleepBusyPrompt').then(m => ({ default: m.SleepBusyPrompt })));
import { recordFeiraDesafio, feiraDesafioStatus, readFeiraDesafio } from './utils/feiraDesafio';
import { recordFeiraVolta, markFeiraVoltaSeen, readFeiraVolta, feiraVoltaPendente } from './utils/feiraVolta';
import { scheduleFeiraVolta, cancelFeiraVolta } from './utils/feiraNotificacao';
// Prédios do clã: só TIPO aqui. O código entra por import() dinâmico (fora do chunk de entrada; `/api/guild` não pode
// entrar nele — entradaEnxuta.contract.test.ts).
import type { ClaCredit } from './utils/claCredit';
import { soulmonNaMasmorra } from './utils/dungeonIdle';
import { applyElementsDefeated, BASE_ELEMENT_IDS } from './utils/elementDex';
import { applyElementUnlockOnEvolve } from './utils/elementUnlockOnEvolve';
import { elementosNovos, elementoRetroativo, elementoNovoPodeAbrir, ELEMENTO_NOVO_MAX_LOTE } from './utils/elementoNovoModal';
import { ackLibrary, libraryNewCount } from './utils/libraryNew';
import { recordStrayPlayerSeen, type StrayPlayer } from './utils/strayPlayers';
import { setStrayPlayerSeenHandler } from './utils/strayPlayerEncounter';
import { StrayRecoveryNotice } from './components/home/StrayRecoveryNotice';
import { useLibraryNewNotice } from './components/LibraryNewBadge';
import { applyEssences, type EssenceDrop } from './utils/essences';
import { NIGHTMARE_ELEMENT } from './utils/nightmareElement';
import { aplicarDropDoMarco } from './utils/glitchtamaDrop';
import { applyBestiarySeen, applyFloorCleared, applyMilestoneItem, countWeeklyMission } from './utils/dungeonRewards';
import type { BosqueArvores } from './utils/bosqueArvores';
import type { OcupadoAcao } from './components/DungeonBusyModal';
import type { DungeonReturnSummary } from './utils/dungeonReturnSummary';
import { spendBits, addFragments, FRAGMENTS_PER_RUN } from './utils/equipment';
import type { PreviewItem } from './components/ui/RewardPreview';
import { snapshotCompletion, undoCompletion, UNDO_WINDOW_MS } from './utils/completionUndo';
import { uncompleteTask, uncompleteBlock, uncompleteBlockText } from './utils/taskUncomplete';
import { markTaskChecked, grantReliefFood, countHauntedMission, settleTaskCompletion } from './utils/taskCompletionPay';
import { applyHabitCompletion, withHabitCompletion, ACTIVITY_LOG_CAP, valorDoCheck } from './utils/habitCompletionPay';
const ValorFeitoModal = lazy(() => import('./components/ValorFeitoModal').then(m => ({ default: m.ValorFeitoModal })));
const DiaAtipicoModal = lazy(() => import('./components/DiaAtipicoModal').then(m => ({ default: m.DiaAtipicoModal })));
import { deveOferecerDiaAtipico, registrarDiaAtipico, usosNaSemana, DIA_ATIPICO_POR_SEMANA } from './utils/diaAtipico';
import type { MetaNivel } from './types/activityCatalog';
import { registrarDiaComTarefa, concederTodosFundador, fundadorPendentes, marcarFundadorAvisados } from './utils/fundador';
import { aplicarEarlyAccess, assinarEarlyAccess, earlyAccessPendentes, marcarEarlyAccessAvisados } from './utils/earlyAccess';
import { aplicarNatal, assinarNatal, marcarNatalAvisados, natalPendentes } from './utils/natal';
import { useDeferredFlush } from './hooks/useDeferredFlush';
import { adminFromEntitlement, setAdminFlag, useAdmin } from './utils/adminFlag';
import { corvoSpriteFor, isCorvo, shouldAutoAdoptCorvo, spriteLineOf } from './utils/corvoPet';
// G1: `corvoAdocao` (nomes, CORVO_STAGES, adoptCorvo) e `gmTools` só são lidos por admin, no clique —
// import dinâmico, fora do chunk de entrada.
const gmTools = () => import('./utils/gmTools');
const corvoAdocao = () => import('./utils/corvoAdocao');
import { createEntitlementSync } from './utils/entitlementSync';
import { subscribeAuthState, getIdToken } from './utils/auth';
import { refreshVeladoTester } from './utils/veladoTester';
import { isOnboardingVelado, sanitizeStageId } from './utils/bbStage';
// bbPool (sorteio) + bbPoolArt (URLs dos 280 BBs) pesavam ~33 KB na entrada e só servem ao nascimento: viram
// um chunk pré-carregado (ver `bbPoolRef`), com o mesmo retorno `null` de "pool indisponível" se não chegar.
type BBPoolMod = { sortearBB: typeof import('./data/bbPool').sortearBB; BB_POOL_ART: typeof import('./data/bbPoolArt').BB_POOL_ART };
const carregarBBPool = (): Promise<BBPoolMod> => Promise.all([import('./data/bbPool'), import('./data/bbPoolArt')]).then(([a, b]) => ({ sortearBB: a.sortearBB, BB_POOL_ART: b.BB_POOL_ART }));
import { gerarBBExclusivo, gerarBBPeloPipeline } from './utils/bbNascimento';
import { pedirFreeRookie, sanitizeRookieExclusivo, semRookieGratis } from './utils/freeRookie';
import { rookieDoReceptaculo } from './data/rookiesSelvagens';
import { apagarRookiePendente, lerRookiePendente, rookieDaLeitura } from './utils/rookiePendente';
import { useBBExclusivo } from './hooks/useBBExclusivo';
import { useVescaSurveyAuto } from './hooks/useVescaSurveyAuto';
import { SURVEY_AUTO_GRANT, SURVEY_GRANT } from './utils/vescaSurvey';
import { AoMontar } from './components/AoMontar';
import type { BitsExchangeOutcome } from './utils/bitsPackCopy';
import { ArcadeModal } from './components/play/ArcadeModal';
import type { SalaoGame } from './components/play/PlaySheets';
import { fetchEntitlement, spendCredits, buyEssence, buyFlask, claimFlaskGift, claimFrascos, claimMemberPack, claimConquistaCreditos, buyRecovery, buyBitsPack, recoverPendingBitsBuys, claimAdReward, resetSpriteLifetimeAfterRebirth, type Entitlement } from './utils/entitlements';
import type { PurchaseResult } from './utils/playBilling';
/** Ponte com a Play: baixa só ao comprar ou reconciliar (bytes de entrada). Sem rede para baixá-la, a compra nem começa e a reconciliação fica para a próxima abertura. */
const cobranca = () => import('./utils/playBilling').catch(() => null);
const purchase = async (id: string): Promise<PurchaseResult> => { const m = await cobranca(); return m ? m.purchase(id) : { ok: false, reason: 'unavailable' }; };
const reconcilePurchases = async () => { const m = await cobranca(); return m ? m.reconcilePurchases() : null; };
import {
  effectiveOwnedFrames, grantFrameOnEvolution, resolveWidgetFrame, setPaidWidgetFramesFromEntitlement, usePaidWidgetFrames,
  sanitizeSelectedWidgetFrame, widgetFrameProductId, type WidgetFramePickerData,
} from './utils/widgetFrames';
import { MEMBER_SKUS, setSubscriptionFromEntitlement, useSubscriptionStatus } from './utils/subscription';
import { applySubscriptionClaim } from './utils/subscriptionShop';

/* ⚰️ `EVOLVE_SEGMENTS` (7/9/11/14/999) saiu em 06/09/2026, junto com
   `digivolutionSegments`/`digivolutionSegmentsNeeded` do `GameState`.

   Era a QUARTA tabela de números de evolução do projeto, e alimentava dois
   campos do save que ninguém lia — o `CompanionHUD` recebia os dois como props
   e não desenhava nenhum (WP4.17). Um número escrito em todo save de todo
   jogador, por anos, sem um único leitor.

   O gate é `FORM_REQUIREMENTS[…].required` comparado com `perfectDays`. Uma
   fonte. Se aparecer a vontade de guardar "quanto falta" no save, lembre que
   ela é derivável na leitura — e que o `bondLevel` (utils/bond.ts) já é
   derivado exatamente por esse motivo. */

/** XP alvo do próximo nível, por nível atual (ver getNextLevelXP). */
const XP_BY_LEVEL: Record<string, number> = {
  rookie: XP_THRESHOLDS.champion,
  champion: XP_THRESHOLDS.ultimate,
  ultimate: XP_THRESHOLDS.mega,
  mega: XP_THRESHOLDS.itto,
  ultra: XP_THRESHOLDS.itto,
};
import { CATEGORY_EMOJIS, AI_CATEGORY_MAP, FOOD_BY_CATEGORY } from './constants/labels';
import type { AISettings } from './components/AISettingsModal';
import { ONBOARDING_VELADO } from './components/onboarding/sequencia/flag';
// Mercenário (velado): leva o catálogo de atividades (~dezenas de KB) — fora da entrada.
const StepGoalModal = lazy(() => import('./components/StepGoalModal').then(m => ({ default: m.StepGoalModal })));
const StrollNowScene = lazy(() => import('./components/StrollNowScene').then(m => ({ default: m.StrollNowScene })));
const GuildaMapPage = lazy(() => import('./components/nav/GuildaMapPage').then(m => ({ default: m.GuildaMapPage })));
import type { MercOrdem } from './utils/mercMissionSave';
// Sequência do onboarding velado com etapas reais: leva Match3Game/BattleStage junto, só monta no 1º uso (fora da entrada).
const SequenciaReal = lazy(() => import('./components/onboarding/sequencia/SequenciaReal').then(m => ({ default: m.SequenciaReal })));
import { mostraVideoDeMarca, tocaCinematicaInicial, exigeTermo } from './utils/embedGates';
import { deveTocarAberturaGeral, ABERTURA_GERAL_KEY } from './components/onboarding/intro/introGate';
const SeletorIdiomaAbertura = lazy(() => import('./components/onboarding/intro/SeletorIdiomaAbertura').then(m => ({ default: m.SeletorIdiomaAbertura })));
const IntroCinematica = lazy(() => import('./components/onboarding/intro/IntroCinematica').then(m => ({ default: m.IntroCinematica })));
import { initialStageForNewSave, isBBStage } from './utils/bbStage';
import { aguardandoChocar, aplicarBBGenerico, elementoDoBB, evolucaoPaga, gravarBBNascimento, inicialNaoEvolui, lerBBNascimento, limparBBNascimento, prontoParaChocar, veteranoPrecisaChocar, revelacaoPendente, esperandoRookiePropria, type BBNascimento } from './utils/inicioBB';
import { grantsDeQuemNasce } from '../functions/api/_resetGeral.js';
import { soulmonIntroLines } from './utils/soulmonIntro';
const BBDemorando = lazy(() => import('./components/BBDemorando').then(m => ({ default: m.BBDemorando })));
const ChocarBB = lazy(() => import('./components/ChocarBB').then(m => ({ default: m.ChocarBB })));
import { addBossShards } from './utils/bossShards';
import type { OnboardingCompleteData } from './components/SoulmonOnboarding';
import type { UnlockReason } from './components/unlockReason';

// ── O MOTOR DE TAREFAS (docs/PLANO-TAREFAS.md) ──────────────────────────────
// As REGRAS moram nos módulos puros (`taskTriage`, `habitRhythm`, `rituals`,
// `restWindow`); aqui embaixo só existe FIAÇÃO — estado de UI, efeitos e a
// tradução de um gesto do usuário em chamada de regra. Nenhuma fórmula é
// reescrita neste arquivo: regra copiada é regra que diverge em silêncio
// (footgun 9 do CLAUDE.md).
import { type TriageAction } from './components/TriagePile';
import { dreamTwin, grantDreamTwin } from './utils/dreamDecorTwin';
import { sanitizeSoulTestAnswers } from './utils/soulTestAnswers';
import { shouldShowStepsInvite, shouldShowStepsSettingsEntry } from './utils/stepsInvite';
import { chatSettingsFor, personalityProfileFromSave } from './utils/personality';
import {
  needsCheckIn, checkInPlan, completeCheckIn,
  freshStartOffer, applyFreshStart,
} from './utils/rituals';
import {
  triageQueue, toOpen, toSomeday, drop, postpone, isHaunted, isActive, restore,
  shrink, effortOf, focusComplete, setFocus, focusTasks, plannedEffort, isOvercommitted, completeTaskStep,
} from './utils/taskTriage';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from './components/form/FormKit';
import type { SuggestedTask } from './utils/taskSuggestions';
const PostponeNudgeSheet = lazy(() => import('./components/PostponeNudgeSheet').then(m => ({ default: m.PostponeNudgeSheet })));
import {
  completeHabit, emptyRhythm, dayKeyOf, attributeMultiplier, milestoneReached, habitTier,
  constancy, needsIntervention, GOOD_CONSTANCY_RATIO,
  registrarValor,
} from './utils/habitRhythm';
import { normalizeSchedule, weekDaysForSchedule, HABIT_WEIGHT, MAX_DAILY_FOCUS, cheerReached } from './types/taskModel';
import { equilibrarSemana, valeEquilibrar } from './utils/weekBalance';
import { nascimentoNaoGravado } from './utils/backupRing';
import { needsCatalogOnboarding, markCatalogOnboardingSeen, onboardingProfileFrom } from './utils/catalogOnboarding';
import { marksOfToday, dayPlanView, dayPlanCandidates, dayPlanInvite, needsDayPlan, migrateDayPlan, showDayPlan, confirmDayPlan, isHiddenByPlan, uncommittedCandidates, addToDayPlan, bornTodayIds, markInDayPlan } from './utils/dayPlan';
import { activitiesFromCatalogChoice, withoutExisting } from './utils/catalogChoice';
import type { ListaItem } from './utils/listaCompras';
import { AGENDA_HABIT_CATALOG_ID, EMPTY_AGENDA, adotarHabitoAgenda, agendaSeedAction, type AgendaState } from './utils/agendaSave';
import { loadCatalog, catalogIfLoaded } from './data/catalogoCarga';
import { pickCatalogLevelInviteCandidate, applyLevelChange } from './utils/catalogLevelSignal';
import { catalogLevelDownCopy } from './utils/catalogLevel';
import { nivelDe, subirNivel, adiarConvite, contagemAtributos, textoMetaNivel } from './utils/habitoNivel';

import type { Schedule, HabitAnchor, Effort } from './types/taskModel';
import {
  createRestState, recordNight, nightAlreadyRecorded, autoSleepStart, decideMissedWindowNight, dreamRarity, rollDream, collectDream, DREAM_CATALOG, isWithinWindow,
  decideArmedNight, isInArmPeriod, shouldWakeOnOpen, nightWakeAt, nightEnergyGain, stampNightBonus, armMark, reconcileSleepHours,
} from './utils/restWindow';
import type { Dream, RestWindow } from './utils/restWindow';

// ── SONO JOGÁVEL, BRINCAR E PASSOS ──────────────────────────────────────────
// Mesma disciplina do bloco acima: as regras moram nos módulos puros
// (`nightmares`, `petNeeds`, `steps`) e aqui só existe fiação.
import { loadAreaView, useAreaViewPrefetch } from './components/nav/playPrefetch';
import {
  hasPendingNightmare, markFought, nightmareDayKey, nightmaresFor,
  createNightmareState, hasPendingGoodDream, claimGoodDream, GOOD_DREAM_HONOR, type NightmareRewards,
} from './utils/nightmares';
import {
  play, canPlay, playedToday, activeBuff, minigameMultiplier, consumeBuff,
  tiredness, tirednessMessage, needsAttention,
} from './utils/petNeeds';
import {
  DEFAULT_STEP_GOAL, isStepsAvailable, hasStepsPermission, requestStepsPermission,
  readStepsToday, stepsDayKey, sanitizeStepGoal,
} from './utils/steps';
import { resolveSpecialMission, tomorrowSpecialKind, specialMissionGoal } from './utils/specialMissions';

/**
 * Categorias em que um passo pode CONFIRMAR o hábito que o usuário já marcou.
 *
 * O selo é confirmação, nunca pontuação: quem não tem sensor marca o hábito
 * exatamente igual, ganha exatamente a mesma comida e a mesma meta do dia —
 * só não vê o selo. Ver a regra 1 de `utils/steps.ts`.
 */
const STEP_VERIFIABLE: readonly ActivityCategory[] = ['corpo', 'mente'];

/**
 * Limiar do selo: METADE da meta de referência, e é DERIVADO dela de propósito
 * (`DEFAULT_STEP_GOAL` é o dono do número) — um limiar inventado aqui viraria
 * uma segunda meta que só quem tem sensor consegue enxergar. Modesto porque o
 * bônus é 1 comida: um limiar alto transformaria o selo numa meta corporal, que
 * é exatamente o que a Parte 3 do plano proíbe.
 */
const STEPS_VERIFIED_MIN = Math.round(DEFAULT_STEP_GOAL / 2);

/** Quanto tempo entre leituras do pedômetro (só com o app em foreground). */
const STEPS_POLL_MS = 5 * 60 * 1000;

/** Ritmo/estado vazios ESTÁVEIS (mesma razão do `EMPTY_RHYTHM`). */
const EMPTY_NIGHTMARES = createNightmareState();

// ---------------------------------------------------------------------------
// O SHEET DE ADIAMENTO — "adiada 3 vezes: decompor / encolher / deixar pra lá"
//
// A mecânica existia inteira e MORTA: `needsPostponeNudge` tinha teste,
// `shrink` tinha teste, o `GuideModal` prometia as três ações ao usuário em PT
// e EN, o `TaskMeta` desenhava o contador sublinhado — e ninguém passava
// `onPostponeNudge`, então o chip nascia `disabled` com `cursor: default`.
// Tocar nele não fazia NADA. Regra documentada, testada na função pura e
// anunciada no guia, mas inexistente no app: a pior das três, porque só o
// usuário descobre.
//
// As três ações não são um menu de opções equivalentes; são as três saídas
// honestas de uma tarefa que a pessoa vem evitando, e nenhuma delas é "faça
// logo isso":
//   · DECOMPOR — o gargalo do modelo de Fogg quase nunca é motivação, é
//     habilidade. Uma tarefa adiada 3× em geral não tem primeiro passo claro.
//   · ENCOLHER — `shrink` (taskTriage), rebaixa o esforço e ZERA o contador:
//     a tarefa mudou, e carregar a marca puniria a decisão certa.
//   · DEIXAR PRA LÁ — `drop`, o Won't Do do TickTick: terminal COM volta
//     atrás. É a saída que quebra o ciclo de falência periódica.
// Não existe quarta opção "fechar sem fazer nada" com peso de fracasso: o X do
// sheet fecha e nada acontece, e o texto diz isso.
// ---------------------------------------------------------------------------


// O glossário só existe quando alguém o abre — e ganhou os verbetes da Guilda (B2): fora do JS de entrada.
// Aviso "ele está na masmorra": só carrega quando aparece (orçamento de bytes, release/beta-1).
const DungeonReturnModal = lazy(() => import('./components/DungeonReturnModal').then(m => ({ default: m.DungeonReturnModal })));
const DungeonBusyModal = lazy(() => import('./components/DungeonBusyModal').then(m => ({ default: m.DungeonBusyModal })));
const MessengerSequence = lazy(() => import('./components/MessengerSequence').then(m => ({ default: m.MessengerSequence })));
const MapPage = lazy(() => import('./components/nav/MapPage').then(m => ({ default: m.MapPage })));
import { rotuloEvoluir } from './components/pixel/EvolveButton';
const SoulLinkParede = lazy(() => import('./components/SoulLinkParede').then(m => ({ default: m.SoulLinkParede })));
const CompraConcluida = lazy(() => import('./components/CompraConcluida').then(m => ({ default: m.CompraConcluida })));
const UnlockAccountModal = lazy(() => import('./components/UnlockAccountModal').then(m => ({ default: m.UnlockAccountModal })));
const CheckInSheet = lazy(() => import('./components/CheckInSheet').then(m => ({ default: m.CheckInSheet })));
const ConsentGate = lazyOverlay(() => import('./components/ConsentGate').then(m => ({ default: m.ConsentGate })));
const TermsUpdateBanner = lazyOverlay(() => import('./components/TermsUpdateBanner').then(m => ({ default: m.TermsUpdateBanner })));
const RefugeInviteCard = lazyOverlay(() => import('./components/refugio/RefugeInviteCard').then(m => ({ default: m.RefugeInviteCard })));
const DemoExitButton = lazyOverlay(() => import('./components/home/DemoExitButton').then(m => ({ default: m.DemoExitButton })));
const UnlockNudge = lazyOverlay(() => import('./components/UnlockNudge').then(m => ({ default: m.UnlockNudge })));
const Celebration = lazyOverlay(() => import('./components/ui/Celebration').then(m => ({ default: m.Celebration })));
const GuildWarReplay = lazyOverlay(() => import('./components/GuildWarReplay').then(m => ({ default: m.GuildWarReplay })));
const MailboxSheet = lazyOverlay(() => import('./components/MailboxSheet').then(m => ({ default: m.MailboxSheet })));
const AvisosSheet = lazyOverlay(() => import('./components/nav/AvisosSheet').then(m => ({ default: m.AvisosSheet })));
const BonusTaskIntroModal = lazyOverlay(() => import('./components/BonusTaskIntroModal').then(m => ({ default: m.BonusTaskIntroModal })));
const CompletionTag = lazyOverlay(() => import('./components/CompletionTag').then(m => ({ default: m.CompletionTag })));
const DemoSoundButton = lazyOverlay(() => import('./components/perfil/DemoSoundButton').then(m => ({ default: m.DemoSoundButton })));
const SpritePoseRows = lazyOverlay(() => import('./components/SpritePoseRows').then(m => ({ default: m.SpritePoseRows })));
const StepsCard = lazyOverlay(() => import('./components/StepsCard').then(m => ({ default: m.StepsCard })));
const MissionsSheet = lazy(() => import('./components/nav/MissionsSheet').then(m => ({ default: m.MissionsSheet })));
const LevelUpOverlay = lazy(() => import('./components/LevelUpOverlay').then(m => ({ default: m.LevelUpOverlay })));
const XpGainDisplay = lazy(() => import('./components/XpGainDisplay').then(m => ({ default: m.XpGainDisplay })));
const HelpModal = lazy(() => import('./components/HelpModal').then(m => ({ default: m.HelpModal })));
import { CtaButton } from './components/ui/CtaButton';
const ElementPotionSheet = lazy(() => import('./components/ElementPotionSheet').then(m => ({ default: m.ElementPotionSheet })));
import { FLASK_KEY, FLASK_GIFT, FLASK_GIFT_GRANT, applyFlaskGift } from './utils/potionCosts';
import { aplicarFrascos } from './utils/flaskRewards';
import { FlaskRewards, useFlaskNotice } from './components/FlaskRewards';
import { applyMemberPack, memberPackGrant } from './utils/memberPack';
import { planPotionForm, applyPotionForm, potionRefusalText, potionDrawFailText, potionConfirmText, potionConfirmTitle, pedirPocaoComRetomada, pocaoAtiva, potionDefinitiva, type PocaoEmCurso } from './utils/potionForm';
import { elementLabel } from './utils/elementLabels';
import { registrarCompra, ritualPendente, ritualConcluido, haRitualPendente } from './utils/avisoCompra';
import { limparPocaoAoEvoluir, craftPotion, canAffordPotion, needsFlask, isPotionUnlocked, essenceThresholdCrossings, limiarDaPocao, POTION_ELEMENT_IDS, VESCA_OFFER_ELEMENT_IDS, readVescaOffered, writeVescaOffered, POTION_COSTS, potionKey } from './utils/elementPotion';
// Oferta da Vesca: só monta com 100 essências; a copy dos prédios (→ areaNpcVoice → guildCopy) fica fora da entrada.
const VescaPotionOffer = lazy(() => import('./components/VescaPotionOffer').then(m => ({ default: m.VescaPotionOffer })));
const VescaFlaskIntro = lazy(() => import('./components/VescaPotionOffer').then(m => ({ default: m.VescaFlaskIntro })));
const VescaSurveyDoor = lazy(() => import('./components/VescaSurvey').then(m => ({ default: m.VescaSurveyDoor })));
type FlaskIntroStatus = import('./components/VescaPotionOffer').FlaskIntroStatus;
const EssencesSection = lazy(() => import('./components/EssencesSection').then(m => ({ default: m.EssencesSection })));
const DreamDex = lazy(() => import('./components/DreamDex').then(m => ({ default: m.DreamDex })));
const AdventureDiary = lazy(() => import('./components/AdventureDiary').then(m => ({ default: m.AdventureDiary })));

/** Ritmo vazio ESTÁVEL para hábito sem histórico — um `emptyRhythm()` inline na
 *  prop cria objeto novo a cada render (mesmo motivo de `EMPTY_DECOR`). */
const EMPTY_RHYTHM = emptyRhythm();

/** §232: a chave da sorte e as afinidades da leitura. Sem perfil local, a semente da criatura; a sorte fica congelada no save de qualquer modo. */
function dadosDaSorte(seed: number | undefined, sufixo = ''): { chave: string; afinidades?: Record<string, number> } {
  const perfil = readJson<(OracleInput & PerfilDoPet) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
  let chave = `seed:${seed ?? 0}`;
  try { if (perfil?.soulProfile) chave = identityKey(perfil); } catch { /* perfil corrompido: fica a semente */ }
  return { chave: chave + sufixo, afinidades: perfil?.afinidades ?? perfil?.soulProfile?.oracle?.classElements as Record<string, number> | undefined };
}

/** Os caches da ficha do pet que acabou de nascer (Nova Leitura, Renascimento): sem isto o combate segue com as skills do anterior. */
async function cachesDoPetNovo(perfil: OracleInput): Promise<Partial<GameState>> {
  if (!perfil.soulProfile) return {}; // perfil antigo não tem de onde recalcular: fica o que está no save
  const vazios: Partial<GameState> = {
    soulmonSkills: undefined, soulmonClassTitles: undefined, soulmonManifestacao: undefined, soulmonCompanheiro: undefined, soulmonEvocacao: undefined,
  };
  try {
    const { recalcularCaches } = await import('./utils/soulProfile/ficha/jornadaRefresh');
    const r = await recalcularCaches(perfil, { v: 1, estagios: {} });
    return {
      ...vazios, // `soulmonEvocacao` fica vazio como no nascimento: o primeiro valor vence e ele depende da jornada
      soulmonSkills: r.skills as GameState['soulmonSkills'],
      soulmonClassTitles: r.classTitles as GameState['soulmonClassTitles'],
      soulmonManifestacao: r.manifestacao,
      soulmonCompanheiro: r.companheiro ?? undefined,
    };
  } catch {
    return vazios; // os efeitos do boot e a página do Pet refazem
  }
}

/** §232: o registro do Soulmon que nasce. `u` herdada = nova leitura não rola a sorte de novo; renascer passa sem ela e tem sorte nova. */
function nascerElementoJornada(dominante: string | undefined, seed: number | undefined, herdada?: { u: number } | null, sufixo = '') {
  return registrarElementoDoEstagio(herdada ? { v: 1, u: herdada.u, estagios: {} } : undefined, { stage: 'rookie', base: dominante, ...dadosDaSorte(seed, sufixo) });
}

/** §232: o estágio que nasce numa evolução. Oráculo só: inicial e corvo têm elemento próprio. Imutável. */
function elementoAoEvoluir(prev: Pick<GameState, 'elementoJornada' | 'demoCharacterId' | 'soulmonMeta'>, destino: string): GameState['elementoJornada'] {
  if (prev.demoCharacterId || prev.soulmonMeta?.creature === 'corvo') return prev.elementoJornada;
  return registrarElementoDoEstagio(prev.elementoJornada, { stage: fichaStageOf(destino), base: prev.soulmonMeta?.dominantElement, ...dadosDaSorte(prev.soulmonMeta?.seed) });
}

/**
 * O marco (7/21/66 dias) que esta conclusão ACABOU de cruzar, ou `null`.
 *
 * Lido fora do updater, do estado que o handler já tem em mãos: `setGameState`
 * roda 2× no StrictMode, e uma celebração lá dentro tocaria duas vezes.
 */
function habitMilestoneOf(state: GameState, activityId: string, todayKey: string) {
  const before = state.habitRhythms?.[activityId] ?? EMPTY_RHYTHM;
  const after = completeHabit(before, todayKey);
  return milestoneReached(before.totalDone, after.totalDone);
}

/**
 * WP2.13 — o dia de FALA que acabou de ser cruzado (3/36/51), ou `null`.
 *
 * Mesma leitura de `habitMilestoneOf` e mesmo motivo de estar aqui fora: o
 * updater roda 2× no StrictMode, e a fala tocaria duas vezes lá dentro.
 * Estes números NÃO são marcos: não mudam ícone, não mudam rendimento, não
 * dão nada. Existem porque entre o marco de 21 e o de 66 há quarenta e cinco
 * dias em que nada acontece, e é ali que a maioria das pessoas para.
 */
function habitCheerOf(state: GameState, activityId: string, todayKey: string) {
  const before = state.habitRhythms?.[activityId] ?? EMPTY_RHYTHM;
  const after = completeHabit(before, todayKey);
  return cheerReached(before.totalDone, after.totalDone);
}

// Sem emoji (canvas Rituais X3 / achado 18): o tier já é o `eco` FILL e o
// emblema no vidro da cerimônia — um glifo colorido na frase repetiria os dois.
const MILESTONE_TEXT: Record<string, { pt: string; en: string }> = {
  sprout: { pt: '7 dias! Este hábito virou broto.', en: '7 days! This habit is a sprout now.' },
  sapling: { pt: '21 dias! Este hábito está criando tronco.', en: '21 days! This habit is growing a trunk.' },
  /* ⚠️ 21/09/2026 — dizia `'virou parte de quem você é'` / `'is part of who
     you are'`, e essa é a L1 violada no marco mais importante do motor de
     hábitos: a pessoa como SUJEITO de um verbo de ser. O checklist da bíblia
     (`docs/NARRATIVA-E-UNIVERSO.md` §17 item 1) reprova isso **mesmo sendo
     elogio** — e é elogio, o que torna o caso mais fácil de deixar passar. O
     sujeito passa para a coisa que cresceu; a celebração não perde nada. */
  tree: { pt: '66 dias! Isso virou raiz.', en: '66 days! This one took root.' },
};

// Balão de "prédio desbloqueado": só existe depois de um level-up; a copy dos prédios (→ areaNpcVoice → guildCopy, ~48 KB) fica fora da entrada.
const UnlockToast = lazy(() => import('./components/UnlockToast').then(m => ({ default: m.UnlockToast })));
const RebirthModal = lazy(() => import('./components/RebirthModal').then(m => ({ default: m.RebirthModal })));
// Pesadelo da manhã: leva junto BattleStage/PveMechanics/useGroupBattle/combatFx/attackFxArt (~100 KB) — só na luta.
const NightmareBattleHost = lazy(() => import('./components/NightmareBattleHost').then(m => ({ default: m.NightmareBattleHost })));
const DreamScene = lazy(() => import('./components/DreamScene').then(m => ({ default: m.DreamScene })));
const GoodDream = lazy(() => import('./components/GoodDream').then(m => ({ default: m.GoodDream })));
// Modais/interstícios que só montam sob condição (rodada 6, perf): saem do chunk de entrada.
const ElementosNovosModal = lazy(() => import('./components/ElementosNovosModal').then(m => ({ default: m.ElementosNovosModal })));
const EvolutionStatsModal = lazy(() => import('./components/EvolutionStatsModal').then(m => ({ default: m.EvolutionStatsModal })));
const EvolveTaskModal = lazy(() => import('./components/EvolveTaskModal').then(m => ({ default: m.EvolveTaskModal })));
const EvolutionCeremony = lazy(() => import('./components/EvolutionCeremony').then(m => ({ default: m.EvolutionCeremony })));
const EvolvingNoticeModal = lazy(() => import('./components/play/EvolvingNoticeModal').then(m => ({ default: m.EvolvingNoticeModal })));
const EvoRecapModal = lazy(() => import('./components/EvoRecapModal').then(m => ({ default: m.EvoRecapModal })));
const DailyReportModal = lazy(() => import('./components/DailyReportModal').then(m => ({ default: m.DailyReportModal })));
const WelcomeTour = lazy(() => import('./components/WelcomeTour').then(m => ({ default: m.WelcomeTour })));
const SkinCoach = lazy(() => import('./components/coach/SkinCoach').then(m => ({ default: m.SkinCoach })));
const VescaPocaoCoach = lazy(() => import('./components/coach/VescaCoach').then(m => ({ default: m.VescaPocaoCoach })));
const VescaFormaCoach = lazy(() => import('./components/coach/VescaCoach').then(m => ({ default: m.VescaFormaCoach })));
const HomeCoach = lazy(() => import('./components/coach/HomeCoach').then(m => ({ default: m.HomeCoach })));
const MapTutorial = lazy(() => import('./components/MapTutorial').then(m => ({ default: m.MapTutorial })));
const AreaIntro = lazy(() => import('./components/AreaIntro').then(m => ({ default: m.AreaIntro })));
const WelcomePromptModal = lazy(() => import('./components/WelcomePromptModal').then(m => ({ default: m.WelcomePromptModal })));
const ProtectProgressModal = lazy(() => import('./components/ProtectProgressModal').then(m => ({ default: m.ProtectProgressModal })));
const MilestoneCeremony = lazy(() => import('./components/MilestoneCeremony').then(m => ({ default: m.MilestoneCeremony })));
const GroveMilestoneCeremony = lazy(() => import('./components/guild/GroveMilestoneCeremony').then(m => ({ default: m.GroveMilestoneCeremony })));
const FeiraEventoSheet = lazy(() => import('./components/guild/FeiraEventoSheet').then(m => ({ default: m.FeiraEventoSheet })));
const FeiraLojaSheet = lazy(() => import('./components/guild/FeiraLojaSheet').then(m => ({ default: m.FeiraLojaSheet })));
const MorningCheckIn = lazy(() => import('./components/MorningCheckIn').then(m => ({ default: m.MorningCheckIn })));
const TriagePile = lazy(() => import('./components/TriagePile').then(m => ({ default: m.TriagePile })));
const DreamInvite = lazy(() => import('./components/DreamInvite').then(m => ({ default: m.DreamInvite })));
// O convite curto da contagem de passos (REGISTRO §283): intersticial `stepsInvite`, só no app Android com contador.
const GroveColheitaConviteModal = lazy(() => import('./components/GroveColheitaConviteModal').then(m => ({ default: m.GroveColheitaConviteModal })));
const VisitaLugar = lazy(() => import('./components/VisitaLugar').then(m => ({ default: m.VisitaLugar })));
const ConviteLugar = lazy(() => import('./components/VisitaLugar').then(m => ({ default: m.ConviteLugar })));
const WeekendInviteModal = lazy(() => import('./components/WeekendInviteModal').then(m => ({ default: m.WeekendInviteModal })));
const StepsInviteModal = lazy(() => import('./components/StepsInviteModal').then(m => ({ default: m.StepsInviteModal })));
const ListaSheet = lazy(() => import('./components/ListaSheet').then(m => ({ default: m.ListaSheet })));
const AgendaSheet = lazy(() => import('./components/AgendaSheet').then(m => ({ default: m.AgendaSheet })));
const DayGoalsModal = lazy(() => import('./components/DayGoalsModal').then(m => ({ default: m.DayGoalsModal })));
const CatalogOnboardingFlow = lazy(() => import('./components/catalog/CatalogOnboardingFlow').then(m => ({ default: m.CatalogOnboardingFlow })));
const CatalogBrowserModal = lazy(() => import('./components/catalog/CatalogBrowserModal').then(m => ({ default: m.CatalogBrowserModal })));
const HabitLevelUpCelebration = lazy(() => import('./components/HabitLevelUpCelebration').then(m => ({ default: m.HabitLevelUpCelebration })));
const CatalogLevelInviteModal = lazy(() => import('./components/catalog/CatalogLevelInviteModal').then(m => ({ default: m.CatalogLevelInviteModal })));
const EvolutionPath = lazy(() => import('./components/EvolutionPath').then(m => ({ default: m.EvolutionPath })));
const CreditsModal = lazy(() => import('./components/CreditsModal').then(m => ({ default: m.CreditsModal })));
const NewReadingModal = lazy(() => import('./components/NewReadingModal').then(m => ({ default: m.NewReadingModal })));
const GameTutorialFlow = lazy(() => import('./components/GameTutorialFlow').then(m => ({ default: m.GameTutorialFlow })));
const CreateModal = lazy(() => import('./components/CreateModal').then(m => ({ default: m.CreateModal })));
// A barra de captura NÃO é lazy: ela fica na primeira tela e o ganho dela é
// justamente não ter espera nenhuma entre lembrar e anotar.
import type { QuickAddResult } from './utils/quickAdd';
import { installUsageTime, setActive as setUsageActive } from './utils/usageTime';
import { driveChavesPagaveis } from './utils/driveConquista';
import { conquistaDecorPendente, conceder } from './utils/conquistaCosmeticos';
import { funTicketStatus, buyFunTickets, ticketBuyRefusal, startFunRound } from './utils/funTickets';
import { duelInviteCount, duelInviteExchangeRefusal, duelInvitesPerEnergy, exchangeDuelInvites, spendDuelInvite, DUEL_INVITE_MAX } from './utils/duelInvites';
import type { CreateAction } from './utils/chatActions';
import { WakeToEnterProvider } from './components/WakeToEnter';
import { CreateChoicePopup } from './components/CreateChoicePopup';
import { HabitOverRecommendedPopup } from './components/HabitOverRecommendedPopup';
import { formatarData, localeAtivo } from './utils/formato';
import { useTheme } from './contexts/ThemeContext';
import { useUiSkin } from './contexts/UiSkinContext';
import { aoEquiparHomeSkin } from './utils/uiSkin';
import type { ChatLookApp } from './utils/chatLook';
const EvoBanner = lazy(() => import('./components/EvoBanner'));
const getGuildWarReplay = (...a: Parameters<typeof import('./utils/community').getGuildWarReplay>) => import('./utils/community').then(m => m.getGuildWarReplay(...a));
const fetchEvoFeed = () => import('./utils/community').then(m => m.getEvoFeed());
const StatsPage = lazy(() => import('./components/StatsPage').then(m => ({ default: m.StatsPage })));
const RevisaoGame = lazy(() => import('./components/mente/RevisaoGame').then(m => ({ default: m.RevisaoGame })));
const SettingsPage = lazy(() => import('./components/SettingsPage').then(m => ({ default: m.SettingsPage })));
// minimal-ui F5 — a `ActivitiesPage` (hub de cartões) saiu: Masmorra e Corrida
// do Dino são lotes da Exploração, o Pedra, papel e tesoura é lote de Jogos —
// todos dentro do `AreaView` (ex-PR #118).
const SoulmonOnboarding = lazy(() => import('./components/SoulmonOnboarding').then(m => ({ default: m.SoulmonOnboarding })));
const EarlyAccessAvisoModal = lazy(() => import('./components/EarlyAccessAvisoModal').then(m => ({ default: m.EarlyAccessAvisoModal })));
const FundadorAvisoModal = lazy(() => import('./components/FundadorAvisoModal').then(m => ({ default: m.FundadorAvisoModal })));
const WeeklyRetroModal = lazy(() => import('./components/WeeklyRetroModal').then(m => ({ default: m.WeeklyRetroModal })));
const MonthlyRetroModal = lazy(() => import('./components/MonthlyRetroModal').then(m => ({ default: m.MonthlyRetroModal })));
const BalanceWeekModal = lazy(() => import('./components/BalanceWeekModal').then(m => ({ default: m.BalanceWeekModal })));
const EditModal = lazy(() => import('./components/EditModal').then(m => ({ default: m.EditModal })));
const TaskEditModal = lazy(() => import('./components/TaskEditModal').then(m => ({ default: m.TaskEditModal })));
const OraclePage = lazy(() => import('./components/OraclePage').then(m => ({ default: m.OraclePage })));
const LibraryPage = lazy(() => import('./components/LibraryPage').then(m => ({ default: m.LibraryPage })));
// minimal-ui F5 — a `ShopModal` saiu: a vitrine virou as lojinhas do Mercado
// (`components/mercado/`) e a loja de Emblemas mora no Torneio (Arena).
// A área inteira (cena + lotes + folhas + Torneio/Duelo) entra por `lazy`:
// nada dela é necessário para a Home abrir, e o chunk de entrada está acima do
// orçamento de bytes (decisão #31).
const AreaView = lazy(() => loadAreaView().then(m => ({ default: m.AreaView })));
const PetPage = lazy(() => import('./components/PetPage').then(m => ({ default: m.PetPage })));
const RegenAparencia = lazy(() => import('./components/perfil/RegenAparencia').then(m => ({ default: m.RegenAparencia })));
const SoulmonPerfil = lazy(() => import('./components/perfil/SoulmonPerfil').then(m => ({ default: m.SoulmonPerfil })));

/** O que o `<main>` desenha fora das áreas, DERIVADO da navegação
 *  (`navigation.ts`). Desde a F5 toda área é desenhada pelo `AreaView`; o
 *  `pane` delas só importa no Laboratório, onde a sub-aba (`labTab`) decide a
 *  folha. As outras cinco áreas viram `'area'`. */
type Pane = 'main' | 'map' | 'area' | 'evolution' | 'stats' | 'pet' | 'perfil' | 'settings' | 'oracle';
type LabTab = 'evolution' | 'pet' | 'stats' | 'perfil';

function paneFor(view: ViewType, labTab: LabTab): Pane {
  if (view === 'home') return 'main';
  if (view === 'map') return 'map';
  const page = menuPageOf(view);
  if (page) return page;
  const area = areaOf(view);
  if (area === 'laboratorio') return labTab;
  return area ? 'area' : 'main';
}

export default function App() {
  useEffect(() => watchModalLayer(), []); // modal sempre acima do voltar da página (ver utils/modalLayer.ts)
  const { gameState, setGameState } = useGameState();
  const [showIntro, setShowIntro] = useState(() => mostraVideoDeMarca()); // /embed: sem vídeo de marca (embedGates.ts)
  const [currentView, setCurrentView] = useState<ViewType>('home');
  // FEIRA DO CHEFE (docs/PLANO-FEIRA-CHEFE.md): o evento que a VOLTA da Missão encontrou. Em memória (a sala da Feira reabre a folha);
  // `null` com a Feira desligada/servidor antigo — e então nada disto acontece.
  const [feiraEvento, setFeiraEvento] = useState<FeiraEvento | null>(null);
  /** A FEIRA DE VERDADE (rara; `utils/feiraLoja.ts`): usa a MESMA vaga da fila que o `feiraEvento` (um aviso de gesto, nunca os dois). */
  const [feiraLoja, setFeiraLoja] = useState<FeiraLoja | null>(null);
  /** beta12 §G: o encontro que a volta da missão trouxe e ainda NÃO foi aberto: vive no balão dourado da Home até o toque (`utils/balaoDourado.ts`). */
  const [achadoPendente, setAchadoPendente] = useState<{ evento?: FeiraEvento; loja?: FeiraLoja } | null>(null);

  // O resumo da volta sozinha mora no SAVE (`dungeonReturnPending`): fechar o app antes de ver o aviso não o perde.
  const dungeonReturnSummary: DungeonReturnSummary | null = gameState.dungeonReturnPending ?? null;
  const setDungeonReturnSummary = useCallback((v: DungeonReturnSummary | null) => {
    setGameState(prev => (v ? { ...prev, dungeonReturnPending: v } : (prev.dungeonReturnPending ? { ...prev, dungeonReturnPending: undefined } : prev)));
  }, [setGameState]);
  /** Sub-aba do Laboratório (Evolução / Soulmon / Estatísticas). */
  const [labTab, setLabTab] = useState<LabTab>('evolution');
  // Vesca oferece a poção quando a essência de um elemento BASE cruza o limiar (08/11/2026). Fila: um modal por vez; o 1º render só memoriza.
  const [vescaQueue, setVescaQueue] = useState<string[]>([]);
  const vescaPrevEssRef = useRef<Record<string, number> | undefined | null>(null);
  useEffect(() => {
    const prev = vescaPrevEssRef.current;
    vescaPrevEssRef.current = gameState.essences;
    const offered = readVescaOffered();
    // Cruzamento novo (sempre oferece) + veterano que já passa de 100 e nunca foi oferecido (1x por elemento, dono 08/11/2026).
    const crossed = prev === null ? [] : essenceThresholdCrossings(prev, gameState.essences);
    const veterans = VESCA_OFFER_ELEMENT_IDS.filter(id => (gameState.essences?.[id] ?? 0) >= (limiarDaPocao(id) ?? Infinity) && !offered.has(id));
    const hit = [...new Set([...crossed, ...veterans])].filter(id => isPotionUnlocked(id, gameState.defeatedElements));
    if (!hit.length) return;
    // 12/11/2026: o "já ofereci" só é gravado quando a Vesca de fato APARECE (`useOfertaPendente`); fechar o app no meio de uma
    // atividade não perde a oferta (o veterano volta na próxima abertura).
    setVescaQueue(q => [...q, ...hit.filter(id => !q.includes(id))]);
  }, [gameState.essences, gameState.defeatedElements]);
  // A Vesca só fala quando o jogador está ocioso: masmorra, arena, minigame, foco, combate e qualquer modal seguram a pergunta até acabar.
  const { ocioso: jogadorOcioso } = useOcioso({ view: currentView, naMasmorra: soulmonNaMasmorra(gameState), esperando: vescaQueue.length > 0 });
  // Vários elementos que atingiram o limiar de uma vez = UM pop-up em lista; o "já ofereci" de todos é gravado AO MOSTRAR (e de novo ao fechar, p/ quem entrou depois).
  const vescaQueueRef = useRef<string[]>([]);
  vescaQueueRef.current = vescaQueue;
  // Com a Vesca na tela a fila de apresentação espera: um diálogo que monte depois dela a deixa `inert` (botões mortos).
  const [vescaNaTela, setVescaNaTela] = useState(false);
  const pane = paneFor(currentView, labTab);
  /** A área do Mapa da view atual, ou `null` fora de uma área (minimal-ui F4). */
  const area = areaOf(currentView);
  /** O menu ícone da Home (D6). */
  /* Rodada 7 (M8): a lista de missões aberta pelo ícone da Home. */
  /** Os DOIS acessos de missão da Home (07/10/2026): a folha diária e a semanal, cada uma com a sua porta. */
  const [missionsOpen, setMissionsOpen] = useState<null | 'daily' | 'achievements'>(null);
  const abrirMissoes = useCallback(() => setMissionsOpen('daily'), []);
  const fecharMissoes = useCallback(() => setMissionsOpen(null), []);
  const [pendingSheet, setPendingSheet] = useState<{ area: AreaId; lot: string; stallKind?: 'frames'; section?: string } | null>(null);
  /* Rodada 7 (M5): a celebração da meta do dia — liga na virada de "não" para "sim". */
  const [celebrarMeta, setCelebrarMeta] = useState(false);
  /* ONBOARDING_VELADO: Guilda dos Mercenarios (plano §11). Mapa próprio, aberto SÓ segurando o cristal do Mapa por 3 s (dono, 05/11/2026, secreto); cada prédio abre o NPC; escolha e confirmacao rodam em `utils/mercMission.ts`. */
  const [guildaOpen, setGuildaOpen] = useState(false);
  /* ONBOARDING_VELADO por pessoa: o interruptor de build OU o teste do servidor (`/api/velado-teste`, só chega depois do login).
     Os pontos abaixo leem `veladoOn` (estado) e não a constante de módulo, para ligarem sem recarregar. Desligado = idêntico. */
  const [veladoTesterOn, setVeladoTesterOn] = useState(false);
  const veladoOn = ONBOARDING_VELADO || veladoTesterOn;
  useEffect(() => {
    const checar = () => { void getIdToken().then(t => refreshVeladoTester(t)).then(() => setVeladoTesterOn(isOnboardingVelado())); };
    checar();
    return subscribeAuthState(checar);
  }, []);
  /* Cerimônia BB→rookie: o rookie grátis (`/api/free-rookie`) carrega sem travar a UI; falha = sprite inicial pronto. */
  const [freeRookie, setFreeRookie] = useState<'idle' | 'loading' | 'done'>('idle');
  // ⚠️ TESTE (`utils/glitchtamaTeste.ts`): o Desfeito vende o 🌀. A recusa é decidida sobre o estado ATUAL (para a UI) e reconferida
  // dentro do updater (dois toques no mesmo lote não passam do teto nem compram sem saldo).
  const glitchBuyStateRef = useRef(gameState);
  glitchBuyStateRef.current = gameState;
  const comprarGlitchtama = useCallback((): GlitchtamaBuyRefusal | undefined => {
    const refused = glitchtamaBuyRefusal(glitchBuyStateRef.current as never, new Date());
    if (refused) { playErro(); return refused; }
    playCompra();
    setGameState(prev => buyGlitchtama(prev as never, new Date()).state as never);
    return undefined;
  }, [setGameState]);
  const escolherMercenario = useCallback((o: MercOrdem) => { void import('./utils/mercMission').then(m => setGameState(prev => m.escolherMerc(prev, o, playerDayKey(new Date(), prev.playerDayTz)).state)); }, []);
  /* Proposta pendente fora da regra "tarefa de um dia" (save antigo): descartada e sorteada de novo ao abrir a Guilda. */
  useEffect(() => {
    if (!guildaOpen || !gameState.mercMission || gameState.mercMission.done) return;
    void import('./utils/mercMission').then(m => setGameState(prev => m.renovarMercPendente(prev)));
  }, [guildaOpen, gameState.mercMission]);
  const confirmarMercenario = useCallback(() => { void import('./utils/mercMission').then(m => setGameState(prev => m.concluirMerc(prev, playerDayKey(new Date(), prev.playerDayTz)))); }, []);
  /* Opening pré-login (1ª abertura de quem é novo, com Pular; independe do ONBOARDING_VELADO) e "Ver abertura" das Configurações. */
  const [introCinePendente, setIntroCinePendente] = useState(() => tocaCinematicaInicial(readFlag(STORAGE_KEYS.ONBOARDING_COMPLETE))); // /embed: sem cinemática
  const [reverIntro, setReverIntro] = useState(false);
  /* Idioma já escolhido? ESTADO, não leitura do localStorage no render (bug 13/11/2026): o `language` nasce 'en-US', então tocar
     English era `setLanguage('en-US')` sem mudança, o React não re-renderizava e o seletor só saía no próximo render de outra causa. */
  const [idiomaEscolhido, setIdiomaEscolhido] = useState(() => readLocal(STORAGE_KEYS.LANGUAGE) !== null);
  /* ONBOARDING_VELADO: a sequência narrativa roda uma vez, depois do nascimento. Quem já tinha onboarding ao abrir é jogador estabelecido: nunca interrompe. */
  const [sequenciaVista, setSequenciaVista] = useState(() => readFlag(STORAGE_KEYS.ONBOARDING_VELADO_VISTO) || readFlag(STORAGE_KEYS.ONBOARDING_COMPLETE));
  useEffect(() => { void prepararSonsInterface(); return ouvirBotaoBloqueado(); }, []);
  const currentViewRef = useRef(currentView);
  currentViewRef.current = currentView;
  // Id estável de comunidade (Tournament/Biblioteca) — mesmo id do cloud save.
  // Vira o hash do e-mail assim que o onboarding cadastra um (ver
  // handleCompleteOnboarding) — daí o setter, ao contrário do resto do app
  // que troca de identidade via reload.
  const [saveId, setSaveId] = useState(() => {
    let id = readLocal(STORAGE_KEYS.SAVE_ID);
    // Identidade do save: se nao persistir, o jogador vira outra pessoa a cada
    // abertura. E o caso mais grave que existe - a falha AVISA.
    if (!id) { id = newUuid(); writeLocal(STORAGE_KEYS.SAVE_ID, id); }
    return id;
  });
  /* Nascimento: sorteia o BB do pool pela leitura do oráculo (D19). Pool vazio/sem sprite = null = fluxo atual. */
  const bbPoolRef = useRef<BBPoolMod | null>(null);
  useEffect(() => {
    if (initialStageForNewSave() !== 'bb' || bbPoolRef.current) return;
    let vivo = true;
    carregarBBPool().then(m => { if (vivo) bbPoolRef.current = m; }).catch(() => { /* sem chunk: obterBBDoSorteio devolve null = fluxo sem pool */ });
    return () => { vivo = false; };
  }, []);
  const obterBBDoSorteio = useCallback((leitura?: { elemento?: string | null; reino?: string | null }) => {
    if (initialStageForNewSave() !== 'bb') return null;
    const pool = bbPoolRef.current;
    if (!pool) return null;
    const bb = pool.sortearBB(saveId, leitura);
    const url = bb ? pool.BB_POOL_ART[bb.sprite] : undefined;
    return bb && url ? { url, formId: 'bb' } : null;
  }, [saveId]);
  /* D31: pagante ganha o BB exclusivo gerado. `null` (= pool, D30) SÓ com free confirmado; falha/estouro/tier desconhecido = 'esperar'. */
  const obterBBExclusivo = useCallback(async (prompts?: { imagePrompt: string; imagePromptFallback: string }) => {
    if (initialStageForNewSave() !== 'bb' || !prompts) return null;
    const ent = await fetchEntitlement().catch(() => null);
    if (ent && ent.tier !== 'paid') return null;
    const url = await gerarBBExclusivo({
      pago: ent?.tier === 'paid',
      prompts,
      gerar: gerarBBPeloPipeline,
    });
    return url ? { url, formId: 'bb' } : 'esperar' as const;
  }, []);
  const [editModalOpen, setEditModalOpen] = useState(false);
  /** P4 — "Equilibrar minha semana". Só abre por gesto; nunca sozinho. */
  const [balanceOpen, setBalanceOpen] = useState(false);

  const [taskEditModalOpen, setTaskEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createInitialKind, setCreateInitialKind] = useState<'task' | 'habit'>('habit');
  const [createChoiceOpen, setCreateChoiceOpen] = useState(false);
  /* MINI-TUTORIAL DA HOME (Ambra, 25/11/2026; `utils/homeCoach.ts`): item `homeCoach` da fila. Cada gesto real avisa a máquina. */
  const [coach, setCoach] = useState<HomeCoachState | null>(null);
  const coachRef = useRef(coach);
  coachRef.current = coach;
  const avisarCoach = useCallback((e: HomeCoachEvent) => setCoach(s => homeCoachEvent(s, e)), []);
  const [fecharMochilaSignal, setFecharMochilaSignal] = useState(0);
  /** "Comprometer-me com uma tarefa" (3ª opção do +): o modal do começo do dia só com o que ainda não foi comprometido hoje. */
  const [commitMoreOpen, setCommitMoreOpen] = useState(false);
  // F4 do catálogo: o CTA de "+" abre o NAVEGADOR primeiro (docs/PLANO-CATALOGO-ATIVIDADES.md
  // §5); "Algo que não está aqui?" dentro dele é que abre o `CreateModal`
  // legado (inalterado) para criar do zero/tarefa avulsa.
  const [catalogBrowserOpen, setCatalogBrowserOpen] = useState(false);
  const [evolveModalStage, setEvolveModalStage] = useState<string | null>(null);
  /* O modalzinho "quanto subiu cada atributo" (05/11/2026, dono). `pendingEvoStatsRef` é escrito pelo updater do `handleEvolve`
     (idempotente: mesmo valor se o updater rodar 2×) só quando a evolução de fato commita; o efeito logo abaixo do `evolveModalStage`
     o converte em `evoStatsShown` (a cerimônia já fechou ou fecha antes dele entrar na fila). Efêmero: não vai para o save. */
  const pendingEvoStatsRef = useRef<{ delta: EvoStatsDelta; stage: string } | null>(null);
  /** Hábito que acabou de subir de nível (aceitou o convite): a tela cheia de celebração. Efêmero, não vai para o save. */
  const [habitLvUp, setHabitLvUp] = useState<{ name: string; level: number; goal?: string } | null>(null);
  const [evoStatsShown, setEvoStatsShown] = useState<{ delta: EvoStatsDelta; stage: string } | null>(null);
  /* "Elemento novo" (15/11/2026, dono): QUALQUER via que cresça `defeatedElements` (evolução, Feira, luta). `elemVistosRef` = o que já está no dex ou já foi
     mostrado (a base é o dex da abertura, então ninguém vê modal do que já tinha); `elemPendentes` espera na fila; `elemMostrados` é o retrato do que está na tela
     (um modal só, carrossel se forem vários). Efêmero: sem campo novo no save; o "visto" é gravado AO MOSTRAR. */
  const elemVistosRef = useRef<Set<string> | null>(null);
  const [elemPendentes, setElemPendentes] = useState<string[]>([]);
  const [elemMostrados, setElemMostrados] = useState<string[] | null>(null);
  /* Descoberto dentro de uma atividade (luta etc., dono 15/11, §401): a carta ESPERA a navegação principal (Home/Mapa), só abre no fim da atividade. Ligado por `handleElementsDefeated`, desligado ao mostrar. */
  const [elemEsperaSaida, setElemEsperaSaida] = useState(false);
  useEffect(() => {
    const lista = gameState.defeatedElements ?? [];
    if (elemVistosRef.current === null) {
      elemVistosRef.current = new Set(lista);
      /* Retroativo (dono, 15/11): o Soulmon já evoluído cujo elemento ainda não está no dex ganha o desbloqueio E o modal nesta abertura, uma vez só.
         O baseline acima NÃO o inclui (é o dex da abertura), então o desbloqueio vira 'novo' na passada seguinte; no máximo 1 elemento, nunca cai no lote absorvido. */
      if (hasCompletedOnboarding && elementoRetroativo(gameState)) setGameState(prev => applyElementUnlockOnEvolve(prev));
      return;
    }
    const novos = elementosNovos(lista, elemVistosRef.current);
    // um lote enorme é save da nuvem adotado (não é descoberta de agora): entra no dex em silêncio
    if (novos.length > ELEMENTO_NOVO_MAX_LOTE) { novos.forEach(x => elemVistosRef.current?.add(x)); return; }
    setElemPendentes(p => (p.length === novos.length && p.every((x, i) => x === novos[i]) ? p : novos));
  }, [gameState.defeatedElements]);
  // Cerimônia de evolução manual (botão sobre o pet) — {from,to} enquanto aberta
  const [evolutionCeremony, setEvolutionCeremony] = useState<{ from: string; to: string; spent?: number } | null>(null);
  // Leitura do ritmo de cuidado (utils/carePattern.ts): alimenta a vitrine em
  // Estatísticas e desempata o galho na evolução. useMemo porque percorre o
  // histórico e o CompanionHUD é memo().
  const carePatternReading = useMemo(
    // `careHistory` junta tarefas avulsas + atividades recorrentes: sem o log
    // de atividades o ritmo fica cego justamente para o mecanismo principal de
    // hábito do app. É a MESMA função usada pela cerimônia de evolução — a
    // previsão e a decisão não podem ler históricos diferentes.
    () => computeCarePattern(careHistory(gameState)),
    [gameState.completedTasks, gameState.activityLog],
  );

  // ── INCUBAÇÃO (D-G8b/D-G8c, 22/09/2026). Duas peças, e as duas são finas de
  //    propósito: a REGRA mora em `utils/spriteTrigger.ts` e nada dela é
  //    reescrito aqui.
  //
  //    1. O relógio. Existe só para o botão acender sozinho quando a espera
  //       termina — sem ele o jogador teria de recarregar a página para
  //       descobrir que já pode, que é a "conferência compulsiva" que o parecer
  //       R-K manda evitar. Tica de minuto em minuto e **só enquanto há forma
  //       incubando**: fora disso o estado nunca muda e o app não re-renderiza.
  //       ⚠️ Ele NÃO vira contagem na tela — o R-I proíbe dígito que decresce,
  //       barra em tempo real e hora impressa. É relógio de porta, não de vitrine.
  const [agoraParaIncubacao, setAgoraParaIncubacao] = useState(() => new Date());
  const incubandoAlgo = useMemo(
    () => Object.keys(gameState.incubation?.since ?? {}).some(
      f => !incubationReady(gameState.incubation, f, agoraParaIncubacao),
    ),
    [gameState.incubation, agoraParaIncubacao],
  );
  useEffect(() => {
    if (!incubandoAlgo) return;
    const id = setInterval(() => setAgoraParaIncubacao(new Date()), 60_000);
    return () => clearInterval(id);
  }, [incubandoAlgo]);

  /** A forma-destino está incubando AGORA? É o que o aviso da Home pergunta —
   *  derivado, nunca persistido (o nível do Vínculo ensinou por que: dois
   *  donos do mesmo número é o footgun 9 na forma mais cara). */
  const incubandoAgora = useMemo(
    // 💎 31/10/2026 (dono): a espera da evolução passou a ser o CRISTAL — o jogador
    // toca Evoluir com a barra cheia e o Soulmon entra no cristal enquanto a forma
    // nova é desenhada (`utils/evolutionCrystal.ts`). "Tomando corpo" = no cristal.
    () => !!activeCrystal(gameState),
    [gameState.evolutionCrystal, gameState.evolutionStage], // eslint-disable-line react-hooks/exhaustive-deps
  );

  //    2. A escrita. Roda quando o jogador fica APTO, e de propósito **não
  //       olha o acervo de sprites**: `spriteBatch` devolve `null` para conta
  //       em `sprite-lifetime-cap`, forma em `sprite-form-cap` e geração
  //       falha, e amarrar a escrita ao lote deixaria justamente esses
  //       jogadores sem incubação — travados fora da própria evolução, já que
  //       o portão exige uma. É o D-G8d, e o parecer R-M o transformou em régua.
  useEffect(() => {
    setGameState(prev => {
      const novo = incubationFor(
        {
          evolutionStage: prev.evolutionStage,
          evolutionPoints: prev.evolutionPoints,
          points: { power: prev.powerPoints, harmony: prev.harmonyPoints, benevolence: prev.benevolencePoints },
          reading: carePatternReading,
          currentBranch: prev.currentBranch,
          unlockedEvolutions: prev.unlockedEvolutions,
        },
        prev.incubation,
        new Date(),
      );
      // `incubationFor` é idempotente e devolve a MESMA referência quando nada
      // muda — é isso que impede este efeito de virar spam de cloud save.
      return novo === prev.incubation ? prev : { ...prev, incubation: novo };
    });
  }, [gameState.evolutionStage, gameState.evolutionPoints, gameState.powerPoints,
      gameState.harmonyPoints, gameState.benevolencePoints, gameState.currentBranch,
      carePatternReading, setGameState]);

  const [guideModalOpen, setGuideModalOpen] = useState(false);
  // Loja — hoje é a área Mercado do Mapa (`navigation.ts`).
  // Créditos (monetização) — modal próprio, aberto pelo menu sanduíche.
  const [creditsOpen, setCreditsOpen] = useState(false);
  /** WP5.7 — a Nova Leitura (o que era o reroll por sorteio). */
  const [newReadingOpen, setNewReadingOpen] = useState(false);
  const [rebirthOpen, setRebirthOpen] = useState(false);
  /** WP2.4 — a cerimônia do marco. `null` = nenhuma acontecendo. */
  const [milestoneCeremony, setMilestoneCeremony] = useState<
    { tier: string; habitName: string; text: string; dateLabel: string; reducedMotion: boolean } | null
  >(null);
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [resetOnboardingOpen, setResetOnboardingOpen] = useState(false);
  const [hpBannerDismissed, setHpBannerDismissed] = useState(false);
  /** O convite ao Refúgio foi aceito: a área Jogos monta já com a respiração aberta (one-shot). */
  const [refugeLaunch, setRefugeLaunch] = useState(false);
  /** §486: o modal de minigames do Fliperama de Canto (sobre a Home) e o jogo que ele pediu (abre na área Jogos). */
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [arcadeGame, setArcadeGame] = useState<SalaoGame | null>(null);
  /** O jogo em andamento veio do Fliperama: sair dele volta DIRETO à Home (§487). */
  const [arcadeFromHome, setArcadeFromHome] = useState(false);
  /* SLOT DO DIA — a linha "+N avisos" nasce RECOLHIDA. Estado de VISTA, fora
     do GameState de propósito (não vira cloud save a cada toque). */
  const [avisosAbertos, setAvisosAbertos] = useState(false);
  /* F3 (beta-2): a fila de avisos é MONTADA no corpo da Home (abaixo) e LIDA pelo botão do canto e pela folha, lá no fim do render. */
  const avisosDoDia: { lista: { key: string; node: ReactNode }[] } = { lista: [] };
  /* Folha dos check-ins (beta-2 4.1): estado de VISTA; vive no App (não no aviso) para sobreviver ao resgate, que apaga o aviso. */
  const [checkInsAbertos, setCheckInsAbertos] = useState(false);
  /* Etapas na Home nascem RECOLHIDAS (G1): uma atividade de 4 etapas ocupava 5
     linhas e comia sozinha a dobra. Estado de VISTA, não de jogo — de propósito
     fora do GameState, para não virar cloud save a cada toque. */
  /* Beta-2 (2.2): o que a pessoa abriu/recolheu na lista do dia sobrevive a
     navegar, atualizar e reabrir (preferência de tela do APARELHO, não save).
     Sem escolha, a linha com filhos fica aberta enquanto houver pendente e
     recolhe quando todos concluem (`utils/atividadesLista.ts`). */
  const [expandedRituals, setExpandedRituals] = useState<Record<string, boolean>>(
    () => parseRitualOpen(readLocal(STORAGE_KEYS.RITUAL_OPEN)),
  );
  const handleExpandRitual = useCallback((key: string, open: boolean) => setExpandedRituals(prev => {
    if (prev[key] === open) return prev;
    const { [key]: _antigo, ...resto } = prev; // reinserir no fim = o mais recente sobrevive ao teto
    const next = { ...resto, [key]: open };
    writeLocal(STORAGE_KEYS.RITUAL_OPEN, serializeRitualOpen(next), { silent: true });
    return next;
  }), []);
  const [messageTrigger, setMessageTrigger] = useState(0);
  const [feedAnim, setFeedAnim] = useState<{ emoji: string; n: number } | null>(null);
  /* O `n` é sequência própria (nunca volta a 1) porque o sinal se apaga depois
     da animação: `feedAnim` entra no `busy` da geração de sprite, e um sinal
     que nunca se apagava deixava a fila travada para sempre após a 1ª comida. */
  const feedSeqRef = useRef(0);
  const feedAnimTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dispararFeedAnim = useCallback((emoji: string) => {
    feedSeqRef.current += 1;
    setFeedAnim({ emoji, n: feedSeqRef.current });
    if (feedAnimTimerRef.current) clearTimeout(feedAnimTimerRef.current);
    feedAnimTimerRef.current = setTimeout(() => setFeedAnim(null), 1600);
  }, []);
  useEffect(() => () => { if (feedAnimTimerRef.current) clearTimeout(feedAnimTimerRef.current); }, []);
  const [careEvent, setCareEvent] = useState<CareEvent | null>(null);
  const [showEvolutionChoice, setShowEvolutionChoice] = useState(false);
  const [useAI, setUseAI] = useState(true);
  const [soundMuted, setSoundMuted] = useState(() => isMuted());
  const [evolutionFlash, setEvolutionFlash] = useState(false);
  const [newItemsReady, setNewItemsReady] = useState(false);
  // Sleep state persists across app close/reopen — the pet stays asleep until woken.
  const [isSleeping, setIsSleeping] = useState(() => readFlag(STORAGE_KEYS.IS_SLEEPING));
  // O teto de comida por hora mora no SAVE (`gameState.careCaps.feedTimes`), e
  // não mais no localStorage: com PWA e APK o contador por aparelho dava 12
  // comidas/hora ao mesmo jogador. Ver utils/careCaps.ts.
  // Bumped when a feed is refused for being full → pet says it's full.
  const [fullSignal, setFullSignal] = useState(0);
  /** WP3.2 — os gestos que eram mudos. O `kind` escolhe a tabela de frases
   *  (`utils/petVoice.ts`); o `n` é o que dispara. */
  const [speakSignal, setSpeakSignal] = useState<{ n: number; kind: PetVoiceKind } | undefined>();
  /** WP1.3 — marca um dos três gestos do primeiro dia. Pura e idempotente
   *  (`markGesture` devolve a MESMA referência), então pode entrar direto no
   *  updater sem violar o footgun 6. */
  const marcarGestoDoDia = useCallback((gesto: FirstDayGesture) => {
    setGameState(prev => {
      const hoje = playerDayKey(new Date(), prev.playerDayTz);
      // Só marca DENTRO do primeiro dia: fora dele o registro nem existe mais.
      if (!prev.firstDay || prev.firstDay.day !== hoje) return prev;
      const next = markGesture(prev.firstDay, gesto);
      return next === prev.firstDay ? prev : { ...prev, firstDay: next };
    });
  }, []);

  /* RITMO DAS REFEIÇÕES — qualquer gesto de cuidado (comer, banho, carinho,
     concluir algo, "dizer oi") atende a janela de refeição aberta, se houver.
     `markMealDone` é PURA e idempotente (devolve a mesma referência sem janela
     aberta), então entra direto no updater (footgun 6). NÃO concede nada: o
     que cada gesto rende continua sendo dele, sob o teto dele. A ÚNICA coisa concedida pela janela em si é
     `XP_MEAL_INVITE` de Vínculo (REGISTRO §184). */
  const isSleepingRefeicao = useRef(isSleeping);
  isSleepingRefeicao.current = isSleeping;
  const atenderRefeicao = useCallback((kind: MealInviteKind) => {
    setGameState(prev => {
      const agora = new Date();
      const next = markMealDone(prev, agora, kind, isSleepingRefeicao.current);
      /* Só na TRANSIÇÃO (janela passou a atendida): `markMealDone` devolve a mesma referência sem janela aberta e
         `done` só cresce, então 1 refeição = 1 XP de Vínculo, no máximo 3 por dia. Sem contador, sem sequência. */
      return next === prev ? prev : awardBondXP(next, { kind: 'mealInvite' }, playerDayKey(agora, prev.playerDayTz));
    });
  }, []);


  /* ⏱️ A REGENERAÇÃO DA ENERGIA (beta-2 3.4/3.5, `utils/hunger.ts`): a energia sobe com o TEMPO, na velocidade que a fome permite, e o
     que vale é o relógio gravado no save (`energyClock`) — nunca um contador de tela. Este efeito só ACERTA o estado a cada 15 s e quando a
     aba volta ao foco (o app pode ter ficado fechado por horas); `settleEnergy` devolve a MESMA referência sem unidade nova, então não
     há re-render nem escrita à toa. O que a Home mostra (`energyStatus`) é calculado sobre o mesmo estado e as mesmas fronteiras. */
  useEffect(() => {
    // A penalidade de fome (`utils/hungerPenalty.ts`) roda no MESMO tick, por timestamp do save: devolve a mesma referência sem janela nova.
    const acertar = () => setGameState(prev => { const now = Date.now(); return isDemoMode(prev) ? keepDemoVitalsFull(prev, now) : applyHungerPenalty(tickEnergy(prev, now), now); });
    acertar();
    const id = setInterval(acertar, 15_000);
    const aoVoltar = () => { if (document.visibilityState === 'visible') acertar(); };
    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener('focus', acertar);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', aoVoltar); window.removeEventListener('focus', acertar); };
  }, [setGameState]);

  /* 💤 BÔNUS DE SONO DA ENERGIA (REGISTRO §177): a troca do estado de sono REAL (`isSleeping`: gesto, sono automático ou app aberto com o
     pet dormindo) é registrada no relógio da energia (`setSleeping`), que acerta o trecho anterior com o estado antigo. Roda DEPOIS do
     tick acima (mesma montagem): o intervalo com o app fechado conta com o sono que ficou registrado. Idempotente. */
  useEffect(() => {
    setGameState(prev => (isDemoMode(prev) ? prev : setSleeping(prev, Date.now(), isSleeping)));
  }, [isSleeping, setGameState]);

  /* Telemetria do ritmo: dispara quando uma janela PASSA a constar como
     atendida NESTA sessão (comparando com o render anterior) — fora do updater
     (footgun 6) e sem reagir a save adotado da nuvem (a referência inicial é
     a do primeiro render). Só vai se a telemetria já tem consentimento: `track`
     é o mesmo funil de sempre. */
  const refeicoesAtendidasRef = useRef<string>(`${gameState.mealRitual?.day}|${gameState.mealRitual?.done.join(',')}`);
  useEffect(() => {
    const rec = gameState.mealRitual;
    const chave = `${rec?.day}|${rec?.done.join(',')}`;
    if (chave === refeicoesAtendidasRef.current) return;
    const [diaAnterior, anterior = ''] = refeicoesAtendidasRef.current.split('|');
    refeicoesAtendidasRef.current = chave;
    const novas = rec ? rec.done.filter(m => rec.day !== diaAnterior || !anterior.split(',').includes(m)) : [];
    if (novas.length === 1 && rec?.lastKind) {
      track('meal_ritual', { meal: MEAL_KEYS.indexOf(novas[0]), kind: MEAL_KIND_CODE[rec.lastKind] });
    }
  }, [gameState.mealRitual]);

  const falar = useCallback((kind: PetVoiceKind) => {
    setSpeakSignal(prev => ({ n: (prev?.n ?? 0) + 1, kind }));
  }, []);
  /** O carinho fala UMA vez por sessão: o gesto é repetido dezenas de vezes
   *  por dia, e um bicho que comenta toda esfregada vira ruído. */
  const rubFalouRef = useRef(false);
  // Daily report: shown once per day, on the first open after the reset ran.
  const [showDailyReport, setShowDailyReport] = useState(false);
  /** Recap da evolução (REGISTRO §190): nasce quando o resumo do dia é MOSTRADO e há progresso; a fila o põe logo depois dele. */
  const [evoRecap, setEvoRecap] = useState<EvoRecap | null>(null);
  // A virada do dia. Subiu para ANTES da geração incremental porque o
  // `rolloverPending` que ela devolve entra no `busy` do lote (X-7) -- ordem de
  // hook, não de lógica: continua incondicional e única.
  const { rolloverPending } = useDailyReset({
    gameState,
    setGameState,
  });

  // ── Geração incremental de sprite (spec `soulmon-02/spec-geracao-incremental.md`)
  //    A regra não mora aqui: o gatilho é `utils/spriteTrigger.ts`, o acervo é
  //    `utils/spriteLibrary.ts`, e a forma-destino vem da MESMA
  //    `evolutionTarget()` que a cerimônia commita — nada de quarta cópia.
  // O corvinho do administrador (`utils/corvoPet.ts`) tem arte fixa por forma:
  // enquanto a marca existir, o acervo gerado fica guardado no save mas não é
  // desenhado — senão `displaySprite` venceria o corvo em todo lugar.
  const petIsCorvo = isCorvo(gameState);
  const petLine = spriteLineOf(gameState);
  const spriteAcervo = useMemo(
    () => (petIsCorvo ? emptySpriteLibrary() : libraryOf(gameState)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [petIsCorvo, gameState.spriteLibrary],
  );
  /** O acervo como o VISOR o vê: a forma alternativa equipada ocupa a chave da forma (`utils/formasAlternativas.ts`). Só exibição. */
  // A arte nova do cristal fica fora das telas até a cerimônia (`semArteNovaDoCristal`); a geração segue lendo o acervo inteiro.
  const acervoNaTela = useMemo(() => semArteNovaDoCristal(spriteAcervo, activeCrystal(gameState), crystalSpriteKey(gameState, spriteAcervo)), [spriteAcervo, gameState.evolutionCrystal, gameState.evolutionStage]); // eslint-disable-line react-hooks/exhaustive-deps
  const spriteVisor = useMemo(() => spriteVisorOf(acervoNaTela, gameState.formasAlt, gameState.formaAltEquipada), [acervoNaTela, gameState.formasAlt, gameState.formaAltEquipada]);
  /** A chave de acervo da forma ATUAL (a alternativa equipada, se houver). */
  const chaveAtual = chaveDaFormaEquipada(gameState.evolutionStage, gameState.formasAlt, gameState.formaAltEquipada);
  /** A chave da forma-destino do cristal: com outro elemento num estágio já visitado, é a forma alternativa (arte NOVA). */
  const cristalAlvo = activeCrystal(gameState);
  const cristalKey = crystalSpriteKey(gameState, spriteAcervo);
  const updateSpriteLibrary = useCallback(
    (fn: (prev: SpriteLibrary) => SpriteLibrary) =>
      setGameState(prev => ({ ...prev, spriteLibrary: fn(prev.spriteLibrary ?? emptySpriteLibrary()) })),
    [setGameState],
  );
  /** §232: as formas por desenhar pedem o elemento combinado do estágio. */
  // Pistas visuais de elemento: tabela em chunk lazy (orçamento de bytes); quando chega, os prompts de sprite são recalculados.
  const [descritoresTick, setDescritoresTick] = useState(0);
  useEffect(() => { void carregarDescritoresElemento(); return aoCarregarDescritores(() => setDescritoresTick(t => t + 1)); }, []);
  const pocoesDoSprite = useMemo(() => pocoesDoEstado(gameState), [gameState.potionElement, gameState.evolutionStage]); // eslint-disable-line react-hooks/exhaustive-deps
  const stagesDoSprite = useMemo(() => stagesComElemento(gameState.soulmonStages, gameState.elementoJornada, pocoesDoSprite, gameState.soulmonMeta?.dominantElement, formasDasPocoes(gameState)), [gameState.soulmonStages, gameState.elementoJornada, pocoesDoSprite, gameState.soulmonMeta?.dominantElement, gameState.evolutionStage, gameState.potionElement, descritoresTick]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Este save tem arte própria? É a pergunta do CRISTAL: não depende do chunk das pistas ter chegado (no boot ele ainda não chegou). */
  const temArtePropria = (!gameState.demoCharacterId || gameState.accountTier === 'paid') && !petIsCorvo && (gameState.soulmonStages?.length ?? 0) > 0;
  const spriteGenOn = temArtePropria && descritoresCarregados(); // só gera com as pistas de elemento já carregadas (chunk lazy)
  /** De onde a forma equipada veio: a arte da forma anterior é a referência de todo redesenho dela. */
  const linhagemDoSprite = { branch: gameState.currentBranch, unlocked: gameState.unlockedEvolutions, formasAlt: gameState.formasAlt, formaAltEquipada: gameState.formaAltEquipada };
  /* CRISTAL SEM ARTE DE RESERVA (dono 02/12/2026, `utils/evolutionCrystal.ts`): falha da geração da forma-destino = conta no cristal (persistido);
     a 2ª seguida avisa sem culpa e deixa o rastro do protocolo; depois repete a cada 10 min até dar certo. Devolve a próxima tentativa (epoch ms). */
  const falhaDoCristal = (formId: string, kind: string): number => {
    const agora = Date.now();
    const c = activeCrystal(gameStateRef.current);
    if (!c) return agora;
    const r = registrarFalhaCristal(c, agora);
    setGameState(prev => { const pc = activeCrystal(prev); return pc ? { ...prev, evolutionCrystal: registrarFalhaCristal(pc, agora).crystal } : prev; });
    console.warn('[cristal] geração falhou', { forma: formId, tipo: kind, falhas: r.crystal.fails, proxima: new Date(r.crystal.next ?? agora).toISOString() });
    if (r.avisar) toast(tx('Está demorando mais que o normal. Tente voltar em breve.', "It's taking longer than usual. Try coming back soon."));
    if (deveRelatarFalhaCristal(kind, r.crystal.fails ?? 0)) void relatarFalhaGeracao(formId, kind, r.crystal.fails ?? 0);
    return r.crystal.next ?? agora;
  };
  const spriteGen = useSpriteGeneration({
    onCrystalFailure: falhaDoCristal,
    onCrystalSuccess: (formId) => { if ((activeCrystal(gameStateRef.current)?.fails ?? 0) >= 1) void limparFalhaGeracao(formId); },
    crystalRetryAt: gameState.evolutionCrystal?.next,
    trigger: {
      evolutionStage: gameState.evolutionStage,
      currentBranch: gameState.currentBranch,
      unlockedEvolutions: gameState.unlockedEvolutions,
      evolutionPoints: gameState.evolutionPoints,
      points: { power: gameState.powerPoints, harmony: gameState.harmonyPoints, benevolence: gameState.benevolencePoints },
      reading: carePatternReading,
      // 💎 O lote da próxima forma só parte com o Soulmon NO CRISTAL (31/10/2026).
      crystalFormId: cristalKey,
      currentKey: chaveAtual,
    },
    library: spriteAcervo,
    updateLibrary: updateSpriteLibrary,
    stages: stagesDoSprite,
    formas: linhagemDoSprite,
    dayKey: dayKeyOf(new Date()),
    // As quatro regras de janela do §3.3: nada parte (e nada troca de rosto)
    // durante a VIRADA DO DIA, a cerimônia, o relatório diário ou uma animação
    // de cuidado.
    //
    // ⚠️ X-7: até 26/08/2026 este comentário dizia "as quatro" e enumerava três
    // — a virada faltava no valor. O sinal vem do `useDailyReset`, dono único da
    // regra, em vez de recalculado aqui: o próprio `useDailyReset.ts` avisa por
    // escrito contra a segunda cópia.
    // No CRISTAL, cocô/refeição não seguram o lote: o rosto não troca (ele está no cristal) e a evolução precisa concluir com o app aberto.
    busy: rolloverPending || !!evolutionCeremony || showDailyReport || (!cristalKey && (!!careEvent || !!feedAnim)),
    // NÃO é pré-checagem de tier (quem decide é o servidor): é o corte de quem
    // não tem árvore própria e portanto não teria prompt para mandar.
    enabled: spriteGenOn,
    // F-1: a ocasiao A (`birthBatch`) nao tinha chamador, e quem paga chegava ao
    // reveal vendo a MESMA arte de reserva do demo gratis -- o primeiro sprite
    // proprio so nascia na vespera da primeira evolucao, dias depois.
    //
    // A pergunta e do ACERVO, nao de identidade: `isNewbornLibrary` documenta
    // por que isto NAO depende do `GET /api/whoami` (que nao existe e nao tem
    // dono). `birthBatch` ja filtra o que existe, entao ligar isto nao pode
    // gerar duas vezes.
    // Início BB: no BB a forma de nascimento é o BB (pedido abaixo); o rookie só é desenhado no cristal da 1ª evolução (D17).
    newborn: isNewbornLibrary(spriteAcervo) && !isBBStage(gameState.evolutionStage),
  });
  /* 💎 O CRISTAL (31/10/2026, dono): a fase vem de `utils/evolutionCrystal.ts` — gerando · falhou · pronto. */
  const cristal = activeCrystal(gameState);
  const [cristalPulado, setCristalPulado] = useState<string | null>(null);
  /** `since` do cristal cujo aviso de espera está aberto (não vai para o save: voltar ao app não reabre). */
  const [avisoCristal, setAvisoCristal] = useState<string | null>(null);
  const [agoraCristal, setAgoraCristal] = useState(() => Date.now());
  useEffect(() => {
    if (!cristal) return;
    const id = setInterval(() => setAgoraCristal(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [cristal]);
  const promptRookie = gameState.rookieExclusivo;
  // Quem compra segue a regra de pagante: o grátis nunca é pedido para conta paga.
  const esperaRookie = precisaRookieGratis({ crystal: cristal, stage: gameState.evolutionStage, geraProprio: temArtePropria || gameState.accountTier === 'paid', temPrompt: !!promptRookie, library: spriteAcervo });
  // Rookie exclusivo grátis: parte do cristal ou, se falhou, de uma abertura seguinte. Falha = segue com o inicial pronto.
  useEffect(() => {
    if (!esperaRookie || !promptRookie || freeRookie !== 'idle') return;
    setFreeRookie('loading');
    const dayKey = playerDayKey(new Date(), gameState.playerDayTz);
    void pedirFreeRookie(promptRookie.imagePrompt, promptRookie.imagePromptFallback).then(image => {
      // Resposta que chega depois da revelação paga (que apaga o `rookieExclusivo`) é descartada.
      if (image) setGameState(prev => (prev.rookieExclusivo
        ? { ...prev, spriteLibrary: recordSprite(prev.spriteLibrary ?? emptySpriteLibrary(), { url: image, formId: 'rookie', at: Date.now() }, { adopt: 'now', dayKey }) }
        : prev));
      setFreeRookie('done');
    });
  }, [esperaRookie, promptRookie, freeRookie, gameState.playerDayTz, setGameState]);
  // Receptáculo (D-27): no rookie, o BB vira o Rookie selvagem do elemento do Oráculo; sem arte, fica o inicial.
  const rookieSelvagem = rookieDoReceptaculo(gameState);
  useEffect(() => {
    if (!rookieSelvagem) return;
    const dayKey = playerDayKey(new Date(), gameState.playerDayTz);
    updateSpriteLibrary(prev => recordSprite(prev, { url: rookieSelvagem, formId: 'rookie', at: Date.now() }, { adopt: 'now', dayKey }));
  }, [rookieSelvagem]); // eslint-disable-line react-hooks/exhaustive-deps
  const cristalFase: CrystalPhase | null = !cristal ? null
    : freeRookie === 'loading' || (esperaRookie && freeRookie === 'idle') ? 'gerando'
    : crystalPhase({
      crystal: cristalKey ? { ...cristal, to: cristalKey } : cristal,
      library: spriteAcervo,
      canGenerate: temArtePropria && (gameState.soulmonStages ?? []).some(st => creatureFormId(st) === cristal.to),
      generating: spriteGen.generating,
      now: agoraCristal,
      skipped: cristalPulado === cristal.since,
    });
  const cristalFaseRef = useRef(cristalFase);
  cristalFaseRef.current = cristalFase;
  /* Pronto → ele TRANSFORMA: a cerimônia abre sozinha na Home ou no Centro de Evolução (nunca no meio de um minijogo). */
  const cristalNaTela = currentView === 'home' || (areaOf(currentView) === 'laboratorio' && labTab === 'evolution');
  useEffect(() => {
    if (!cristal || cristalFase !== 'pronto' || evolutionCeremony || !cristalNaTela) return;
    setEvolutionCeremony({ from: cristal.from, to: cristal.to, spent: gaugeGoalFor(cristal.from, gameState.unlockedEvolutions) });
  }, [cristal, cristalFase, evolutionCeremony, cristalNaTela, gameState.unlockedEvolutions]);
  const handleCristalRetry = useCallback(() => { if (cristal) spriteGen.retry(cristalKey ?? cristal.to); }, [cristal, cristalKey, spriteGen]);
  const handleCristalSeguir = useCallback(() => { if (cristal) setCristalPulado(cristal.since); }, [cristal]);
  /* "CHOCANDO" (20/10/2026, dono): quem tem criatura do oráculo mas ainda não recebeu NENHUM sprite próprio (a geração leva um tempo) vê o cristal com
     o ser dentro e "seu Soulmon está chocando", em vez do inicial de reserva. Entra no jogo e no tutorial normalmente; quando o sprite chega o visor
     troca com o fade de sempre. Para quando a geração para de vez (teto da conta ou da forma): aí volta a arte de reserva, nunca um cristal eterno. */
  /* INÍCIO BB (`utils/inicioBB.ts`): o Soulmon fica NO CRISTAL até a pessoa chocá-lo; a arte do BB não aparece antes do chocar. */
  const [bbNasc, setBbNasc] = useState<BBNascimento | null>(() => lerBBNascimento());
  const bbNoCristal = aguardandoChocar(bbNasc, gameState.evolutionStage);
  const spriteBB = petIsCorvo ? corvoSpriteFor('rookie') : spriteAcervo.sprites.bb?.url; // o acervo do corvo é sempre vazio e a linha não tem arte de BB
  const petChocando = bbNoCristal || ((!gameState.demoCharacterId || gameState.accountTier === 'paid') && !petIsCorvo && (gameState.soulmonStages?.length ?? 0) > 0
    && isNewbornLibrary(spriteAcervo) && !isAccountCapped(spriteAcervo) && !isFormCapped(spriteAcervo, gameState.evolutionStage));
  // Criatura do oráculo (nunca o inicial de fogo de reserva, mesmo se a geração falhar/estiver no teto).
  const petOraculo = (!gameState.demoCharacterId || gameState.accountTier === 'paid') && !petIsCorvo && (gameState.soulmonStages?.length ?? 0) > 0;
  // Registra os sprites próprios (e o cristal enquanto chocam) para as telas que escolhem a arte do pet só por `getSpriteForStage`.
  // Porte da criatura (utils/spriteScale.ts): semente estável do save, escrita em render como `setOwnSprites` logo abaixo.
  setPetSizeSeed(sizeSeedOf(gameState));
  // Render-time de propósito: telas abertas depois já leem o valor certo; `setOwnSprites` é idempotente (ver utils/sprites.ts).
  useMemo(() => {
    const map = bbNoCristal ? {} : mapaDeSpritesProprios(spriteVisor);
    setOwnSprites(map, petChocando || petOraculo ? PLACEHOLDER_ART.forming : undefined);
  }, [spriteVisor, petChocando, petOraculo, bbNoCristal]);
  /**
   * A DESCOBERTA do Passeio (05/11/2026): o Soulmon novo entra no Drive (`bestiary`) e o relatório do dia guarda a chave NA MESMA
   * escrita: fechar o app antes de sair do resumo e reabrir não pode sortear um segundo Soulmon no mesmo dia. Idempotente.
   */
  const handleStrollDiscover = useCallback((key: string) => {
    setGameState(prev => {
      const seen = applyBestiarySeen(prev, key);
      const rep = seen.lastDayReport;
      return rep && !rep.strollDiscovered ? { ...seen, lastDayReport: { ...rep, strollDiscovered: key } } : seen;
    });
  }, [setGameState]);
  /** FORMAS ALTERNATIVAS (05/11/2026): equipar uma forma já desbloqueada (cosmético; a regra é de `utils/formasAlternativas.ts`). */
  const handleEquipFormaAlt = useCallback((formId: string, elemento: string) => {
    setGameState(prev => equiparFormaAltEstado(prev, formId, elemento));
  }, [setGameState]);
  // Toda ação sobre a arte de uma forma age na chave da forma EQUIPADA (`chaveDaFormaEquipada`), nunca no id do estágio.
  const chaveDe = useCallback((formId: string) => chaveDaFormaEquipada(formId, gameState.formasAlt, gameState.formaAltEquipada), [gameState.formasAlt, gameState.formaAltEquipada]);
  /* USAR A POÇÃO (30/11/2026, `utils/potionForm.ts`): confirmação, desenho (se a arte não existe), consumo e equipar numa escrita só. */
  const [pocaoPedida, setPocaoPedida] = useState<string | null>(null);
  // D-72: tentou usar um 🌟 com outro ativo → pop-up Converter (🌟 → 🌀) / Cancelar. Guarda os dias que faltam.
  const [douradoConflito, setDouradoConflito] = useState<number | null>(null);
  const pedirPocaoRef = useRef<(key: string) => void>(() => {});
  pedirPocaoRef.current = (key: string) => {
    const p = planPotionForm(gameState, key, temArtePropria);
    if ('refused' in p) { toast(potionRefusalText(p.refused, language === 'pt-BR')); return; }
    setFecharMochilaSignal(n => n + 1); // o modal de itens fecha; o pop-up de confirmação assume
    setPocaoPedida(key);
  };
  /* A POÇÃO NO CRISTAL (14/12/2026, dono): confirmar põe o Soulmon no cristal na Home (`gameState.pocaoEmCurso`, sobrevive a fechar o
     app); o desenho corre por baixo e a cerimônia só toca com a forma desenhada. A poção só é consumida no commit (`concluirPocao`). */
  type PocaoCena = { formKey: string; element: string; formId: string; fromUrl?: string; toUrl?: string };
  const [pocaoCena, setPocaoCena] = useState<PocaoCena | null>(null);
  const pocaoCenaRef = useRef<PocaoCena | null>(null);
  const abrirCena = (c: PocaoCena) => { pocaoCenaRef.current = c; setPocaoCena(c); };
  const fecharCena = () => { pocaoCenaRef.current = null; setPocaoCena(null); };
  const largarPocao = () => setGameState(prev => ({ ...prev, pocaoEmCurso: undefined }));
  const avisoPocaoMudou = () => toast(tx('O estado do Soulmon mudou. A poção continua com você.', 'Your Soulmon changed meanwhile. The potion is still yours.'));
  const concluirPocao = () => {
    const c = pocaoCenaRef.current;
    if (!c) return;
    if (!applyPotionForm(gameStateRef.current, c.formKey, c.element)) {
      largarPocao();
      avisoPocaoMudou();
      fecharCena();
      return;
    }
    setGameState(prev => applyPotionForm(prev, c.formKey, c.element) ?? prev);
    playEvolve();
  };
  const usarPocao = (key: string) => {
    setPocaoPedida(null);
    const p = planPotionForm(gameStateRef.current, key, temArtePropria);
    if ('refused' in p) { toast(potionRefusalText(p.refused, language === 'pt-BR')); return; }
    const curso: PocaoEmCurso = { formKey: p.formKey, element: p.element, formId: p.formId, since: new Date().toISOString() };
    setGameState(prev => (pocaoAtiva(prev) || prev.evolutionStage !== p.formId ? prev : { ...prev, pocaoEmCurso: curso }));
  };
  const pocao = pocaoAtiva(gameState);
  const pocaoArte = pocao ? spriteAcervo.sprites[pocao.formKey]?.url : undefined;
  /** `since` do pedido em voo (um por cristal); cancelar tira o `since` do save e o resultado atrasado não mexe em nada. */
  const pocaoPedindoRef = useRef<string | null>(null);
  const [pocaoRepete, setPocaoRepete] = useState(0);
  // Pede o desenho: na confirmação e, se o app fechou no meio, de novo no boot.
  useEffect(() => {
    const c = gameState.pocaoEmCurso;
    if (!c) return;
    if (c.formId !== gameState.evolutionStage) { largarPocao(); avisoPocaoMudou(); return; }
    if (pocaoArte !== undefined || pocaoPedindoRef.current === c.since || !descritoresCarregados() || spriteGen.generating.length) return;
    // Falhas seguidas: espera o horário marcado (10 min, persistido) em vez de insistir.
    if (!cristalPodeTentar(c, Date.now())) {
      const t = setTimeout(() => setPocaoRepete(n => n + 1), c.next! - Date.now());
      return () => clearTimeout(t);
    }
    const isPt = language === 'pt-BR';
    const falhar = (texto: string) => { largarPocao(); toast(texto); };
    const p = planPotionForm({ ...gameState, pocaoEmCurso: undefined }, potionKey(c.element), temArtePropria);
    if ('refused' in p) { falhar(potionRefusalText(p.refused, isPt)); return; }
    const stage = stagesComElemento(gameState.soulmonStages, gameState.elementoJornada, { [fichaStageOf(c.formId)]: c.element }, gameState.soulmonMeta?.dominantElement)
      ?.find(st => creatureFormId(st) === c.formId);
    if (p.formKey !== c.formKey || !stage) { falhar(potionDrawFailText('error', isPt)); return; }
    pocaoPedindoRef.current = c.since;
    const atual = () => gameStateRef.current.pocaoEmCurso?.since === c.since;
    void pedirPocaoComRetomada(() => spriteGen.potion(c.formKey, stage, p.referencia), {
      agora: Date.now, limiteMs: POCAO_TIMEOUT_MS, atual,
      // App suspenso/rede caída: espera voltar a ficar visível e dá um respiro antes de pedir de novo.
      esperar: async () => {
        while (document.visibilityState === 'hidden') await new Promise<void>(res => { const f = () => { document.removeEventListener('visibilitychange', f); res(); }; document.addEventListener('visibilitychange', f); });
        await new Promise(res => setTimeout(res, 3000));
      },
    }).then(r => {
      // A arte paga vai ao acervo mesmo se o jogador desistiu.
      if (!('reason' in r)) {
        updateSpriteLibrary(prev => recordSprite(prev, r.entry, { adopt: 'now' }));
        if (c.fails) void limparFalhaGeracao(c.formKey);
        return;
      }
      if (!atual()) return;
      // Outro desenho ocupando o gerador: o cristal espera e pede de novo.
      if (r.reason === 'busy') { setTimeout(() => { pocaoPedindoRef.current = null; setPocaoRepete(n => n + 1); }, 5000); return; }
      if (potionDefinitiva(r.reason)) { falhar(potionDrawFailText(r.reason, isPt)); return; }
      // Como o cristal da evolução: fica, conta a falha e tenta de novo (a poção só sai no commit; Cancelar devolve).
      const f = registrarFalhaCristal(gameStateRef.current.pocaoEmCurso!, Date.now());
      pocaoPedindoRef.current = null;
      setGameState(prev => (prev.pocaoEmCurso?.since === c.since ? { ...prev, pocaoEmCurso: f.crystal } : prev));
      if (f.avisar) toast(tx('Está demorando mais que o normal. Tente voltar em breve.', "It's taking longer than usual. Try coming back soon."));
      if (deveRelatarFalhaCristal(r.reason, f.crystal.fails ?? 0)) void relatarFalhaGeracao(c.formKey, r.reason, f.crystal.fails ?? 0);
    });
  }, [gameState.pocaoEmCurso, gameState.evolutionStage, pocaoArte, descritoresTick, spriteGen.generating, pocaoRepete]); // eslint-disable-line react-hooks/exhaustive-deps
  // Forma desenhada → a cerimônia abre sozinha na Home ou no Centro de Evolução, como no cristal da evolução.
  useEffect(() => {
    if (!pocao || pocaoArte === undefined || pocaoCena || evolutionCeremony || !cristalNaTela) return;
    abrirCena({ formKey: pocao.formKey, element: pocao.element, formId: pocao.formId, fromUrl: displaySprite(spriteVisor, pocao.formId)?.url, toUrl: pocaoArte });
  }, [pocao, pocaoArte, pocaoCena, evolutionCeremony, cristalNaTela]); // eslint-disable-line react-hooks/exhaustive-deps
  const cancelarPocao = () => { largarPocao(); setBackpackSignal(1); /* a poção volta à mochila (dono 06/12/2026) */ };
  const handleTuneVisor = useCallback((formId: string) => spriteGen.tune(chaveDe(formId)), [spriteGen, chaveDe]);
  /* O botao "Tentar de novo" do card de falha de credencial. Nasceu INERTE no
     commit 60b0c89b: `onRetrySprite` e opcional, entao a prop faltando nao
     acusava nada nem no TypeScript nem na suite, e o botao simplesmente nao
     era desenhado. Quem manda continua sendo `canManualRetry` (teto manual de
     3 e cooldown de 60 s), dentro do hook — este handler nao decide nada e nao
     abre um segundo caminho de geracao. */
  const handleRetrySprite = useCallback((formId: string) => spriteGen.retry(chaveDe(formId)), [spriteGen, chaveDe]);
  /* O anúncio é PONTUAL: some depois de anunciado, para a região viva não
     repetir a mesma frase na próxima mudança dela. 4s é o suficiente para um
     leitor de tela ler "Visor sintonizado" sem cortar. */
  const { tunedAnnouncement: visorAnunciou, clearAnnouncement: limparAnuncio } = spriteGen;
  useEffect(() => {
    if (!visorAnunciou) return;
    const t = setTimeout(limparAnuncio, 4000);
    return () => clearTimeout(t);
  }, [visorAnunciou, limparAnuncio]);

  // X-3: a marca de "adotado sozinho" sai do save quando o jogador vê o card.
  const handleSeenTune = useCallback(
    (formId: string) => updateSpriteLibrary(prev => markTuneSeen(prev, chaveDe(formId))),
    [updateSpriteLibrary, chaveDe],
  );
  const handleRevertVisor = useCallback(
    (formId: string) => updateSpriteLibrary(prev => revertVisor(prev, chaveDe(formId))),
    [updateSpriteLibrary, chaveDe],
  );
  /* "Gerar de novo" a aparência (Laboratório › Perfil, rodada 5, REGISTRO §34b): sorteio pago em Créditos; quem cobra, devolve e limita é o servidor. */
  const regenAparencia = useRegenAparencia({
    library: spriteAcervo,
    updateLibrary: updateSpriteLibrary,
    stages: stagesDoSprite,
    formId: chaveAtual, // a chave da forma equipada: regenerar a alternativa não sobrescreve a original
    linhagem: linhagemDoSprite,
    accountTier: gameState.accountTier,
    credits: gameState.credits ?? 0,
    onCredits: credits => setGameState(prev => ({ ...prev, credits })),
    onNeedCredits: () => setCreditsOpen(true),
    dayKey: dayKeyOf(new Date()),
    generatingOther: spriteGen.generating.length > 0,
  });


  /* "Pedir revisão do meu Soulmon" (Ajuda): a forma EQUIPADA, o sprite dela no acervo e o prompt que o app montaria (reserva do servidor para
     sprites antigos). O estado do pedido mora no servidor (por forma) e o hook só o acompanha: 2 min nos 10 primeiros, depois 10 min até 24 h. */
  const reviewSnapshot = useMemo<ReviewSnapshot | undefined>(() => {
    const url = spriteAcervo.sprites[chaveAtual]?.url;
    if (!url) return undefined;
    const stage = (stagesDoSprite ?? []).find(s => creatureFormId(s) === baseFormOfKey(chaveAtual));
    return {
      formId: chaveAtual,
      spriteUrl: url,
      soulmonId: gameState.soulmonMeta?.seed != null ? String(gameState.soulmonMeta.seed) : null,
      stage: gameState.evolutionStage,
      element: elementoDaForma(gameState.elementoJornada, gameState.evolutionStage) ?? gameState.soulmonMeta?.dominantElement ?? null,
      prompt: stage?.imagePrompt ?? null,
      referenceUrl: urlDaFormaAnterior(spriteAcervo, chaveAtual, linhagemDoSprite) ?? null,
    };
  }, [spriteAcervo, chaveAtual, stagesDoSprite, gameState.soulmonMeta, gameState.evolutionStage, gameState.elementoJornada, gameState.currentBranch, gameState.unlockedEvolutions, gameState.formasAlt, gameState.formaAltEquipada]);
  const [reviewDone, setReviewDone] = useState<ReviewReport[] | null>(null);
  const reviewWatcher = useReviewWatcher({
    snapshot: reviewSnapshot,
    // O servidor já trocou a URL no save; aqui o app passa a mostrar a imagem nova NESTA forma (e só nela), sem reinstalar.
    onApplyFix: useCallback((formId: string, newUrl: string) => updateSpriteLibrary(prev => {
      const cur = prev.sprites[formId];
      return cur && cur.url !== newUrl ? { ...prev, sprites: { ...prev.sprites, [formId]: { ...cur, url: newUrl, at: Date.now() } } } : prev;
    }), [updateSpriteLibrary]),
    onFinished: setReviewDone,
  });
  const reviewRow = useMemo<ReviewRowState>(() => ({
    active: reviewWatcher.active,
    team: reviewWatcher.team,
    sending: reviewWatcher.sending,
    error: reviewWatcher.error,
    reviewable: isReviewableSpriteUrl(reviewSnapshot?.spriteUrl),
    onRequest: motivo => { void reviewWatcher.request(motivo); },
  }), [reviewWatcher.active, reviewWatcher.team, reviewWatcher.sending, reviewWatcher.error, reviewWatcher.request, reviewSnapshot?.spriteUrl]);

  // ── Os rituais do motor de tarefas (utils/rituals.ts) ─────────────────────
  // Check-in matinal: no MÁXIMO 1× por dia (`lastCheckInDate` no save) e
  // pulável sem culpa. O plano é congelado em estado ao abrir, e não recalculado
  // a cada render, para a lista de sugestões não trocar debaixo do dedo.
  const [checkInPlanData, setCheckInPlanData] = useState<ReturnType<typeof checkInPlan> | null>(null);
  // "Arrumar a pilha": a fila também é congelada ao abrir — ela encolhe a cada
  // decisão, e recalcular ao vivo faria o contador "3 de 8" mentir.
  const [triageTasks, setTriageTasks] = useState<Task[] | null>(null);
  // SPEC-v5 §3b: o "Ajustar" do toast do check abre o valor feito do dia.
  const [valorFeito, setValorFeito] = useState<{ id: string; dia: string; valor: number; meta: MetaNivel } | null>(null);
  // Recomeço de segunda/dia 1: cartão discreto, dispensável nesta sessão sem
  // gravar nada — recusar um convite não é uma decisão que mereça memória.
  const [freshStartDismissed, setFreshStartDismissed] = useState(false);
  // Termos/Política atualizados (decisão #24): a marca da última versão que a
  // pessoa dispensou com "Ok" fica no aparelho — aviso lido, não consentimento.
  const [termsNoticeSeen, setTermsNoticeSeen] = useState<string | null>(() => readLocal(STORAGE_KEYS.TERMS_NOTICE_SEEN));
  // A3 (QA rodada 2): o banner de Termos ficava preso atrás do "+N" desde a
  // primeira aparição. Lido UMA vez por abertura: se a marca desta versão
  // ainda não foi exibida, o banner entra em posição 1 nesta sessão inteira
  // (a marca é gravada no efeito abaixo, mas o estado não muda até o reload).
  const [termsNoticeShown] = useState<string | null>(() => readLocal(STORAGE_KEYS.TERMS_NOTICE_SHOWN));
  const termsNoticePrimeiraVez = termsNoticeShown !== marcaAvisoTermos(TERMS_VERSION, PRIVACY_VERSION);
  useEffect(() => {
    if (!termsNoticePrimeiraVez) return;
    if (!precisaAvisarTermos(gameState.consent, TERMS_VERSION, PRIVACY_VERSION, termsNoticeSeen)) return;
    writeLocal(STORAGE_KEYS.TERMS_NOTICE_SHOWN, marcaAvisoTermos(TERMS_VERSION, PRIVACY_VERSION), { silent: true });
  }, [termsNoticePrimeiraVez, gameState.consent, termsNoticeSeen]);
  // O COMBATE do pesadelo: a outra face da mesma noite que rendeu o sonho.
  // Abre no primeiro acordar do dia, a qualquer hora (ver o efeito lá embaixo).
  const [nightmareOpen, setNightmareOpen] = useState(false);
  /** O slot do pesadelo mostra o SONHO BOM (a cada 6 dias de pesadelo), não a luta. */
  const [goodDreamNow, setGoodDreamNow] = useState(false);
  /** S47: o sonho da noite (sorteio S48 = 'dream') abre em TELA CHEIA; o sonho bom legado (ciclo de 6) segue no modal `GoodDream`. */
  const [dreamSceneNow, setDreamSceneNow] = useState(false);
  /** 20/12/2026: o sonho tem UM caminho — aviso ("Entrar no sonho") → tela cheia. `false` = o aviso está na tela. */
  const [dreamEntered, setDreamEntered] = useState(false);
  /** "Agora não" no aviso: nesta abertura do app o sonho não volta; nada foi gasto, e a próxima abertura o oferece de novo. */
  const dreamDeferredRef = useRef(false);
  // Passos: `null` = ainda não perguntei ao aparelho. Na PWA vira `false` e
  // nada de passos aparece em lugar nenhum (a camada já degrada sozinha).
  const [stepsAvailable, setStepsAvailable] = useState<boolean | null>(null);
  const [stepsPermission, setStepsPermission] = useState<boolean | null>(null);
  const [aiSettings, setAiSettings] = useState<AISettings>(() => {
    return readJson<AISettings>(STORAGE_KEYS.AI_SETTINGS, {
      tone: 'casual',
      emojiIntensity: 'medium',
      motivationStyle: 'balanced',
      customKeywords: '',
      temperature: 0.85,
    });
  });
  /* G7 (01/10/2026): a personalidade do chat é DERIVADA das forças e
     dificuldades do onboarding (`utils/personality.ts`; racional em
     `docs/PERSONALIDADE-DERIVADA.md`) e saiu das Configurações. Do que estava
     guardado sobra só o que não é personalidade (instruções livres,
     criatividade). Perfil ausente = fallback seguro. */
  const onboardingProfileRaw = (gameState as { onboardingProfile?: unknown }).onboardingProfile;
  /* Beta12 (B1/B2): o CARÁTER do Soulmon vem do Big Five do teste do onboarding
     (`utils/soulmonCharacter.ts`; mapa em `docs/design/PERSONALIDADE-BIG-FIVE.md`),
     COMPLEMENTAR por padrão ou SIMILAR (Configurações). O teste decide o caráter;
     as forças/dificuldades decidem o veto. O `scoreProfile` entra por `import()`
     (o banco de perguntas não vai para o chunk de entrada) e o resultado nunca
     chega à tela: só à fala. Sem teste = neutro. */
  const soulTestAnswersRaw = (gameState as { soulTestAnswers?: unknown }).soulTestAnswers;
  const voiceModeRaw = (gameState as { soulmonVoiceMode?: unknown }).soulmonVoiceMode;
  const [bigFive, setBigFive] = useState<{ traitPoints: TraitPoints; facetPoints: TraitPoints; answered: number } | null>(null);
  const petIdentity = gameState.soulmonMeta?.seed ?? gameState.soulmonMeta?.baseName;
  useEffect(() => {
    let vivo = true;
    if (!soulTestAnswersRaw) { setBigFive(null); return; }
    void loadBigFive(soulTestAnswersRaw).then(r => { if (vivo) setBigFive(r); });
    return () => { vivo = false; };
  }, [soulTestAnswersRaw]);
  const soulmonCharacter = useMemo<SoulmonCharacter>(
    () => soulmonCharacterFor({
      traitPoints: bigFive?.traitPoints,
      answered: bigFive?.answered,
      facetPoints: bigFive?.facetPoints,
      petId: petIdentity,
      mode: voiceModeRaw === 'similar' ? 'similar' : 'complementar',
      struggles: personalityProfileFromSave({ onboardingProfile: onboardingProfileRaw }).struggles,
    }),
    [bigFive, voiceModeRaw, onboardingProfileRaw, petIdentity],
  );
  useEffect(() => { setPetVoiceArchetype(soulmonCharacter.archetype, soulmonCharacter.nuance, soulmonCharacter.manias); }, [soulmonCharacter]);
  const chatPersonality = useMemo(
    () => chatSettingsFor(personalityProfileFromSave({ onboardingProfile: onboardingProfileRaw }), aiSettings, soulmonCharacter),
    [onboardingProfileRaw, aiSettings, soulmonCharacter],
  );
  // Idioma inicial resolvido em utils/i18n.ts (mesma função usada no
  // onboarding, para as duas telas nunca discordarem).
  const [languageBase, setLanguage] = useState<Language>(
    () => resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)),
  );
  useVersaoIdioma(); // troca de idioma extra ao vivo: re-renderiza o App (o texto do próprio corpo) e remonta as telas
  const language: Language = idiomaEfetivo(languageBase, document.documentElement.dataset.locale); // extra ativo => EN; a preferência (languageBase/storage) fica intacta
  setTxLanguage(language); // no render, para os filhos já lerem o idioma certo em `tx()`
  // `<html lang>` acompanha o idioma do app (QA L09-01): leitor de tela e
  // hifenização escolhem a voz/regra pelo atributo, e o HTML nasce `en`.
  useEffect(() => {
    if (!document.documentElement.dataset.locale) document.documentElement.lang = language === 'pt-BR' ? 'pt-BR' : 'en'; // idioma extra já pôs o seu
  }, [language]);
  // Os hábitos semente da demo acompanham o idioma (QA L05-08): trocar o idioma depois de criar a demo deixava
  // "Drink a glass of water" numa UI em português. Só toca o nome idêntico ao semente do outro idioma.
  const emDemoLocal = isDemoMode(gameState);
  useEffect(() => {
    if (!emDemoLocal) return;
    setGameState(prev => {
      const next = localizeDemoActivities(prev.activities, language === 'pt-BR');
      return next === prev.activities ? prev : { ...prev, activities: next as typeof prev.activities };
    });
  }, [language, emDemoLocal, setGameState]);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    // Cura quem ficou com a flag e sem criatura (bug até 14/12/2026): volta ao onboarding e nasce de verdade.
    if (nascimentoNaoGravado(readJson<unknown>(STORAGE_KEYS.GAME_STATE, null))) {
      removeLocal(STORAGE_KEYS.ONBOARDING_COMPLETE, { silent: true });
      return false;
    }
    return readFlag(STORAGE_KEYS.ONBOARDING_COMPLETE);
  });
  // Leitura do rookie grátis que falhou no onboarding: cada abertura tenta de novo, até o prazo. O registro só sai quando o
  // prompt já veio no save (abertura seguinte), para uma adoção da nuvem no meio não perder a vaga.
  const rookieRetomado = useRef(false);
  useEffect(() => {
    if (!hasCompletedOnboarding || rookieRetomado.current) return;
    rookieRetomado.current = true;
    const dados = lerRookiePendente();
    if (!dados) return;
    if (gameState.rookieExclusivo || gameState.accountTier === 'paid') { apagarRookiePendente(); return; }
    void rookieDaLeitura(dados).then(r => {
      if (r) setGameState(prev => (prev.accountTier === 'demo' && !prev.rookieExclusivo ? { ...prev, rookieExclusivo: r } : prev));
    });
  }, [hasCompletedOnboarding, gameState.rookieExclusivo, gameState.accountTier, setGameState]);
  /**
   * P4 — as atividades que o "Equilibrar minha semana" pode reorganizar.
   *
   * SÓ as de dias fixos. `timesPerWeek` e `everyNDays` ficam de fora porque já
   * carregam perdão embutido: fixar dias para elas seria TIRAR flexibilidade
   * em nome de equilíbrio (ver `utils/weekBalance.ts`).
   */
  const atividadesDeDiasFixos = useMemo(
    () => gameState.activities
      .filter(a => (normalizeSchedule(a).kind) === 'weekdays')
      .map(a => ({ id: a.id, name: a.name, weekDays: a.weekDays ?? [] })),
    [gameState.activities],
  );

  /** Aparece só quando há um dia acima do requisito E a proposta melhora —
   *  oferecer "equilibrar" a quem já está bem insinua falha onde não há. */
  const podeEquilibrar = useMemo(() => {
    const teto = FORM_REQUIREMENTS[getStageLevel(gameState.evolutionStage)].required;
    const p = equilibrarSemana(
      atividadesDeDiasFixos.map(a => ({ id: a.id, days: a.weekDays })),
      teto,
    );
    return valeEquilibrar(p, teto);
  }, [atividadesDeDiasFixos, gameState.evolutionStage]);

  /**
   * Aplica a proposta JÁ CONFIRMADA pelo jogador.
   *
   * Escreve `weekDays` e o `schedule` juntos: o campo antigo continua sendo
   * lido pelo widget Android e pelo overlay de desktop, que não carregam o
   * motor novo — deixar um dos dois para trás faria o hábito cobrar num ritmo
   * na tela e noutro no widget.
   */
  const handleAplicarEquilibrio = useCallback((mudancas: { id: string; days: number[] }[]) => {
    const porId = new Map(mudancas.map(m => [m.id, m.days]));
    setGameState(prev => ({
      ...prev,
      activities: prev.activities.map(a => {
        const dias = porId.get(a.id);
        if (!dias) return a;
        return { ...a, weekDays: dias, schedule: { kind: 'weekdays' as const, days: dias } };
      }),
    }));
    toast.success(tx('Semana espalhada 🌿', 'Week spread out 🌿'));
  }, [setGameState, language]);

  // Segundo onboarding: tutorial do jogo (estilo RPG) + criação obrigatória
  // da 1ª tarefa — mostrado uma vez, logo após o ritual de nascimento.
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(() => {
    if (readFlag(STORAGE_KEYS.TUTORIAL_COMPLETE)) return true;
    // Adoção automática pra quem já jogava antes desse gate existir — jamais
    // interromper um jogador estabelecido com a tela de "crie sua 1ª tarefa".
    const saveAntigo = readJson<Record<string, any> | null>(STORAGE_KEYS.GAME_STATE, null);
    if (saveAntigo && ((saveAntigo.activities?.length ?? 0) > 0 || (saveAntigo.tasks?.length ?? 0) > 0
      || (saveAntigo.completedTasks?.length ?? 0) > 0 || (saveAntigo.perfectDays ?? 0) > 0)) {
      // Marca de "ja passou pelo tutorial": no pior caso ele reaparece uma vez.
      writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
      return true;
    }
    return false;
  });
  const [userName, setUserName] = useState(() => {
    return readLocal(STORAGE_KEYS.USER_NAME) || '';
  });
  const [showFirstTaskPopup, setShowFirstTaskPopup] = useState(false);
  const [hasShownFirstTaskPopup, setHasShownFirstTaskPopup] = useState(() => {
    if (readFlag(STORAGE_KEYS.FIRST_TASK_POPUP_SHOWN)) return true;
    // Auto-mark for established users (have completed-task history or activity stats)
    const saveAntigo = readJson<Record<string, any> | null>(STORAGE_KEYS.GAME_STATE, null);
    if (saveAntigo && ((saveAntigo.completedTasks?.length ?? 0) > 0
      || Object.keys(saveAntigo.activityStats ?? {}).length > 0 || (saveAntigo.perfectDays ?? 0) > 0)) {
      writeFlag(STORAGE_KEYS.FIRST_TASK_POPUP_SHOWN, true, { silent: true });
      return true;
    }
    return false;
  });
  const [showHelpModal, setShowHelpModal] = useState(false);
  /** Cartões de estudo do jogador (Revisão da Malha), fora do Ateliê: aberto pelos Ajustes. */
  const [studyCardsOpen, setStudyCardsOpen] = useState(false);
  /* G6 (01/10/2026): o padrão da preferência é LIGADO, condicionado à
     permissão que o sistema já deu (`utils/notificationDefault.ts`). Quem já
     escolheu manda; quem nunca escolheu e ainda não tem permissão continua
     esperando o convite certo (priming), nunca um pedido na abertura. */
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => initialNotificationsEnabled(
    readFlagState(STORAGE_KEYS.NOTIFICATIONS_ENABLED),
    readSystemNotificationPermission(),
  ));
  /** O usuário (ou o convite) mexeu na chave nesta sessão. Sem isso, o
   *  "desligado por falta de permissão" do primeiro render seria GRAVADO e o
   *  "nunca decidiu" viraria "decidiu desligar" — o padrão ligado morreria na
   *  segunda abertura. */
  const notifTouchedRef = useRef(false);

  // A caixa de cartas do Papus (§246): a lista e o resgate moram no servidor (`useMailbox`). O modal da fila (§241) virou só o AVISO de carta nova, uma vez por carta.
  const mailbox = useMailbox({ saveId, demo: isDemoMode(gameState), getState: () => gameStateRef.current, setState: setGameState });
  const mostraCarta = !isDemoMode(gameState) && mailbox.mail.length > 0;
  const [mailOpen, setMailOpen] = useState(false);
  const [warReplay, setWarReplay] = useState<import('./utils/community').GuildWarReplay | null>(null);
  const [mailAnnounced, setMailAnnounced] = useState<string[]>(() => parseAnnounced(readLocal(STORAGE_KEYS.MAIL_ANNOUNCED)));
  // §390: o pop-up do Papus só na 1ª carta da conta; depois só a bolinha do ícone (`mailPopupToShow`).
  const mailToAnnounce = useMemo(() => mailPopupToShow({ mail: mailbox.mail, announced: mailAnnounced, introsSeen: gameState.buildingIntrosSeen }), [mailbox.mail, mailAnnounced, gameState.buildingIntrosSeen]);
  const rememberAnnounced = useCallback((mids: string[]) => {
    if (!mids.length) return;
    const next = parseAnnounced(serializeAnnounced([...mailAnnounced, ...mids]));
    writeLocal(STORAGE_KEYS.MAIL_ANNOUNCED, serializeAnnounced(next), { silent: true });
    setMailAnnounced(next);
  }, [mailAnnounced]);
  const closeMessenger = useCallback(() => rememberAnnounced(mailToAnnounce.map(m => m.mid)), [rememberAnnounced, mailToAnnounce]);
  const openMailbox = useCallback(() => {
    rememberAnnounced(mailToAnnounce.map(m => m.mid));
    setMailOpen(true);
    void mailbox.refresh();
  }, [rememberAnnounced, mailToAnnounce, mailbox]);

  // §242: o "!" do prédio Amigos (convite recebido ou presente novo). O servidor é quem sabe; relê ao abrir, ao voltar à aba e a cada 5 min.
  const [amigosAlerta, setAmigosAlerta] = useState(false);
  useEffect(() => {
    if (isDemoMode(gameStateRef.current)) return;
    let vivo = true;
    const ler = () => {
      if (document.visibilityState === 'hidden') return;
      import('./utils/community').then(m => m.getFriendsState(saveId, gameStateRef.current.playerDayTz))
        .then(r => { if (vivo) setAmigosAlerta(r.incoming.length > 0 || r.unseen > 0); })
        .catch(() => {});
    };
    ler();
    const t = setInterval(ler, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', ler);
    return () => { vivo = false; clearInterval(t); document.removeEventListener('visibilitychange', ler); };
  }, [saveId]);

  // Presentes de amigos (Biblioteca): reivindica bits pendentes ao abrir o app.
  useEffect(() => {
    resgatarPresentes(saveId).then(({ gifts, confirmar }) => {
      if (!gifts.length) { confirmar(); return; }
      const total = gifts.reduce((sum, g) => sum + g.bits, 0);
      setGameState(prev => noteFreeBits({ ...prev, gamePoints: (prev.gamePoints ?? 0) + total }, total, playerDayKey(new Date(), prev.playerDayTz)));
      toast.success(
        <>{tx('Você recebeu ', 'You received ')}<BitsAmount value={total} size={14} />{tx(' de amigos!', ' from friends!')}</>,
      );
      confirmar();
    }).catch(() => {});
    getPendingTrophies(saveId, true).then(({ trophies }) => {
      if (!trophies.length) return;
      setGameState(prev => ({ ...prev, trophies: [...(prev.trophies ?? []), ...trophies] }));
      const place = trophies[0].place;
      toast.success(
        language === 'pt-BR'
          ? `Torneio: você ficou em ${place}º lugar na season ${trophies[0].season}!`
          : `Tournament: you placed #${place} in season ${trophies[0].season}!`,
      );
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveId]);

  useEffect(() => {
    // Personalidade da IA: preferencia. Falhar reverte ao padrao. Silencioso.
    writeJson(STORAGE_KEYS.AI_SETTINGS, aiSettings, { silent: true });
  }, [aiSettings]);

  useEffect(() => {
    // G6: um "desligado" que só veio do PADRÃO não é escolha — não grava.
    if (!notificationsEnabled && !notifTouchedRef.current
      && readFlagState(STORAGE_KEYS.NOTIFICATIONS_ENABLED) === 'absent') return;
    writeFlag(STORAGE_KEYS.NOTIFICATIONS_ENABLED, notificationsEnabled, { silent: true });
  }, [notificationsEnabled]);

  // PRIMEIRA ABERTURA (pedido do dono, 07/10/2026): o pedido nativo de
  // permissão de notificação, UMA vez só (flag gravada ao PEDIR — negado não
  // é cobrado de novo). Espera o splash terminar; não é modal nosso, então não
  // tranca onboarding nem entra na fila de intersticiais. APK: pede direto.
  // Web: o navegador exige gesto (`click` ativa; `pointerdown` de toque não), então o pedido vai no PRIMEIRO TOQUE.
  useEffect(() => {
    if (showIntro) return;
    // Só depois do ritual (que traz o aceite dos Termos + 18+): o pedido nativo aparecia sobre "Antes de começar",
    // ANTES do consentimento (QA L06-04).
    if (!hasCompletedOnboarding) return;
    if (isEmbedMode()) return; // /embed: iframe de outra origem, o pedido seria negado em silêncio
    if (readFlag(STORAGE_KEYS.NOTIFICATION_FIRST_OPEN_ASKED)) return;
    let cancelled = false;
    const platform = platformForPermission();
    const run = async () => {
      const action = decidePermissionAction({
        platform, state: await readPlatformPermission(), trigger: 'first-open', firstOpenAsked: false,
      });
      if (cancelled) return;
      if (action === 'none') {
        // Já negada ou sem suporte: nada a pedir, e nunca mais tentar daqui.
        writeFlag(STORAGE_KEYS.NOTIFICATION_FIRST_OPEN_ASKED, true, { silent: true });
        return;
      }
      writeFlag(STORAGE_KEYS.NOTIFICATION_FIRST_OPEN_ASKED, true, { silent: true });
      const granted = action === 'register'
        || (await requestPlatformPermission()) === 'granted';
      // Só liga a preferência para quem NÃO escolheu nada nesta sessão.
      if (granted && !notifTouchedRef.current) setNotificationsEnabled(true);
    };
    if (platform === 'native') { void run(); return () => { cancelled = true; }; }
    const onGesture = () => { removeGesture(); void run(); };
    const removeGesture = () => window.removeEventListener('click', onGesture, true);
    window.addEventListener('click', onGesture, { capture: true, once: true });
    return () => { cancelled = true; removeGesture(); };
  }, [showIntro, hasCompletedOnboarding]);

  // ─────────────────────────────────────────────────────────── B-R1
  //
  // RE-DERIVAÇÃO DO `saveId` DE QUEM JÁ ESTÁ AUTENTICADO.
  //
  // Quem nunca logou tem `SAVE_ID = crypto.randomUUID()` (a linha ~548 acima e
  // a gêmea no `GameStateContext`). Esse UUID passa no `VALID_ID` do servidor,
  // então hoje funciona. Quando a fatia 1 ligar o `enforced: true`, o servidor
  // vai comparar `emailToSaveId(email)` com o UUID, não vai bater, e vai
  // devolver **403 permanente** — e re-login NÃO conserta, porque o erro está
  // no `SAVE_ID` local, não no token. É um beco sem saída.
  //
  // Os quatro handlers de login abaixo já realinham o id no caminho feliz. O
  // que faltava era a rede de segurança para quem CHEGA nesta sessão já
  // autenticado e desalinhado — porque o `writeLocal` daquele momento falhou
  // (storage cheio), porque o login aconteceu em outra aba, ou porque a sessão
  // do Firebase sobreviveu a um caminho que não passou por nenhum handler.
  // Este efeito fecha todos de uma vez, no ponto onde o sintoma apareceria.
  //
  // Barato no caso comum: quem já está alinhado (todo mundo que logou hoje)
  // sai de `reconcileSaveId` antes de tocar a rede. Sem sessão, não faz nada —
  // quem nunca logou continua jogando local exatamente como antes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { getCurrentEmail } = await import('./utils/auth');
      const email = await getCurrentEmail();
      if (cancelled || !email) return;
      const { reconcileSaveId } = await import('./utils/cloudSave');
      // O estado LOCAL é o que sobe quando a chave derivada está vazia — é o
      // "subindo o estado que ela já tinha" da decisão do dono.
      const r = await reconcileSaveId(email, gameState);
      if (cancelled || r.estado === 'sem-mudanca' || r.estado === 'sem-email') return;
      if (r.estado === 'migrado') {
        // A identidade trocou e o dado é o mesmo que já está em memória: nada
        // a recarregar. Só o id de comunidade precisa acompanhar.
        setSaveId(r.saveId);
        return;
      }
      if (r.estado === 'adotado') {
        // O save da nuvem substituiu o local. Recarregar é o caminho que o app
        // já usa para trocar de identidade COM troca de dado — o estado em
        // memória é de outra conta e não pode continuar sendo escrito.
        window.location.reload();
      }
      // 'indeterminado' e 'storage': nada foi movido de propósito. A próxima
      // abertura tenta de novo, e até lá o jogo segue local (que é o modo
      // normal deste app).
    })();
    return () => { cancelled = true; };
    // Uma vez por abertura. `gameState` é lido como snapshot de propósito: pôr
    // ele nas deps faria a reconciliação re-rodar a cada gesto do jogador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Retorno do link de acesso por e-mail: se o app abriu a partir dele,
  // conclui o login antes de qualquer chamada de API (as rotas de save e
  // dinheiro passam a exigir o token). Ver src/utils/auth.ts.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const {
        isAuthConfigured, isPendingLoginLink, completeLoginFromLink, startDesktopAuthBridge,
      } = await import('./utils/auth');
      // Quando esta página roda dentro do app de desktop, ela é quem autentica
      // o overlay da barra de tarefas (ver docs/PLANO-DESKTOP-STEAM.md, 2c).
      void startDesktopAuthBridge();
      if (!isAuthConfigured() || !(await isPendingLoginLink())) return;
      const res = await completeLoginFromLink();
      if (cancelled || !res.ok || !res.email) return;
      // O saveId é derivado do e-mail agora COMPROVADO — realinha e recarrega
      // para o estado inteiro vir da conta certa.
      const { emailToSaveId, consultarContaNaNuvem, adoptCloudSave, checarContaExcluidaNoLogin } = await import('./utils/cloudSave');
      // F1 (QA rodada 2): conta com lápide não entra — o helper já deslogou e
      // gravou o aviso; o reload devolve ao portão, que o mostra.
      if (await checarContaExcluidaNoLogin(res.email)) {
        if (!cancelled) window.location.reload();
        return;
      }
      const id = await emailToSaveId(res.email);
      // Se já existe save nesse e-mail, `adoptCloudSave` grava o DADO antes da
      // identidade — a ordem inversa (identidade primeiro) com storage cheio
      // deixava o app apontado para um save que nunca chegou, e o próximo
      // cloud save subia o estado local antigo por cima do save do outro
      // aparelho (rodada 4, §3). Este call site tinha escapado daquele fix.
      const consulta = await consultarContaNaNuvem(id);
      if (cancelled) return;
      // QA1: "não consegui ler" NÃO é "conta nova". Trocar o `saveId` agora faria
      // o próximo POST sobrescrever o save do outro aparelho; sem trocar, a
      // reconciliação da próxima abertura (`reconcileSaveId`) decide com a rede.
      if (consulta.estado === 'incerta') return;
      if (consulta.estado === 'existente') {
        if (adoptCloudSave(id, consulta.state, res.email) !== 'ok') return;
      } else {
        // Conta nova: o save local é que vai subir. Só troca a identidade se
        // ela realmente persistiu; senão o reload voltaria ao id antigo.
        if (!writeLocal(STORAGE_KEYS.SAVE_ID, id)) return;
        writeLocal(STORAGE_KEYS.USER_EMAIL, res.email);
      }
      window.location.reload();
    })();
    return () => { cancelled = true; };
  }, []);

  // Pedido de e-mail adiado: só aparece quando já existe progresso que doeria
  // perder. Quem não deu e-mail no onboarding joga local — sem isso, uma
  // reinstalação apagaria tudo em silêncio.
  const [protectPrompt, setProtectPrompt] = useState<'evolution' | 'streak' | null>(null);

  // Desbloqueio completo DENTRO do jogo (ver UnlockAccountModal.tsx). Só abre
  // por toque do usuário; `upgradeRitual` é o ritual do oráculo que roda
  // DEPOIS da compra, para quem entrou pelo caminho grátis e agora tem direito
  // à criatura própria.
  const [unlockReason, setUnlockReasonRaw] = useState<UnlockReason | null>(null);
  /* DEMO LOCAL (`utils/demoMode.ts`, dono único do predicado): a demo não compra
     nada — nem desbloqueio de conta, nem Créditos. `demo` é derivado do save, e
     `refuseDemo` é a recusa CURTA e sem culpa, no idioma atual. Toda porta de
     compra do App passa por aqui; a régua `demoMode.contract.test.ts` confere. */
  const demo = isDemoMode(gameState);
  if (demo) setDemoNetworkOff(true); // guard único de rede: demo não fala com /api/*
  const refuseDemo = useCallback(() => {
    toast(demoRefusalText(language === 'pt-BR'));
  }, [language]);
  const setUnlockReason = useCallback((reason: UnlockReason | null) => {
    if (reason && demo) { refuseDemo(); return; }
    setUnlockReasonRaw(reason);
  }, [demo, refuseDemo]);
  /** D-29: a parede do Champion (Mysterious Summon vendendo o Soul Link). Sem Play (desktop), o convite de sempre explica onde comprar. */
  const [paredeSoulLink, setParedeSoulLink] = useState(false);
  /** D-32: Soul Link comprado pelo card (parede ou Vesca): a celebração do D-31 e, ao fechar, o ritual que gera a Rookie própria. */
  const [soulLinkComprado, setSoulLinkComprado] = useState(false);
  /** Pago já no save: se o ritual for cancelado ou o app fechar, `revelacaoPendente` (Evoluir) reabre o ritual. */
  const soulLinkPago = useCallback(() => {
    setGameState(prev => ({ ...prev, accountTier: 'paid' }));
    setSoulLinkComprado(true);
  }, [setGameState]);
  const abrirParede = useCallback(() => {
    if (isDesktopStore()) { setUnlockReason('evolve-free'); return; }
    if (demo) { refuseDemo(); return; }
    setParedeSoulLink(true);
  }, [demo, refuseDemo, setUnlockReason]);

  /* INÍCIO BB (dono, 17/11/2026; `utils/inicioBB.ts`) — o BB de nascimento chega DEPOIS de o jogo abrir (`useBBExclusivo`):
     pago = BB exclusivo (o cristal espera, nunca o do pool); free = pool (D30), pelo elemento do inicial que ele vai virar. */
  const veteranoMarcadoRef = useRef(false); // uma vez por abertura: sem arte, o marcador sai e não volta em laço
  useEffect(() => {
    if (!hasCompletedOnboarding || veteranoMarcadoRef.current || !veteranoPrecisaChocar(gameState, spriteBB, bbNasc)) return;
    veteranoMarcadoRef.current = true;
    const m: BBNascimento = { pago: false }; // só põe no cristal; quem é pago o `useBBExclusivo` pergunta ao servidor
    gravarBBNascimento(m); setBbNasc(m);
  }, [hasCompletedOnboarding, gameState.evolutionStage, gameState.grants, spriteBB, bbNasc]);
  const [toasterMontado, setToasterMontado] = useState(false);
  const bbEspera = useBBExclusivo({
    escolheuGenerico: dourado => setGameState(prev => aplicarBBGenerico(prev, dourado)),
    podeAvisar: toasterMontado,
    ativo: hasCompletedOnboarding,
    state: gameState,
    marcador: bbNasc,
    noCristalSemArte: bbNoCristal && !spriteBB,
    isPt: language === 'pt-BR',
    adotar: url => {
      const dayKey = playerDayKey(new Date(), gameState.playerDayTz);
      updateSpriteLibrary(prev => recordSprite(prev, { url, formId: 'bb', at: Date.now() }, { adopt: 'now', dayKey }));
    },
    doPool: async () => {
      const elemento = elementoDoBB(gameState);
      if (!bbPoolRef.current) bbPoolRef.current = await carregarBBPool().catch(() => null);
      return obterBBDoSorteio({ elemento })?.url ?? null;
    },
  });
  const chocarAberto = hasCompletedOnboarding && prontoParaChocar(bbNasc, gameState.evolutionStage, spriteBB);
  const terminarChocar = useCallback(() => { limparBBNascimento(); setBbNasc(null); }, []);
  const nomeDoBB = soulmonDisplayName(gameState.soulmonMeta)
    || (isStarterId(gameState.demoCharacterId) ? STARTER_NAMES[gameState.demoCharacterId] : '') || 'Soulmon';
  const falasDoBB = useMemo(() => (chocarAberto ? soulmonIntroLines({
    name: nomeDoBB,
    element: elementoDoBB(gameState) ?? '',
    alignment: gameState.soulmonMeta?.dominantAlignment ?? 'harmonia',
    petPassive: gameState.petPassive,
    categories: [...gameState.activities.map(a => a.category), ...(gameState.tasks ?? []).map(t => t.category)],
  }, language === 'pt-BR' ? 'pt' : 'en') : []), [chocarAberto, nomeDoBB, language]); // eslint-disable-line react-hooks/exhaustive-deps
  /* D8 no Início BB: quando o rookie grátis PODE ir a champion, o convite de assinar abre SOZINHO uma vez (por aparelho);
     depois disso o botão Evoluir (que aparece com a barra cheia) é que o abre. */
  const prontoMasPago = hasCompletedOnboarding && evolucaoPaga(veladoOn, gameState) && !gameState.evolutionLocked
    && gaugeFull(gameState.evolutionPoints, gameState.evolutionStage, gameState.unlockedEvolutions, gameState.totalXP)
    && podeEvoluirDepoisDaQueda(gameState);
  useEffect(() => {
    if (!prontoMasPago || isDesktopStore() || currentView !== 'home' || readFlag(STORAGE_KEYS.PAYWALL_CHAMPION_VISTO)) return;
    writeFlag(STORAGE_KEYS.PAYWALL_CHAMPION_VISTO, true, { silent: true });
    abrirParede();
  }, [prontoMasPago, currentView, abrirParede]);
  // R1: camada de tela cheia aberta numa área (folha/jogo/duelo) — esconde o topo sobre a cena.
  const [areaLayerOpen, setAreaLayerOpen] = useState(false);
  /** A barrinha do topo (Mapa e prédios): os mesmos corações e energia do HUD do companheiro (`healthPoints`, `settleEnergy`) e as 3 moedas. */
  const topBarEnergy = settleEnergy(gameState, tickTime(gameState, Date.now())).energyPoints ?? 0;
  const topBarMaxEnergy = maxEnergyOf(gameState);
  /** Abre o modal de Créditos (linha do menu da nav). Identidade estável em
   *  vez de lambda inline na prop — mesma disciplina do CompanionHUD. */
  const openCredits = useCallback(() => {
    if (demo) { refuseDemo(); return; }
    setCreditsOpen(true);
  }, [demo, refuseDemo]);

  const topBarData = useMemo<TopStatusBarData>(() => ({
    language, energy: topBarEnergy, maxEnergy: topBarMaxEnergy,
    bits: gameState.gamePoints ?? 0, emblems: gameState.emblems ?? 0, credits: gameState.credits ?? 0,
    onBuyCredits: openCredits,
  }), [language, topBarEnergy, topBarMaxEnergy, gameState.gamePoints, gameState.emblems, gameState.credits, openCredits]);
  /** A `AreaView` informa se há ATIVIDADE rodando (jogo/duelo/Torneio); `undefined` = não sabemos (portão da carta "Elemento novo" cai no palpite da área inteira). */
  const [areaAtividade, setAreaAtividade] = useState<boolean | undefined>(undefined);
  // J1 (rodada 7): o chunk das áreas (e a folha de jogar) sobe em tempo ocioso — o toque não espera a rede.
  useAreaViewPrefetch();
  // D-31: ritual pago que não terminou (app fechou no meio ou cancelou) → roda de novo nesta abertura.
  const [upgradeRitual, setUpgradeRitual] = useState(haRitualPendente);
  // Booleanos, e não os arrays: dependendo de `unlockedEvolutions`/
  // `completedTasks` o efeito re-rodava a cada setGameState (a identidade do
  // array muda sempre), reiniciando o timer abaixo antes de ele disparar — o
  // pedido nunca aparecia.
  const jaEvoluiu = (gameState.unlockedEvolutions?.length ?? 0) > 1;
  const jaEngajou = (gameState.completedTasks?.length ?? 0) >= 5;
  useEffect(() => {
    if (!hasCompletedOnboarding || !hasCompletedTutorial) return;
    if (demo) return;                                  // demo: sem conta a proteger (utils/demoMode.ts)
    if (readLocal(STORAGE_KEYS.USER_EMAIL)) return;   // já protegido
    // Um pedido por semana, no máximo: insistir todo dia vira ruído.
    const last = readNumber(STORAGE_KEYS.PROTECT_PROMPT_AT, 0);
    if (Date.now() - last < 7 * 24 * 3600_000) return;
    if (!jaEvoluiu && !jaEngajou) return;

    // Espera o app assentar antes de aparecer. Na abertura já disputam espaço o
    // pedido de notificação e o relatório diário — dois modais empilhados é
    // confuso, e o de cima rouba o clique do de baixo (visto em teste).
    const t = window.setTimeout(() => {
      if (readLocal(STORAGE_KEYS.USER_EMAIL)) return;
      setProtectPrompt(jaEvoluiu ? 'evolution' : 'streak');
    }, 15_000);
    return () => window.clearTimeout(t);
  }, [hasCompletedOnboarding, hasCompletedTutorial, jaEvoluiu, jaEngajou, demo]);

  const dismissProtectPrompt = useCallback(() => {
    // So adia o proximo pedido; falhar faz o pedido voltar antes. Silencioso.
    writeLocal(STORAGE_KEYS.PROTECT_PROMPT_AT, String(Date.now()), { silent: true });
    setProtectPrompt(null);
  }, []);

  /** Passa o save local para a identidade do e-mail e sobe pra nuvem. */
  const handleProtectProgress = useCallback(async (email: string) => {
    const { emailToSaveId, consultarContaNaNuvem, cloudSave, adoptCloudSave } = await import('./utils/cloudSave');
    const newSaveId = await emailToSaveId(email);

    // Já existe um Soulmon nesse e-mail (outro aparelho): adota em vez de
    // sobrescrever — apagar o save antigo de alguém seria bem pior do que
    // perder o progresso local recente.
    const consulta = await consultarContaNaNuvem(newSaveId);
    // QA1: dúvida (rede/5xx/401) não é "conta nova" — o `cloudSave` abaixo é um
    // `put` cego e apagaria o save do outro aparelho. Nada é alterado.
    if (consulta.estado === 'incerta') {
      toast.error(tx('Não consegui falar com a nuvem agora, então não mexi em nada. Tente de novo em instantes.', "Couldn't reach the cloud right now, so nothing was changed. Try again in a moment."));
      return;
    }
    if (consulta.estado === 'existente') {
      // `adoptCloudSave` grava o SAVE antes da identidade e nunca lança: com o
      // storage cheio, trocar o id sem o dado faria o próximo cloud save subir
      // o estado local antigo por cima do save do outro aparelho.
      if (adoptCloudSave(newSaveId, consulta.state, email) !== 'ok') {
        toast.error(tx('Não consegui carregar o progresso deste e-mail neste aparelho. Nada foi alterado.', "Couldn't load this email's progress on this device. Nothing was changed."));
        return;
      }
      writeLocal(STORAGE_KEYS.PROTECT_PROMPT_AT, String(Date.now()));
      window.location.reload();
      return;
    }
    writeLocal(STORAGE_KEYS.USER_EMAIL, email);
    writeLocal(STORAGE_KEYS.SAVE_ID, newSaveId);
    writeLocal(STORAGE_KEYS.PROTECT_PROMPT_AT, String(Date.now()));
    await cloudSave(newSaveId, gameState);
    setSaveId(newSaveId);
    setProtectPrompt(null);
    toast(tx('Progresso salvo na nuvem!', 'Progress saved to the cloud!'));
  }, [gameState, language]);

  /** Molduras do widget V-Pet COMPRADAS (espelho do servidor, fora do save) + as da evolução = a posse efetiva. */
  const paidWidgetFrames = usePaidWidgetFrames();

  // Sincroniza tier/créditos com o SERVIDOR ao abrir e ao trocar de save. O
  // que estiver no localStorage é só espelho — se alguém editou à mão, isto
  // sobrescreve com a verdade. Offline mantém o espelho (o servidor recusa
  // qualquer gasto mesmo assim, então não dá pra gastar o que não existe).
  //
  // Refaz a consulta quando (a) o usuário do Firebase muda (login sem troca de
  // `saveId`, token que só existe depois), (b) o app volta ao primeiro plano
  // (no máx. 1 por 30 s) e (c) uma vez, 2,5 s depois, se a 1ª vier `null`.
  // Ver `utils/entitlementSync.ts` — sem timer recorrente.
  useEffect(() => {
    const sync = createEntitlementSync<Entitlement>({
      fetch: fetchEntitlement,
      apply: ent => {
        // Admin/GM: SÓ da resposta do servidor, só em memória (`utils/adminFlag.ts`).
        // Falha de rede / sem saveId = não-admin.
        setAdminFlag(adminFromEntitlement(ent));
        // Vitrine da assinatura (D10): vem do servidor, fica numa store fora do save e só a vitrine lê.
        setSubscriptionFromEntitlement(ent);
        setPaidWidgetFramesFromEntitlement(ent);
        if (!ent) return;
        setGameState(prev => (prev.credits === ent.credits && prev.accountTier === ent.tier)
          ? prev
          : { ...prev, credits: ent.credits, accountTier: ent.tier });
      },
    });
    /* Compra paga e interrompida (app fechado, rede, pagamento pendente que aprovou) é creditada SOZINHA: ao abrir e ao
       voltar ao primeiro plano reconcilia com a Play → servidor (concede uma vez por pedido). Sem botão (REGISTRO §49). */
    const creditarPendentes = () => {
      if (!saveId) return;
      void reconcilePurchases().then(ent => {
        if (!ent) return;
        setPaidWidgetFramesFromEntitlement(ent);
        setGameState(prev => (prev.credits === ent.credits && prev.accountTier === ent.tier)
          ? prev
          : { ...prev, credits: ent.credits, accountTier: ent.tier });
      });
    };
    sync.run('mount');
    creditarPendentes();
    const offAuth = subscribeAuthState(() => sync.run('auth'));
    const onVisible = () => { if (document.visibilityState === 'visible') { sync.run('visible'); creditarPendentes(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      sync.dispose();
      offAuth();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [saveId, setGameState]);

  // Detect when food items are added to inventory
  const prevInventoryTotalRef = useRef(
    Object.values(gameState.foodInventory).reduce((s, n) => s + n, 0)
  );
  useEffect(() => {
    const total = Object.values(gameState.foodInventory).reduce((s, n) => s + n, 0);
    if (total > prevInventoryTotalRef.current) setNewItemsReady(true);
    prevInventoryTotalRef.current = total;
  }, [gameState.foodInventory]);

  useCareSystem({
    gameState,
    careEvent,
    setCareEvent,
    setMessageTrigger,
    setGameState,
    language,
    isSleeping,
  });


  // ═══════════════════════════════════════════════════════════════════════════
  // TELEMETRIA (src/utils/telemetry.ts) — a fiação, e só ela.
  //
  // O módulo existia inteiro, testado, e nunca era chamado: zero evento saía de
  // um aparelho. Estes efeitos são os pontos de emissão. Regras que valem para
  // todos eles:
  //  · `track` NUNCA lança, nunca é `await`ado e nunca dispara com o app oculto
  //    (guard dentro do próprio módulo).
  //  · nenhum deles escreve no GameState — efeito em timer que grava estado
  //    vira spam de cloud save (CLAUDE.md, GameStateContext).
  //  · nenhum carrega texto do usuário: a allowlist do módulo só aceita número.
  // ═══════════════════════════════════════════════════════════════════════════

  /** Boot: `install` (dedupe de uma vez na vida é do módulo) + o flush
   *  oportunista de quando a aba morre — sem ele, o último passo do funil se
   *  perde justamente em quem abandona. */
  useEffect(() => {
    track('install');
    /* WP0.11 — de onde esta abertura veio. A marca é o `?src=` que o
       `sw.js` põe ao abrir pelo push (e que o widget/atalho podem usar); sem
       marca nenhuma, é abertura direta. Dedupe por dia E por origem, no
       módulo. Serve para UMA decisão: cortar push que traz gente e não vira
       dia ativo — comparar `app_open.1` com `day_active` responde isso, e
       nenhuma outra leitura é o propósito declarado desta métrica. */
    track('app_open', { source: openSourceFromUrl(window.location.search) });
    /* Lida, a origem sai da URL: o portão recarrega a página e um favorito
       com `?src=convite` reemitiria `invite` toda semana (review 07 §2). */
    limparOrigemDaUrl();
    /* WP0.2 — RETENÇÃO. Emitida NA ABERTURA e não no fechamento: o ledger
       semanal só despacha no dia seguinte, então quem abandona nunca despacha
       — viés aceitável para a métrica-norte e inaceitável justamente para
       retenção, que mede quem ficou contra quem foi embora.
       A data de instalação fica no aparelho e NUNCA é enviada (decisão D1/D2:
       ledger local, nada de id); o que sai é um inteiro de marco. */
    trackRetentionOnOpen();
    const stop = installTelemetryAutoFlush();
    const stopUsage = installUsageTime(); // tempo de uso por tela/feature/jogo (docs/PLANO-METRICAS.md)
    return () => { stop(); stopUsage(); };
  }, []);

  /* Métricas de tempo por tela (docs/PLANO-METRICAS.md): `currentView` já tem o nome do registro ('home', 'map', 'area:x', 'page:x'). */
  useEffect(() => { setUsageActive('screen', currentView); return () => setUsageActive('screen', null); }, [currentView]);

  /** `first_task_done`: a primeira conclusão REAL. Um ponto só, ancorado no
   *  popup que já é disparado pelos três handlers de conclusão — repetir a
   *  condição nos três seria regra copiada (footgun 9). */
  useEffect(() => {
    if (showFirstTaskPopup) track('first_task_done');
  }, [showFirstTaskPopup]);

  /** O TIER, declarado num lugar só (G-2). `setTelemetryTier` não emite nada:
   *  ele só diz ao módulo qual é o balde, e o módulo carimba todo evento que
   *  declara `tier`. Passar o tier em cada `track` seria a mesma regra escrita
   *  em seis call sites (footgun 9), e o call site que esquecesse não perderia
   *  o evento — mandaria ele para o balde errado, que é pior. */
  useEffect(() => {
    setTelemetryTier(gameState.accountTier ?? null);
  }, [gameState.accountTier]);

  /** O FECHAMENTO DO DIA — `day_active` e a métrica-norte, do MESMO fato.
   *
   *  A virada é o único momento em que o peso do dia está fechado
   *  (`lastDayReport`, computado por `computeDailyReset`); fora dela o número
   *  ainda ia crescer. `trackDayClosed` recebe os três dados desse fechamento e
   *  cuida do resto: emite `day_active` e vai somando, NO APARELHO, os dias
   *  ativos e os dias em que a meta foi batida — despachando `week_active`
   *  quando a semana vira. Ver o bloco "A MÉTRICA-NORTE" em `utils/telemetry.ts`.
   *
   *  `goalMet` compara com `report.required`, que É o `dailyGoalFor` DAQUELE dia
   *  daquela pessoa — a meta própria, e não um número fixo. `required <= 0`
   *  (ninguém cadastrou nada) não conta como meta batida: bater zero não é
   *  atingir objetivo nenhum, e contá-lo inflaria o numerador da métrica-norte
   *  justamente com os dias vazios.
   *
   *  A data vem de `report.date`, que é `toDateString()` (o formato do motor de
   *  hábitos); `telemetryDayKey` a converte para o ISO que a telemetria usa.
   *  Lê o relatório de FORA do updater do setGameState — efeito colateral
   *  dentro do updater roda 2× em StrictMode (footgun 6). */
  useEffect(() => {
    const report = gameState.lastDayReport;
    if (!report) return;
    const effort = Number(report.done ?? 0);
    const required = Number(report.required ?? 0);
    if (!Number.isFinite(effort)) return;
    const closed = new Date(report.date);
    if (Number.isNaN(closed.getTime())) return;
    // % de tarefas concluídas: peso planejado (a meta do dia) e peso feito, em inteiros 0..50 (docs/PLANO-METRICAS.md).
    track('day_close', {
      planned: Math.max(0, Math.min(50, Math.round(Number.isFinite(required) ? required : 0))),
      done: Math.max(0, Math.min(50, Math.round(effort))),
    }, telemetryDayKey(closed));
    trackDayClosed({
      day: telemetryDayKey(closed),
      effort,
      goalMet: Number.isFinite(required) && required > 0 && effort >= required,
    });
  }, [gameState.lastDayReport]);

  /**
   * O tier para efeito de REGRA. `accountTier` é opcional no save, e save antigo
   * chega sem ele — tratar `undefined` como `demo` apertaria, de uma atualização
   * para a outra, quem nunca escolheu o modo grátis. O módulo de monetização
   * falha ABERTO por decisão explícita (ver o comentário de `recordDemoCreation`
   * que existia lá: a regra AVISA, nunca bloqueia por acidente técnico), e esta
   * linha é a mesma decisão dita no ponto de uso. Não é trava de segurança — é
   * desenho de produto, 100% cliente.
   */
  /** Fragmento do Soulsmith, Fragmento de Boss e Essências para a aba Materiais da Mochila (memo: o `CompanionHUD` é `memo`). */
  const materialExtras = useMemo(() => ({ fragments: gameState.equipment?.fragments, bossShards: gameState.bossShards, frogs: gameState.markKitchen?.frog, crickets: gameState.markKitchen?.cricket }), [gameState.equipment?.fragments, gameState.bossShards, gameState.markKitchen?.frog, gameState.markKitchen?.cricket]);
  const tierForRules: AccountTier = gameState.accountTier === 'demo' ? 'demo' : 'paid';
  /**
   * O TETO EFETIVO de hábitos ativos — o número que a UI mostra e o portão usa.
   *
   * Um só nome para os dois lados de propósito: mostrar o teto do ESTÁGIO a um
   * demo seria prometer uma vaga que o portão vai negar — a pessoa escreveria a
   * atividade inteira para o Salvar recusar no fim.
   */
  const activityCap = activityCapFor(tierForRules, gameState.maxActivityCap);
  /** O teto DURO que a UI mostra/aplica: só o demo tem (24/11/2026). Pagante = sem teto (`Infinity`): o número do estágio é só
   *  sugestão (`HabitOverRecommendedPopup`), então nenhum texto de "limite" aparece para quem paga. Deriva de `activityCapFor`. */
  const hardHabitCap = tierForRules === 'demo' ? activityCapFor('demo', gameState.maxActivityCap) : Infinity;

  /**
   * O PORTÃO DE CRIAÇÃO DE HÁBITO — ponto ÚNICO de escrita em `activities`.
   *
   * Antes de D-12 a regra do modo grátis morava numa prop do `CreateModal`, e o
   * `CreateModal` tinha um único ponto de abertura no app inteiro: o botão
   * principal da tela inicial, a IA do chat e o lote do tutorial criavam por
   * fora, sem consultar teto e sem contar nada. A regra existia e ninguém
   * passava por ela. Agora existe UMA porta, e `activityCreate.contract.test.ts`
   * fica vermelho para quem tentar cavar outra.
   *
   * Devolve quantos foram criados — o tutorial cria um LOTE, e o que não coube
   * precisa ser visível para quem chamou, nunca descartado em silêncio.
   *
   * ⚠️ O teto é decidido DUAS vezes, e isso é o conserto de X-6 (instância 3).
   * O `track` é efeito colateral e rodaria 2× no StrictMode dentro do updater
   * (footgun 6), então a contagem para telemetria e para o retorno continua
   * saindo de fora, contra `gameState.activities`. O que mudou é que ela não é
   * mais a ÚNICA: `fitHabitCreates` roda de novo sobre o `prev`, dentro do
   * updater, e é ele quem decide o que de fato entra na lista. Antes, duas
   * criações no mesmo lote do React (duplo submit, ou tutorial + clique) liam a
   * mesma contagem, ambas passavam, e a lista terminava acima de
   * `activityCapFor` — furando a fronteira de monetização do demo e o teto de
   * estágio do pagante. Nada disso quebrava o TypeScript.
   */
  const [stepGoalAsk, setStepGoalAsk] = useState(false);
  /**
   * SUGESTÃO DE LIMITE (dono, 24/11/2026, opção A): só o DEMO tem teto duro. O pagante que tenta passar do número do estágio
   * (`maxActivityCap`) cai neste estado de UI TRANSITÓRIO (nada vai ao save): o modal pergunta e, só se confirmar, o lote
   * entra pelo MESMO portão (`commitHabitCreate` com `confirmed`). `onSettled` devolve quantos entraram a quem precisa saber
   * (o chat). Uma pergunta por tentativa, nunca por hábito do lote.
   */
  const [habitOverAsk, setHabitOverAsk] = useState<{ novos: Activity[]; createPath: number; recommended: number; onSettled?: (n: number) => void } | null>(null);
  const commitHabitCreate = useCallback((novos: Activity[], createPath: number, opts?: { confirmed?: boolean; semEvento?: boolean; onSettled?: (n: number) => void }): number => {
    if (!opts?.confirmed) {
      const acima = habitOverRecommended(
        { activities: gameState.activities, maxActivityCap: gameState.maxActivityCap },
        novos,
        tierForRules,
      );
      if (acima) {
        // Pergunta ANTES de escrever; devolve o pedido como "aceito" para o chamador não mostrar aviso de limite (o pagante não tem).
        setHabitOverAsk({ novos, createPath, recommended: acima.recommended, onSettled: opts?.onSettled });
        return novos.length;
      }
    }
    const cabem = fitHabitCreates(
      { activities: gameState.activities, maxActivityCap: gameState.maxActivityCap },
      novos,
      tierForRules,
    );
    if (cabem.length === 0) {
      // `demo_cap_hit` (G-4) é o DENOMINADOR da pergunta "o teto é a fronteira
      // certa?": sem ele, o `unlock_view` de `task-limit` é um numerador sem
      // denominador. Só o demo conta — o pagante que bate no teto do estágio
      // dele não está encontrando uma fronteira de monetização, e somar os dois
      // daria a média de duas populações que nunca se encontram.
      if (tierForRules === 'demo' && !opts?.semEvento) track('demo_cap_hit', { path: createPath });
      opts?.onSettled?.(0);
      return 0;
    }
    // §371: o carimbo de nascimento (`createdAt`) — é ele que deixa o hábito criado ANTES da reafirmação do dia aparecer na hora.
    const nascidoEm = new Date().toISOString();
    setGameState(prev => ({
      ...prev,
      // O teto reconferido sobre o `prev`: a segunda criação do mesmo lote já
      // enxerga o que a primeira escreveu. É esta a linha que fecha X-6 aqui.
      activities: [
        ...prev.activities,
        ...fitHabitCreates(prev, cabem, tierForRules).map(a => (a.createdAt ? a : { ...a, createdAt: nascidoEm })),
      ],
    }));
    for (let i = 0; i < (opts?.semEvento ? 0 : cabem.length); i++) {
      // Um evento por atividade: o tutorial é o único caminho que cria várias de
      // uma vez, e contar o LOTE como 1 faria a soma dos caminhos nunca fechar.
      track('activity_create', {
        kind: TELEMETRY_ACTIVITY_KIND.habit,
        path: createPath,
      });
    }
    setMessageTrigger(prev => prev + 1);
    // REGISTRO §413: adotar o hábito de caminhar (recurso `steps`) abre o modalzinho da meta (3/5/7/10 mil).
    if (cabem.some(a => recursoDaAtividade(a) === 'steps')) setStepGoalAsk(true);
    opts?.onSettled?.(cabem.length);
    return cabem.length;
    // QA r4: a dependência é a LISTA, não o tamanho. Trocar um hábito de "todo dia" para dias específicos muda a cota sem mudar o
    // `length`; com `.length` o catálogo seguia com o closure velho e recusava calado (ou ficava aberto sem aviso).
  }, [tierForRules, gameState.activities, gameState.maxActivityCap]);

  /**
   * O PORTÃO DE CRIAÇÃO DE TAREFA — ponto ÚNICO de escrita em `tasks`.
   *
   * Ele pergunta a `canCreateActivity` e a resposta é sempre sim. Isso é de
   * propósito, e a pergunta fica escrita: tarefa avulsa NÃO consome teto porque
   * é o uso espontâneo, o gerador da métrica-norte — no desenho antigo ela
   * custava a mesma cota de um hábito, e quem anotava "ligar pro médico"
   * gastava o orçamento inteiro do dia na coisa de menor valor. Passar pelo
   * portão mesmo assim é o que impede a regra de voltar a divergir entre as
   * duas listas sem ninguém perceber.
   *
   * `posicao` existe porque as duas listas do app já divergiam: a tela inicial
   * põe a tarefa nova no TOPO (é o que se acabou de decidir) e o `CreateModal`
   * põe no fim. Preservado como estava — não é assunto desta mudança.
   */
  const commitTaskCreate = useCallback((novo: Task, createPath: number, posicao: 'topo' | 'fim' = 'topo') => {
    if (!canCreateActivity({
      tier: tierForRules,
      kind: 'task',
      habitCount: contaCotaDeHabitos(gameState.activities),
      stageCap: gameState.maxActivityCap,
    })) return false;
    setGameState(prev => ({
      ...prev,
      tasks: posicao === 'topo' ? [novo, ...prev.tasks] : [...prev.tasks, novo],
    }));
    track('activity_create', {
      kind: TELEMETRY_ACTIVITY_KIND.task,
      path: createPath,
    });
    setMessageTrigger(prev => prev + 1);
    return true;
  }, [tierForRules, gameState.activities.length, gameState.maxActivityCap]);

  /**
   * `demo_cap_hit` quando a PAREDE APARECE, e não só quando o portão recusa.
   *
   * Os dois modais desabilitam o Salvar no teto — então, por eles, a recusa do
   * portão nunca chega a acontecer, e contar só ela zeraria o denominador
   * justamente nos dois caminhos onde o teto mais morde. Encontrar o teto é o
   * evento; ser recusado é só uma das formas de encontrá-lo.
   *
   * O `path` distingue os dois modais porque eles são convites diferentes: o
   * `create_modal` só abre a partir da tela de evolução, o `home_edit` é o botão
   * principal da tela inicial. Somá-los daria de novo a média de duas
   * populações — o defeito que o `funnel` já resolveu para o `onboarding_step`.
   */
  const atCapForDemo = tierForRules === 'demo' && contaCotaDeHabitos(gameState.activities) >= activityCap;
  useEffect(() => {
    if (!atCapForDemo || !createModalOpen) return;
    track('demo_cap_hit', { path: TELEMETRY_CREATE_PATH.create_modal });
  }, [atCapForDemo, createModalOpen]);
  useEffect(() => {
    // `editingActivity` preenchido é EDIÇÃO: não encontra teto nenhum.
    if (!atCapForDemo || !editModalOpen || editingActivity) return;
    track('demo_cap_hit', { path: TELEMETRY_CREATE_PATH.home_edit });
  }, [atCapForDemo, editModalOpen, editingActivity]);

  /** `unlock_view` COM O MOTIVO (G-5). Vive aqui, e não no modal, porque é aqui
   *  que `unlockReason` existe — o modal recebia o motivo mas não tinha como
   *  saber o tier, e os dois convites (bati no teto × quero a criatura que é
   *  minha) testam hipóteses opostas sobre por que alguém paga. Somados, davam
   *  um número que não descreve nenhum dos dois.
   *
   *  Montar É ver: este modal nunca abre sozinho (ver o cabeçalho dele). */
  useEffect(() => {
    if (!unlockReason) return;
    track('unlock_view', { reason: unlockReasonCode(unlockReason) });
  }, [unlockReason]);

  // ═══════════════════════════════════════════════════════════════════════════
  // A FILA DE INTERSTICIAIS — UMA prioridade explícita, e só UM monta por vez.
  //
  // Esta é a regra que evita o próximo modal empilhado. LEIA antes de acrescentar
  // qualquer tela que se abra sozinha: ela entra AQUI, na ordem, e nunca com um
  // guard ad-hoc do tipo `x && !y`.
  //
  //   triagem → relatório diário → check-in → sonho → pesadelo → welcome prompt
  //
  // Por que a fila: todos esses modais são `position: fixed` no MESMO z-index
  // (200; o pesadelo em 210) e vários montam focus-trap próprio. Dois abertos ao
  // mesmo tempo davam três defeitos de uma vez — o de cima cobria o de baixo, que
  // ficava montado e inalcançável; um Escape fechava os DOIS; e o trap do de
  // baixo puxava o Tab para um diálogo invisível. Acontecia todo dia 1
  // (check-in × welcome prompt) e em qualquer manhã com noite registrada
  // (sonho × check-in). Havia um único guard escrito à mão (`nightmareOpen &&
  // !morningDream`), e ele cobria só um dos três pares. (Em 20/12/2026 o modal do sonho acabou: sonho e pesadelo dividem o slot `nightmare`.)
  //
  // O que NÃO muda: quem está mais abaixo na fila continua com o estado
  // PENDENTE, e monta sozinho assim que o de cima fecha. Nada é descartado.
  //
  // A triagem vem primeiro por ser a única aberta por TOQUE do usuário — uma
  // ação explícita não pode ser engolida por um automático. O welcome prompt vem
  // por último porque é o único que decide sozinho se tem algo a dizer (ele
  // devolve `null` quando não tem), então não dá para consultá-lo daqui.
  //
  // ── A CONDIÇÃO DE ENTRADA (o que faltava na fila) ─────────────────────────
  // A fila só ordenava QUEM aparece antes de quem; ela nunca disse QUANDO um
  // item tem direito de entrar. O pedido de notificação (metade do welcome
  // prompt) entrava sempre, e numa carga limpa era a PRIMEIRA coisa da vida do
  // app: um diálogo de permissão sobre um produto que a pessoa ainda não usou,
  // com a tela inteira inerte atrás. Ordem certa, momento errado.
  //
  // O critério agora é: **o pedido de notificação só entra na fila depois de um
  // MOMENTO DE VALOR — a primeira conclusão do jogador (`jaConcluiuAlgo`:
  // qualquer tarefa avulsa, atividade recorrente ou hábito já concluído, algum
  // dia).** Escolhido em vez de "segunda sessão" por três motivos: (a) é
  // DERIVADO do save que já existe, sem chave nova de localStorage e sem
  // contador de sessões para sincronizar na nuvem; (b) amarra a permissão ao
  // que o lembrete de fato serve (quem nunca concluiu nada não tem o que ser
  // lembrado); (c) uma segunda sessão pode acontecer sem que nada de valor
  // tenha ocorrido — seria só adiar a mesma cobrança. O convite de INSTALAR a
  // PWA não muda: é oferta, não permissão do sistema, e não deixa o app inerte
  // esperando decisão de um prompt do navegador.
  //
  // Regra para quem acrescentar item novo: além da POSIÇÃO na ordem acima,
  // declare a CONDIÇÃO DE ENTRADA. Nenhum intersticial pede permissão de
  // sistema antes de o app ter entregado alguma coisa.
  // ═══════════════════════════════════════════════════════════════════════════
  // CAT-7 (docs/PERGUNTAS-DO-DONO.md) — o gatilho REAL do convite de nível de
  // um item do catálogo. Varre as atividades com `catalogId`, na ORDEM do
  // array (determinístico — não sorteia qual hábito "vence" quando dois
  // qualificam no mesmo dia), e para na primeira que `catalogLevelSignal`
  // sugerir algo. `lastCatalogLevelInviteDayKey` é o teto de **1 convite por
  // dia** (app inteiro, não por hábito) — checado ANTES de varrer, para não
  // fazer o trabalho à toa nem oferecer duas vezes no mesmo dia.
  // O índice do catálogo carrega por `import()` quando há hábito vindo dele
  // (`catalogId`); sem o índice o convite de nível não tem como existir.
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const temHabitoDoCatalogo = (gameState.activities ?? []).some((a: any) => !!a.catalogId);
  useEffect(() => {
    if (temHabitoDoCatalogo && !catalogLoaded) loadCatalog().then(() => setCatalogLoaded(true)).catch(() => {});
  }, [temHabitoDoCatalogo, catalogLoaded]);
  const catalogLevelInviteCandidate = useMemo(
    () => pickCatalogLevelInviteCandidate(
      (gameState.activities ?? []) as any,
      gameState.habitRhythms,
      new Date(),
      (gameState as any).lastCatalogLevelInviteDayKey,
    ),
    [gameState.activities, gameState.habitRhythms, (gameState as any).lastCatalogLevelInviteDayKey, catalogLoaded],
  );
  /** Recusar o convite de nível — o caminho do botão E do "voltar" da fila (`usePresentationQueue`). */
  const declineCatalogLevelInvite = () => {
    const cand = catalogLevelInviteCandidate;
    if (!cand) return;
    setGameState(prev => {
      const hoje = dayKeyOf(new Date());
      const nowIso = new Date().toISOString();
      const alvo = cand.activity;
      const isDown = cand.suggestion === 'down';
      return {
        ...prev,
        lastCatalogLevelInviteDayKey: hoje,
        // Recusar "subir" não inicia cooldown (nada de errado em oferecer
        // de novo assim que a constância seguir alta); recusar "descer"
        // inicia o cooldown de LEVEL_DOWN_COOLDOWN_DAYS — é o que impede
        // o convite de "você piorou" reaparecer todo dia.
        // "Agora não" no SUBIR (dono, 02/12/2026): reperguntar só daqui a `REPERGUNTAR_DIAS` (10), sem spam.
        activities: (prev.activities ?? []).map((a: any) => a.id !== alvo.id ? a
          : isDown ? { ...a, catalogLevelDeclinedAt: nowIso } : { ...a, ...adiarConvite(new Date()) }),
      } as any;
    });
  };

  // F3 do catálogo de atividades (docs/PLANO-CATALOGO-ATIVIDADES.md): o
  // convite de onboarding roda no MENOR grau de prioridade da fila — depois
  // de tudo que é ritual diário (relatório/check-in/sonho/pesadelo) ou pedido
  // explícito (triagem), porque é UMA VEZ SÓ. O convite de nível (CAT-7) vem
  // logo depois — também não é ritual diário, e o teto de 1/dia já garante
  // que ele não compete com nada todo santo dia.
  /* O BOSQUE DA GUILDA (WPG-8, fatia B1). `grove` é a memória DO APARELHO sobre o
     estágio da roda (`utils/groveLocal.ts`, fora do save); `useGroveWatch` a
     mantém e entrega os cenários `bg-guild-*` ao save (fora de updater — a
     entrega é idempotente). O marco pendente só vira intersticial depois de
     relatório e check-in e ANTES do sonho: é raro e descritivo, então cede a
     vez ao que a pessoa faz todo dia, mas não espera o adiável. */
  const grove = useGroveWatch({
    saveId,
    playerDayTz: gameState.playerDayTz,
    onScenes: useCallback((ids: string[]) => setGameState(prev => grantGroveScenes(prev, ids)), [setGameState]),
  });
  const grovePendente: GroveMarcoStage | null = grove?.pending && grove.pending.index >= CEREMONY_MIN_INDEX
    ? (groveStageAt(grove.pending.index) as GroveMarcoStage | null) : null;
  /**
   * "O jogador já concluiu ALGUMA coisa, algum dia?"
   *
   * Derivado do estado que já existe, sem campo novo: `activityStats` guarda
   * `completionCount` acumulado por hábito (nunca zerado), `completedTasks`
   * guarda as tarefas avulsas e `activityLog` guarda as conclusões recorrentes.
   * Usado pelo card de BRINCAR — ver o comentário no ponto de render.
   */
  const jaConcluiuAlgo = useMemo(
    () => (gameState.completedTasks?.length ?? 0) > 0
      || (gameState.activityLog?.length ?? 0) > 0
      || Object.values(gameState.activityStats ?? {}).some(s => (s?.completionCount ?? 0) > 0),
    [gameState.completedTasks, gameState.activityLog, gameState.activityStats],
  );
  /* O TOUR DO CORVO (`components/WelcomeTour`, 07/10/2026): vem PRIMEIRO na fila —
     é o cartão de boas-vindas, antes do check-in e do priming. Uma vez por aparelho
     (visto OU pulado grava a mesma marca) e só para quem ainda não concluiu nada;
     o replay de Configurações o chama de novo sem gravar nada. Funciona na demo. */
  const [welcomeTourShown, setWelcomeTourShown] = useState(() => readFlag(STORAGE_KEYS.WELCOME_TOUR_SHOWN));
  const [welcomeTourReplay, setWelcomeTourReplay] = useState(false);
  const welcomeTourOpen = welcomeTourReplay || needsWelcomeTour({ shown: welcomeTourShown, jaConcluiuAlgo });
  /* O TUTORIAL DO MAPA (14/10/2026): um item PRÓPRIO da fila (`mapTutorial`, logo depois da apresentação de prédio), na
     `NpcSequence` (tela cheia, o corvo/NPC da área e toque para avançar). Abre UMA vez, na 1ª abertura do Mapa, depois do
     tour básico. O "visto" (`mapTutorialSeen` no SAVE) é gravado AO MOSTRAR — como todo item da fila —, então o
     instantâneo `mapTutorialShown` mantém o item na tela depois que a flag deixa de pedi-lo. Visto OU pulado: nunca volta. */
  const mapTutorialWanted = needsMapTutorial({ seen: gameState.mapTutorialSeen, onMap: currentView === 'map', welcomeTourOpen });
  const [mapTutorialShown, setMapTutorialShown] = useState(false);
  const mapTutorialOpen = mapTutorialWanted || mapTutorialShown;
  const handleWelcomeTourDone = useCallback(() => {
    if (!welcomeTourReplay) {
      writeFlag(STORAGE_KEYS.WELCOME_TOUR_SHOWN, true, { silent: true });
      setWelcomeTourShown(true);
    }
    setWelcomeTourReplay(false);
  }, [welcomeTourReplay]);
  const handleReplayWelcomeTour = useCallback(() => setWelcomeTourReplay(true), []);
  /* LEVEL UP (11/10/2026): o nível é DERIVADO (`bondLevelFor(totalXP)`); o save guarda só o último
     CELEBRADO. Save sem o campo recebe a linha de base (o nível de agora, sem celebrar o passado).
     Demo local não ganha XP e não celebra. */
  const levelUpDemo = isDemoMode(gameState);
  const levelUpEvent = levelUpPending(gameState.totalXP, gameState.lastCelebratedLevel, levelUpDemo);
  useEffect(() => {
    if (levelUpDemo || gameState.lastCelebratedLevel !== undefined) return;
    setGameState(prev => (prev.lastCelebratedLevel !== undefined ? prev : { ...prev, lastCelebratedLevel: levelUpBaseline(prev.totalXP) }));
  }, [levelUpDemo, gameState.lastCelebratedLevel, setGameState]);
  const handleLevelUpDone = useCallback((celebrated: number) => {
    setGameState(prev => applyLevelUpCelebrated(prev, celebrated)); // registra o nível E restaura energia + HP da masmorra (1× por celebração)
  }, [setGameState]);
  /* FILA CENTRAL DE APRESENTAÇÃO (14/10/2026, `utils/presentationQueue.ts` + `hooks/usePresentationQueue.ts`;
     inventário em `docs/FILA-DE-MODAIS.md`). UM item visível por vez, na ORDEM de `PRESENTATION_ORDER`; quem está na tela
     não é expulso por um mais prioritário que fica pronto depois. Cada evento é marcado como VISTO ao ser MOSTRADO (não ao
     fechar), por isso fechar/abrir o app não repete nada. O que já está na tela mora num instantâneo (`levelUpShown`,
     `areaIntroShown`), porque a marca de "visto" faz o evento de origem sumir. */
  const [levelUpShown, setLevelUpShown] = useState<NonNullable<typeof levelUpEvent> | null>(null);
  const [areaIntroShown, setAreaIntroShown] = useState<AreaId | null>(null);
  const levelUpOpen = Boolean(levelUpEvent) || levelUpShown !== null;
  /* D-125: o teto de 3 modais é da ABERTURA do app. Um level-up de gesto (XP ganho DEPOIS da abertura) fica fora dele — antes, com 3 telas já vistas
     na sessão, todo level-up do resto do dia era adiado em silêncio até reabrir o app. */
  const bondNaAbertura = useRef(levelUpBaseline(gameState.totalXP));
  const levelUpAoVivo = levelUpEvent !== null && levelUpEvent.to > bondNaAbertura.current;
  const presentationLive = useMemo(() => (levelUpAoVivo ? new Set<PresentationId>(['levelUp']) : undefined), [levelUpAoVivo]);
  const mostrarLevelUp = (ev: NonNullable<typeof levelUpEvent>) => {
    setLevelUpShown(ev);
    handleLevelUpDone(ev.to);
    const abertos = buildingsUnlockedBetween(ev.from, ev.to);
    if (abertos.length > 0) setUnlockToastIds(abertos);
  };
  /* 14/10/2026 (dono): prédio desbloqueado NÃO abre modal — vira um balãozinho ("<Prédio> desbloqueado em <local>", todos os do
     MESMO level-up num só) que entra na fila como item leve (`unlockToast`). A intro com o NPC grande (`AreaIntro`)
     é por ÁREA, na 1ª visita (`areaIntrosSeen`). */
  const [unlockToastIds, setUnlockToastIds] = useState<readonly BuildingId[]>([]);
  /* 14/10/2026 (dono, REGISTRO §56): o botão Avisos saiu da Home; os avisos ACIONÁVEIS viram um balão leve na fila (`noticeToast`), 1× por dia cada. */
  const [noticeKey, setNoticeKey] = useState<NoticeToastKey | null>(null);
  const avisosKeysRef = useRef<string[]>([]);
  /* REAFIRMAR O DIA (15/10/2026, REGISTRO §66): todo dia a pessoa marca, entre o que já cadastrou, o que quer fazer HOJE. Só o marcado
     aparece no Hoje; o resto fica de fora e a virada não o julga. `dayPlan` (no save) guarda o instantâneo do que foi oferecido, o que foi
     marcado e se houve confirmação; o dia só "começa" (lista aparece) depois dela. */
  const [dayGoalsOpen, setDayGoalsOpen] = useState(false);
  const dayPlanActive = hasCompletedOnboarding && hasCompletedTutorial;
  /* 17/11/2026 (dono): no PRIMEIRO dia (o cartão `firstDay` ainda de pé, nascido ao fim do onboarding) nenhum modal re-pergunta
     tarefa/hábito — `dayGoals`, `checkIn` e `catalogOnboarding` ficam fora da fila. Derivado de dado existente (sem campo novo);
     save antigo não tem `firstDay` de hoje, então o dia a dia de quem já joga não muda. */
  const primeiroDiaAtivo = shouldShowFirstDay(gameState.firstDay ?? null, playerDayKey(new Date(), gameState.playerDayTz));
  const dayPlanToday = playerDayIso(new Date(), gameState.playerDayTz);
  /* §371: o que NASCEU hoje escapa do "plano de outro dia" — criar é um ato do próprio dia, aparece na hora. */
  const dayPlanBornToday = useMemo(
    () => bornTodayIds((gameState.activities as any[]).concat(gameState.tasks), dayPlanToday, gameState.playerDayTz),
    [gameState.activities, gameState.tasks, dayPlanToday, gameState.playerDayTz],
  );
  const dayPlanViewNow = useMemo(
    () => dayPlanView(gameState.dayPlan, dayPlanToday, dayPlanActive, dayPlanBornToday),
    [gameState.dayPlan, dayPlanToday, dayPlanActive, dayPlanBornToday],
  );
  const dayPlanCandidatesNow = useMemo(
    () => dayPlanCandidates(gameState as any, new Date(), gameState.playerDayTz),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameState.activities, gameState.tasks, gameState.habitRhythms, dayPlanToday],
  );
  /** O que ainda NÃO está comprometido hoje: alimenta a 3ª opção do + e o modal dela. */
  const uncommittedNow = useMemo(
    () => uncommittedCandidates(gameState.dayPlan, dayPlanToday, dayPlanCandidatesNow),
    [gameState.dayPlan, dayPlanToday, dayPlanCandidatesNow],
  );
  // DEMO: o "Plan my day" abre com sugestões do catálogo (recomendador + foco do jogador); fora da demo, nada muda.
  // O módulo puxa o catálogo inteiro (~31 KB): fora do chunk de entrada, só a demo carrega (`import()`).
  const [demoSuggestFn, setDemoSuggestFn] = useState<typeof import('./utils/demoDaySuggestions').demoDaySuggestions | null>(null);
  useEffect(() => {
    if (!demo || demoSuggestFn) return;
    let vivo = true;
    import('./utils/demoDaySuggestions').then(m => { if (vivo) setDemoSuggestFn(() => m.demoDaySuggestions); }).catch(() => {});
    return () => { vivo = false; };
  }, [demo, demoSuggestFn]);
  const dayGoalsSuggestions = useMemo(
    () => (demo && demoSuggestFn ? demoSuggestFn({ soulGoal: gameState.soulGoal, activities: gameState.activities as any }) : []),
    [demo, demoSuggestFn, gameState.soulGoal, gameState.activities],
  );
  // Save anterior (sem `dayPlan`): a lista do dia já estava montada → hoje já está reafirmado, nada escondido.
  useEffect(() => {
    if (!dayPlanActive || gameState.dayPlan) return;
    setGameState(prev => (prev.dayPlan ? prev : { ...prev, dayPlan: migrateDayPlan(prev.dayPlan, playerDayIso(new Date(), prev.playerDayTz)) }));
  }, [dayPlanActive, gameState.dayPlan, setGameState]);
  // Dia novo: pede a reafirmação UMA vez (o "visto" é gravado ao MOSTRAR, então não volta em laço no mesmo dia), depois do resumo do dia.
  const dayGoalsPromptedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!dayPlanActive || rolloverPending || showDailyReport || primeiroDiaAtivo) return;
    const rep = gameState.lastDayReport;
    if (rep && readLocal(STORAGE_KEYS.DAILY_REPORT_SHOWN) !== rep.date) return; // o resumo ainda vai aparecer: ele vem antes
    if (dayGoalsPromptedRef.current === dayPlanToday) return;
    if (!needsDayPlan(gameState.dayPlan, dayPlanToday) || dayPlanCandidatesNow.length === 0) return;
    dayGoalsPromptedRef.current = dayPlanToday;
    setDayGoalsOpen(true);
  }, [dayPlanActive, rolloverPending, showDailyReport, primeiroDiaAtivo, gameState.lastDayReport, gameState.dayPlan, dayPlanToday, dayPlanCandidatesNow]);
  /* ACORDAR O SOULMON (19/10/2026, dono — REGISTRO §110; `utils/dayWake.ts`). Na 1ª abertura de cada dia o pet aparece dormindo e
     um toque no "Acordar" do deck o acorda. É APRESENTAÇÃO: o sono real (`isSleeping`: dreno, cocô, janela de descanso) não muda. Até
     acordar, só as ações do pet e dos jogos param (aviso curto + atalho); concluir tarefa/hábito sempre funciona e acorda sozinho. */
  const [dayWokeDay, setDayWokeDay] = useState<string | null>(() => readLocal(STORAGE_KEYS.DAY_WOKE));
  const dayWakeToday = playerDayKey(new Date(), gameState.playerDayTz);
  const dayWakePending = !demo && dayWakePendingFor({
    active: hasCompletedOnboarding && hasCompletedTutorial,
    today: dayWakeToday,
    wokeDay: dayWokeDay,
    bornToday: daysTogether(gameState.bornAt, dayWakeToday) === 1,
  });
  const dayWakePendingRef = useRef(dayWakePending);
  dayWakePendingRef.current = dayWakePending;
  const markDayAwake = useCallback(() => {
    const hoje = playerDayKey(new Date(), gameStateRef.current.playerDayTz);
    writeLocal(STORAGE_KEYS.DAY_WOKE, hoje, { silent: true });
    setDayWokeDay(hoje);
  }, []);
  /** O aviso curto + o atalho "Acordar" (a ação de pet/jogo parada). Mudo: sem som (superfície nova nasce muda). Devolve `true` se segurou. */
  const guardWake = useCallback((action: string): boolean => {
    if (!isBlockedUntilWake(action, dayWakePendingRef.current)) return false;
    const w = wakeWarning(language === 'pt-BR');
    toast(w.text, { id: 'wake-warning', action: { label: w.action, onClick: markDayAwake } });
    return true;
  }, [language, markDayAwake]);
  const [retroFechada, setRetroFechada] = useState(false);
  const [bonusIntroOpen, setBonusIntroOpen] = useState(false);
  /* Aviso do Conjunto Fundador (item `fundador` da fila): pendentes = ganhos e ainda não avisados. Fechar grava SÓ o que estava na tela (idempotente, aditivo). */
  const fundadorPend = fundadorPendentes(gameState);
  const fundadorPodeAbrir = hasCompletedOnboarding && !showIntro && !isDemoMode(gameState) && currentView === 'home' && !bonusIntroOpen
    && (retroFechada || !needsWeeklyRetro(gameState, new Date())) && !needsMonthlyRetro(gameState, new Date()) && fundadorPend.length > 0;
  /** Um modal por prêmio, na ordem Fundo → Moldura → Retrato → Cristal: fechar grava SÓ o id da tela; o próximo abre em seguida (mesmo item da fila). */
  const fecharFundadorAviso = useCallback((id: string) => setGameState(prev => marcarFundadorAvisados(prev, [id])), [setGameState]);
  /* Prêmios do early access: o servidor confirma na resposta do save; aqui só se aplica (do save DESTA conta) e se avisa uma vez. */
  useEffect(() => assinarEarlyAccess((id, info) => { if (id === saveId) setGameState(prev => aplicarEarlyAccess(prev, info)); }), [saveId, setGameState]);
  useEffect(() => assinarNatal((id, info) => { if (id === saveId) setGameState(prev => aplicarNatal(prev, info)); }), [saveId, setGameState]);
  const eaPend = [...earlyAccessPendentes(gameState), ...natalPendentes(gameState)]; // Natal (§P3-NATAL) usa o mesmo item da fila
  const eaPodeAbrir = hasCompletedOnboarding && !showIntro && !isDemoMode(gameState) && currentView === 'home' && !bonusIntroOpen
    && (retroFechada || !needsWeeklyRetro(gameState, new Date())) && !needsMonthlyRetro(gameState, new Date()) && eaPend.length > 0;
  const fecharEaAviso = useCallback((id: string) => setGameState(prev => marcarNatalAvisados(marcarEarlyAccessAvisados(prev, [id]), [id])), [setGameState]);
  /* Só quem acabou o onboarding HOJE e ainda não concluiu nada; espera o BB sair do cristal e a Home estar na tela. */
  const coachElegivel = !demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro && currentView === 'home' && !bbNoCristal
    && shouldStartHomeCoach({ coachSeen: gameState.coachSeen, firstDayIsToday: primeiroDiaAtivo, completedSomething: jaConcluiuAlgo });
  useEffect(() => {
    if (!coachElegivel || coachRef.current) return;
    setGameState(prev => ensureMeetTask(prev, language === 'pt-BR'));
    setCoach(startHomeCoach());
  }, [coachElegivel, language, setGameState]);
  const encerrarCoach = useCallback(() => setCoach(null), []);
  /* TUTORIAL DA SKIN DA HOME (D-73): UMA vez, depois do dia do onboarding, para quem tem a Rosa e ainda não a usa. "Visto" ao MOSTRAR. */
  const [skinCoachAberto, setSkinCoachAberto] = useState(false);
  // Onboarding nesta abertura (inclusive user novo) conta como o tutorial da vez.
  useEffect(() => { if (!hasCompletedOnboarding || !hasCompletedTutorial) marcarTutorialNestaAbertura(); }, [hasCompletedOnboarding, hasCompletedTutorial]);
  const skinCoachElegivel = HOME_SKINS_ATIVAS && !demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro && currentView === 'home' && !bbNoCristal
    && shouldStartSkinCoach({ coachSeen: gameState.coachSeen, firstDayIsToday: primeiroDiaAtivo, temRosa: homeSkinsDoJogador(gameState).has('rosa'), skinAtual: homeSkinAplicada(gameState)?.id });
  /* TUTORIAIS DA VESCA (26/12/2026, dono): uma vez cada, na Home livre (sem modal, atividade ou cerimônia por cima). "Visto" ao MOSTRAR; o alvo fica
     congelado no estado, porque trocar de forma no meio mudaria a resposta. */
  const vescaCoachPode = !demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro && currentView === 'home' && jogadorOcioso && evolutionCeremony === null && pocaoCena === null;
  const [formaCoach, setFormaCoach] = useState<FormaParaEnsinar | null>(null);
  const formaCoachElegivel = vescaCoachPode
    && buildingGateFor('laboratorio.evolucao', bondLevelFor(gameState.totalXP ?? 0)).open ? formaParaEnsinar(gameState) : null;
  const [pocaoCoach, setPocaoCoach] = useState<string | null>(null);
  // Desenhar pede conta paga (o servidor recusa a grátis): sem isso o tutorial levaria a uma recusa.
  const pocaoCoachElegivel = vescaCoachPode ? pocaoParaEnsinar(gameState, temArtePropria && gameState.accountTier === 'paid') : null;
  /* PESQUISA DA VESCA (01/12/2026, dono): abre sozinha UMA vez por rodada, para toda conta com save na nuvem, depois da abertura e do cristal, na Home. */
  const surveyAutoPronto = useVescaSurveyAuto(!demo && hasCompletedOnboarding && hasCompletedTutorial && !primeiroDiaAtivo
    && toasterMontado && !showIntro && !bbNoCristal && !chocarAberto
    && !gameState.grants?.[SURVEY_AUTO_GRANT] && !gameState.grants?.[SURVEY_GRANT]);
  const [surveyAutoOpen, setSurveyAutoOpen] = useState(false);
  const closeSurveyAuto = useCallback(() => setSurveyAutoOpen(false), []);
  const { atacado: bosqueAtacado, cuidavel: bosqueCuidavel, colhivel: bosqueColhivel } = useGroveEstado({ saveId, playerDayTz: gameState.playerDayTz, enabled: !demo, reler: currentView === 'home' });
  /* O CONVITE DA LILIA PARA COLHER (D-137, `utils/groveColheitaConvite.ts`): com fruto colhível e no máx. 1×/dia; o "visto" do dia é gravado ao MOSTRAR. */
  const [groveColheitaOpen, setGroveColheitaOpen] = useState(false);
  const diaColheita = playerDayIso(new Date(), gameState.playerDayTz);
  const groveColheitaEligible = shouldShowGroveColheitaConvite({ active: hasCompletedOnboarding && hasCompletedTutorial, demo, colhivel: bosqueColhivel, visto: lerGroveColheitaConvite(), saveId, dia: diaColheita })
    && currentView === 'home' && !showIntro;
  useEffect(() => { if (groveColheitaEligible) setGroveColheitaOpen(true); }, [groveColheitaEligible]);
  /* ALÉM DOS PORTÕES (`utils/lugares.ts`): o convite de um lugar aberto entra pela fila (um por abertura; 'visto' em `grants` ao MOSTRAR); a porta
     permanente é a aba Evento das Missões. O achado só entra no save ao fim da visita. */
  const [lugaresDatas, setLugaresDatas] = useState<unknown>(undefined);
  useEffect(() => { void fetchServerConfig().then(c => setLugaresDatas(c.lugares)); }, []);
  const [lugarConvite, setLugarConvite] = useState<LugarId | null>(null);
  const [lugarVisita, setLugarVisita] = useState<LugarId | null>(null);
  /** Aberta pela aba Evento: a fila espera, para nada entrar por cima da cena. */
  const visitaPorGesto = lugarVisita !== null && lugarConvite === null;
  const lugarOferecidoRef = useRef(false);
  const lugarElegivel = hasCompletedOnboarding && hasCompletedTutorial && !demo && currentView === 'home' && !showIntro ? lugarAConvidar(gameState, lugaresDatas) : null;
  useEffect(() => {
    if (!lugarElegivel || lugarOferecidoRef.current) return;
    lugarOferecidoRef.current = true;
    setLugarConvite(lugarElegivel);
  }, [lugarElegivel]);
  const fecharLugar = useCallback(() => {
    if (lugarVisita) setGameState(prev => entregarAchado(prev, lugarVisita));
    setLugarVisita(null); setLugarConvite(null);
  }, [lugarVisita, setGameState]);
  const equiparAchado = () => {
    const achado = LUGARES.find(l => l.id === lugarVisita)?.achado;
    if (!lugarVisita || !achado) return;
    setGameState(prev => entregarAchado(prev, lugarVisita));
    handleEquipFurniture(achado.id, achado.slot);
  };
  /* O CONVITE DO FIM DE SEMANA (06/12/2026, `utils/weekendInvite.ts`): no 1º sábado, UMA vez. O estado abre ao ficar elegível; o 'visto' (`grants`) é gravado ao MOSTRAR. */
  const [weekendOpen, setWeekendOpen] = useState(false);
  const [weekendPreset, setWeekendPreset] = useState(false);
  const [weekendName, setWeekendName] = useState<string | undefined>();
  const [weekendMore, setWeekendMore] = useState(false); // true = o convite reaberto ('Criar outra?'), pela MESMA vaga da fila
  const weekendSavedRef = useRef(false);
  const weekendEligible = shouldShowWeekendInvite({ active: hasCompletedOnboarding && hasCompletedTutorial, demo, todayIso: playerDayIso(new Date(), gameState.playerDayTz), grants: gameState.grants })
    && currentView === 'home' && !showIntro;
  useEffect(() => { if (weekendEligible) setWeekendOpen(true); }, [weekendEligible]);
  /* Dia atípico (SPEC-v5 §4.2): no lembrete de dormir, sem nada marcado e com uso na semana. "Agora não" adia nesta abertura sem gastar uso. */
  const [atipicoAberto, setAtipicoAberto] = useState(false);
  const [atipicoAdiado, setAtipicoAdiado] = useState(false);
  const agoraAtipico = new Date();
  // Dia LOCAL do aparelho (sem âncora): a mesma chave que a virada lê em `dailyReset.ts`.
  const diaAtipicoHoje = playerDayIso(agoraAtipico, undefined);
  const nadaMarcadoHoje = !gameState.activities.some(a => a.completedToday || a.steps?.some(st => st.completed)) && !gameState.tasks.some(t => t.completed);
  const atipicoElegivel = !demo && !atipicoAdiado && currentView === 'home' && !showIntro && deveOferecerDiaAtipico({
    lista: gameState.diaAtipico ?? [], day: diaAtipicoHoje, nadaMarcado: nadaMarcadoHoje,
    inicioJanela: gameState.rest?.window?.start ?? null, minutosAgora: agoraAtipico.getHours() * 60 + agoraAtipico.getMinutes(),
  });
  useEffect(() => { if (atipicoElegivel) setAtipicoAberto(true); }, [atipicoElegivel]);
  const fecharAtipico = () => { setAtipicoAberto(false); setAtipicoAdiado(true); };
  /* O direito ao dia atípico, sem a hora: nada marcado hoje, sem resposta hoje e com uso na semana. O mesmo do push de dormir. */
  const atipicoDisponivel = nadaMarcadoHoje && !(gameState.diaAtipico ?? []).some(e => e.day === diaAtipicoHoje) && usosNaSemana(gameState.diaAtipico ?? [], diaAtipicoHoje) < DIA_ATIPICO_POR_SEMANA;
  /* Pelo chat ("tive um dia difícil"): abre na hora que for, mesmo depois de um "Agora não". Sem direito, não faz nada. */
  const abrirAtipicoPeloChat = () => { if (!demo && atipicoDisponivel) setAtipicoAberto(true); };
  /* A intro do prédio na 1ª visita (29/11/2026, `utils/areaIntro.ts`). */
  const areaIntroPendente = pendingAreaIntro(currentView, gameState.areaIntrosSeen);
  const presentation = usePresentationQueue({
    // enquanto o Soulmon dorme à espera de ser acordado: nada do início de dia, celebração ou convite entra (a fila decide)
    holdDayStart: dayWakePending,
    live: presentationLive,
    // §81: durante o ONBOARDING a fila é inerte (nenhum item "visto" é gravado sem aparecer, nenhum voltar é tomado).
    ready: readyFor(demo || !hasCompletedOnboarding || vescaNaTela || visitaPorGesto, {
      welcomeTour: welcomeTourOpen,
      homeCoach: coach !== null || coachElegivel, // pronto no MESMO render: um popup (ex.: Fundador) não entra na frente
      skinCoach: skinCoachAberto || skinCoachElegivel,
      formaCoach: formaCoach !== null || formaCoachElegivel !== null,
      pocaoCoach: pocaoCoach !== null || pocaoCoachElegivel !== null,
      triage: Boolean(triageTasks),
      valorFeito: valorFeito !== null,
      diaAtipico: atipicoAberto,
      dungeonReturn: dungeonReturnSummary !== null,
      feiraEvento: feiraEvento !== null || feiraLoja !== null,
      levelUp: levelUpOpen,
      dailyReport: showDailyReport && Boolean(gameState.lastDayReport),
      evoRecap: evoRecap !== null,
      areaIntro: areaIntroShown !== null || areaIntroPendente !== null,
      vescaSurvey: surveyAutoOpen || (surveyAutoPronto && currentView === 'home' && evolutionCeremony === null),
      mapTutorial: mapTutorialOpen,
      unlockToast: unlockToastIds.length > 0,
      noticeToast: noticeKey !== null,
      catalogOnboarding: !primeiroDiaAtivo && needsCatalogOnboarding(gameState as any),
      dayGoals: !primeiroDiaAtivo && dayGoalsOpen && (dayPlanCandidatesNow.length > 0 || dayGoalsSuggestions.length > 0),
      checkIn: !primeiroDiaAtivo && Boolean(checkInPlanData),
      // Aviso do Conjunto Fundador: UM item da fila (nunca por cima de outro modal). Só na Home, sem a retrospectiva na frente nem o intro de bônus.
      fundador: fundadorPodeAbrir,
      earlyAccess: eaPodeAbrir,
      evolveTask: evolveModalStage !== null && evolutionCeremony === null,
      evoStats: evoStatsShown !== null && evolutionCeremony === null,
      habitLevelUp: habitLvUp !== null,
      elementoNovo: (elemMostrados !== null || elemPendentes.length > 0) && evolutionCeremony === null && evolveModalStage === null && evoStatsShown === null && evoRecap === null && elementoNovoPodeAbrir(elemEsperaSaida, currentView, areaAtividade),
      bbDemora: bbEspera.demorando && currentView === 'home' && evolutionCeremony === null, // nunca por cima de outra folha
      groveMilestone: Boolean(grovePendente),
      messenger: mailToAnnounce.length > 0 && !mailOpen,
      nightmare: nightmareOpen,
      catalogLevelInvite: Boolean(catalogLevelInviteCandidate),
      // O convite curto dos passos (§283): só com contador no aparelho, depois do onboarding, e só quem ainda não respondeu.
      stepsInvite: shouldShowStepsInvite({ available: stepsAvailable, consent: gameState.stepsConsent, onboarded: hasCompletedOnboarding }),
      visitaLugar: lugarConvite !== null,
      weekendInvite: weekendOpen,
      groveColheita: groveColheitaOpen,
    }),
    // ao MOSTRAR: grava o "visto" (a fila chama uma vez por entrada na tela)
    onShow: id => {
      marcarSeTutorial(id);
      if (id === 'levelUp' && levelUpEvent) {
        mostrarLevelUp(levelUpEvent);
      } else if (id === 'feiraEvento' && feiraLoja) {
        // a feira de verdade: "visto" ao MOSTRAR (a oferta é do dia; a sala da Feira não a reabre, ela some quando o dia vira)
        writeLocal(STORAGE_KEYS.FEIRA_EVENTO_VISTO, feiraLojaShownKey(feiraLoja), { silent: true });
      } else if (id === 'feiraEvento' && feiraEvento) {
        // "visto" ao MOSTRAR: o mesmo mistério no mesmo dia não reabre sozinho (a sala da Feira reabre à mão)
        writeLocal(STORAGE_KEYS.FEIRA_EVENTO_VISTO, feiraShownKey(feiraEvento, playerDayKey(new Date(), gameState.playerDayTz)), { silent: true });
      } else if (id === 'noticeToast' && noticeKey) {
        // "visto" ao MOSTRAR: `<dia>|<chave>,<chave>` — reabrir o app no mesmo dia não repete o balão
        const dia = playerDayKey(new Date(), gameState.playerDayTz);
        const gravar = recordNoticeShown(readLocal(STORAGE_KEYS.NOTICE_TOAST_SEEN), readLocal(STORAGE_KEYS.NOTICE_TOAST_ONCE), dia, noticeKey);
        writeLocal(STORAGE_KEYS.NOTICE_TOAST_SEEN, gravar.dia, { silent: true });
        writeLocal(STORAGE_KEYS.NOTICE_TOAST_ONCE, gravar.sempre, { silent: true });
      } else if (id === 'areaIntro' && areaIntroPendente) {
        // "visto" ao MOSTRAR (`areaIntrosSeen`)
        setAreaIntroShown(areaIntroPendente);
        setGameState(prev => markAreaIntroSeen(prev, areaIntroPendente));
      } else if (id === 'groveColheita') {
        marcarGroveColheitaConvite(saveId, diaColheita);
      } else if (id === 'visitaLugar' && lugarConvite) {
        setGameState(prev => ({ ...prev, grants: { ...(prev.grants ?? {}), [conviteDoLugar(lugarConvite)]: true as const } }));
      } else if (id === 'weekendInvite') {
        setGameState(prev => ({ ...prev, grants: { ...(prev.grants ?? {}), [WEEKEND_INVITE_GRANT]: true as const } }));
      } else if (id === 'vescaSurvey') {
        // "visto" ao MOSTRAR: fechar não perde a pesquisa (a porta na Vesca continua)
        setSurveyAutoOpen(true);
        setGameState(prev => ({ ...prev, grants: { ...(prev.grants ?? {}), [SURVEY_AUTO_GRANT]: true as const } }));
      } else if (id === 'messenger') {
        // §390: o pop-up do Papus é UMA vez na vida da conta; "visto" ao MOSTRAR, no save (vale em qualquer aparelho)
        setGameState(prev => {
          const seen = markMessengerIntroSeen(prev.buildingIntrosSeen);
          return seen === prev.buildingIntrosSeen ? prev : { ...prev, buildingIntrosSeen: seen };
        });
      } else if (id === 'homeCoach') {
        // "visto" ao MOSTRAR (`coachSeen`): visto, pulado ou interrompido nunca volta
        setGameState(prev => markCoachSeen(prev, HOME_COACH_KEY));
      } else if (id === 'skinCoach') {
        setSkinCoachAberto(true);
        marcarTutorialNestaAbertura();
        setGameState(prev => markCoachSeen(prev, SKIN_COACH_KEY));
      } else if (id === 'formaCoach' && formaCoachElegivel) {
        setFormaCoach(formaCoachElegivel);
        setGameState(prev => markCoachSeen(prev, FORMA_COACH_KEY));
      } else if (id === 'pocaoCoach' && pocaoCoachElegivel) {
        setPocaoCoach(pocaoCoachElegivel);
        setGameState(prev => markCoachSeen(prev, POCAO_COACH_KEY));
      } else if (id === 'mapTutorial') {
        setMapTutorialShown(true);
        setGameState(prev => (prev.mapTutorialSeen === true ? prev : { ...prev, mapTutorialSeen: true }));
      } else if (id === 'dailyReport' && gameState.lastDayReport) {
        writeLocal(STORAGE_KEYS.DAILY_REPORT_SHOWN, gameState.lastDayReport.date, { silent: true });
        // a barra da evolução vem logo depois, só com progresso e UMA vez por virada (o snapshot gravado é o "visto")
        setEvoRecap(buildEvoRecap({
          report: gameState.lastDayReport,
          evolutionStage: gameState.evolutionStage,
          unlockedEvolutions: gameState.unlockedEvolutions,
          seen: parseEvoRecapSnapshot(readLocal(STORAGE_KEYS.EVO_RECAP_SNAPSHOT)),
        }));
      } else if (id === 'evoRecap' && evoRecap) {
        writeLocal(STORAGE_KEYS.EVO_RECAP_SNAPSHOT, serializeEvoRecapSnapshot(evoRecap), { silent: true });
      } else if (id === 'dayGoals') {
        // reafirmar o dia: "visto" ao MOSTRAR — fechar sem confirmar deixa a lista vazia com o convite e NÃO reabre no mesmo dia
        const hoje = playerDayIso(new Date(), gameState.playerDayTz);
        // "Hoje" (REGISTRO §111): o compromisso mora no MESMO modal — o "visto" dele (`lastCheckInDate`) é gravado junto, ao MOSTRAR
        const dia = playerDayKey(new Date(), gameState.playerDayTz);
        setGameState(prev => ({
          ...prev,
          dayPlan: showDayPlan(prev.dayPlan, hoje, dayPlanCandidates(prev as any, new Date(), prev.playerDayTz),
            bornTodayIds((prev.activities as any[]).concat(prev.tasks), hoje, prev.playerDayTz)),
          lastCheckInDate: dia,
        }));
        track('checkin_shown');
      } else if (id === 'checkIn') {
        // compromisso da manhã: "visto" ao MOSTRAR (REGISTRO §53) — reabrir/recarregar no meio não repete nem repaga o Vínculo
        const dia = playerDayKey(new Date(), gameState.playerDayTz);
        setGameState(prev => (prev.lastCheckInDate === dia ? prev : { ...prev, lastCheckInDate: dia }));
      }
    },
    // voltar do Android / erro de render / chunk que não carregou: fecha o item pelo caminho "pular" do dono dele
    onDismiss: id => {
      switch (id) {
        case 'welcomeTour': handleWelcomeTourDone(); break;
        case 'homeCoach': encerrarCoach(); break;
        case 'skinCoach': setSkinCoachAberto(false); break;
        case 'formaCoach': setFormaCoach(null); break;
        case 'pocaoCoach': setPocaoCoach(null); break;
        case 'triage': setTriageTasks(null); break;
        case 'valorFeito': setValorFeito(null); break;
        case 'diaAtipico': fecharAtipico(); break;
        case 'dungeonReturn': setDungeonReturnSummary(null); break;
        case 'feiraEvento': setFeiraEvento(null); setFeiraLoja(null); break;
        case 'levelUp': setLevelUpShown(null); break;
        case 'dailyReport': closeDailyReport(); break;
        case 'evoRecap': setEvoRecap(null); break;
        case 'areaIntro': setAreaIntroShown(null); break;
        case 'vescaSurvey': setSurveyAutoOpen(false); break;
        case 'bbDemora': bbEspera.esperar(); break;
        case 'mapTutorial': setMapTutorialShown(false); break;
        case 'unlockToast': setUnlockToastIds([]); break;
        case 'noticeToast': setNoticeKey(null); break;
        case 'dayGoals': setDayGoalsOpen(false); break;
        case 'checkIn': handleCheckInSkip(); break;
        case 'fundador': if (fundadorPend[0]) fecharFundadorAviso(fundadorPend[0]); break;
        case 'earlyAccess': if (eaPend[0]) fecharEaAviso(eaPend[0]); break;
        case 'evolveTask': setEvolveModalStage(null); break;
        case 'evoStats': setEvoStatsShown(null); break;
        case 'habitLevelUp': setHabitLvUp(null); break;
        case 'elementoNovo': setElemMostrados(null); break;
        case 'groveMilestone': acknowledgeGroveMilestone(); break;
        case 'messenger': closeMessenger(); break;
        case 'nightmare': closeNightmare(); break;
        case 'catalogLevelInvite': declineCatalogLevelInvite(); break;
        case 'groveColheita': setGroveColheitaOpen(false); break; // voltar do Android = "Agora não"
        case 'visitaLugar': fecharLugar(); break; // voltar no convite = "Agora não"; dentro da visita, encerra e entrega o achado
        case 'weekendInvite': setWeekendOpen(false); setWeekendMore(false); break; // voltar do Android = "Agora não"
        case 'stepsInvite': break; // as duas saídas são os botões: voltar do Android não decide por ninguém
        default: break; // catalogOnboarding: sem "pular" por decisão do dono (C11); o erro de render cai no `fail`
      }
    },
  });
  /** Quem está na tela agora (`'welcome'` = nenhum intersticial). */
  const interstitial = presentation.current;
  // A oferta só ENTRA com o app montado (splash/termos não são modal, mas não são ócio) e sem item bloqueante na fila.
  const appNaTela = !showIntro && hasCompletedOnboarding && hasCompletedTutorial && !exigeTermo(gameState.consent);
  const vescaAtual = useOfertaPendente(vescaQueue, jogadorOcioso && appNaTela && telaLivre(interstitial), () => { setVescaNaTela(true); writeVescaOffered(new Set([...readVescaOffered(), ...vescaQueueRef.current])); });
  /* D-125: o display fechou com um level-up novo pendente (chegou com o anterior aberto): o item da fila não "entra" de novo, então encadeia aqui. */
  const levelUpEncadeado = levelUpToChain(levelUpShown, levelUpEvent, presentation.current === 'levelUp');
  useEffect(() => { if (levelUpEncadeado) mostrarLevelUp(levelUpEncadeado); }, [levelUpEncadeado]); // eslint-disable-line react-hooks/exhaustive-deps
  // Os gestos do tutorial que são ESTADO de tela (o "+" aberto; as Configurações abertas pela foto).
  useEffect(() => { if (createChoiceOpen) avisarCoach('plus'); }, [createChoiceOpen, coach?.step, avisarCoach]);
  useEffect(() => { if (currentView === 'page:settings') avisarCoach('avatar'); }, [currentView, coach?.step, avisarCoach]);
  /* "Elemento novo": entrou na tela (ou sobrou gente nova depois de fechar) → tira o retrato dos pendentes e grava o "visto" de TODOS AO MOSTRAR. */
  useEffect(() => {
    if (interstitial !== 'elementoNovo' || elemMostrados !== null || elemPendentes.length === 0) return;
    elemPendentes.forEach(x => elemVistosRef.current?.add(x));
    setElemMostrados(elemPendentes);
    setElemPendentes([]);
    setElemEsperaSaida(false);
  }, [interstitial, elemMostrados, elemPendentes]);
  /* Escolhe o próximo aviso acionável ainda não visto hoje (só na Home, só um por vez). */
  useEffect(() => {
    if (currentView !== 'home' || noticeKey !== null) return;
    const dia = playerDayKey(new Date(), gameState.playerDayTz);
    const k = pickNoticeKey(avisosKeysRef.current, parseNoticeSeen(readLocal(STORAGE_KEYS.NOTICE_TOAST_SEEN), dia), (readLocal(STORAGE_KEYS.NOTICE_TOAST_ONCE) ?? '').split(','));
    if (k) setNoticeKey(k);
  });

  const { dailyTotal, dailyDone, progress } = useProgressTracking(gameState);
  /* Concluir QUALQUER tarefa/hábito acorda o Soulmon sozinho (R3, REGISTRO §112). Lido do SAVE (`didCompleteToday`), e não do clique: vale
     para o app, para o widget Android e para o overlay de desktop, que concluem sem abrir a Home — nenhum deles consulta o bloqueio.
     Espera a virada do dia rodar (`rolloverPending`): antes dela o save ainda traz os feitos de ontem. */
  const concluiuHoje = useMemo(() => didCompleteToday(gameState, new Date()), [gameState]);
  /* Pedido do dono 20/10/2026 (Q5): o instante em que o Soulmon acordou SOZINHO por concluir algo. Estado de SESSÃO (não vai ao save): o pesadelo da manhã espera a
     celebração/toast passar (`nightmareGateOpen`). `nightmareTick` re-dispara o efeito do pesadelo quando o prazo vence. */
  const [completionWokeAt, setCompletionWokeAt] = useState<number | null>(null);
  const [nightmareTick, setNightmareTick] = useState(0);
  useEffect(() => {
    if (wakesByCompletion(dayWakePending && !rolloverPending, concluiuHoje)) {
      setCompletionWokeAt(Date.now());
      markDayAwake();
    }
  }, [dayWakePending, rolloverPending, concluiuHoje, markDayAwake]);
  // Quantos itens de HOJE evitam a perda de coração na virada — regra única em
  // `utils/dailyReset.ts`, derivada da própria fórmula da perda.
  const hpSafeToday = tasksToAvoidHeartLoss(gameState, new Date().getDay(), new Date().toDateString());
  /* O FIO da Guilda vale a meta de CORAÇÃO (`heartGoalFor`, G1): a Guilda não pode
     cobrar mais do que o app cobra para não perder coração — dia parcial firma.
     `done`/`heart`/`full` são PESO de esforço, a mesma unidade de tudo acima; o
     servidor confere `done ≥ heart`. Nunca `dailyTotal` cru (que é a meta inteira). */
  const heartGoalHoje = heartGoalFor(gameState, new Date().getDay(), new Date().toDateString());
  const fioGoal = { done: dailyDone, heart: heartGoalHoje, full: dailyTotal };
  const pendentesDoDia = (() => {
    const hoje = new Date();
    const dk = hoje.toDateString();
    const acts = activitiesForWeekDay(gameState as any, hoje.getDay(), dk).filter((a: any) => !a.completedToday).map((a: any) => String(a.name));
    const tarefas = (gameState.tasks ?? []).filter((x: any) => (x?.status ?? 'open') === 'open' && !x.completed).map((x: any) => String(x.name));
    return [...acts, ...tarefas];
  })();
  const fioMetaCumprida = dailyTotal > 0 && dailyDone >= heartGoalHoje;
  const minhaCriaturaUrl = (!petIsCorvo
    ? (displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? Object.entries(acervoNaTela.sprites).find(([k]) => k !== 'bb')?.[1]?.url)
    : undefined)
    ?? getSpriteForStage(gameState.evolutionStage, petLine);
  /** FEIRA DO CHEFE: o SEU bicho na luta (elemento = o do Soulmon (`petElementOf`, a mesma fonte do resto do combate)). */
  const feiraMe = { sprite: minhaCriaturaUrl, name: soulmonDisplayName(gameState.soulmonMeta) || 'Soulmon', element: petElementOf(gameState) ?? 'neutro' };
  /* O selo "Dia completo" da lista (minimal-ui F2). A condição é a da VIRADA —
     `completeDayReached`, a mesma função que `computeDailyReset` usa para
     contar o dia — aplicada ao dia de hoje: meta inteira feita, ≥1 cadastrada
     e energia ≥ meta. Se a tela e a virada lessem réguas diferentes, o selo
     prometeria um dia que a virada não conta. */
  const diaCompletoHoje = completeDayReached({
    registered: registeredForDay(gameState as any, new Date().getDay(), new Date().toDateString()),
    goal: dailyTotal,
    done: dailyDone,
  });
  /* M5 (R8-i, 04/10/2026): a celebração é do DIA COMPLETO (⭐: peso feito ≥ meta inteira,
     ≥1 cadastrada, energia ≥ meta) — não mais da meta de coração. UMA vez por dia do
     jogador, na transição dentro da sessão: começa no valor de agora (abrir o app com
     o dia já completo não celebra). */
  const diaCompletoAntes = useRef(diaCompletoHoje);
  const diaCelebrado = useRef<string | null>(null);
  useEffect(() => {
    const hoje = new Date().toDateString();
    if (deveCelebrarDiaCompleto({ antes: diaCompletoAntes.current, agora: diaCompletoHoje, ultimoDia: diaCelebrado.current, hoje })) {
      diaCelebrado.current = hoje;
      setCelebrarMeta(true);
      falar('cheer');
    }
    diaCompletoAntes.current = diaCompletoHoje;
  }, [diaCompletoHoje]);


  /* MODO DEMO (só vídeo de divulgação, fora do release — utils/demoEvolucao.ts): dia completo => barra de evolução cheia na hora. */
  useEffect(() => {
    if (!demoEvolucaoAtiva() || !diaCompletoHoje) return;
    setGameState(prev => {
      const goal = gaugeGoalFor(prev.evolutionStage, prev.unlockedEvolutions);
      return goal > 0 && (prev.evolutionPoints ?? 0) < goal ? { ...prev, evolutionPoints: goal } : prev;
    });
  }, [diaCompletoHoje]);

  const t = useTranslation(language);

  // Detect a digivolution (level up) to show the task-goal modal. We track the
  // previous stage LEVEL so branch swaps at the same level don't trigger it, and
  // degeneration (level down) never does. FORM_REQUIREMENTS.required increases
  // monotonically per level, so a higher requirement means a higher stage.
  const prevStageLevelRef = useRef(getStageLevel(gameState.evolutionStage));
  useEffect(() => {
    const currentLevel = getStageLevel(gameState.evolutionStage);
    const prevLevel = prevStageLevelRef.current;
    if (currentLevel !== prevLevel) {
      const leveledUp =
        FORM_REQUIREMENTS[currentLevel].required > FORM_REQUIREMENTS[prevLevel].required;
      prevStageLevelRef.current = currentLevel;
      if (leveledUp) setEvolveModalStage(gameState.evolutionStage);
    }
  }, [gameState.evolutionStage]);

  // A evolução commitou (o `handleEvolve` deixou o antes/depois no ref): o modalzinho de atributos entra na fila. 1× por evolução.
  useEffect(() => {
    const p = pendingEvoStatsRef.current;
    if (!p || p.stage !== gameState.evolutionStage) return;
    pendingEvoStatsRef.current = null;
    setEvoStatsShown(p);
  }, [gameState.evolutionStage]);

  // Pedido de avaliação na Play (momentos e limite em `utils/playReview.ts`). Fica pendente numa ref até a tela ficar livre.
  const [playReviewOpen, setPlayReviewOpen] = useState(false);
  const playReviewPendingRef = useRef(false);
  const readPlayReview = () => parsePlayReview(readLocal(STORAGE_KEYS.PLAY_REVIEW));
  const savePlayReview = (st: ReturnType<typeof parsePlayReview>) => writeLocal(STORAGE_KEYS.PLAY_REVIEW, JSON.stringify(st), { silent: true });
  const askPlayReview = () => {
    if (!demo && hasCompletedOnboarding && !isDesktopStore()) playReviewPendingRef.current = true;
  };
  const playReviewPrevStageRef = useRef(gameState.evolutionStage);
  useEffect(() => {
    const prev = playReviewPrevStageRef.current;
    playReviewPrevStageRef.current = gameState.evolutionStage;
    if (isStageUp(playReviewLevelIndex(prev), playReviewLevelIndex(gameState.evolutionStage))) askPlayReview();
  }, [gameState.evolutionStage]);
  // Só na TRANSIÇÃO dentro da sessão: abrir o app com o dia já feito não pede.
  const playReviewDayRef = useRef({ complete: diaCompletoHoje, done: dailyDone });
  useEffect(() => {
    const antes = playReviewDayRef.current;
    playReviewDayRef.current = { complete: diaCompletoHoje, done: dailyDone };
    if (demo || !hasCompletedOnboarding) return;
    const today = playerDayKey(new Date(), gameState.playerDayTz);
    const salvo = readPlayReview();
    const st = markDay2(salvo, gameState.firstDay?.day, today);
    if (st !== salvo) savePlayReview(st);
    if (rolloverPending) return;
    if (isFirstDayComplete(gameState.firstDay?.day, today, !antes.complete && diaCompletoHoje)
      || isSecondDayFirstTask(st, today, antes.done === 0 && dailyDone > 0)) askPlayReview();
  }, [diaCompletoHoje, dailyDone, demo, hasCompletedOnboarding, rolloverPending, gameState.firstDay?.day]);
  useEffect(() => {
    // `syncModalFlag`: há modal no DOM (inclusive os de fora da fila, como a retrospectiva)?
    if (!playReviewPendingRef.current || evolutionCeremony !== null || evoStatsShown !== null || presentation.current !== 'welcome' || syncModalFlag()) return;
    playReviewPendingRef.current = false;
    const st = readPlayReview();
    if (!canAskReview(st, Date.now())) return;
    savePlayReview(markAsked(st, Date.now())); // conta ao MOSTRAR: fechar o app no meio não libera outro no dia
    setPlayReviewOpen(true);
  });
  const playReviewLater = () => {
    setPlayReviewOpen(false);
  };
  const playReviewAccept = () => {
    setPlayReviewOpen(false);
    writeLocal(STORAGE_KEYS.PLAY_REVIEW, JSON.stringify(markAccepted(parsePlayReview(readLocal(STORAGE_KEYS.PLAY_REVIEW)), Date.now())), { silent: true });
    // O fluxo do Google tem cota e não diz se abriu: se voltou rápido demais, abre a ficha da Play.
    const t0 = Date.now();
    SoulmonReview.requestReview()
      .then(() => { if (Date.now() - t0 < REVIEW_MIN_VISIBLE_MS) return SoulmonReview.openStore(); })
      .catch(() => SoulmonReview.openStore().catch(() => {}));
  };

  // Beta12 (A1): molduras novas do widget chegam pela web. Uma vez por sessão o Android sincroniza o manifesto (no máximo 1x por hora;
  // APK anterior não tem o método e rejeita: engolido). A posse/preço da moldura NÃO muda: segue sendo do app e do servidor.
  useEffect(() => {
    try { void SoulmonWidget.syncWidgetFrames().catch(() => {}); } catch { /* sem plugin */ }
  }, []);

  // Sync game state to Android home screen widget
  const widgetSpriteUrl = widgetOwnSpriteUrl(minhaCriaturaUrl, petIsCorvo);
  useEffect(() => {
    SoulmonWidget.updateWidgetData({
      /* ⚠️ Este campo se chamava `digimonName`, e o comentário aqui dizia que
         ele NÃO era renomeado de propósito, "porque o APK instalado lê
         `digimonName` no Kotlin e trocar quebraria o widget de quem não
         atualizasse". Não havia APK instalado: ninguém tinha usado o app em
         produção (07/09/2026; desde 20/10/2026 há usuários reais na Play — ver
         CLAUDE.md › Compatibilidade). O Kotlin foi renomeado junto (`pet_name`), e o
         widget exige APK novo de qualquer forma. */
      // O nome da Home, não o estágio — dono: `widgetPetName` (utils/petName por baixo).
      petName: widgetPetName(gameState.soulmonMeta),
      currentStage: gameState.evolutionStage,
      eggType: gameState.eggType ?? 'meteoro',
      branchType: gameState.currentBranch,
      completedTasks: dailyDone,
      totalTasks: dailyTotal,
      hp: Math.round((gameState.healthPoints / gameState.maxHealthPoints) * 100),
      healthPoints: Math.floor(gameState.healthPoints),
      maxHealthPoints: gameState.maxHealthPoints,
      energyPoints: settleEnergy(gameState, tickTime(gameState, Date.now())).energyPoints ?? 0,
      hasPoop: (gameState.poopEventsShown || []).some(i => !(gameState.poopEventsCompleted || []).includes(i)),
      /* WP2.6 — o widget passa a saber de HÁBITO. Ele mostrava só tarefas do
         dia, HP e energia: o motor de constância, a peça mais central do
         produto, era invisível na única superfície que a pessoa vê sem abrir
         o app. Chaves ACRESCENTADAS, nunca renomeadas. */
      ...(() => {
        const agora = new Date();
        const ritmos = gameState.habitRhythms ?? {};
        const devidos = Object.values(ritmos).map(r => constancy(r, agora)).filter(c => c.window > 0);
        const media = devidos.length
          ? devidos.reduce((soma, c) => soma + c.ratio, 0) / devidos.length
          : null;
        const marco = Object.values(ritmos).reduce((max, r) => {
          const t = habitTier(r.totalDone ?? 0);
          return Math.max(max, t === 'tree' ? 3 : t === 'sapling' ? 2 : t === 'sprout' ? 1 : 0);
        }, 0);
        return {
          // Vai uma FAIXA, nunca o percentual — ver o cabeçalho de
          // `SoulmonWidgetData.habitSteady`. `null` (sem histórico) vira ausência
          // do campo, que é diferente de "não está firme": 0% para quem ainda
          // não tem histórico é a mesma mentira que a constância dotada evita.
          ...(media === null ? {} : { habitSteady: media >= GOOD_CONSTANCY_RATIO }),
          habitTierMax: marco,
          needsIntervention: Object.values(ritmos).some(r => needsIntervention(r, agora)),
        };
      })(),
      // 29/09/2026 (decisão do dono): a linha de arte (só o corvinho) e o nome
      // do estágio do Bosque que ESTE aparelho viu (`groveLocal`, fora do save).
      // Vazio = o plugin remove a chave. Sem timer: roda quando `grove` muda.
      petLine: widgetPetLine(gameState),
      // O sprite que a Home mostra (gerado/equipado), para o widget não cair no inicial por hash.
      petSpriteUrl: widgetSpriteUrl,
      groveStage: widgetGroveStage(grove),
      // Widget redimensionável (REGISTRO §221): a fome vai como INSTANTE para o refresh de hora em hora acertar com o app fechado.
      ...(() => {
        const hungryAtMs = hungryFrom(gameState.hunger);
        const starvingAtMs = starvingSince(gameState.hunger);
        return {
          ...(hungryAtMs === null ? {} : { hungryAtMs }),
          ...(starvingAtMs === null ? {} : { starvingAtMs }),
          maxEnergyPoints: maxEnergyOf(gameState),
        };
      })(),
      nextTaskName: widgetNextTask(gameState as never, new Date(), dailyDone, dailyTotal),
      // Widget grande da Home (18/11/2026): as tarefas de hoje (id, nome curto, feita). Chave NOVA; APK antigo ignora.
      tasksJson: JSON.stringify(widgetTaskList(gameState, new Date())),
      agendaJson: JSON.stringify(widgetAgendaList(gameState, new Date())),
      agendaDay: widgetAgendaDay(gameState, new Date()),
      listaJson: JSON.stringify(widgetListaList(gameState)),
      dayEndsAtMs: widgetDayEndsAt(new Date()),
      // Moldura do widget V-Pet: o escolhido SE ainda é do jogador, senão '' (casco padrão). Arquivo ausente no APK = padrão também.
      vpetFrame: resolveWidgetFrame(gameState.widgetFrame, effectiveOwnedFrames(gameState.widgetFramesOwned, paidWidgetFrames)),
      // Z de sono do V-Pet (aceso = dormindo, apagado = acordado) e o cenário equipado atrás do pet. Chaves NOVAS: APK antigo ignora.
      petSleeping: isSleeping,
      vpetBg: widgetBgId(gameState.equippedBackground),
      // Dono, 08/12/2026: o widget segue a personalidade. As listas do arquétipo vigente; o Kotlin valida e sorteia.
      voiceJson: widgetVoiceJson(soulmonCharacter.archetype),
    }).catch(() => {});
  }, [gameState.evolutionStage, gameState.currentBranch, gameState.eggType,
      gameState.healthPoints, gameState.maxHealthPoints, gameState.energyPoints,
      gameState.poopEventsShown, gameState.poopEventsCompleted, dailyDone, dailyTotal,
      gameState.habitRhythms, gameState.totalXP, gameState.soulmonMeta, grove,
      gameState.hunger, gameState.tasks, gameState.completedTasks, gameState.activities, gameState.dayPlan, gameState.agenda, gameState.lista, gameState.playerDayTz,
      gameState.widgetFrame, gameState.widgetFramesOwned, paidWidgetFrames,
      soulmonCharacter.archetype, gameState.demoCharacterId, widgetSpriteUrl, isSleeping, gameState.equippedBackground]);

  // Moldura do widget V-Pet LIBERADA NA EVOLUÇÃO (dono, 04/11/2026): quando o Soulmon já evoluiu e o elemento base dele ainda não
  // tem moldura na posse, ela entra. Idempotente (`grantFrameOnEvolution` devolve a mesma referência sem novidade); cobre também quem
  // evoluiu antes desta versão e quem recebeu a Poção de Elemento.
  useEffect(() => {
    setGameState(prev => {
      const next = grantFrameOnEvolution(prev);
      return next === prev.widgetFramesOwned ? prev : { ...prev, widgetFramesOwned: [...(next ?? [])] };
    });
  }, [gameState.evolutionStage, gameState.unlockedEvolutions, gameState.potionElement, gameState.soulmonMeta, gameState.demoCharacterId, setGameState]);

  /**
   * A fatia que `utils/petNeeds.ts` lê. `hasPoop` é DERIVADO (o dono do cocô é
   * o sistema de cuidado), e o resto vem do save como está.
   */
  const petNeedsView = {
    ...gameState,
    hasPoop: (gameState.poopEventsShown || []).some(
      i => !(gameState.poopEventsCompleted || []).includes(i),
    ),
  };

  /**
   * CANSAÇO DERIVADO — e ele é **só cosmético/narrativo**.
   *
   * Nunca reduz recompensa, nunca trava ação, nunca entra em dia perfeito, HP
   * ou evolução: quem aparece 'tired' é exatamente quem trabalhou demais ou
   * dormiu fora de hora, e cobrar dessa pessoa seria punir quem mais precisa de
   * acolhimento. O pet sonolento existe para o dono se VER, não para pagar.
   */
  const tirednessLevel = tiredness(petNeedsView, new Date());

  // Determine companion mood based on progress
  const getCompanionMood = (): 'idle' | 'happy' | 'tired' => {
    // Sonolento é EXPRESSÃO, não estado de jogo — só muda a carinha.
    if (tirednessLevel === 'tired') return 'tired';
    if (progress >= 60) return 'happy'; // Fica feliz mais fácil
    if (progress <= 15) return 'tired'; // Só fica cansado se MUITO baixo (antes era 30%)
    return 'idle';
  };

  // Get companion message based on progress and HP
  /**
   * WP2.12 — os três focos do dia foram concluídos?
   *
   * `useMemo` e não estado: é uma LEITURA do que já está no save, e guardar a
   * resposta criaria uma segunda fonte para um fato derivável — o mesmo erro
   * que `bondLevel` evita (footgun 9). Some sozinho na virada porque o
   * `dayKey` muda; nada a limpar, nada a expirar.
   */
  /**
   * WP3.2 — há tarefa assombrada AGORA? É isto que faz o pet virar o olhar.
   *
   * `useMemo` sobre a lista, e não um efeito com timer: a assombração muda de
   * estado no máximo uma vez por dia (é idade em dias), então recalcular a
   * cada render da lista é mais barato e mais correto que um relógio.
   */
  const hauntedWatching = useMemo(
    () => (gameState.tasks ?? []).some(t => isActive(t) && isHaunted(t, new Date())),
    [gameState.tasks],
  );

  const focoDoDiaCompleto = useMemo(
    () => focusComplete(
      gameState.tasks, gameState.completedTasks,
      playerDayKey(new Date(), gameState.playerDayTz),
    ),
    [gameState.tasks, gameState.completedTasks, gameState.playerDayTz],
  );

  /* A VOZ DO DIA (dono, 08/12/2026): dia difícil ao abrir, "demorando" e o sorteio
     humor × progresso (até 2/dia). Decisão pura em `dayVoice`; aqui só o relógio e o
     contador por dia do jogador, no localStorage do aparelho (fala não vai para o save). */
  const vozDoDiaRef = useRef({ gameState, dailyDone, dailyTotal, isSleeping });
  vozDoDiaRef.current = { gameState, dailyDone, dailyTotal, isSleeping };
  useEffect(() => {
    const CHAVE = 'soulmon.petVoiceDay';
    const tick = () => {
      if (document.hidden) return;
      const { gameState: g, dailyDone: done, dailyTotal: total, isSleeping: dormindo } = vozDoDiaRef.current;
      if (dormindo) return;
      const agora = new Date();
      const day = playerDayKey(agora, g.playerDayTz);
      const state = readJson<PetVoiceDayState | null>(CHAVE, null);
      const hardDay = Object.values(g.habitRhythms ?? {}).some(r => needsIntervention(r, agora))
        || (g.maxHealthPoints > 0 && g.healthPoints / g.maxHealthPoints <= 0.25);
      const r = dayVoice({
        state, day, hour: agora.getHours(), mood: moodFor(g.moodLog, day), done, total, hardDay,
        pick: Math.random(), chance: 0.2,
      });
      if (!r.kind) return;
      writeLocal(CHAVE, JSON.stringify(r.state));
      falar(r.kind);
    };
    const primeiro = setTimeout(tick, 8000);
    const id = setInterval(tick, 600000);
    return () => { clearTimeout(primeiro); clearInterval(id); };
  }, [falar]);

  const getCompanionMessage = (): string => {
    if (gameState.healthPoints <= 1) {
      return t.main.companionNeedHelp;
    }
    // UMA sugestão de cada vez (`needsAttention` devolve no máximo um item) —
    // nunca um painel de pendências, que é a fatura do Habitica. Nenhuma delas
    // tem contador nem vira penalidade se for ignorada.
    const wish = needsAttention(petNeedsView, new Date())[0];
    if (wish) return language === 'pt-BR' ? wish.pt : wish.en;
    // Sem nada a sugerir, o pet fala do próprio sono. 'tired' é cumplicidade
    // ("a gente descansa junto"), nunca diagnóstico.
    if (tirednessLevel !== 'normal') return tirednessMessage(tirednessLevel, language);
    if (progress >= 70) return t.main.companionAmazing;
    if (progress >= 40) return t.main.companionGoodProgress;
    if (progress >= 20) return t.main.companionYouGotThis;
    return t.main.companionBelieve;
  };

  // Get current day
  const getCurrentDay = () => {
    const days = [
      t.main.daySunday,
      t.main.dayMonday,
      t.main.dayTuesday,
      t.main.dayWednesday,
      t.main.dayThursday,
      t.main.dayFriday,
      t.main.daySaturday,
    ];
    return days[new Date().getDay()];
  };

  // Nome de exibição de uma forma: procura na árvore ÚNICA do jogador
  // (gameState.soulmonStages, gerada pelo oráculo no onboarding). Sem árvore
  // ainda (save antigo/reset) cai pro nível capitalizado como fallback seguro.
  const stagesNomeadas = (gameState.soulmonStages ?? []).map(s => ({ ...s, name: ravenName(s.name) }));
  const getStageNameById = (stageId: string): string => {
    const match = stagesNomeadas.find(s => creatureFormId(s) === stageId);
    if (match) return match.name;
    return stageId.charAt(0).toUpperCase() + stageId.slice(1);
  };

  const getCurrentStageName = (): string => getStageNameById(gameState.evolutionStage);

  const getDominantBranch = (): 'power' | 'harmony' | 'benevolence' | 'balanced' => {
    const { powerPoints, harmonyPoints, benevolencePoints } = gameState;
    const total = powerPoints + harmonyPoints + benevolencePoints;

    if (total === 0) return 'balanced';

    const max = Math.max(powerPoints, harmonyPoints, benevolencePoints);
    if (powerPoints === max && powerPoints > harmonyPoints && powerPoints > benevolencePoints) return 'power';
    if (harmonyPoints === max && harmonyPoints > powerPoints && harmonyPoints > benevolencePoints) return 'harmony';
    if (benevolencePoints === max && benevolencePoints > powerPoints && benevolencePoints > harmonyPoints) return 'benevolence';
    return 'balanced';
  };

  // Limiar de XP do próximo nível. O switch anterior listava espécies que não
  // existem mais na árvore (a árvore nasce em rookie e os ids carregam o nível
  // no prefixo), então TODO estágio caía no default — a barra mostrava sempre o
  // mesmo alvo. Agora o alvo sai do nível de verdade.
  const getNextLevelXP = (): number => {
    const level = getStageLevel(gameState.evolutionStage);
    return XP_BY_LEVEL[level];
  };

  /**
   * Celebra o marco de maturidade do hábito, se esta conclusão cruzou um.
   *
   * Os cortes são 7/21/66 dias EFETIVOS (Lally et al., 2010 — mediana real de
   * 66 dias até a automaticidade), não os "21 dias" populares, que vêm de um
   * cirurgião plástico de 1960. `milestoneReached` só responde uma vez por
   * corte, então a festa não repete a cada reload.
   */
  const celebrateHabitMilestone = useCallback((activityId: string, name: string, todayKey: string) => {
    const tier = habitMilestoneOf(gameState, activityId, todayKey);
    if (!tier) {
      // WP2.13 — não é marco, mas pode ser um dos dias em que o pet comenta.
      // Sem toast e sem som: é só uma fala, e o valor dela é ser só isso.
      if (habitCheerOf(gameState, activityId, todayKey)) falar('steady');
      return;
    }
    const text = MILESTONE_TEXT[tier];
    if (!text) return;
    playEvolve();
    // WP3.2: o marco ganhou fala PRÓPRIA. O `setMessageTrigger` genérico
    // repetia a fala de humor do momento, que não tem nada a ver com o marco.
    falar('milestone');
    /* WP2.4 — a CERIMÔNIA. Cruzar 7/21/66 dias era um som, um toast e uma
       fala: três coisas que o app faz o tempo todo por qualquer motivo, ou
       seja, o momento mais raro da constância era indistinguível de concluir
       uma tarefa.
       ⚠️ Em movimento reduzido isto CAÍA para o `toast.success` de sempre — o
       mesmo de concluir qualquer tarefa. Entregava MENOS cerimônia justamente
       a quem tem mais chance de precisar de acessibilidade, e o que se reduz é
       o MOVIMENTO, nunca a pausa (auditoria de 06/09/2026). A cerimônia é a
       mesma; a flag só desliga as animações e o háptico. */
    const movimentoReduzido = typeof window !== 'undefined'
      && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setMilestoneCeremony({
      tier,
      habitName: name,
      text: language === 'pt-BR' ? text.pt : text.en,
      // A data do marco: marco é permanente, e a data é o que o torna memória
      // em vez de notificação.
      dateLabel: formatarData(new Date(), {
        day: 'numeric', month: 'long', year: 'numeric',
      }, localeAtivo(language === 'pt-BR')),
      reducedMotion: movimentoReduzido,
    });
  }, [gameState, language, falar]);

  const handleUpdateStep = (activityId: string, stepId: string) => handleCompleteSteps(activityId, [stepId]);

  /**
   * Conclui UMA ou VÁRIAS etapas de um hábito num só `setGameState(prev => …)` (01/11/2026): a Focus Workshop
   * marca o hábito com etapas inteiro de uma vez. Chamar `handleUpdateStep` N vezes no mesmo toque lia o
   * `gameState` velho a cada chamada (a última etapa não "fechava" o hábito, nem pagava o fechamento).
   * Cada etapa passa pela MESMA regra (`applyStep`), em sequência, sobre o `prev` da anterior.
   */
  const handleCompleteSteps = (activityId: string, stepIdsIn: string[]) => {
    const activity = gameState.activities.find(a => a.id === activityId);
    // Completed steps cannot be unchecked — only daily reset restores them
    const stepIds = stepIdsIn.filter(id => activity?.steps.some(s => s.id === id && !s.completed));
    if (stepIds.length === 0) return;

    // Esta etapa fecha a atividade? Calculado FORA do updater, para o resumo de
    // ganhos não depender de ler estado de dentro dele (StrictMode roda o
    // updater 2×).
    const justFinishedActivity =
      activity && activity.steps.every(s => s.completed || stepIds.includes(s.id)) ? activity : null;

    const applyStep = (prev: GameState, stepId: string): GameState => {
        // Duplo toque antes do re-render: a etapa já feita não paga de novo (nem refaz nada).
        if (prev.activities.find(a => a.id === activityId)?.steps.find(s => s.id === stepId)?.completed) return prev;
        const updatedActivities = prev.activities.map(act =>
          act.id === activityId
            ? {
              ...act,
              steps: act.steps.map(s =>
                s.id === stepId ? { ...s, completed: true } : s
              ),
            }
            : act
        );

        // Check if activity is now fully completed
        const updatedActivity = updatedActivities.find(a => a.id === activityId);
        const isFullyCompleted = updatedActivity?.steps.every(s => s.completed);

        // Update activity stats if fully completed
        let newActivityStats = prev.activityStats;
        if (isFullyCompleted && updatedActivity) {
          const activityKey = `activity-${updatedActivity.id}`;
          const currentStats = prev.activityStats[activityKey] || {
            name: updatedActivity.name,
            emoji: updatedActivity.emoji,
            category: updatedActivity.category,
            completionCount: 0,
          };

          newActivityStats = {
            ...prev.activityStats,
            [activityKey]: {
              ...currentStats,
              completionCount: currentStats.completionCount + 1,
            },
          };
        }

        // Concluir a última etapa rende a comida da categoria. (Ramo morto de
        // "estágio inicial ganha energia" removido — a árvore nasce em rookie.)
        let newFoodInventory = prev.foodInventory;
        let newActivityLog = prev.activityLog ?? [];
        if (isFullyCompleted && updatedActivity) {
          const food = FOOD_BY_CATEGORY[updatedActivity.category as keyof typeof FOOD_BY_CATEGORY];
          if (food) {
            newFoodInventory = {
              ...prev.foodInventory,
              [food.emoji]: (prev.foodInventory[food.emoji] ?? 0) + 1,
            };
          }
          newActivityLog = [...newActivityLog, new Date().toISOString()].slice(-ACTIVITY_LOG_CAP);
        }

        const stepDayKey = playerDayKey(new Date(), prev.playerDayTz);
        // 🪜 XP por etapa (REGISTRO §44): as etapas do hábito voltam desmarcadas todo dia, então o
        // contador `stepXpPaid` vale POR DIA (`stepXpDay`); editar a lista no meio do dia não abre vaga nova.
        const antesAtividade = prev.activities.find(a => a.id === activityId);
        const pagasHoje = antesAtividade?.stepXpDay === stepDayKey ? (antesAtividade.stepXpPaid ?? 0) : 0;
        const comEtapa = awardStepXP(
          { ...prev, activities: updatedActivities, activityStats: newActivityStats, foodInventory: newFoodInventory, activityLog: newActivityLog } as GameState,
          pagasHoje,
          { kind: 'stepCompletion', weight: HABIT_WEIGHT, habitTier: habitTier(prev.habitRhythms?.[activityId]?.totalDone ?? 0) },
          stepDayKey,
        );
        const next: GameState = {
          ...comEtapa.state,
          activities: comEtapa.state.activities.map(a => (a.id === activityId ? { ...a, stepXpPaid: comEtapa.paid, stepXpDay: stepDayKey } : a)),
        };

        // Um hábito de etapas fecha na ÚLTIMA etapa — a constância dele precisa
        // ser alimentada aqui também, senão só os hábitos sem etapas contariam.
        return isFullyCompleted && updatedActivity
          ? registrarDiaComTarefa(withHabitCompletion(
            next, activityId, updatedActivity.category,
            new Date().toDateString(), playerDayKey(new Date(), prev.playerDayTz),
          ), new Date())
          : next;
    };
    // Allow checking without confirmation
    setGameState(prev => stepIds.reduce(applyStep, prev));

      playTaskComplete();
      if (justFinishedActivity) {
        queueTaskGains(justFinishedActivity.category);
        marcarGestoDoDia('task');
        // ↩️ #57 — a última etapa FECHA o hábito, então ela também abre a
        // janela de desfazer. Sem isto, hábito com etapas seria a metade do
        // app onde o toque errado continua sem volta.
        ofereceDesfazer(gameState, justFinishedActivity.name);
        celebrateHabitMilestone(
          justFinishedActivity.id, justFinishedActivity.name, new Date().toDateString(),
        );
        // Selo de "verificado": o hábito de saúde JÁ contou; os passos só
        // confirmam e rendem uma comida a mais. Sem sensor, nada muda.
        grantStepsVerified(justFinishedActivity.category);
      }

      // Check if this is the first task/step ever completed and show popup
      if (!hasShownFirstTaskPopup) {
        // Check if ANY step has been completed before this one
        const anyStepCompleted = gameState.activities.some(a =>
          a.steps.some(s => s.completed && !stepIds.includes(s.id))
        ) || gameState.tasks.some(t => t.completed);

        if (!anyStepCompleted) {
          setShowFirstTaskPopup(true);
          setHasShownFirstTaskPopup(true);
          writeFlag(STORAGE_KEYS.FIRST_TASK_POPUP_SHOWN, true, { silent: true });
        }
      }

      // NÃO limpa o cocô. Quem limpa é o 🚿 BANHO — está assim na tabela de
      // regras e é a única leitura possível para o jogador. Aqui havia um
      // `if (careEvent) handleCareEventComplete()`, herança de quando existiam
      // eventos de comida atrelados a tarefa (`CareEvent.type` ainda declara
      // 'food', mas nada produz esse tipo e `handleCareEventComplete` já o
      // ignora): na prática, marcar QUALQUER tarefa desligava o dreno de −1
      // coração/6h sem o pet ter tomado banho nenhum.
  };

  // Handler para atividades sem etapas
  /** `opts.auto` (beta12 §J): o check AUTOMÁTICO por recurso. Faz exatamente o que o toque manual faz (mesmo pagamento, Q2), só sem oferecer o Desfazer (o aviso é a tag do topo). */
  /** ⭐ Aceitar a oferta reduzida: o hábito vira a tarefa bônus de HOJE. Não conclui nada (13/11/2026). */
  const handleAcceptBonusTask = useCallback((activityId: string) => {
    const day = new Date().toDateString();
    setGameState(prev => (isBonusActivity(prev.bonusTask, activityId, day) ? prev : {
      ...prev,
      bonusTask: addBonusTask(prev.bonusTask, activityId, day),
      // Aceitar já COMPROMETE a tarefa: a bufada entra na lista do Hoje (mesmo id, sem duplicata), mesmo se o modal fechar sem confirmar.
      dayPlan: addToDayPlan(prev.dayPlan, playerDayIso(new Date(), prev.playerDayTz), [activityId]),
    }));
  }, []);
  /** O modal de apresentação da tarefa bônus (uma vez só, `bonusIntroSeen`). */

  const handleToggleActivityCompletion = (activityId: string, opts?: { auto?: boolean }) => {
    const today = new Date().toDateString();
    const activity = gameState.activities.find(a => a.id === activityId);
    // Completed activities cannot be unchecked — only daily reset restores them
    if (activity?.completedToday && activity?.lastCompletedDate === today) return;
    if (activity) track('task_done', { kind: 1 }); // métricas: só o fato, nunca o nome

    // O pagamento (virada pendente, marca de hoje, estatística, comida, registro, constância, Vínculo, marco) mora em
    // `utils/habitCompletionPay.ts`: o check de hábito do widget grande da Home paga pela MESMA regra (footgun 9).
    setGameState(prevRaw => applyHabitCompletion(prevRaw, activityId, new Date(), today));

    // Mesmo resumo das tarefas: uma ação, várias barras. Fora do updater porque
    // efeito colateral dentro de setGameState roda 2× no StrictMode.
    if (activity) queueTaskGains(activity.category);
    // Primeiro dia: concluir um hábito também é "concluir uma atividade".
    if (activity) marcarGestoDoDia('task');

    // ↩️ #57 — a janela de 5 s. `gameState` aqui é o estado ANTES do updater
    // acima (o React só o troca no próximo render), que é exatamente a foto
    // que a reversão precisa.
    if (activity && opts?.auto !== true && !(activity.completedToday && activity.lastCompletedDate === today)) {
      ofereceDesfazer(gameState, activity.name);
      // SPEC-v5 §3b: hábito com meta grava o valor no check; o toast diz qual e oferece "Ajustar".
      const valor = valorDoCheck(gameState, activityId, today);
      const meta = activity.catalogId ? catalogIfLoaded()?.[activity.catalogId]?.levels[(activity.level ?? 1) - 1]?.meta : undefined;
      if (valor !== undefined && meta) {
        const pt = language === 'pt-BR';
        toast(`${textoMetaNivel(activity.level ?? 1, { ...meta, valor }, pt)} ${pt ? 'registrados' : 'logged'}`, {
          action: { label: tx('Ajustar', 'Adjust'), onClick: () => setValorFeito({ id: activityId, dia: today, valor, meta }) },
        });
      }
    }
    // ⭐ Primeira conclusão de uma tarefa bônus: a apresentação, uma vez só.
    if (activity && isBonusActivity(gameState.bonusTask, activityId, today) && !gameState.bonusIntroSeen
      && !(activity.completedToday && activity.lastCompletedDate === today)) {
      setBonusIntroOpen(true);
    }

    // Marco de maturidade (7/21/66 dias de Lally et al.) — celebra UMA vez, no
    // dia em que o corte é cruzado. Fora do updater pelo mesmo motivo.
    if (activity && !(activity.completedToday && activity.lastCompletedDate === today)) {
      celebrateHabitMilestone(activity.id, activity.name, today);
      // Ver `grantStepsVerified`: confirmação, nunca pontuação.
      grantStepsVerified(activity.category);
    }

    // Check if this is the first task ever completed and show popup
    if (!hasShownFirstTaskPopup) {
      const anyTaskCompleted = gameState.activities.some(a =>
        a.steps.some(s => s.completed)
      ) || gameState.tasks.some(t => t.completed);

      if (!anyTaskCompleted) {
        setShowFirstTaskPopup(true);
        setHasShownFirstTaskPopup(true);
        writeFlag(STORAGE_KEYS.FIRST_TASK_POPUP_SHOWN, true, { silent: true });
      }
    }

    // Sem limpeza de cocô aqui — ver o comentário no handler de etapas: o dreno
    // só para com o 🚿 BANHO.
  };

  const toggleHabitRef = useRef(handleToggleActivityCompletion);
  toggleHabitRef.current = handleToggleActivityCompletion;

  const handleEditActivity = useCallback((activityId: string) => {
    setEditingActivity(activityId);
    setEditModalOpen(true);
  }, []);

  /**
   * Salva um hábito vindo do `EditModal`.
   *
   * `schedule` e `anchor` são REPASSADOS, e isso é o conserto principal daqui:
   * o modal já perguntava "3× por semana" e "depois do café da manhã", e este
   * handler montava o objeto campo a campo e jogava as respostas fora — o
   * usuário respondia e o app esquecia. `weekDays` continua sendo escrito ao
   * lado de `schedule` porque o widget Android e o app de desktop leem ELE, e
   * nenhum dos dois carrega o motor de recorrência novo.
   */
  const handleSaveActivity = (data: {
    name: string; category: string; emoji: string; steps: Step[];
    weekDays?: number[]; alarm?: { time: string };
    schedule?: Schedule; anchor?: HabitAnchor;
  }) => {
    if (editingActivity) {
      setGameState(prev => ({
        ...prev,
        activities: prev.activities.map(activity =>
          activity.id === editingActivity
            ? {
              ...activity,
              name: data.name,
              category: data.category as ActivityCategory,
              emoji: data.emoji,
              steps: data.steps,
              ...(data.weekDays ? { weekDays: data.weekDays } : {}),
              ...(data.alarm !== undefined ? { alarm: data.alarm } : {}),
              ...(data.schedule ? { schedule: data.schedule } : {}),
              ...(data.anchor !== undefined ? { anchor: data.anchor } : {}),
            }
            : activity
        ),
      }));
    } else {
      const newActivity: Activity = {
        id: Date.now().toString(),
        name: data.name,
        category: data.category as ActivityCategory,
        emoji: data.emoji,
        steps: data.steps,
        weekDays: data.weekDays ?? [0, 1, 2, 3, 4, 5, 6], // Available all days by default
        alarm: data.alarm,
        schedule: data.schedule,
        anchor: data.anchor,
      };
      // Este e o caminho PRINCIPAL de criacao da tela inicial — e era por ele
      // que o teto do modo gratis vazava inteiro (D-12). Agora ele entra pela
      // mesma porta que todos os outros. A bolha de fala e o evento vivem
      // DENTRO do portao: um caminho que cria sem contar volta a ser invisivel
      // no agregado, que foi como o vazamento durou tanto.
      commitHabitCreate([newActivity], TELEMETRY_CREATE_PATH.home_edit);
    }
    setEditingActivity(null);
  };

  const handleDeleteActivity = useCallback((activityId: string) => {
    setGameState(prev => ({
      ...prev,
      activities: prev.activities.filter(activity => activity.id !== activityId),
    }));
    setEditModalOpen(false);
    setEditingActivity(null);
  }, []);

  /**
   * Criação PROPOSTA pelo chat e CONFIRMADA no cartão (`ChatActionCard`).
   *
   * Reusa os MESMOS portões da UI (`commitHabitCreate` / `commitTaskCreate`):
   * teto do demo, teto de estágio e telemetria valem igual — criar pela IA não
   * é um privilégio (D-12). O modelo nunca chega aqui sem o toque da pessoa, e
   * a ação já passou por `parseChatAction` (servidor E cliente).
   * Substitui o `handleAICreateActivity` antigo, que criava SEM confirmação.
   */
  // `chatActions`/`chatBehavior` saem do chunk de entrada (orçamento de bytes, release/beta-1):
  // só carregam quando a pessoa confirma um cartão do chat ou pergunta "como estou indo?".
  const handleChatCreate = useCallback(async (action: CreateAction): Promise<'ok' | 'cap' | 'declined'> => {
    const { buildHabit, buildTask } = await import('./utils/chatActions');
    if (action.type === 'create_habit') {
      const habit = buildHabit(action, CATEGORY_ICONS[action.habit.category], weekDaysForSchedule);
      // Pagante acima do recomendado: espera a resposta do modal de sugestão ("Você tem razão" = `declined`, sem aviso de limite).
      return new Promise<'ok' | 'cap' | 'declined'>(resolve => {
        commitHabitCreate([habit], TELEMETRY_CREATE_PATH.ai_chat, {
          onSettled: n => resolve(n > 0 ? 'ok' : (tierForRules === 'demo' ? 'cap' : 'declined')),
        });
      });
    }
    const task = buildTask(action, CATEGORY_ICONS[action.task.category]);
    return commitTaskCreate(task, TELEMETRY_CREATE_PATH.ai_chat, 'topo') ? 'ok' : 'cap';
  }, [commitHabitCreate, commitTaskCreate, tierForRules]);

  /** Lido só quando a pessoa pergunta "como estou indo?" (ver `chatBehavior.ts`). */
  const getChatBehavior = useCallback(
    async () => (await import('./utils/chatBehavior')).buildBehaviorSummary(gameState),
    [gameState],
  );

  /**
   * Salva uma tarefa vinda do `TaskEditModal` (criação e edição).
   *
   * Os campos do contrato de EXECUÇÃO são repassados inteiros:
   *  - `effort` — a recompensa e a meta do dia escalam com ELE, nunca com a
   *    contagem de itens (é o defeito do Karma do Todoist);
   *  - `startDate` — o "When" do Things 3, separado do prazo: só ele traz a
   *    tarefa para o Hoje;
   *  - `createdAt`/`lastTouchedAt` — a idade da tarefa, que é o que `isHaunted`
   *    lê. Sem eles `daysStale` responde 0 e a tarefa nunca envelhece;
   *  - `status: 'open'` — o padrão explícito de uma tarefa viva.
   *
   * Na EDIÇÃO, `lastTouchedAt` anda: mexer na tarefa é uma decisão real sobre
   * ela, então ela não deve continuar assombrando por tempo parado.
   */
  const handleSaveTask = (data: {
    name: string; category: string; emoji: string;
    steps?: Step[];
    deadline?: { date: string; time: string };
    alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
    effort?: Effort; startDate?: string; lastTouchedAt?: string;
  }) => {
    const nowIso = new Date().toISOString();
    if (editingTask) {
      // Editing existing task
      setGameState(prev => ({
        ...prev,
        tasks: prev.tasks.map(task =>
          task.id === editingTask
            ? {
              ...task,
              name: data.name,
              category: data.category as ActivityCategory,
              emoji: data.emoji,
              steps: data.steps,
              deadline: data.deadline,
              alarm: data.alarm,
              effort: data.effort ?? task.effort,
              startDate: data.startDate,
              createdAt: task.createdAt ?? nowIso,
              lastTouchedAt: data.lastTouchedAt ?? nowIso,
            }
            : task
        ),
      }));
    } else {
      // Creating new task
      const newTask: Task = {
        id: Date.now().toString(),
        name: data.name,
        category: data.category as ActivityCategory,
        emoji: data.emoji,
        completed: false,
        steps: data.steps,
        deadline: data.deadline,
        alarm: data.alarm,
        effort: data.effort,
        startDate: data.startDate,
        status: 'open',
        createdAt: nowIso,
        lastTouchedAt: data.lastTouchedAt ?? nowIso,
      };
      // Quarto caminho de criacao, e ele nao emitia evento NENHUM: a tarefa
      // criada pela tela inicial nao existia no agregado. Pelo portao ela passa
      // a contar — e segue sem consumir teto, que e a decisao de D-12.
      commitTaskCreate(newTask, TELEMETRY_CREATE_PATH.home_edit, 'topo');
    }

    if (editingTask) setMessageTrigger(prev => prev + 1);
    setEditingTask(null);
  };

  const adiarConclusaoDeTarefa = useDeferredFlush(3000);
  // Handle toggling task completion
  const handleToggleTask = (taskId: string) => {
    if (isStrollTaskId(taskId)) { concluirPasseio(); return; } // tarefa derivada do Stroll: conclui pelo MESMO caminho do NPC
    const task = gameState.tasks.find(t => t.id === taskId);
    if (!task || task.completed) return; // completed tasks cannot be unchecked

    if (!task.completed) {
      if (isMeetTask(task)) avisarCoach('task');
      playTaskComplete();
      track('task_done', { kind: 0 }); // métricas: só o fato, nunca o nome

      /**
       * BÔNUS DE ALÍVIO — concluir uma tarefa ASSOMBRADA (vencida ou parada há
       * 7 dias, `isHaunted`) comemora mais alto e rende uma comida extra.
       *
       * É a peça mais Soulmon do plano: a pilha de atrasadas é a causa nº1
       * documentada de abandono da categoria, e em vez de pintá-la de vermelho
       * e cobrar, ela vira o conteúdo com a MAIOR recompensa do laço. Nada de
       * moeda nova nem regra nova — a recompensa é o alívio (fala + animação
       * que o app já tem) mais uma comida, que é exatamente o que concluir uma
       * tarefa já dá.
       *
       * Calculado FORA do updater: efeito colateral dentro de setGameState roda
       * 2× no StrictMode (footgun 6) e daria comida em dobro.
       */
      const antesDaTarefa = gameState;
      const relief = isHaunted(task, new Date());
      // WP0.13: o numerador de "a pilha de culpa virou loop de jogo?". Aqui,
      // FORA do updater (footgun 6), e sem nada da tarefa — só o fato.
      if (relief) track('haunted_done');
      // As transições de estado do toque moram em `utils/taskCompletionPay.ts`: o
      // check do widget grande da Home paga pela MESMA regra (footgun 9).
      if (relief) setGameState(prev => countHauntedMission(prev, new Date()));

      // Mark task as completed first
      setGameState(prev => markTaskChecked(prev, taskId));

      if (relief) {
        const food = FOOD_BY_CATEGORY[task.category];
        if (food) {
          setGameState(prev => grantReliefFood(prev, task.category).state);
          dispararFeedAnim(food.emoji);
        }
        // O mesmo caminho de fala do resto do app — o pet reage, não um banner.
        setMessageTrigger(prev => prev + 1);
        toast(tx('👻 Você enfrentou uma tarefa assombrada! Seu Soulmon comemorou (e ganhou comida extra).', '👻 You faced a haunted task! Your Soulmon cheered (and got extra food).'));
      }

      // Check if this is the first task ever completed and show popup
      if (!hasShownFirstTaskPopup) {
        const anyStepCompleted = gameState.activities.some(a =>
          a.steps.some(s => s.completed)
        ) || gameState.tasks.some(t => t.completed && t.id !== taskId);

        if (!anyStepCompleted) {
          // Durante o tutorial da Home a Ambra já explica a recompensa: o popup não abre por cima.
          if (coachRef.current) track('first_task_done');
          else setShowFirstTaskPopup(true);
          setHasShownFirstTaskPopup(true);
          writeFlag(STORAGE_KEYS.FIRST_TASK_POPUP_SHOWN, true, { silent: true });
        }
      }

      // Depois de 3s: sai da lista, entra no histórico e vira comida. A
      // transição toda mora em utils/careRules.ts — o app de desktop marca
      // tarefa exatamente igual, e duas implementações divergiriam.
      //
      // (O ramo antigo de "estágio inicial dá energia em vez de comida" saiu:
      // a árvore do Soulmon não tem mais ovo/baby, então getStageLevel nunca
      // devolvia esses níveis e o ramo era inalcançável.)
      // `adiarConclusaoDeTarefa` = `setTimeout` de 3 s que TAMBÉM roda na hora se
      // a aba for escondida / a página descarregada: com o timer solto, fechar o
      // app nesses 3 s deixava a tarefa marcada sem nunca pagar comida nem Vínculo
      // (e a virada do dia a reabria).
      adiarConclusaoDeTarefa(() => {
        let concluiu = false;
        let ganhouPremium = false;
        setGameState(prev => {
          // `completeTask` + Vínculo pelo peso de esforço + recibo do "Desmarcar":
          // `settleTaskCompletion` (utils/taskCompletionPay.ts). Pura, então pode
          // rodar 2× no StrictMode (footgun 6); só as flags saem do updater.
          const r = settleTaskCompletion(prev, task, relief, new Date());
          concluiu = r.paid;
          ganhouPremium = r.premium;
          return r.state;
        });
        // Microtask: React 18 agenda o flush do lote num microtask criado no
        // primeiro `setState`, então este roda DEPOIS do updater acima.
        queueMicrotask(() => {
          if (!concluiu) return;
          queueTaskGains(task.category);
          // Tag de rodapé (ganho + Desfazer) quando a conclusão é PAGA — foto tirada no clique.
          ofereceDesfazer(antesDaTarefa, task.name, true);
          if (ganhouPremium) {
            toast(tx('⭐ Todas as etapas feitas! Você ganhou uma comida premium.', '⭐ Every step done! You earned a premium food.'));
          }
          // A assombrada tem fala PRÓPRIA, e é de alívio. Concluir a que
          // estava te olhando não pode soar igual a concluir qualquer uma —
          // é a peça que transforma a pilha de culpa em recompensa.
          /* WP2.14 — a fala RARA (~5%), que não vale NADA e não é anunciada
             em lugar nenhum: sem contador, sem "raro!", sem coleção. Uma
             surpresa com medidor deixa de ser surpresa e vira mais uma barra
             para encher. A assombrada tem fala própria e vence o sorteio —
             o alívio dela é mais específico que uma frase bonita. */
          const assombrada = isHaunted(task, new Date());
          falar(assombrada ? 'haunted' : rolledRareCheer(Math.random()) ? 'rare' : 'task');
          marcarGestoDoDia('task');
          atenderRefeicao('tenSeconds');
        });
      });
    }
  };

  // Subitem de TAREFA: avança a barra da linha. O último fecha a tarefa pelo
  // caminho de sempre (comida, Vínculo, premium) — nada é pago aqui.
  const handleToggleTaskStep = (taskId: string, stepId: string) => {
    const task = gameState.tasks.find(t => t.id === taskId);
    const step = task?.steps?.find(s => s.id === stepId);
    if (!task || task.completed || !step || step.completed) return;
    const fechaTudo = (task.steps ?? []).every(s => s.completed || s.id === stepId);
    playTaskComplete();
    setGameState(prev => {
      const tasks = completeTaskStep(prev.tasks, taskId, stepId);
      if (tasks === prev.tasks) return prev; // já feita: nada a pagar (idempotente no StrictMode)
      // 🪜 XP por subtarefa (REGISTRO §44): paga na TRANSIÇÃO pendente → feita, uma vez por vaga.
      // O contador `stepXpPaid` só sobe (teto por tarefa); save antigo nasce com as já feitas contadas.
      const antes = prev.tasks.find(t => t.id === taskId);
      if (!antes) return { ...prev, tasks };
      const jaFeitas = (antes.steps ?? []).filter(st => st.completed).length;
      const pago = awardStepXP(
        { ...prev, tasks },
        antes.stepXpPaid ?? jaFeitas,
        { kind: 'stepCompletion', weight: effortOf(antes) },
        playerDayKey(new Date(), prev.playerDayTz),
      );
      return {
        ...pago.state,
        tasks: pago.state.tasks.map(t => (t.id === taskId ? { ...t, stepXpPaid: pago.paid } : t)),
      };
    });
    if (fechaTudo) handleToggleTask(taskId);
  };

  /**
   * "Uma ação, várias barras": concluir UMA tarefa avança várias coisas ao mesmo
   * tempo, e o jogador precisa VER isso num lugar só. É o que faz um km no
   * Pokémon GO valer a pena — ele avança ovo, companheiro, missão e recompensa
   * semanal de uma vez, e o jogo mostra tudo junto.
   *
   * Fica fora do updater de propósito: efeito colateral dentro de setGameState
   * roda 2× no StrictMode (footgun 6).
   */
  /**
   * O toast NÃO reconta mais nada.
   *
   * Ele reimplementava a contagem e divergia em três frentes ao mesmo tempo:
   *  · comparava CONTAGEM DE ITENS contra `dailyGoalFor`, que é PESO DE ESFORÇO
   *    — quem concluía uma tarefa `effort:3` lia "📋 1/3 do dia" tendo feito
   *    100% da meta (a assimetria de unidade que o CLAUDE.md proíbe);
   *  · `activities.filter(a => a.completedToday)` ignorava hábitos COM ETAPAS
   *    (a conclusão deles é derivada de `steps.every`, e `completedToday` nunca
   *    é escrito), então quem só usa hábitos em etapas lia sempre "0/N";
   *  · no caminho de hábito recebia o `gameState` PRÉ-update, então o item que
   *    o jogador acabara de marcar não entrava no próprio anúncio dele.
   *
   * Agora os dois números vêm de `useProgressTracking` — a mesma fonte da barra,
   * do widget e do humor do pet, que por sua vez usa `dailyGoalFor` e
   * `doneWeightFor` (footgun 9: regra copiada é regra que diverge em silêncio).
   * O disparo é via `queueTaskGains` + efeito, para o toast ser calculado depois
   * do render que já aplicou a conclusão.
   */
  const announceTaskGains = useCallback((_category: ActivityCategory) => {
    const isPt = language === 'pt-BR';
    // Revisão 2 (A2): UM aviso só — o progresso do dia. A parte "+1 comida" saiu (a comida já aparece no inventário/animação).
    if (dailyTotal <= 0) return;
    // Progresso do dia saiu do topo (29/10/2026): a tag de rodapé é a única confirmação da conclusão.
  }, [language, dailyDone, dailyTotal]);

  /**
   * Fila de UM anúncio: o handler só ENFILEIRA (`queueTaskGains`) e o efeito
   * abaixo dispara depois do render, quando `dailyDone`/`dailyTotal` já refletem
   * a conclusão. `n` existe para duas conclusões seguidas da mesma categoria
   * contarem como dois sinais distintos.
   */
  const [gainSignal, setGainSignal] = useState<{ category: ActivityCategory; n: number } | null>(null);
  /**
   * ↩️ #57 — A JANELA DE 5 SEGUNDOS PARA DESFAZER UMA CONCLUSÃO.
   *
   * DECISÃO DO DONO #57 (22/09/2026): *"Marcar feita: toast 'Desfazer' 5 s
   * revertendo a conclusão inteira (comida/XP/vínculo/constância); depois
   * disso, imutável"*.
   *
   * O `snapshot` é tirado FORA do updater, do `gameState` que o handler já tem
   * em mãos — mesmo lugar e mesmo motivo de `habitMilestoneOf` (o updater roda
   * 2× no StrictMode, e duas fotos do mesmo instante seriam iguais mas o toast
   * sairia dobrado). A REVERSÃO é que roda dentro de um updater, sobre o
   * `prev`: entre o clique no "Desfazer" e o commit pode ter havido outra
   * mudança de estado, e o `prev` é a única leitura que enxerga ela.
   *
   * `duration` = `UNDO_WINDOW_MS` porque a janela do toast **é** a janela da
   * reversão: o botão nunca some antes de expirar nem fica morto na tela.
   */
  /** 💠 Fragmentos de Alma que HOJE já rende (prévia da virada): peso feito até o teto + a tarefa bônus concluída. */
  const fragmentosHoje = gaugeContribution(dailyDone, gameState.evolutionStage)
    + bonusTaskGaugeBonus(gameState.bonusTask, gameState.activities, new Date().toDateString());
  const [doneTag, setDoneTag] = useState<{ id: number; name: string; snapshot: ReturnType<typeof snapshotCompletion> & { tasks?: unknown; completedTasks?: unknown; cuidado?: GameState['cuidado'] }; xp0: number; bits0: number; frag0: number; gain: PreviewItem[] | null; fragments?: number } | null>(null);
  const fragmentosHojeRef = useRef(fragmentosHoje);
  fragmentosHojeRef.current = fragmentosHoje;
  const ofereceDesfazer = useCallback((antes: GameState, nomeDoHabito: string, comTarefas = false) => {
    // Tarefa avulsa: a conclusão também mexe em `tasks`/`completedTasks` (e na próxima ocorrência), então o snapshot os leva.
    const snapshot = comTarefas ? { ...snapshotCompletion(antes), tasks: antes.tasks, completedTasks: antes.completedTasks } : snapshotCompletion(antes);
    setDoneTag({ id: Date.now(), name: nomeDoHabito, snapshot, xp0: antes.totalXP ?? 0, bits0: antes.gamePoints ?? 0, frag0: fragmentosHojeRef.current, gain: null });
  }, []);
  // Ganho exato = diferença entre o estado de antes e o primeiro estado depois da conclusão.
  useEffect(() => {
    if (!doneTag || doneTag.gain) return;
    const xp = (gameState.totalXP ?? 0) - doneTag.xp0;
    const bits = (gameState.gamePoints ?? 0) - doneTag.bits0;
    const gain: PreviewItem[] = [];
    if (xp > 0) gain.push({ kind: 'xp', amount: xp });
    if (bits > 0) gain.push({ kind: 'bits', amount: bits });
    const fragments = Math.max(0, fragmentosHoje - doneTag.frag0);
    setDoneTag(t => (t && t.id === doneTag.id && !t.gain ? { ...t, gain, fragments } : t));
  }, [doneTag, gameState.totalXP, gameState.gamePoints, fragmentosHoje]);
  useEffect(() => {
    if (!doneTag) return;
    const id = doneTag.id;
    const h = window.setTimeout(() => setDoneTag(t => (t && t.id === id ? null : t)), UNDO_WINDOW_MS);
    return () => window.clearTimeout(h);
  }, [doneTag?.id]);

  const queueTaskGains = useCallback((category: ActivityCategory) => {
    setGainSignal(prev => ({ category, n: (prev?.n ?? 0) + 1 }));
  }, []);
  useEffect(() => {
    if (!gainSignal) return;
    announceTaskGains(gainSignal.category);
    // `announceTaskGains` FORA das deps de propósito: ele muda a cada alteração
    // de meta/feito, e incluí-lo faria o mesmo anúncio tocar de novo a cada
    // conclusão seguinte. O gatilho é o sinal, nunca o formatador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gainSignal]);

  /* ── WIDGET GRANDE DA HOME: a fila do check (decisão do dono, 18/11/2026) ──────────────────────
     O check do widget SÓ MARCA (nativo: `WidgetEventQueue.kt`); quem paga é o app, ao abrir ou voltar ao
     primeiro plano, pela MESMA regra do toque na Home (`applyWidgetEvents` → `applyTaskCompletion`).
     `readWidgetEvents` devolve `null` em APK sem o recurso. O `ack` (apagar da fila) espera o save local
     ser gravado: o efeito do provider grava no commit, e o `setTimeout` abaixo roda depois dele. */
  const widgetAckPendente = useRef<{ eids: string[]; applied: string[] } | null>(null);
  const drenandoWidget = useRef(false);
  const [widgetAckTick, setWidgetAckTick] = useState(0);
  const widgetFeedbackRef = useRef<(paid: WidgetDrainResult<GameState>['paid']) => void>(() => {});
  widgetFeedbackRef.current = paid => {
    for (const p of paid) {
      track('task_done', { kind: p.kind === 'habit' ? 1 : 0 });
      if (p.relief) track('haunted_done');
    }
    playTaskComplete();
    queueTaskGains(paid[paid.length - 1].category);
    toast(language === 'pt-BR'
      ? (paid.length === 1 ? `✅ "${paid[0].name}" (marcada no widget) foi concluída.` : `✅ ${paid.length} itens marcados no widget foram concluídos.`)
      : (paid.length === 1 ? `✅ "${paid[0].name}" (checked on the widget) is done.` : `✅ ${paid.length} items checked on the widget are done.`));
    if (paid.some(p => p.premium)) {
      toast(tx('⭐ Todas as etapas feitas! Você ganhou uma comida premium.', '⭐ Every step done! You earned a premium food.'));
    }
    // Hábito: os mesmos efeitos do toque na Home — marco 7/21/66 (lido do estado de ANTES, como lá) e o selo dos passos.
    for (const p of paid) {
      if (p.kind !== 'habit') continue;
      celebrateHabitMilestone(p.id, p.name, new Date().toDateString());
      grantStepsVerified(p.category);
    }
    falar(paid.some(p => p.relief) ? 'haunted' : 'task');
    marcarGestoDoDia('task');
    atenderRefeicao('tenSeconds');
  };
  const drenarWidget = useCallback(async () => {
    if (demo || !hasCompletedOnboarding || drenandoWidget.current || widgetAckPendente.current) return;
    drenandoWidget.current = true;
    try {
      const cru = await readWidgetEvents();
      if (!cru || cru.length === 0) return;
      const eventos = sanitizeWidgetEvents(cru);
      if (eventos.length === 0) return;
      const applied = sanitizeApplied(readJson<unknown>(STORAGE_KEYS.WIDGET_EVENTS_APPLIED, []));
      let res: WidgetDrainResult<GameState> | null = null;
      setGameState(prev => {
        res = applyWidgetEvents(prev, eventos, applied, new Date());
        return res.state;
      });
      // Microtask: o lote do React roda o updater antes deste (mesmo padrão do `handleToggleTask`).
      await new Promise<void>(ok => queueMicrotask(ok));
      const r = res as WidgetDrainResult<GameState> | null;
      if (!r) return;
      widgetAckPendente.current = { eids: r.handled, applied: r.applied };
      if (r.paid.length > 0) widgetFeedbackRef.current(r.paid);
      else setWidgetAckTick(n => n + 1); // nada mudou no estado: o efeito do ack precisa de um empurrão
    } finally {
      drenandoWidget.current = false;
    }
  }, [demo, hasCompletedOnboarding, setGameState]);
  useEffect(() => {
    const p = widgetAckPendente.current;
    if (!p) return;
    const h = window.setTimeout(() => {
      if (widgetAckPendente.current !== p) return;
      widgetAckPendente.current = null;
      writeJson(STORAGE_KEYS.WIDGET_EVENTS_APPLIED, p.applied, { silent: true });
      void ackWidgetEvents(p.eids);
    }, 0);
    return () => window.clearTimeout(h);
  }, [gameState, widgetAckTick]);
  useEffect(() => {
    // Depois da hidratação e do 1º sync da nuvem (o mesmo motivo do atraso: a adoção da nuvem não pode passar por cima).
    const t = window.setTimeout(() => { void drenarWidget(); }, 2500);
    let tv = 0;
    const aoVoltar = () => {
      if (document.visibilityState !== 'visible') return;
      window.clearTimeout(tv);
      tv = window.setTimeout(() => { void drenarWidget(); }, 800);
    };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => { window.clearTimeout(t); window.clearTimeout(tv); document.removeEventListener('visibilitychange', aoVoltar); };
  }, [drenarWidget]);

  const handleDeleteTask = useCallback((taskId: string) => {
    setGameState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== taskId),
    }));
  }, []);

  /**
   * Tira a tarefa da gaveta e devolve para a lista ativa.
   *
   * `restore` (taskTriage) atualiza o toque junto, senão a tarefa voltaria já
   * assombrada pelo tempo que passou guardada — o que puniria exatamente a
   * decisão saudável de ter guardado em vez de arrastar a culpa.
   */
  const handleRestoreTask = useCallback((taskId: string) => {
    const agoraLocal = new Date();
    setGameState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => (t.id === taskId ? restore(t, agoraLocal) : t)),
    }));
  }, []);

  // -------------------------------------------------------------------------
  // ADIAMENTO: o chip do `TaskMeta` agora ABRE alguma coisa.
  //
  // `onPostponeNudge` é passado por AQUI — sem ele o botão nasce `disabled`.
  // O handler só guarda o id (efeito nenhum dentro de updater, footgun 6); as
  // três ações lá embaixo é que mexem no estado, cada uma delegando para a
  // função pura dona da regra em `utils/taskTriage.ts`.
  // -------------------------------------------------------------------------
  const [nudgeTaskId, setNudgeTaskId] = useState<string | null>(null);
  const handlePostponeNudge = useCallback((taskId: string) => setNudgeTaskId(taskId), []);
  const handleCloseNudge = useCallback(() => setNudgeTaskId(null), []);

  /** ENCOLHER — `shrink` rebaixa o esforço e ZERA o contador de adiamentos.
   *  Nada é reimplementado aqui de propósito (footgun 9). */
  const handleShrinkTask = useCallback((taskId: string) => {
    const now = new Date();
    setGameState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => (t.id === taskId ? shrink(t, now) : t)),
    }));
  }, [setGameState]);

  /** DEIXAR PRA LÁ — `drop`. Terminal e reversível; a gaveta de guardadas já
   *  existe na página de Atividades com `handleRestoreTask` do outro lado. */
  const handleDropTask = useCallback((taskId: string) => {
    const now = new Date();
    track('task_skipped', { kind: 0 });
    setGameState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => (t.id === taskId ? drop(t, now) : t)),
    }));
    toast(tx('Guardada. Dá pra trazer de volta.', 'Tucked away. You can bring it back.'));
  }, [setGameState, language]);

  /**
   * DECOMPOR — os passos escolhidos viram tarefas novas de esforço 1.
   *
   * A tarefa ORIGINAL fica, e fica com o contador zerado: ela mudou de tamanho
   * na cabeça da pessoa no momento em que ganhou um primeiro passo, e é a
   * mesma tese do `shrink` ("carregar a marca puniria a decisão certa"). O que
   * NÃO acontece aqui é apagar ou concluir a original em nome dela — se a
   * pessoa quiser que ela suma, "deixar pra lá" está no mesmo sheet.
   */
  const handleDecomposeTask = useCallback((taskId: string, picks: SuggestedTask[]) => {
    if (!picks.length) return;
    const nowIso = new Date().toISOString();
    const stamp = Date.now();
    setGameState(prev => {
      const parent = prev.tasks.find(t => t.id === taskId);
      const novos: Task[] = picks.map((p, i) => ({
        id: `task-${stamp}-${i}`,
        name: p.name,
        // D-119: o passo herda a categoria que o jogador escolheu na tarefa-mãe.
        category: (parent?.category ?? p.category) as ActivityCategory,
        emoji: p.emoji,
        completed: false,
        // Esforço 1 é a razão de existir da decomposição: o gargalo era
        // habilidade, não motivação. Um "passo" de esforço 3 não é um passo.
        effort: 1,
        startDate: parent?.startDate,
        status: 'open',
        createdAt: nowIso,
        lastTouchedAt: nowIso,
      }));
      return {
        ...prev,
        tasks: [
          ...novos,
          ...prev.tasks.map(t => (t.id === taskId ? { ...t, postponedCount: 0, lastTouchedAt: nowIso } : t)),
        ],
      };
    });
    toast(language === 'pt-BR'
      ? `${picks.length === 1 ? 'Passo adicionado' : `${picks.length} passos adicionados`}. Comece pelo menor.`
      : `${picks.length === 1 ? 'Step added' : `${picks.length} steps added`}. Start with the smallest one.`);
  }, [setGameState, language]);

  const handleEditTask = useCallback((taskId: string) => {
    if (isStrollTaskId(taskId)) return; // a tarefa do Stroll não se edita nem se exclui: só se conclui
    setEditingTask(taskId);
    setTaskEditModalOpen(true);
  }, []);

  /* SEGURAR uma tarefa JÁ marcada (04/11/2026): "Desmarcar / Editar". O estorno é
     do recibo da conclusão (`utils/taskUncomplete.ts`) — nunca pela metade. */
  const [holdDone, setHoldDone] = useState<{ id: string; completedAt?: string } | null>(null);
  const handleUncompleteTask = useCallback((ref: { id: string; completedAt: string }) => {
    setGameState(prev => uncompleteTask(prev, ref.id, ref.completedAt, new Date()));
    setHoldDone(null);
    setDoneTag(null);
    toast(tx('Tarefa desmarcada. A recompensa foi devolvida.', 'Task unchecked. The reward was returned.'));
  }, [setGameState, language]);

  /**
   * Grava o que a barra de captura de uma linha entendeu.
   *
   * Reusa `commitTaskCreate` / `commitHabitCreate` de propósito: são eles que
   * conhecem o teto do modo grátis, o teto do estágio e a telemetria de
   * criação. Uma segunda rota de gravação que não os consultasse seria um jeito
   * de furar o teto sem ninguém perceber (footgun 9).
   *
   * `false` significa "não coube" — a barra mostra o aviso e mantém o texto,
   * para a pessoa não perder o que digitou.
   */
  const handleQuickAdd = useCallback((r: QuickAddResult): boolean => {
    // D-119: sem categoria escolhida pelo jogador, nada se cria (não existe padrão).
    const categoria = r.category;
    if (!categoria) return false;
    const emoji = CATEGORY_ICONS[categoria];
    const agora = new Date().toISOString();

    if (r.kind === 'activity' && r.schedule) {
      const dias = weekDaysForSchedule(r.schedule);
      const nova: Activity = {
        id: `activity-${Date.now()}`,
        name: r.name,
        category: categoria,
        emoji,
        steps: [],
        // `weekDays` E `schedule` juntos: o campo antigo é o que o widget
        // Android e o overlay de desktop leem, e nenhum dos dois carrega o
        // motor novo. Gravar só um faria o hábito cobrar num ritmo na tela e
        // noutro no widget.
        weekDays: dias,
        schedule: r.schedule,
      };
      return commitHabitCreate([nova], TELEMETRY_CREATE_PATH.home_edit) > 0;
    }

    // Data solta é `startDate` ("quando pretendo fazer"), NÃO prazo — é o que
    // traz a tarefa para o Hoje. A regra é do `CreateModal.applyQuickAdd`, e
    // repeti-la diferente aqui faria a MESMA linha digitada produzir coisas
    // distintas conforme a tela (footgun 9). Quem quer prazo marca prazo, que
    // é outra decisão e continua no modal.
    const nova: Task = {
      id: `task-${Date.now()}`,
      name: r.name,
      category: categoria,
      emoji,
      completed: false,
      startDate: r.date,
      effort: r.effort,
      status: 'open',
      createdAt: agora,
      lastTouchedAt: agora,
    };
    return commitTaskCreate(nova, TELEMETRY_CREATE_PATH.home_edit, 'topo');
  }, [commitTaskCreate, commitHabitCreate]);

  /**
   * UM modal de criação só (canvas Atividades, A1 / achado 8): o CTA da lista
   * abre o `CreateModal` — captura rápida + "More options" — e não mais o
   * `EditModal` sem `initialData`. Editar continua no `EditModal`, que perdeu
   * o caminho de criação (e com ele o nudge do teto, ATIV-18).
   */
  const handleAddNewActivity = useCallback(() => {
    setCreateChoiceOpen(true);
  }, []);

  /**
   * Abrir a cerimônia de evolução a partir do HUD.
   *
   * Isto era uma LAMBDA INLINE na prop `onEvolveRequest` — a única entre os 14
   * handlers do `CompanionHUD`, que é `memo()`. Identidade nova a cada render
   * anula a memoização inteira (footgun 5), e o `App` re-renderiza sozinho no
   * polling do cocô (10s), no check da virada (30s) e a cada tecla do chat: o
   * HUD inteiro (sprites, respiração, piscada, gesto de esfregar) redesenhava
   * junto, que é exatamente o que o `memo` existe para evitar.
   *
   * As deps são os campos CRUS que a decisão lê — nada de `getDominantBranch`,
   * que é recriada a cada render e devolveria a identidade instável pela porta
   * dos fundos. Assim a identidade só muda quando a DECISÃO muda (ganhou
   * atributo, evoluiu, destravou galho), e não a cada tique do relógio.
   * (`carePatternReading` é `useMemo` sobre `completedTasks`/`activityLog`, então
   * entra nas deps sem reintroduzir identidade instável.)
   *
   * A decisão em si NÃO mora aqui: quem anuncia o destino chama a MESMA
   * `evolutionTarget` que o `handleEvolve` commita. Este handler reimplementava
   * a regra à mão e mandava todo empate para `data`, sem consultar o ritmo —
   * empate poder/benevolência com leitura confiável anunciava `ultimate-harmony` e
   * gravava `ultimate-power`. Ver `utils/evolutionTarget.ts` (footgun 9).
   */
  const { powerPoints, harmonyPoints, benevolencePoints, evolutionStage, unlockedEvolutions, currentBranch, evolutionPoints, degeneratedByHP } = gameState;
  /* 🏠 O SOULMON ESTÁ NA MASMORRA (pedido do dono, 11/10/2026, REGISTRO §36): enquanto `dungeonAway` existir no save ele está OCUPADO.
     RODADA 4 (N9): ele NÃO bloqueia mais nenhuma atividade (evoluir, renascer, missão, passeio, duelo, torneio, pesadelo); a plaquinha
     da Home segue só como atalho para "Retirar da Fenda". Cuidar (comer, banho, dormir, carinho) segue livre: é o que abastece a energia da própria descida. */
  const naMasmorra = soulmonNaMasmorra(gameState);
  const naMasmorraRef = useRef(naMasmorra);
  naMasmorraRef.current = naMasmorra;
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  /* ⏱️🍽️ O estado real da energia/fome (beta-2 3.4/3.5): relógio do save + fome de agora, recalculado a cada 15 s. Alimenta o número da
     energia, o timer e o indicador de fome da Home (`EnergyTimer`/`HungerIndicator`). */
  const energiaStatus = useEnergyStatus(gameState);
  /* 🪵 O retorno do Soulmon na masmorra (beta-2 6.2): fim projetado da descida a partir do estado PERSISTIDO — alimenta a placa de madeira. */
  const masmorraRetorno = useDungeonReturn(gameState);
  const [ocupadoAviso, setOcupadoAviso] = useState<{ acao: OcupadoAcao | null } | null>(null);
  const [retirando, setRetirando] = useState(false);
  /* beta3 A2: quando a descida ACABA (energia/HP/teto) o Soulmon volta SOZINHO — sem plaquinha esperando toque. Acerta a conta na hora (app aberto na Home)
     ou na próxima abertura, e mostra o resumo num modal centralizado (fila: `dungeonReturn`). */
  const autoVoltaRef = useRef(false);
  const masmorraRetornoAt = masmorraRetorno.returnAt;
  // a tela da masmorra montada é a dona da conta da descida: o retorno automático espera (sem crédito duplicado) e volta quando ela fecha
  const telaMasmorra = useSyncExternalStore(assinarTelaMasmorra, telaMasmorraAberta, () => false);
  useEffect(() => {
    if (!naMasmorra || masmorraRetornoAt === null || telaMasmorra) return;
    const acertar = async () => {
      if (autoVoltaRef.current || !naMasmorraRef.current) return;
      autoVoltaRef.current = true;
      try {
        const { settleDungeonAwayNow } = await import('./utils/dungeonAway');
        if (telaMasmorraAberta()) return;
        const r = settleDungeonAwayNow(gameStateRef.current, setGameState, Date.now(), false);
        if (r && r.report.ended) {
          const { layers, bits, fragments, hearts, glitchtama, ended } = r.report;
          setDungeonReturnSummary({ layers, bits, fragments, hearts, glitchtama, ended });
        }
      } finally { autoVoltaRef.current = false; }
    };
    const ms = masmorraRetornoAt - Date.now();
    if (ms <= 0) { void acertar(); return; }
    const id = setTimeout(() => { void acertar(); }, Math.min(ms, 2_147_000_000));
    return () => clearTimeout(id);
  }, [naMasmorra, masmorraRetornoAt, telaMasmorra, setGameState, setDungeonReturnSummary]);
  const abrirAvisoMasmorra = useCallback((acao: OcupadoAcao | null) => setOcupadoAviso({ acao }), []);
  /** "Retirar da Fenda": acerta a descida até agora (o que rendeu já entra pelos funis de sempre) e o Soulmon volta para casa. */
  const retirarDaMasmorra = useCallback(async () => {
    setRetirando(true);
    try {
      const { settleDungeonAwayNow } = await import('./utils/dungeonAway');
      const r = settleDungeonAwayNow(gameStateRef.current, setGameState, Date.now(), true);
      setOcupadoAviso(null);
      if (r) {
        const { layers, bits } = r.report;
        const temResumo = layers > 0 || bits > 0;
        toast(<>
          {tx('De volta da Fenda', "Back from the Rift")}
          {temResumo && <>{`: ${layers} ${language === 'pt-BR' ? (layers === 1 ? 'camada' : 'camadas') : (layers === 1 ? 'layer' : 'layers')}, `}<BitsAmount value={bits} size={14} /></>}.
        </>);
      }
    } finally { setRetirando(false); }
  }, [setGameState, language]);

  const handleEvolveRequest = useCallback(() => {
    // D8 (ONBOARDING_VELADO / Início BB): grátis depois do rookie pede conta paga — abre o convite (também no inicial que nasceu BB).
    if (evolucaoPaga(veladoOn, { accountTier: gameState.accountTier, evolutionStage, unlockedEvolutions })) { abrirParede(); return; }
    if (revelacaoPendente({ accountTier: gameState.accountTier, demoCharacterId: gameState.demoCharacterId, evolutionStage, receptaculo: gameState.receptaculo })) { setUpgradeRitual(true); return; } // pago com inicial: revela o Soulmon dele
    if (inicialNaoEvolui(gameState.demoCharacterId, evolutionStage)) return; // os iniciais não evoluem (o BB que vai virar um, sim)
    if (esperandoRookiePropria(gameState)) { toast(tx('Sua Rookie ainda está sendo desenhada. Evoluir libera quando ela chegar.', 'Your Rookie is still being drawn. Evolve unlocks when it arrives.')); return; }
    const { stage: next, branch: nextBranch } = evolutionTarget({
      points: { power: powerPoints, harmony: harmonyPoints, benevolence: benevolencePoints },
      reading: carePatternReading,
      currentBranch,
      evolutionStage,
      unlockedEvolutions,
      evolutionPoints,
    });
    // #59 — a cerimônia não abre na mesma abertura da queda: ela tocaria POR
    // causa de uma queda, e o `handleEvolve` do outro lado recusaria de
    // qualquer jeito, deixando o jogador diante de um ritual que não commita.
    if (degeneratedByHP) return;
    if (next === evolutionStage) return;
    /* 💎 O TOQUE põe o Soulmon NO CRISTAL (31/10/2026): a forma nova começa a ser desenhada agora e a cerimônia só toca quando ela fica
       pronta (efeito abaixo). Já no cristal e pronto, o toque abre a cerimônia; no meio da geração, nada. */
    if (pocaoAtiva(gameState)) { toast(tx('A poção ainda está agindo. Evolua depois dela.', 'The potion is still at work. Evolve after it.')); return; }
    const noCristal = activeCrystal(gameState);
    if (noCristal) {
      if (cristalFaseRef.current === 'pronto') setEvolutionCeremony({ from: noCristal.from, to: noCristal.to, spent: gaugeGoalFor(evolutionStage, unlockedEvolutions) });
      return;
    }
    const toque = new Date();
    setAvisoCristal(toque.toISOString()); // aviso dos 5 minutos: uma vez por evolução (só o toque que cria o cristal)
    setGameState(prev => {
      if (activeCrystal(prev) || prev.evolutionStage !== evolutionStage) return prev;
      const jornada = elementoAoEvoluir(prev, next);
      // A chave da arte nasce AQUI e fica congelada no cristal (REGISTRO §404): recalculada com o acervo vivo, a imagem que acabou de chegar a mudava e pedia uma 2ª.
      const cristalNovo = startCrystalFrozen({ ...prev, elementoJornada: jornada }, libraryOf(prev), next, nextBranch, toque);
      return { ...prev, elementoJornada: jornada, evolutionCrystal: cristalNovo };
    });
  }, [powerPoints, harmonyPoints, benevolencePoints, evolutionStage, unlockedEvolutions, currentBranch, evolutionPoints, carePatternReading, degeneratedByHP, gameState.demoCharacterId, gameState.accountTier, gameState.soulmonStages, gameState.evolutionCrystal, gameState.pocaoEmCurso, gameState.aguardaRookiePropria, gameState.spriteLibrary, abrirParede, veladoOn]);

  const handleEvolve = useCallback(() => {
    setGameState(prev => {
      // Evolution padlock (Evolution page): while locked, never evolve.
      if (prev.evolutionLocked) return prev;
      if (pocaoAtiva(prev)) return prev; // no cristal da poção: não evolui
      // Evolução manual: só evolui com o GAUGE de evolução cheio (11/10/2026;
      // a regra é de `utils/evolutionGauge.ts`, aqui só se delega).
      if (!gaugeFull(prev.evolutionPoints, prev.evolutionStage, prev.unlockedEvolutions, prev.totalXP)) return prev;
      // Os 5 iniciais não evoluem (um sprite só, 14/10/2026 — decisão do dono).
      if (inicialNaoEvolui(prev.demoCharacterId, prev.evolutionStage)) return prev;
      // D8 (ONBOARDING_VELADO / Início BB): reconferida sobre o `prev`, é o updater que commita.
      if (evolucaoPaga(veladoOn, prev)) return prev;
      if (esperandoRookiePropria(prev)) return prev; // D-32
      // #59 (decisão do dono, 22/09/2026): "Queda: exigir uma virada completa
      // antes de re-evoluir (acaba a cura grátis por um clique)". A regra mora
      // em `utils/dailyReset.ts` — aqui só se delega, porque ela tem DOIS
      // chamadores (este e o `canEvolve` que acende o botão) e regra copiada
      // diverge em silêncio. Reconferida sobre o `prev`, e não só no botão: é
      // o updater que commita, e o botão é sinal de UI.
      if (!podeEvoluirDepoisDaQueda(prev)) return prev;
      let newEvolutionStage = prev.evolutionStage;
      let newHP = prev.healthPoints;

      // O galho vem dos atributos (que vêm da comida, e portanto da CATEGORIA
      // das tarefas). No EMPATE, quem decide é o padrão de cuidado do jogador —
      // antes isso era resolvido por uma ordem fixa no código (poder, benevolência,
      // dado), sem significado nenhum. É a ideia dos care mistakes do v-pet de
      // 97: o jeito como você cuidou define quem seu bicho vira, e nenhum jeito
      // é melhor que o outro. Ver utils/carePattern.ts.
      // 💎 No cristal, o destino é o que o TOQUE decidiu (o empate se resolve uma vez, no gesto).
      const cristalAtivo = activeCrystal(prev);
      const alvo = cristalAtivo ? { stage: cristalAtivo.to, branch: cristalAtivo.branch } : evolutionTarget({
        points: { power: prev.powerPoints, harmony: prev.harmonyPoints, benevolence: prev.benevolencePoints },
        // `careHistory(prev)`, não `prev.completedTasks`: a página de Evolução
        // prevê o galho com tarefas + activityLog, e ler só as tarefas aqui
        // fazia a cerimônia entregar um galho diferente do prometido.
        reading: computeCarePattern(careHistory(prev)),
        currentBranch: prev.currentBranch,
        evolutionStage: prev.evolutionStage,
        unlockedEvolutions: prev.unlockedEvolutions,
        evolutionPoints: prev.evolutionPoints,
      });
      // 💎 31/10/2026: a INCUBAÇÃO de 30 min (D-G8c) deu lugar ao CRISTAL — a espera agora é o tempo real de desenhar a forma nova
      // (`utils/evolutionCrystal.ts`), e o portão é o próprio fluxo: a cerimônia só abre com a fase `pronto`.
      if (alvo.stage === prev.evolutionStage) return prev;
      const newCurrentBranch = alvo.branch;
      newEvolutionStage = alvo.stage;
      newHP = getMaxHPForStage(newEvolutionStage);

      // WP4.19 — subir de novo depois de uma queda por HP apaga a marca da
      // queda e acende a da volta. A regra é de `dailyReset.ts` (dona), não
      // daqui: `App.tsx` só delega. Cosmética, opt-in, e nunca marca de queda.
      // Poção de Elemento: o elemento de poção da forma de saída não passa adiante (`utils/elementPotion.ts`).
      // 09/11/2026: a forma que fica para trás é fotografada antes (`utils/formaSnapshot.ts`), para a queda poder voltar a ela.
      const base = limparPocaoAoEvoluir(applyRedemption(capturarForma(prev), newEvolutionStage !== prev.evolutionStage));
      const evolved0 = {
        ...base,
        evolutionCrystal: undefined,
        // REGISTRO §229 "Evoluir nunca reduz": o maior de cada atributo de antes vira o piso do estágio novo (`utils/soulXP.ts › nextStatFloor`).
        evoStatFloor: nextStatFloor(prev, newEvolutionStage),
        evolutionStage: newEvolutionStage,
        currentBranch: newCurrentBranch,
        healthPoints: newHP,
        maxHealthPoints: getMaxHPForStage(newEvolutionStage),
        perfectDays: 0,
        ...pontosAoMudarDeEstagio(prev, newEvolutionStage, 0),
        attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
        // §209 (31/10/2026, dono): ao evoluir, Benevolência, Harmonia e Poder voltam a ZERO. O galho/elemento DESTA
        // evolução já foi decidido acima com os pontos de antes (`alvo`); o reset vem depois do uso.
        powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0, // = `resetAlignmentPoints` (utils/betaResetGrant.ts)
        chipsStage: undefined, // D-97: a contagem de chips é por estágio
        chipsReduceStage: undefined, // idem, chips de redução (limite próprio)
        elementoJornada: elementoAoEvoluir(prev, newEvolutionStage),
        // PR15b: o que se fez no estágio que TERMINA vira o comportamento do que NASCE — gravado uma vez, imutável.
        fichaJornada: registrarEstagio(
          prev.fichaJornada, fichaStageOf(newEvolutionStage), prev.attributesSinceLastEvolution,
          playerDayKey(new Date(), prev.playerDayTz),
        ),
        unlockedEvolutions: prev.unlockedEvolutions.includes(newEvolutionStage)
          ? prev.unlockedEvolutions
          : [...prev.unlockedEvolutions, newEvolutionStage],
        // WP4.10 — a data da forma. Sem ela a coleção é uma lista; com ela é
        // uma história ("essa foi na primeira semana"). Nunca reescrita.
        formReachedAt: stampCollected(
          prev.formReachedAt,
          newEvolutionStage,
          playerDayKey(new Date(), prev.playerDayTz),
        ),
      };
      // 15/11/2026 (dono): o elemento da forma nova (base, composto ou qualquer outro) é desbloqueado SOZINHO, pela porta única do dex (`applyElementsDefeated`, via `utils/elementUnlockOnEvolve.ts`).
      const evolved = contarEvolucao(applyElementUnlockOnEvolve(evolved0), newEvolutionStage);
      // Antes → depois dos atributos de combate, da mesma derivação da luta (`utils/evolutionStatsDelta.ts`). Escrita idempotente.
      pendingEvoStatsRef.current = { delta: evolutionStatsDelta(prev, evolved), stage: newEvolutionStage };
      // FORMAS ALTERNATIVAS (05/11/2026): voltar a este estágio com outro elemento desbloqueia (e equipa) uma forma nova dele.
      return { ...evolved, ...registrarFormaAoEvoluir(prev.formasAlt, prev.formaAltEquipada, newEvolutionStage, elementoDaForma(evolved.elementoJornada, newEvolutionStage), libraryOf(prev)) };
    });
    playEvolve();
    setEvolutionFlash(true);
    setTimeout(() => setEvolutionFlash(false), 2000);
    setMessageTrigger(prev => prev + 1);
  }, []);

  const handleCareEventComplete = useCallback(() => {
    if (!careEvent) return;

    setGameState(prev => {
      // Only poop care events exist now (scheduled food events were removed).
      if (careEvent.type !== 'poop') return prev;
      // A regra do banho mora em `utils/poopDrain.ts`, ao lado de quem lê o que
      // ela escreve (`applyPoopDrain`). Aqui sobra só o efeito — som e o fim do
      // evento. O overlay do desktop refaz este trabalho à mão hoje; agora há
      // função para ele importar (ver o cabeçalho de `cleanPoop`).
      return cleanPoop(prev, { at: careEvent.requestTime }).state;
    });

    // C-9 (run `som-01`): `playPoopClean` foi apagado. Este call-site era o
    // unico, e so alcancavel pelo BANHO (`CareSystem.tsx` desliga o clique no
    // coco por codigo) — o som ja soava junto com `playShower` no mesmo gesto.
    // O canal que confirma "limpo e dreno parado" e o `setCareEvent(null)`
    // abaixo, que esconde o sprite no mesmo ciclo de render (R-35).
    setCareEvent(null);
    setMessageTrigger(prev => prev + 1);
  }, [careEvent]);

  // O cocô na tela espelha o SAVE (`pendingPoopEvent`): recarga, aba revivida
  // ou save da nuvem adotado não podem fazê-lo sumir enquanto o dreno corre; e
  // banho dado em outro aparelho/overlay o tira daqui.
  useEffect(() => {
    const pend = pendingPoopEvent(gameState);
    if (pend) {
      if (!careEvent) setCareEvent({ type: 'poop', requestTime: pend.requestTime, showSprite: true });
    } else if (careEvent?.type === 'poop') {
      setCareEvent(null);
    }
  }, [gameState.poopEventsScheduled, gameState.poopEventsShown, gameState.poopEventsCompleted, careEvent]);

  // Consume one food item → energy + attribute points (NOT HP; HP is only healed
  // via "carinho"). Limited to 5 feedings per rolling hour; once full, the pet
  // just says it's full (no other feedback).
  const handleFeed = useCallback((foodEmoji: string) => {
    if (guardWake('feed')) return; // Soulmon dormindo à espera de ser acordado: só o pet para (REGISTRO §112)
    // No item in stock → nothing happens (don't burn a feed slot or animate).
    if ((gameState.foodInventory[foodEmoji] ?? 0) <= 0) return;

    // Special items (shop consumables) behave differently from food: chips only
    // grant attribute points (no energy) and the heart item only heals HP.
    // Neither counts against the 5-feeds-per-hour food limit.
    const special = SPECIAL_ITEMS[foodEmoji];
    if (special?.kind === 'flask') {
      toast(tx('O Frasco de Alma é gasto ao criar uma poção no Laboratório.', 'The Soul Flask is used when you create a potion in the Laboratory.'));
      return;
    }
    if (special?.kind === 'potion') { pedirPocaoRef.current(foodEmoji); return; }
    if (special) {
      // A REGRA mora em `utils/specialItemUse.ts` (leia o cabeçalho de lá para
      // saber por que não é o `careUpdaters.ts`). Aqui sobra só o efeito: o som
      // de cada tipo, a animação de comer e o toast do glitchtama.
      //
      // Só a RECUSA acontece fora do updater — ela acende o `healCapSignal`, e
      // efeito colateral dentro de updater roda 2× no StrictMode (footgun 6).
      // O `applySpecialItem` reconfere a recusa sobre o `prev`: era o furo do
      // coraçãozinho, que dois toques no mesmo lote queimavam curando zero.
      const agora = new Date();
      const refused = specialRefusal(gameState, foodEmoji, agora);
      if (refused === 'no-stock') return;
      if (refused === 'daily-cap' && special.kind === 'premium') {
        toast(tx('⭐ Uma comida premium por dia. Ela te espera amanhã.', "⭐ One premium food a day. It'll wait for you tomorrow."));
        return;
      }
      if (refused === 'weekly-cap') {
        // O item VOLTA para a pastinha e vale quando a semana passar — a mensagem diz quando, não repreende.
        // 🌀 Design de 10/11/2026: 1 uso por semana (buff de +10% por 7 dias; `utils/glitchtamaBuff.ts`).
        const dias = glitchtamaDiasRestantes(gameState.glitchtamaUsadoEm, agora.getTime());
        toast(language === 'pt-BR'
          ? `🌀 Um Glitchtama por semana: o buff de +10% ainda está ativo (${dias} ${dias === 1 ? 'dia' : 'dias'}). Ele te espera.`
          : `🌀 One Glitchtama a week: the +10% buff is still active (${dias} ${dias === 1 ? 'day' : 'days'} left). It'll wait for you.`);
        return;
      }
      if (refused === 'golden-active') {
        setDouradoConflito(goldenDiasRestantes(gameState.goldenGlitchtamaUsadoEm, agora.getTime()));
        return;
      }
      if (refused === 'stage-cap' && special.kind === 'chip' && special.reduce) {
        toast(language === 'pt-BR'
          ? `Este Soulmon já recebeu ${REDUCE_CHIPS_PER_STAGE} chips redutores neste estágio. O chip te espera no próximo.`
          : `This Soulmon already got ${REDUCE_CHIPS_PER_STAGE} reducer chips this stage. The chip will wait for the next one.`);
        return;
      }
      if (refused === 'nothing-to-reduce') {
        toast(tx('Esse tipo já está em 0. O chip te espera.', "That type is already at 0. The chip will wait."));
        return;
      }
      if (refused === 'stage-cap') {
        // D-97: 3 chips por estágio. O chip volta intacto e vale no próximo estágio — sem culpa.
        toast(language === 'pt-BR'
          ? `Este Soulmon já recebeu ${CHIPS_PER_STAGE} chips neste estágio. O chip te espera no próximo.`
          : `This Soulmon already got ${CHIPS_PER_STAGE} chips this stage. The chip will wait for the next one.`);
        return;
      }
      if (refused === 'already-full' && special.kind === 'spark') {
        toast(tx('✨ A energia já está cheia. A Faísca te espera.', '✨ Energy is already full. The Spark will wait.'));
        return;
      }
      if (refused === 'already-full' && special.kind === 'premium') {
        toast(tx('⭐ A fome está quase cheia. A comida premium te espera.', '⭐ Hunger is almost full. The premium food will wait.'));
        return;
      }
      if (refused === 'already-full') {
        // Copy §5.1: a vida cheia recusa PROTEGENDO o item — a fala é da
        // criatura. Dono, 08/12/2026: cheio e item recusado falam o mesmo kind (`full`).
        falar('full');
        return;
      }

      // C-5 (run `som-01`): o Glitchtama NAO usa mais o som de evolucao. Ele e
      // um item de inventario sendo usado; a evolucao e o evento identitario do
      // produto. Emprestar o som da evolucao para um item que da +1 dia completo
      // e a forma sonora de escalar celebracao com contagem (veto #16). Vai no
      // mesmo peso do coracaozinho: item especial.
      if (special.kind === 'glitchtama' || special.kind === 'golden-glitchtama' || special.kind === 'heart') playTaskComplete();
      else playFeed();

      // 🔄 Zerador: não dá para desfazer — confirmação simples antes (`utils/betaResetGrant.ts`).
      if (special.kind === 'reset' && !window.confirm(tx('Zerar Benevolência, Harmonia e Poder? Isso não pode ser desfeito.', 'Reset Benevolence, Harmony and Power to zero? This cannot be undone.'))) return;
      // O aviso do que ENTROU é medido sobre o save de antes, pela mesma regra do updater.
      const avisarGanho = (extra?: string) => avisarGanhoDoItem(gameState, foodEmoji, agora.getTime(), language, extra);
      setGameState(prev => applySpecialItem(prev, foodEmoji, agora).state);
      dispararFeedAnim(foodEmoji);
      avisarCoach('feed');

      if (special.kind === 'chip' && special.reduce) {
        const n = reduceChipsUsedThisStage(gameState) + 1;
        avisarGanho(language === 'pt-BR'
          ? `Este Soulmon pode receber ${REDUCE_CHIPS_PER_STAGE} chips redutores neste estágio · ${n} de ${REDUCE_CHIPS_PER_STAGE}`
          : `This Soulmon can get ${REDUCE_CHIPS_PER_STAGE} reducer chips this stage · ${n} of ${REDUCE_CHIPS_PER_STAGE}`);
      } else if (special.kind === 'chip') {
        const n = chipsUsedThisStage(gameState) + 1;
        avisarGanho(language === 'pt-BR'
          ? `Este Soulmon pode receber ${CHIPS_PER_STAGE} chips neste estágio · ${n} de ${CHIPS_PER_STAGE}`
          : `This Soulmon can get ${CHIPS_PER_STAGE} chips this stage · ${n} of ${CHIPS_PER_STAGE}`);
      }
      if (special.kind !== 'chip') avisarGanho();
      if (special.kind === 'glitchtama') {
        toast(tx('🌀 Glitchtama! +10% de progressão de evolução por 7 dias', '🌀 Glitchtama! +10% evolution progress for 7 days'));
      }
      if (special.kind === 'golden-glitchtama') {
        toast(tx('🌟 Golden Glitchtama! +5% de progressão de evolução por 30 dias', '🌟 Golden Glitchtama! +5% evolution progress for 30 days'));
      }
      return;
    }

    // Comida comum: a regra mora em utils/careRules.ts, compartilhada com o app
    // de desktop. Aqui ficam só os efeitos (som, animação, fala do pet).
    // Só a decisão de RECUSAR precisa acontecer fora do updater (ela dispara
    // fala/animação, que são efeitos colaterais — e efeito dentro de updater
    // roda 2× no StrictMode). A mutação em si vai no updater, sobre o `prev`.
    const now = Date.now();
    if ((gameState.foodInventory[foodEmoji] ?? 0) <= 0) return;
    if (feedTimesFor(gameState.careCaps, now).length >= FOOD_LIMIT_PER_HOUR) {
      setFullSignal(n => n + 1); // pet says "I'm full"
      return;
    }

    playFeed();
    avisarGanhoDoItem(gameState, foodEmoji, now, language);
    // A janela é lida do `prev`, e NÃO da leitura de fora: dois toques dentro do
    // mesmo lote do React veriam o mesmo `gameState` e a segunda comida furaria
    // o teto. Aqui a segunda passada já enxerga o timestamp da primeira. A
    // checagem de fora existe só pela recusa, que dispara fala/animação e por
    // isso não pode morar dentro do updater (footgun 6).
    setGameState(prev => applyFeed(prev, foodEmoji, now).state);
    // WP1.3 — só a comida COMUM conta o gesto: o item especial (coraçãozinho,
    // chip) sai por outro caminho e não é o que se está ensinando aqui.
    marcarGestoDoDia('feed');
    contarDiaria('comida');
    atenderRefeicao('snack');
    dispararFeedAnim(foodEmoji);
    avisarCoach('feed');
  }, [gameState.foodInventory, gameState.careCaps, gameState, language, guardWake]);

  /* ☀️🌤️🌙 CHECK-IN DA JANELA (beta-2 4.1, `utils/checkIns.ts`): a recompensa sai TODA do updater (`claimCheckIn` reconfere a janela
     sobre o `prev` — dois toques no mesmo lote pagam uma vez) e o toast vem do resultado da MESMA chamada, fora do updater. */
  const resgatarCheckIn = useCallback(() => {
    const agora = Date.now();
    const slot = availableCheckIn(gameStateRef.current, agora);
    if (!slot) return;
    setGameState(prev => claimCheckIn(prev, agora).state);
    atenderRefeicao('tenSeconds');
    const rw = CHECKIN_REWARDS[slot];
    toast(slot === 'afternoon'
      ? <>🌤️ <BitsAmount value={rw.bits} sign="+" size={14} /></>
      : language === 'pt-BR'
        ? (slot === 'morning' ? '☀️ O dia começa com ele alimentado' : `🌙 +${rw.xp} de Vínculo`)
        : (slot === 'morning' ? '☀️ The day starts with him fed' : `🌙 +${rw.xp} Bond`));
  }, [language, atenderRefeicao]);

  // Shower: cosmetic wash (no energy cost). Also properly completes an active poop event.
  const handleShower = useCallback(() => {
    if (guardWake('shower')) return;
    avisarCoach('shower');
    contarMissao('shower');
    if (careEvent?.type === 'poop') {
      handleCareEventComplete();
    }
    falar('shower');
    atenderRefeicao(careEvent?.type === 'poop' ? 'poop' : 'tenSeconds');
  }, [careEvent, handleCareEventComplete, falar, atenderRefeicao, guardWake]);

  // ── ADMIN / GM (29/09/2026) ────────────────────────────────────────────────
  // `useAdmin()` vem SÓ da resposta do servidor nesta abertura
  // (`utils/adminFlag.ts`). Nada aqui toca rota de servidor: tudo é o save
  // LOCAL, com updaters puros de `utils/gmTools.ts` / `utils/corvoPet.ts`.
  const isAdmin = useAdmin();
  // Auto-adoção do corvinho (incidente 18/11/2026): NÃO é por admin. Só a conta
  // dev do dono (`isCorvoOwnerSaveId`, por hash do e-mail) e só sobre save vazio
  // ou demo — uma criatura real nunca é trocada sozinha (`shouldAutoAdoptCorvo`).
  // O updater reconfere sobre o `prev` (um save real pode ter entrado no meio).
  // `adoptCorvo` é idempotente; o ref só evita import duplo em voo. Sem toast.
  const corvoAdoptingRef = useRef(false);
  const corvoAutoAdopt = shouldAutoAdoptCorvo(gameState, saveId);
  useEffect(() => {
    if (!corvoAutoAdopt || corvoAdoptingRef.current) return;
    corvoAdoptingRef.current = true;
    const alvo = saveId;
    void corvoAdocao()
      .then(m => setGameState(prev => (shouldAutoAdoptCorvo(prev, alvo) ? m.adoptCorvo(prev) : prev)))
      .finally(() => { corvoAdoptingRef.current = false; });
  }, [corvoAutoAdopt, saveId, setGameState]);
  const gmActions = useMemo(() => ({
    isCorvo: petIsCorvo,
    currentForm: gameState.evolutionStage,
    onGiveBalance: () => { void gmTools().then(m => setGameState(m.gmGiveBalance)); },
    onUnlockAll: () => { void gmTools().then(m => setGameState(m.gmUnlockAll)); },
    onGoToForm: (formId: string) => { void gmTools().then(m => setGameState(prev => m.gmGoToForm(prev, formId))); },
    onAdoptCorvo: () => { void corvoAdocao().then(m => setGameState(m.adoptCorvo)); },
    onFillCare: () => {
      // O cocô NA TELA é um `careEvent`: fecha pelo mesmo caminho do banho,
      // fora do updater (footgun 6), e depois enche o save.
      if (careEvent?.type === 'poop') handleCareEventComplete();
      void gmTools().then(m => setGameState(m.gmFillCare));
    },
    onAddPerfectDays: (n: number) => { void gmTools().then(m => setGameState(prev => m.gmAddPerfectDays(prev, n))); },
    onGrantFundador: () => { setGameState(prev => concederTodosFundador(prev)); },
  }), [petIsCorvo, gameState.evolutionStage, setGameState, careEvent, handleCareEventComplete]);

  /* Aviso calmo da penalidade de fome: fora do updater (footgun 6), só quando o que o resumo vai contar SOBE nesta sessão (a referência
     inicial é a do primeiro render: reabrir o app não repete o aviso). Voz de produto: diz o que aconteceu e o que ajuda, sem cobrança. */
  const fomeAvisadaRef = useRef(gameState.hungerPenalty?.unreported ?? 0);
  useEffect(() => {
    const atual = gameState.hungerPenalty?.unreported ?? 0;
    if (atual > fomeAvisadaRef.current) {
      toast(tx('Seu Soulmon ficou muito tempo com fome e perdeu meio coração. Uma comidinha e ele se recupera.', 'Your Soulmon went hungry for a long while and lost half a heart. A little snack and it bounces back.'));
    }
    fomeAvisadaRef.current = atual;
  }, [gameState.hungerPenalty?.unreported, language]);

  // Uncleaned poop drains 1 heart every 6 hours (paused while sleeping). The
  // clock starts when a poop is on screen and stops the moment it's cleaned.
  const poopDrainWarnedAtRef = useRef(0);
  // O efeito LÊ o estado por ref e NÃO lista `poopPenaltyClockAt` nas deps: o
  // próprio dreno reancora esse relógio em `now` (carências, perdão, sono) e
  // devolve objeto novo; com o relógio nas deps cada reancoragem re-disparava o
  // efeito, que reancorava de novo — "Maximum update depth exceeded" contínuo
  // (QA G9, L05-03/L06-01). O intervalo de 60 s já relê o relógio a cada tick.
  const poopDrainStateRef = useRef(gameState);
  poopDrainStateRef.current = gameState;
  useEffect(() => {
    const drain = () => {
      const gs = poopDrainStateRef.current;
      // Warn ~30min before a drain tick so the user can react (bath) in time.
      {
        const shown = gs.poopEventsShown || [];
        const cleaned = gs.poopEventsCompleted || [];
        const clock = gs.poopPenaltyClockAt ?? 0;
        const now = Date.now();
        // Só avisa se o tick FOR cobrar: com o teto do dia já gasto, o aviso
        // prometeria um dano que não acontece.
        if (!isSleeping && clock !== 0 && shown.some(i => !cleaned.includes(i))
            && remainingDrainToday(gs, now) > 0) {
          const periodStart = clock + Math.floor((now - clock) / POOP_DRAIN_PERIOD_MS) * POOP_DRAIN_PERIOD_MS;
          const msToNextTick = periodStart + POOP_DRAIN_PERIOD_MS - now;
          if (msToNextTick <= 30 * 60000 && poopDrainWarnedAtRef.current !== periodStart) {
            poopDrainWarnedAtRef.current = periodStart;
            const ispt = language === 'pt-BR';
            showNotification(
              ispt ? '🚽 Seu Soulmon está na sujeira!' : '🚽 Your Soulmon is in a mess!',
              {
                body: ispt
                  ? 'Cocô não limpo tira 1 coração em breve. Dê um banho!'
                  : 'Uncleaned poop will drain 1 heart soon. Give it a bath!',
                tag: 'poop-drain-warning',
              },
            );
          }
        }
      }
      // A regra do dreno mora em `utils/poopDrain.ts` (teto diário, traço
      // Teimoso e perdão por ausência). Aqui só sobra o efeito.
      const now = Date.now();
      setGameState(prev => applyPoopDrain(prev, { now, isSleeping }));
    };
    drain();
    const id = setInterval(drain, 60000);
    return () => clearInterval(id);
  }, [isSleeping, setGameState, gameState.poopEventsShown, gameState.poopEventsCompleted, language]);

  /* S43: o Soulmon fora numa atividade não dorme: o botão pergunta e pode AGENDAR o sono para o fim dela (`utils/sleepBusy.ts`). */
  const busySignalsRef = useRef({ dungeonAway: gameState.dungeonAway, guildMission: gameState.guildMission ?? null });
  busySignalsRef.current = { dungeonAway: gameState.dungeonAway, guildMission: gameState.guildMission ?? null };
  const busyRef = useRef<BusyKind | null>(null);
  busyRef.current = soulmonBusyKind(busySignalsRef.current, Date.now());
  const sleepAfterBusyRef = useRef(false);
  const [sleepBusyAsk, setSleepBusyAsk] = useState<BusyKind | null>(null);
  const handleSleep = useCallback(() => {
    /* O GESTO DE ACORDAR do início de dia (D-66, REGISTRO §110): o MESMO botão do deck, 1 toque, mudo. Com o Soulmon dormindo "para
       acordar" ele só marca o dia — NÃO deita o pet (o sono real não muda). Se o pet também dorme de verdade (a janela de descanso),
       acordar segue o caminho de sempre logo abaixo. */
    const acordandoDoDia = dayWakePendingRef.current;
    if (acordandoDoDia) {
      markDayAwake();
      if (!isSleeping) { falar('wake'); return; }
    }
    if (!isSleeping && busyRef.current) { setSleepBusyAsk(busyRef.current); return; }
    sleepAfterBusyRef.current = false;
    setIsSleeping(prev => {
      const next = !prev;
      writeFlag(STORAGE_KEYS.IS_SLEEPING, next, { silent: true });
      // C-7 (run `som-01`): so DEITAR soa. Um som que nao distingue a direcao do
      // estado nao confirma acao nenhuma — so avisa que um botao foi apertado,
      // coisa que o botao ja faz. E acordar e o comeco do dia, onde a Janela de
      // Descanso proibe qualquer feedback avaliativo (veto #12). O estado
      // dormindo/acordado ja e visivel e persistente na tela do pet.
      if (next) playSleep();
      return next;
    });
    /* Copy §1.4/§1.5 (21/09/2026): dormir e acordar eram MUDOS. A fala é do
       GESTO manual (o sono automático continua calado: ninguém está olhando),
       e sai FORA do updater (footgun 6), lendo o estado que o gesto inverte.
       A criatura fala do corpo dela — ⚠️ `wake` nunca comenta a noite de quem
       lê (veto #12); há teste em `petVoice.test.ts`. */
    falar(isSleeping ? 'wake' : 'sleep');
    // E0: a trilha NÃO é pausada aqui — é no `useEffect([isSleeping])` logo
    // abaixo, que cobre o gesto manual E o sono automático com um caminho só.
  }, [isSleeping, falar, markDayAwake]);
  /* O sono agendado deita quando a atividade acaba; dormir por outro caminho (ou acordar) derruba o agendamento. */
  useEffect(() => { if (isSleeping) sleepAfterBusyRef.current = false; }, [isSleeping]);
  useEffect(() => {
    const id = setInterval(() => {
      if (!sleepAfterBusyRef.current) return;
      if (!scheduledSleepDue(true, soulmonBusyKind(busySignalsRef.current, Date.now()))) return;
      sleepAfterBusyRef.current = false;
      setIsSleeping(prev => {
        if (prev) return prev;
        writeFlag(STORAGE_KEYS.IS_SLEEPING, true, { silent: true });
        return true;
      });
    }, 15000);
    return () => clearInterval(id);
  }, []);
  /** 💤 O "Acordar" da pergunta das atividades (§329, `components/WakeToEnter.tsx`): o MESMO gesto do deck, só com o Soulmon dormindo
   *  (sono real ou à espera do "Acordar" do dia) — nunca deita um Soulmon acordado. */
  const wakeForActivity = useCallback(() => {
    if (isSleeping || dayWakePendingRef.current) handleSleep();
  }, [isSleeping, handleSleep]);

  /* MÚSICA × SONO (pedido do dono, 10/11/2026 — emenda do E0/S13): ACORDADO, a música toca normal; DORMINDO, toca a música calma do
     Refúgio (a faixa de meditação) em vez de calar. Antes (E0) o sono e a janela de descanso (23h–7h, a padrão vale para TODOS) pausavam o
     tema: quem acordava o Soulmon de madrugada ficava sem música até as 7h, e acordar não bastava. Agora não há pausa por sono nem por
     relógio: dormir é uma SUPERFÍCIE (`musica.ts` › `dormir`) — o tema cede à faixa calma e, ao acordar, o tema volta (crossfade) —,
     e a janela de descanso só decide o sono automático, nunca o som. O mudo global continua calando tudo (`pausarTrilha('mudo')`).
     Efeito sobre o ESTADO: quem quer que mude `isSleeping` (gesto, sono automático, app aberto com o pet dormindo), a música obedece. */
  useEffect(() => {
    if (!isSleeping) return undefined;
    return entrarNaSuperficie('dormir');
  }, [isSleeping]);

  /* Copy §1.6: a borra apareceu — ela constata e aponta (L3, §5.6). Só na
     CHEGADA do evento; o dreno cobrando sustentação segue mudo de propósito
     (a criatura anunciando o próprio dano é a família de `'HP baixo...'`). */
  const borraAnteriorRef = useRef(false);
  useEffect(() => {
    const agora = careEvent?.type === 'poop';
    if (agora && !borraAnteriorRef.current) falar('residue');
    borraAnteriorRef.current = agora;
  }, [careEvent, falar]);

  // Dungeon: no daily cap — entry is blocked only at ≤1 heart (a loss costs a
  // real heart, so the player must be able to afford it). As long as HP allows,
  // they can go as often as they like. Returns the monthly difficulty + best.
  // A masmorra NÃO é mais gated por HP. Antes, perder custava 1 coração real e
  // não dava pra entrar com ≤1 coração — o que trancava fora do conteúdo
  // divertido justamente quem tinha tido uma semana ruim, e cada tentativa
  // aprofundava o buraco. É a mesma estrutura do encarecimento dos Remote Raid
  // Passes que custou jogadores ao Pokémon GO em 2023.
  //
  // O jogo nunca deve cobrar da barra que representa o cuidado que o usuário
  // teve consigo mesmo. O que está em jogo aqui é a própria run: perder custa os
  // bônus de andar, o Glitchtama e o placar. Se farmar Bits virar problema, a
  // alavanca é um custo de ENTRADA em Bits — não o retorno do custo em corações.
  const handleDungeonEnter = useCallback((): { ok: true; level?: number; best: number } => {
    // A base semanal saiu (REGISTRO §31): a descida começa no ponto de retorno (`startLayerFor`), e a energia é o custo.
    return { ok: true, best: getDungeonBest() };
  }, []);

  // Perder encerra a run e não toca no HP. (A contabilidade de placar/dificuldade
  // vive no componente do jogo, via utils/dungeon.)
  const handleDungeonLose = useCallback(() => {}, []);

  // Heart item can drop in the dungeon (capped per day). Adds it to the Items
  // folder and returns whether one dropped. The dungeon no longer drops food.
  const handleDungeonHeartDrop = useCallback((): boolean => {
    // Sortudo (utils/passives.ts) acha coraçãozinho com mais frequência.
    if (!rollDungeonHeartDrop(heartDropBonus(gameState.petPassive) + talentOf(gameState, 'heartChance'), talentOf(gameState, 'heartCap'))) return false;
    setGameState(prev => ({
      ...prev,
      foodInventory: { ...prev.foodInventory, [HEART_ITEM_EMOJI]: (prev.foodInventory[HEART_ITEM_EMOJI] ?? 0) + 1 },
    }));
    return true;
  }, [gameState.petPassive, gameState.talentPicks, gameState.totalXP]);

  /**
   * WP4.7 — o ÚNICO ponto que conta missão semanal.
   *
   * ⚠️ `utils/weeklyMissions.ts` existia completo, testado e com **zero
   * consumidores** (auditoria de 06/09/2026) — a terceira repetição do padrão
   * que o WP4.15 consertou no Vínculo e o WP4.16 nas estações: quanto mais
   * completo o módulo, menos óbvio que ele está mudo. E o custo aqui era de
   * economia: `TOURNAMENT_ITEMS` somam 245 Emblemas, a 3 por vitória são ~82
   * vitórias, e depois disso a moeda do Torneio **nunca mais compra nada**.
   * As missões semanais são a torneira e o ralo ao mesmo tempo.
   *
   * Um ponto só, e não um `bumpWeekly` espalhado por doze handlers, porque a
   * virada de semana (`forWeek`) tem de acontecer no MESMO updater que soma —
   * senão um contador de semana passada recebe +1 antes de ser zerado.
   */
  /* As MISSÕES DIÁRIAS dos outros recursos (14/10/2026, `utils/dailyMissions.ts`, REGISTRO §52) contam o MESMO evento real:
     os gestos que já têm contador semanal alimentam também o dia (aqui, no mesmo updater); os demais chamam `contarDiaria`. */
  const contarDiaria = useCallback((evento: DailyEvent) => {
    setGameState(prev => {
      const firstTimes = markFirstForEvent(prev.firstTimes, evento);
      /* Sessão do Focus Workshop concluída = a semanal "3 dias" (no máx. 1 por dia). */
      if (evento === 'foco') prev = countWeeklyMission(prev, 'focus-days', new Date());
      return { ...prev, dailyMissions: bumpDaily(prev.dailyMissions, playerDayKey(new Date(), prev.playerDayTz), evento), ...(firstTimes === prev.firstTimes ? {} : { firstTimes }) };
    });
  }, []);
  /* FEITOS (rodada 6, `utils/feats.ts`): os recursos emitem (`emitFeat`) e o App grava no save, num assinante só. */
  useEffect(() => subscribeFeats((key, value) => setGameState(prev => {
    const feats = applyFeat(prev.feats, key, value);
    return feats === (prev.feats ?? {}) ? prev : { ...prev, feats };
  })), [setGameState]);
  const contarMissao = useCallback((id: WeeklyMissionId) => {
    const doDia: Partial<Record<WeeklyMissionId, DailyEvent>> = {
      shower: 'banho', 'mood-checkins': 'humor', 'rub-days': 'carinho', 'gift-sent': 'presente', 'tournament-match': 'torneio',
    };
    setGameState(prev => {
      const dia = playerDayKey(new Date(), prev.playerDayTz);
      const evento = doDia[id];
      const base = evento ? { ...prev, dailyMissions: bumpDaily(prev.dailyMissions, dia, evento) } : prev;
      const semana = isoWeekKey(dia);
      if (!semana) return base;
      return { ...base, weeklyMissions: bumpWeekly(forWeek(base.weeklyMissions, semana), id) };
    });
  }, []);

  /* ── NAVEGAÇÃO (minimal-ui F1): Home ↔ Mapa → áreas ────────────────────
     O grafo do voltar é `viewBack` (`navigation.ts`), UM só para os três
     caminhos: o voltar da tela, o voltar do navegador (`popstate`) e o botão
     físico do Android. A pilha do `history` acompanha a PROFUNDIDADE do
     grafo (Home 0 · Mapa/menu 1 · área 2): ir mais fundo empilha, trocar de
     área para área substitui, e voltar pela tela é `history.back()` — assim o
     voltar do sistema e o da tela nunca discordam sobre onde a pessoa está. */
  const goTo = useCallback((v: ViewType) => {
    const atual = currentViewRef.current;
    if (v === atual) return;
    if (demo && isDemoBlockedView(v)) return; // demo: sem Configurações/conta nem Centro de Evolução
    // A missão "visite a árvore de evolução" conta a NAVEGAÇÃO até ela.
    if (areaOf(v) === 'laboratorio') contarMissao('evolve-view');
    if (areaOf(v) === 'mercado') contarDiaria('mercado');
    const lateral = areaOf(v) !== null && areaOf(atual) !== null;
    try {
      if (lateral) window.history.replaceState({ smView: v }, '');
      else window.history.pushState({ smView: v }, '');
    } catch { /* history indisponível (sandbox): a navegação segue sem ela */ }
    setCurrentView(v);
  }, [contarMissao, contarDiaria, demo]);

  /* O "Ir lá" do material na Mochila. A missão que estiver no menu da Home (`LISTED_QUEST_BUILDINGS`, hoje nenhuma) abre o menu de
     Missões — ela mora SÓ lá; qualquer outro prédio leva à área dele com a folha do lote aberta (a visita conta como sempre, e o
     Vínculo/demo são decididos pelo próprio `AreaView`). One-shot: `pendingSheet` é limpo no consumo. */
  /** Plaquinha da Home → "Ir à Fenda": fecha o aviso e abre a tela da descida (Exploração > Fenda, com o Soulmon lá). */
  const irAFenda = useCallback(() => {
    dispensarBalaoRef.current('rift');
    setOcupadoAviso(null);
    setPendingSheet({ area: 'exploracao', lot: 'fenda' });
    goTo(areaView('exploracao'));
  }, [goTo]);
  /* ── BALÕES DOURADOS (beta12 §G, `utils/balaoDourado.ts`) ──────────────────────────────────────────────────────────────────────
     Condições: Bosque sob ataque (`useGroveAtaque`: o `underAttack` do servidor, sem exigir tarefa feita); Soulmon na Fenda; encontro
     da volta ainda fechado. UM visível, por prioridade; o dispensado do DIA (gravado no SAVE ao tocar e ser direcionado) libera o próximo. */
  const diaBalao = playerDayIso(new Date(), gameState.playerDayTz);
  const balaoTipo: BalaoTipo | null = escolherBalao({ grove: bosqueDefendivel({ atacado: bosqueAtacado, cuidavel: bosqueCuidavel }, fioMetaCumprida), rift: naMasmorra, achado: achadoPendente !== null }, gameState.balaoDourado, diaBalao);
  const dispensarBalao = useCallback((tipo: BalaoTipo) => {
    setGameState(prev => {
      const dia = playerDayIso(new Date(), prev.playerDayTz);
      const reg = dispensar(prev.balaoDourado, tipo, dia);
      return reg === prev.balaoDourado ? prev : { ...prev, balaoDourado: reg };
    });
  }, [setGameState]);
  const dispensarBalaoRef = useRef(dispensarBalao);
  dispensarBalaoRef.current = dispensarBalao;
  /* §383: o balão de evento some sozinho em 5 s; sumiu sem toque = 1 ignorado; no 2º do dia vira `dispensar`. Entre os dois, só
     volta na próxima abertura da Home (ou retorno do app). */
  const balaoIgnorado = useBalaoDouradoIgnorado({ naHome: currentView === 'home', onDispensar: dispensarBalao });
  const ignorarBalaoDourado = balaoIgnorado.ignorar;
  const playerDayTzBalao = gameState.playerDayTz;
  const handleBalaoIgnorado = useCallback((tipo: BalaoTipo | DicaDouradaTipo) => {
    if (ehDicaDourada(tipo)) return;
    ignorarBalaoDourado(tipo, playerDayIso(new Date(), playerDayTzBalao));
  }, [ignorarBalaoDourado, playerDayTzBalao]);
  const balaoTipoVisivel = balaoTipo && !balaoIgnorado.oculto(balaoTipo) ? balaoTipo : null;
  /* ── BALÕES DE DICA (§333, `utils/balaoDica.ts`) ── abaixo dos dourados de evento: a dica dourada só entra sem nenhum deles na vez
     e fora da Home não entra; a comum ocupa o turno da fala ociosa do HUD. Cooldown por tipo, no aparelho (`useDicaVistas`). */
  const agoraDica = Date.now();
  const energiaDica = settleEnergy(gameState, agoraDica);
  const bondDica = bondLevelFor(gameState.totalXP ?? 0);
  const presentesDica = dicasPresentes({
    presente: !naMasmorra && !isMissionAway(gameState.guildMission ?? null, agoraDica) && !isSleeping && !dayWakePending,
    energia: energiaDica.energyPoints ?? 0,
    energiaMax: maxEnergyOf(gameState),
    fome: hungerTierAt(gameState.hunger, agoraDica),
    refugioDaEnergia: buildingGateFor('forja.refugio', bondDica).open && !refugioEnergyTaken(gameState, agoraDica) && (energiaDica.energyPoints ?? 0) < maxEnergyOf(gameState),
    metaDoDia: fioMetaCumprida,
    groveAberto: !demo && buildingGateFor('hall.grove', bondDica).open,
    bosqueCuidavel,
  });
  const [dicaVistas, marcarDica] = useDicaVistas();
  const dicaDourada = useDicaDourada({ presentes: presentesDica, vistas: dicaVistas, bloqueado: currentView !== 'home' || balaoTipo !== null, onMostrar: marcarDica });
  const dicaComumTipo = escolherDica(presentesDica, dicaVistas, agoraDica, 'comum');
  const dicaFalaHud = useMemo(() => (dicaComumTipo ? { tipo: dicaComumTipo, text: dicaTexto(dicaComumTipo, language) } : null), [dicaComumTipo, language]);
  const encerrarDicaDourada = dicaDourada.encerrar;
  /** O toque: Bosque → abre o Bosque (sem pré-requisito) e dispensa; Fenda → o aviso com "Ir à Fenda" (dispensa ao ESCOLHER ir); achado → abre o encontro.
   *  Dica dourada (§333) → o evento de navegação do app (`requestGoToBuilding`), o mesmo do "pode ser obtido em". */
  const handleBalaoDourado = useCallback((tipo: BalaoTipo | DicaDouradaTipo) => {
    if (ehDicaDourada(tipo)) { encerrarDicaDourada(); requestGoToBuilding(DICA_DESTINO[tipo]); return; }
    if (tipo === 'rift') { abrirAvisoMasmorra(null); return; }
    dispensarBalao(tipo);
    if (tipo === 'grove') {
      setPendingSheet({ area: 'hall', lot: 'grove' });
      goTo(areaView('hall'));
      return;
    }
    const a = achadoPendente;
    setAchadoPendente(null);
    // Desafio de hoje já cumprido na sala: o balão leva à sala (que conta o dia), nunca a reabrir o combate com a cópia velha.
    const feitoHoje = feiraDesafioStatus(readFeiraDesafio(), playerDayKey(new Date(), gameState.playerDayTz)) === 'done';
    if (a?.loja) setFeiraLoja(a.loja);
    else if (a?.evento && !feitoHoje) setFeiraEvento(a.evento);
    else { setPendingSheet({ area: 'hall', lot: 'feira' }); goTo(areaView('hall')); }
  }, [achadoPendente, dispensarBalao, abrirAvisoMasmorra, goTo, encerrarDicaDourada, gameState.playerDayTz]);
  const balaoDouradoHud = balaoTipoVisivel ? { tipo: balaoTipoVisivel, text: balaoDouradoText(balaoTipoVisivel, language), ariaLabel: balaoDouradoAria(balaoTipoVisivel, language), tempoMs: BALAO_DOURADO_VISIVEL_MS }
    : dicaDourada.ativa ? { tipo: dicaDourada.ativa, text: dicaTexto(dicaDourada.ativa, language), ariaLabel: dicaAria(dicaDourada.ativa, language) } : null;

  const handleMaterialGoTo = useCallback((building: BuildingId, formato?: string) => {
    const dest = buildingDestination(building);
    if (!dest) return;
    if (dest.kind === 'missions') { setMissionsOpen('daily'); return; }
    setPendingSheet({ area: dest.area, lot: dest.lot, section: dest.section ?? formato });
    goTo(areaView(dest.area));
  }, [goTo]);

  /* Aviso padrao de acao bloqueada (09/11/2026): o lugar tocavel do "pode ser obtido em" pede a navegacao por evento. */
  useEffect(() => {
    const ir = (e: Event) => { const b = (e as CustomEvent<BuildingId>).detail; if (b) { setMailOpen(false); handleMaterialGoTo(b); } };
    window.addEventListener(GO_TO_BUILDING_EVENT, ir);
    return () => window.removeEventListener(GO_TO_BUILDING_EVENT, ir);
  }, [handleMaterialGoTo]);

  /* D-16 (19/10/2026): a moldura de loja trancada no Editar perfil leva ao Mercado > Frames (lojinha de Background, aba Frames).
     O Perfil só pede (evento de `utils/frameShopNav`); a navegação é do App. */
  useEffect(() => {
    const abrir = () => {
      setPendingSheet({ area: 'mercado', lot: 'background', stallKind: 'frames' });
      goTo(areaView('mercado'));
    };
    window.addEventListener(OPEN_FRAME_SHOP_EVENT, abrir);
    return () => window.removeEventListener(OPEN_FRAME_SHOP_EVENT, abrir);
  }, [goTo]);

  /* "Faça um passeio" no menu de Missões leva ao PRÉDIO do Passeio (pedido do dono, 11/10/2026):
     fecha o menu e abre a área com a folha do lote aberta, como o "Ir lá" da Mochila. */
  const [chatFocusAt, setChatFocusAt] = useState(0);
  const irAoPasseio = useCallback(() => {
    setMissionsOpen(null);
    setPendingSheet({ area: 'exploracao', lot: 'passeio' });
    goTo(areaView('exploracao'));
  }, [goTo]);

  /* A linha de missão de prédio (Caderno) leva ao lote com a folha aberta, como o Passeio (dono, 11/10/2026). */
  const irAoPredioDaMissao = useCallback((id: BuildingId) => {
    // #187: `buildingLot` é o único que sabe onde cada prédio mora hoje (Arquivo → Perfil, Amigos → Salão do Clã).
    const dest = buildingLot(id);
    if (!dest) return;
    setMissionsOpen(null);
    setPendingSheet({ area: dest.area, lot: dest.lot, section: dest.section });
    goTo(areaView(dest.area));
  }, [goTo]);

  /* TODA missão com lugar LEVA até ele (dono, 14/10/2026, REGISTRO §62): fecha a folha e abre o prédio no Mapa (ou volta à Home,
     onde se cuida do bicho). Prédio fechado nem chega aqui: o cartão mostra o requisito em vez do Ir. */
  const irAoDestinoDaMissao = useCallback((alvo: BuildingId | 'home' | 'chat' | 'missions:achievements') => {
    if (alvo === 'missions:achievements') { setMissionsOpen('achievements'); return; }
    /* "Conte como você está se sentindo hoje" (11/11/2026): leva à Home e põe o foco no CAMPO DE CONVERSA com o Soulmon. */
    if (alvo === 'chat') { setMissionsOpen(null); if (currentViewRef.current !== 'home') goTo('home'); setChatFocusAt(Date.now()); return; }
    if (alvo === 'home') { setMissionsOpen(null); if (currentViewRef.current !== 'home') goTo('home'); return; }
    irAoPredioDaMissao(alvo);
  }, [goTo, irAoPredioDaMissao]);

  /** §487: sair do jogo aberto pelo Fliperama volta DIRETO à Home. A Home → Jogos foi um `pushState`, então `history.back()` a desfaz (sem passar pelo mapa); sem entrada nossa (recarga), vai à Home pelo estado. */
  /** O próximo `popstate` é a nossa volta do Fliperama: vai à Home, sem a regra de "fechar a camada" nem o grafo (que de uma área leva ao MAPA). */
  const voltaDoFlipperamaRef = useRef(false);
  const voltarAHomeDoJogo = useCallback(() => {
    setArcadeFromHome(false);
    const st = window.history.state as { smView?: string } | null;
    if (st && typeof st.smView === 'string' && st.smView !== 'home') { voltaDoFlipperamaRef.current = true; window.setTimeout(() => { voltaDoFlipperamaRef.current = false; }, 1500); window.history.back(); }
    else setCurrentView('home');
  }, []);
  /** Saiu da área Jogos por outro caminho (sistema voltar, mapa): o próximo jogo não herda o "voltar à Home". */
  useEffect(() => { if (currentView !== 'area:jogos' && arcadeFromHome) setArcadeFromHome(false); }, [currentView, arcadeFromHome]);

  const goBack = useCallback(() => {
    if (viewBack(currentViewRef.current) === null) return;
    const st = window.history.state as { smView?: string } | null;
    // Só delega ao `history` se a entrada atual é NOSSA; senão (recarga no meio
    // do caminho) resolve direto pelo grafo.
    if (st && typeof st.smView === 'string' && st.smView !== 'home') window.history.back();
    else setCurrentView(v => viewBack(v) ?? v);
  }, []);

  useEffect(() => {
    try { window.history.replaceState({ smView: 'home' }, ''); } catch { /* idem */ }
    const onPop = () => {
      // §487: a volta do jogo aberto pelo Fliperama termina na HOME (o grafo levaria ao mapa; a folha do Salão, que reabre ao sair do jogo, seria "fechada" no lugar).
      if (voltaDoFlipperamaRef.current) { voltaDoFlipperamaRef.current = false; setCurrentView('home'); return; }
      /* Camada aberta por cima da tela (folha de lote, minijogo): o voltar a
         fecha e a tela continua — a entrada de history já foi consumida pelo
         navegador, então repõe a mesma para o próximo voltar. */
      if (closeTopBackLayer()) {
        try { window.history.pushState({ smView: currentViewRef.current }, ''); } catch { /* idem */ }
        return;
      }
      const alvo = viewBack(currentViewRef.current);
      if (alvo) setCurrentView(alvo);
    };
    window.addEventListener('popstate', onPop);
    /* Botão voltar do ANDROID (`@capacitor/app`): o MESMO grafo, e na Home
       devolve ao sistema (minimiza). Só registra em plataforma nativa — na
       web/PWA fica o `popstate` acima. Dono: `utils/androidBack.ts`. */
    const offBack = registerAndroidBack(() => currentViewRef.current, goBack);
    return () => {
      window.removeEventListener('popstate', onPop);
      offBack();
    };
  }, [goBack]);

  /* O foco acompanha a troca de tela: sem isto, depois de tocar numa área o
     foco fica num botão que não existe mais e o leitor de tela não anuncia a
     tela nova. Vai para o `<main>` (tabIndex -1), não para o primeiro botão. */
  const primeiraTela = useRef(true);
  useEffect(() => {
    if (primeiraTela.current) { primeiraTela.current = false; return; }
    const main = document.getElementById('conteudo');
    main?.focus({ preventScroll: true });
    if (main) main.scrollTop = 0;
  }, [currentView]);

  // 🌀 Glitchtama — guaranteed reward for clearing all 5 dungeon floors.
  // Also counts a completed run for the missions.
  const handleGlitchtama = useCallback(({ runReward, drop }: { runReward: boolean; drop: boolean }) => {
    // A conta (Vínculo pelo teto diário suave de `bond.ts`, `dungeonRunsCompleted` e os fragmentos da run com o Comércio) é de
    // `utils/dungeonRewards.ts`; o 🌀 raro (1%/marco, 1/semana no save) é de `utils/glitchtamaDrop.ts` — as MESMAS que a descida
    // que continua sozinha usa. O teto semanal é reconferido DENTRO do updater (`aplicarDropDoMarco`).
    setGameState(prev => {
      const agora = new Date();
      const comRun = runReward ? applyMilestoneItem(prev, agora) : prev;
      return drop ? aplicarDropDoMarco(comRun, agora) : comRun;
    });
  }, []);

  // beta3 A4: a missão "completar 2 runs" conta a DESCIDA que terminou com ≥1 camada limpa (antes só contava ao bater o marco da camada 5,
  // então descidas curtas por falta de energia nunca contavam).
  const handleDungeonRunEnd = useCallback(() => { contarMissao('dungeon-runs'); }, [contarMissao]);

  /* 🔗 #59b — 🧱 ANDAR LIMPO DA MASMORRA. Um dos 6 `BondEvent` mudos que a
     QA rodada 2 (§2.4) mediu: a tabela do §55 declarava `dungeonFloor` e
     `grep -rn "kind: 'dungeonFloor'" src` não achava emissor nenhum. */
  const handleDungeonFloorCleared = useCallback(() => {
    setGameState(prev => applyFloorCleared(prev, new Date()));
    contarDiaria('masmorra');
  }, [contarDiaria]);

  // 🏅 Mission counters
  const handleDungeonEnemyDefeated = useCallback((enemyKey?: string) => {
    // WP4.6 — o BESTIÁRIO + o contador de abates (`applyEnemyDefeated`, dono: `utils/dungeonKill.ts`).
    // `dungeonKill` (elenco de inimigos, ~28 KB) vem por import() — fora do chunk de entrada; o updater segue funcional e puro.
    void import('./utils/dungeonKill').then(m => setGameState(prev => m.applyEnemyDefeated(prev, enemyKey)));
  }, []);

  // Dex de elementos (27/10/2026): vitória sobre inimigo identificado (Combina 3, Arena, Torneio). Idempotente; fora do updater não há efeito colateral.
  const handleElementsDefeated = useCallback((ids: readonly string[], drops?: readonly EssenceDrop[]) => {
    // + Essências (28/10/2026, REGISTRO §183): o drop do PRÓPRIO elemento, pelo estágio; sem teto na luta ativa.
    setGameState(prev => applyEssences(applyElementsDefeated(prev, ids), drops ?? []));
    // só liga o portão se a luta trouxe elemento que o dex ainda não tinha (senão a bandeira ficaria presa e seguraria um aviso de outra origem)
    if (elementosNovos(ids, elemVistosRef.current ?? new Set<string>()).length > 0) setElemEsperaSaida(true);
  }, []);

  // M10 — inimigo VISTO fora da masmorra (Elemental Fusion): só o bestiário, sem abate (missão "kills" é da masmorra).
  const handleBestiarySeen = useCallback((enemyKey: string) => {
    setGameState(prev => applyBestiarySeen(prev, enemyKey));
  }, []);
  /** §213: viu um desgarrado de JOGADOR no mundo — entra na Biblioteca (aba Desgarrado), idempotente. */
  const handleStrayPlayerSeen = useCallback((s: StrayPlayer) => {
    setGameState(prev => recordStrayPlayerSeen(prev, s, playerDayIso(new Date(), prev.playerDayTz)));
  }, []);
  /** Aviso NEW (01/11/2026): a Biblioteca abriu → tudo o que existe conta como visto (idempotente). */
  // §213 (emenda): masmorras, Combina 3 e Arena avisam o "visto" por este receptor (`utils/strayPlayerEncounter.ts`).
  useEffect(() => setStrayPlayerSeenHandler(handleStrayPlayerSeen), [handleStrayPlayerSeen]);
  const handleLibraryOpened = useCallback(() => { setGameState(prev => ackLibrary(prev)); }, []);
  // Um aviso discreto quando algo entra na Biblioteca (1 ou várias entradas = o MESMO aviso). Regra em `utils/libraryNew.ts`.
  useLibraryNewNotice(libraryNewCount(gameState));

  /* 🫧 CONVITE AO REFÚGIO — a regra inteira é de `utils/refugio/convite.ts`;
     aqui só se grava o estado e se navega. Nada paga, nada conta. */
  const handleRefugeShown = useCallback(() => {
    setGameState(prev => {
      const next = markRefugeShown(prev.refugeInvite, playerDayIso(new Date(), prev.playerDayTz));
      return next === prev.refugeInvite ? prev : { ...prev, refugeInvite: next };
    });
  }, [setGameState]);
  const handleRefugeDismiss = useCallback(() => {
    setGameState(prev => ({ ...prev, refugeInvite: dismissRefugeInvite(prev.refugeInvite, playerDayIso(new Date(), prev.playerDayTz)) }));
  }, [setGameState]);
  const handleRefugeAccept = useCallback(() => {
    setGameState(prev => ({ ...prev, refugeInvite: acceptRefugeInvite(prev.refugeInvite, playerDayIso(new Date(), prev.playerDayTz)) }));
    // o Refúgio mora na Forja (`forja.refugio`; #187): o convite leva ao prédio dele, com a folha aberta (não à área Jogos)
    setPendingSheet({ area: 'forja', lot: 'refugio' });
  }, [setGameState]);
  const handleRefugeLaunchConsumed = useCallback(() => setRefugeLaunch(false), []);

  const handleDinoScore = useCallback((score: number) => {
    setGameState(prev => (score > (prev.dinoBest ?? 0) ? { ...prev, dinoBest: score } : prev));
  }, []);

  // Mission progress — derived from GameState counters. Dino's best also reads
  // the pre-existing localStorage record so old feats keep counting.
  const missionState = {
    evolutionStage: gameState.evolutionStage,
    unlockedEvolutions: gameState.unlockedEvolutions,
    dungeonKills: gameState.dungeonKills ?? 0,
    dungeonRunsCompleted: gameState.dungeonRunsCompleted ?? 0,
    dinoBest: Math.max(gameState.dinoBest ?? 0, readNumber(STORAGE_KEYS.DINO_BEST, 0)),
    totalPerfectDays: gameState.totalPerfectDays ?? 0,
    // #41/#60 (22/09/2026): a MISSÃO segue contando o 🌀; a CONQUISTA não.
    // `?? totalPerfectDays` para save anterior à decisão não andar para trás.
    missionPerfectDays: gameState.missionPerfectDays ?? gameState.totalPerfectDays ?? 0,
    feats: gameState.feats,
  };
  const missionProgress = getMissionProgress(missionState);

  /* RESGATE DE CONQUISTA (dono, 14/10/2026, REGISTRO §56): resgatar LIBERA a compra no Mercado, nunca concede o item. Idempotente
     (já resgatada devolve `prev`). MIGRAÇÃO: save sem o campo marca como já resgatadas as conquistas já cumpridas — quem já tinha
     item liberado não precisa fazer nada nem perde acesso; as que cumprir depois pedem o Resgatar. */
  /** Mostra o GANHO de um resgate (pedido do dono, 30/10/2026; mesma linha única do 29/10): toast com `RewardPreview mode="after"`. Fora de updater (footgun 6). */
  const mostrarGanho = useCallback((titulo: string, items: PreviewItem[]) => {
    if (items.length === 0) { toast(titulo); return; }
    // `RewardPreview` vem por import() (fora da entrada); o toast sai assim que ele chega (milissegundos, o chunk é pequeno).
    void import('./components/ui/RewardPreview').then(({ RewardPreview }) => toast(<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{titulo}<RewardPreview items={items} mode="after" language={language} size={14} /></span>));
  }, [language]);
  /** O material pago por um resgate de missão (nome/emoji da tabela lazy do prédio); `qty` 0 (estoque no teto) não mostra nada. */
  const anunciarMaterial = useCallback((titulo: string, material: string | null, qty: number) => {
    if (!material || qty <= 0) { toast(titulo); return; }
    void import('./utils/buildingQuestsCopy').then(({ MATERIALS }) => {
      const m = MATERIALS.find(x => x.id === material);
      mostrarGanho(titulo, m ? [{ kind: 'custom', emoji: m.icon, label: language === 'pt-BR' ? m.namePt : m.nameEn, amount: qty }] : []);
    });
  }, [mostrarGanho, language]);
  const resgatarConquista = useCallback((id: string) => {
    if (!isMissionComplete(id, missionProgress)) return;
    if (!(gameStateRef.current.missionsClaimed ?? []).includes(id)) {
      const cur = gameStateRef.current;
      const { paid } = claimMission(cur, playerDayKey(new Date(), cur.playerDayTz), id);
      anunciarMaterial(tx('Conquista resgatada: já dá para comprar o item no Mercado.', 'Achievement claimed: you can now buy the item at the Market.'), paid, 1);
    }
    setGameState(prev => {
      if ((prev.missionsClaimed ?? []).includes(id)) return prev;
      const resgatou = bumpDailyIn(claimMission(prev, playerDayKey(new Date(), prev.playerDayTz), id).state, 'conquista'); // 12/11/2026: missão da Medra
      return countWeeklyMission(resgatou, 'claim-achievement', new Date()); // semanal da Medra (22/11/2026)
    });
  }, [missionProgress, setGameState, language, anunciarMaterial]);
  /* COSMÉTICOS DE NÍVEL 3 (S45): a decoração da conquista entra em `ownedFurniture` (idempotente; quem já estava no nível recebe agora). */
  const decorPendente = conquistaDecorPendente(gameState).join(',');
  useEffect(() => {
    if (!decorPendente) return;
    setGameState(prev => conceder(prev));
    toast(tx('Nova recompensa de conquista!', 'New achievement reward!'));
  }, [decorPendente]); // eslint-disable-line react-hooks/exhaustive-deps
  /* CONQUISTAS (30/10/2026): o prêmio em Bits sai UMA vez por conquista (`conquistasPagas`); save sem o campo é semeado com as já abertas
     (sem Bits retroativos). Os Pontos de Conquista são derivados — aqui só se MOSTRA o ganho. */
  const conquistasChave = [...unlockedAchievements(gameState), ...unlockedLevelKeys(gameState)].join(',');
  useEffect(() => {
    const r = acertarConquistas(gameStateRef.current);
    if (!r.muda) return;
    setGameState(prev => {
      const x = acertarConquistas(prev);
      return x.muda ? { ...prev, ...x.pagas, gamePoints: (prev.gamePoints ?? 0) + x.bits } : prev;
    });
    if (r.newly.length > 0) {
      const pts = achievementPointsTotal(r.newly);
      const rotulo = ACHIEVEMENT_LABELS[achievementOfKey(r.newly[0])];
      const nivel = r.newly[0].split('@')[1];
      const sufixo = nivel ? ` (${tx('Nível', 'Level')} ${nivel})` : '';
      const nome = r.newly.length === 1 ? (language === 'pt-BR' ? rotulo.pt : txEn(rotulo.en)) + sufixo : String(r.newly.length);
      mostrarGanho(`${tx('Conquista', 'Achievement')}: ${nome}`, [
        { kind: 'custom', emoji: '🏆', label: tx('Pontos de Conquista', 'Achievement Points'), amount: pts },
        { kind: 'bits', amount: r.bits },
      ]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conquistasChave, gameState.conquistasPagas === undefined, gameState.conquistasNiveisPagas === undefined, gameState.conquistasExtrasPagas === undefined]);
  useEffect(() => {
    if (gameState.missionsClaimed !== undefined) return;
    const feitas = completedMissionIds(missionProgress);
    setGameState(prev => (prev.missionsClaimed !== undefined ? prev : { ...prev, missionsClaimed: feitas }));
  }, [gameState.missionsClaimed, missionProgress, setGameState]);

  /**
   * O buff de brincar já foi gasto NESTA sessão de minijogo?
   *
   * Existe porque uma run de Masmorra credita Bits VÁRIAS vezes (por inimigo e
   * por andar) dentro do mesmo tick de render: sem esta trava, `gameState`
   * ainda traria o buff nas chamadas seguintes e o +20% seria aplicado de novo
   * a cada inimigo. Volta a `false` quando uma brincadeira nova concede o buff.
   */
  const playBuffSpentRef = useRef(false);

  // 🪙 Bits — minigame currency; accumulates in GameState (cloud-synced), spent in the shop.
  // O buff de BRINCAR (utils/petNeeds.ts) é consumido AQUI, que é o funil único
  // por onde passam os Bits de Dino, PPT e Masmorra. `minigameMultiplier` é
  // sempre ≥ 1 por construção — este caminho não tem como reduzir ganho.
  /** Bits de minijogo já creditados hoje que o `gameState` ainda não mostra (créditos do mesmo lote de render). */
  const bitsPendentesRef = useRef<{ day: string; earned: number }>({ day: '', earned: 0 });
  /** O mesmo, por categoria (§456). */
  const catPendentesRef = useRef<{ day: string; earned: Partial<Record<BitsCategory, number>> }>({ day: '', earned: {} });
  /** Devolve os Bits REALMENTE creditados (pelo mesmo `minigameBitsGranted` do `creditMinigameBits`), para a tela de resultado
   *  mostrar o que entrou, e não o que o jogo pediu: teto gasto = 0, teto atingido no meio = parcial. */
  const handleEarnGamePoints = useCallback((pts: number, extraCap = 0, category: BitsCategory = 'minigames'): number => {
    if (pts <= 0) return 0;
    const mult = playBuffSpentRef.current ? 1 : minigameMultiplier(gameState, new Date());
    const total = mult > 1 ? Math.round(pts * mult) : pts;
    setGameState(prev => {
      // Gasta o buff junto do crédito: assim ele nunca sobrevive ao minijogo
      // que ele bonificou. `consumeBuff` mantém `playLog.date` (1×/dia segue
      // de pé). O spread vem ANTES do `gamePoints` — invertido, o estado
      // devolvido por `consumeBuff` sobrescreveria os Bits recém-creditados.
      const base = mult > 1 ? consumeBuff(prev) : prev;
      /* 💠 #61/#63 — o TETO DE BITS DE MINIJOGO do dia
         (`MINIGAME_BITS_PER_DAY`, `utils/currencies.ts`, onde está escrito por
         que ele é em Bits/dia e não em runs/dia). Este handler é o funil ÚNICO
         de Dino, PPT e Masmorra, então uma linha aqui cobre os três. A regra é
         pura e mora no updater junto do crédito: a masmorra credita várias
         vezes por run no mesmo lote do React, e um teto lido de fora passaria
         duas vezes (família de bug do X-6). Bater o teto não tira nada e não
         interrompe minijogo nenhum — os Bits só param de somar. */
      return creditMinigameBits(base, total, playerDayKey(new Date(), prev.playerDayTz), extraCap, category); // `extraCap`: só a Fenda/Arena passam (Agulha de bússola, §393)
    });
    const dia = playerDayKey(new Date(), gameStateRef.current.playerDayTz);
    const pend = bitsPendentesRef.current;
    const ja = Math.max(minigameBitsToday(gameStateRef.current, dia), pend.day === dia ? pend.earned : 0);
    // §456: além do teto geral, o teto da CATEGORIA (75). `catJa` lê do save e do que o mesmo lote de render já creditou.
    const catPend = catPendentesRef.current;
    const catJa = Math.max(minigameBitsCategoryToday(gameStateRef.current, dia, category), catPend.day === dia ? catPend.earned[category] ?? 0 : 0);
    const creditado = minigameBitsGrantedIn(ja, catJa, total, extraCap);
    bitsPendentesRef.current = { day: dia, earned: ja + creditado };
    catPendentesRef.current = { day: dia, earned: { ...(catPend.day === dia ? catPend.earned : {}), [category]: catJa + creditado } };
    if (mult > 1) {
      // Fora do updater (footgun 6): no StrictMode ele roda 2×.
      playBuffSpentRef.current = true;
      toast(<>{tx('🎈 A brincadeira rendeu: ', '🎈 Playtime paid off: ')}<BitsAmount value={total - pts} sign="+" size={14} />{tx(' extras!', ' bonus!')}</>);
    }
    // O bônus da brincadeira aparece no toast; a tela de resultado mostra a base, limitada ao que entrou.
    return Math.min(pts, creditado);
  }, [gameState, language, setGameState]);

  /**
   * BRINCAR — oferta, nunca obrigação (a regra inteira é de `utils/petNeeds.ts`).
   *
   * A recusa (`refused`) é uma frase carinhosa do pet, JAMAIS um erro vermelho:
   * "já brincamos hoje" e "falta energia" não são falhas do usuário, são a
   * oferta não estar de pé agora. Quem não brincou não perdeu nada — brincar
   * não entra em dia perfeito, HP nem evolução.
   */
  const handlePlay = useCallback(() => {
    if (guardWake('play')) return;
    const now = new Date();
    // Dia do JOGADOR: `playLog` mora no save e tem teto de 1×/dia. Com
    // `dayKeyOf` (o dia do APARELHO) o mesmo instante rendia dois nomes de dia
    // em fusos diferentes, e a segunda leitura reabria a oferta — teto furado em
    // ponto de atributo e num segundo multiplicador de Bits. Ver
    // `utils/petNeeds.fuso.test.ts`.
    const todayKey = playerDayKey(now, gameState.playerDayTz);
    const preview = play(gameState, todayKey, now);
    if (preview.refused) {
      /* Os dois toasts 🎈 SAÍRAM (canvas Home, E7): recusa de cuidado é fala
         do pet, nunca aviso do sistema. Quem recusa é o deck do
         `CompanionHUD` — "já brincou" é célula inerte, "sem energia" é a
         criatura falando no balão. Aqui só se garante que a regra não fura. */
      return;
    }
    contarMissao('play-days');
    setGameState(prev => play(prev, todayKey, now).state);
    playFeed();
    playBuffSpentRef.current = false; // buff novo, pronto para o próximo minijogo
    setMessageTrigger(prev => prev + 1);
  }, [gameState, language, setGameState, guardWake]);

  /* A 5ª célula do deck, memoizada: `CompanionHUD` é `memo()` e um objeto
     novo por render anularia o memo (footgun 5). A MESMA régua do
     `handlePlay`: o que a UI oferece e o que o clique aceita têm de ser o
     mesmo dia do jogador. */
  const playDeck = useMemo(() => {
    const agoraPlay = new Date();
    const chave = playerDayKey(agoraPlay, gameState.playerDayTz);
    return {
      available: jaConcluiuAlgo,
      canPlay: canPlay(petNeedsView, chave),
      playedToday: playedToday(petNeedsView, chave),
      onPlay: handlePlay,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jaConcluiuAlgo, gameState.energyPoints, gameState.playLog, gameState.playerDayTz, handlePlay]);

  // 🛒 Shop purchase — charges points and applies the item's effect. Items can
  // be locked behind a mission (utils/shop.ts `unlock`).
  /**
   * §386 (A2): o opId de um pacote de Bits só fecha DEPOIS de os Bits estarem no estado e no save local. O crédito entra pelo
   * `setGameState`; o `confirmar` vai para esta fila e roda num efeito pós-commit, adiado com `setTimeout(0)` para depois também
   * do efeito do `GameStateProvider` que grava o save (o pai roda os efeitos depois do filho). App morto antes disso = o pendente
   * fica e a próxima abertura recupera pelo replay. Nada de efeito colateral dentro do updater (footgun 6).
   */
  const bitsParaConfirmar = useRef<(() => void)[]>([]);
  const [bitsConfirmTick, setBitsConfirmTick] = useState(0);
  useEffect(() => {
    if (!bitsParaConfirmar.current.length) return;
    const fila = bitsParaConfirmar.current.splice(0);
    setTimeout(() => { for (const confirmar of fila) confirmar(); }, 0);
  }, [bitsConfirmTick]);
  const creditarBitsDePacote = useCallback((bits: number, ent: Entitlement | undefined, confirmar: () => void) => {
    setGameState(prev => ({
      ...noteCreditBits(prev, bits, playerDayKey(new Date(), prev.playerDayTz)),
      ...(ent ? { credits: ent.credits, accountTier: ent.tier } : {}),
    }));
    bitsParaConfirmar.current.push(confirmar);
    setBitsConfirmTick(t => t + 1);
  }, [setGameState]);

  /**
   * §386 (A1): reenvia com `replayOnly` os pacotes de Bits PENDENTES desta conta (a rede caiu depois do débito). Roda uma vez no
   * boot com conta e ao abrir o Cambista; `recoverPendingBitsBuys` não deixa o mesmo pendente render duas vezes.
   */
  const recuperarBitsPendentes = useCallback(() => {
    const cur = gameStateRef.current;
    if (!saveId || isDemoMode(cur)) return;
    void recoverPendingBitsBuys(cur.playerDayTz).then(achados => {
      if (!achados.length) return;
      for (const a of achados) creditarBitsDePacote(a.bits, a.ent, a.confirmar);
      const total = achados.reduce((n, a) => n + a.bits, 0);
      toast(<>{tx('Compra recuperada: ', 'Purchase recovered: ')}<BitsAmount value={total} sign="+" size={14} /></>);
    });
  }, [saveId, creditarBitsDePacote, language]);
  // Muda com a conta (e com o idioma do aviso): repetir é seguro, `recoverPendingBitsBuys` só reenvia o que segue pendente.
  useEffect(() => { recuperarBitsPendentes(); }, [recuperarBitsPendentes]);

  /**
   * PACOTES DE BITS do Cambista (§373): o SERVIDOR decide o pacote, debita os Créditos e conta o teto de 1.000 Bits/dia
   * (`functions/api/_bitsPacks.js`). Os Bits só entram DEPOIS da confirmação, e entram os que a resposta trouxe (nunca o número
   * local). A troca inversa não existe — ver utils/currencies.ts.
   */
  const handleExchangeCredits = useCallback(async (packId: string): Promise<BitsExchangeOutcome | false> => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (!bitsPackById(packId)) return { ok: false, reason: 'unknown-pack' };
    const r = await buyBitsPack(packId, undefined, gameState.playerDayTz);
    // §386 (A4b): UMA mensagem por resultado, e quem a diz é a tela do Cambista (`CreditExchange`); aqui não há toast.
    if (!r.ok) return { ok: false, reason: r.reason, ...(r.leftToday !== undefined ? { leftToday: r.leftToday } : {}) };
    creditarBitsDePacote(r.bits, r.ent, r.confirmar);
    return { ok: true, bits: r.bits };
  }, [gameState, refuseDemo, creditarBitsDePacote]);

  /** CAMBISTA (§205): essência por Créditos. O servidor confere elemento, trancado, teto e saldo e cobra; só então a essência entra. */
  const handleBuyEssence = useCallback(async (element: string, qty: number): Promise<boolean> => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    const r = await buyEssence(element, qty);
    if (!r.ok) {
      playErro();
      toast(r.reason === 'insufficient'
        ? tx('Diamantes insuficientes.', 'Not enough diamonds.')
        : tx('A compra não foi concluída. Tente de novo.', 'The purchase did not go through. Try again.'));
      return false;
    }
    playCompra();
    setGameState(prev => ({ ...applyEssences(prev, [{ id: r.element, qty: r.qty }]), ...(r.ent ? { credits: r.ent.credits, accountTier: r.ent.tier } : {}) }));
    return true;
  }, [language, setGameState, gameState, refuseDemo]);

  /** FRASCO DE ALMA (30/11/2026): o servidor cobra; o frasco só entra quando ele confirma. */
  const comprandoFrascoRef = useRef(false); // duas chamadas juntas reusariam o opId: 1 débito, 2 frascos
  const handleBuyFlask = useCallback(async () => {
    if (isDemoMode(gameState)) { refuseDemo(); return; }
    if (comprandoFrascoRef.current) return;
    comprandoFrascoRef.current = true;
    const r = await buyFlask().finally(() => { comprandoFrascoRef.current = false; });
    if (!r.ok) {
      playErro();
      toast(r.reason === 'insufficient'
        ? tx('Diamantes insuficientes.', 'Not enough diamonds.')
        : tx('A compra não foi concluída. Tente de novo.', 'The purchase did not go through. Try again.'));
      return;
    }
    playCompra();
    setGameState(prev => ({
      ...prev, foodInventory: { ...prev.foodInventory, [FLASK_KEY]: (prev.foodInventory[FLASK_KEY] ?? 0) + r.qty },
      ...(r.ent ? { credits: r.ent.credits, accountTier: r.ent.tier } : {}),
    }));
  }, [language, setGameState, gameState, refuseDemo]);
  /** Frascos por Pontos de Conquista e pelo mês da assinatura (20/12/2026): o servidor diz quais; cada marca entra uma vez. */
  const handleClaimFrascos = useCallback(async () => {
    if (isDemoMode(gameState)) { refuseDemo(); return; }
    const r = await claimFrascos();
    if (!r.ok) { toast(tx('Não deu para receber agora. Tente de novo.', 'Could not claim right now. Try again.')); return; }
    const antes = gameStateRef.current;
    const n = (aplicarFrascos(antes, r.novos).foodInventory[FLASK_KEY] ?? 0) - (antes.foodInventory[FLASK_KEY] ?? 0);
    setGameState(prev => aplicarFrascos(prev, r.novos, r.entregues));
    if (n > 0) toast(tx('Frascos de Alma recebidos: {n}.', 'Soul Flasks claimed: {n}.').replace('{n}', String(n)));
    else toast(tx('Seu progresso ainda está sincronizando. Tente de novo em um minuto.', 'Your progress is still syncing. Try again in a minute.'));
  }, [language, setGameState, gameState, refuseDemo]); // eslint-disable-line react-hooks/exhaustive-deps
  useFlaskNotice(pontosDaConta(gameState), gameState.grants, !!hasCompletedOnboarding && !demo && !isDemoMode(gameState), handleClaimFrascos);
  /** 1º toque em "Criar poção": a Vesca se apresenta e os frascos são pedidos JÁ (fechar o modal não perde o presente). Falha = próximo toque. */
  const [vescaFrascos, setVescaFrascos] = useState<FlaskIntroStatus | null>(null);
  const handleOpenPotion = useCallback(() => {
    if (isDemoMode(gameState) || gameState.grants?.[FLASK_GIFT_GRANT]) return;
    setVescaFrascos('pending');
    void claimFlaskGift().then(r => {
      const status: FlaskIntroStatus = r.ok === true ? 'given' : r.reason === 'already' ? 'already' : 'failed';
      if (status !== 'failed') setGameState(prev => applyFlaskGift(prev, r.ok));
      setVescaFrascos(prev => prev && status); // fechado antes da resposta: não reabre
      if (status === 'given') toast(language === 'pt-BR' ? `Vesca: ${FLASK_GIFT} Frascos de Alma de presente.` : `Vesca: ${FLASK_GIFT} Soul Flasks as a gift.`);
    });
  }, [gameState, language, setGameState]);

  /** EXCHANGER (24/11/2026): Recuperar energia (+5) e Recuperar vida (+1 coração) por Créditos. O servidor cobra, confere o teto SEMANAL
   *  (1 de cada) e deduplica; cheio é checado AQUI antes de chamar. O efeito só entra quando o servidor confirma. */
  const handleBuyRecovery = useCallback(async (kind: 'energy' | 'life'): Promise<{ ok: boolean; reason?: string }> => {
    if (isDemoMode(gameState)) { refuseDemo(); return { ok: false, reason: 'demo' }; }
    const gs = gameStateRef.current;
    const cheio = kind === 'energy' ? gs.energyPoints >= getMaxEnergyForStage(gs.evolutionStage) : gs.healthPoints >= gs.maxHealthPoints;
    if (cheio) { playErro(); return { ok: false, reason: 'full' }; }
    const r = await buyRecovery(kind);
    if (!r.ok) { playErro(); return { ok: false, reason: r.reason }; }
    playCompra();
    setGameState(prev => {
      const base = { ...prev, ...(r.ent ? { credits: r.ent.credits, accountTier: r.ent.tier } : {}) };
      if (kind === 'energy') {
        const e = setEnergy(prev, Date.now(), (cur, max) => Math.min(max, cur + r.restores));
        return { ...base, energyPoints: e.energyPoints, energyClock: e.energyClock };
      }
      return { ...base, healthPoints: Math.min(prev.maxHealthPoints, prev.healthPoints + r.restores) };
    });
    return { ok: true };
  }, [gameState, setGameState, refuseDemo]);

  /* CRÉDITOS DO DRIVE (S45): degrau aberto no dex pede o pagamento ao servidor (ele lê o save gravado e decide; repetir é seguro).
     `not-unlocked` = o save ainda não chegou à nuvem: tenta de novo adiante, no máximo 3 vezes por chave e por sessão. */
  const driveTentativasRef = useRef<Record<string, number>>({});
  const driveChaves = driveChavesPagaveis(gameState.defeatedElements).join(',');
  useEffect(() => {
    if (!driveChaves || demo || !hasCompletedOnboarding) return;
    let off = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const pedir = (key: string) => {
      if (driveTentativasRef.current[key] === -1 || (driveTentativasRef.current[key] ?? 0) >= 3) return;
      driveTentativasRef.current[key] = (driveTentativasRef.current[key] ?? 0) + 1;
      void claimConquistaCreditos(key).then(r => {
        if (off) return;
        if (!r.ok) { if (r.reason === 'not-unlocked') timers.push(setTimeout(() => pedir(key), 45_000)); return; }
        driveTentativasRef.current[key] = -1; // pago (ou já pago): não pede de novo nesta sessão
        if (r.ent) setGameState(prev => ({ ...prev, credits: r.ent!.credits, accountTier: r.ent!.tier }));
        if (r.granted) toast(language === 'pt-BR' ? `Conquista do Drive: +${r.amount} Diamantes.` : `Drive achievement: +${r.amount} Diamonds.`);
      });
    };
    for (const key of driveChaves.split(',')) pedir(key);
    return () => { off = true; timers.forEach(clearTimeout); };
  }, [driveChaves, demo, hasCompletedOnboarding]); // eslint-disable-line react-hooks/exhaustive-deps

  /* CUIDADO (D-101, `utils/cuidado.ts`): ao registrar o humor e ao abrir o app no dia, se os 5 últimos registros são o pior humor.
     No máximo 1 modal por dia (`cuidado.dia` gravado ao abrir). */
  // Nuvem com mais progresso que o aparelho (409 `regression`): só aí a tela de restaurar baixa e monta.
  const [regressaoNaNuvem, setRegressaoNaNuvem] = useState(regressaoPendente);
  useEffect(() => {
    const abrir = () => setRegressaoNaNuvem(true);
    if (regressaoPendente()) abrir();
    window.addEventListener(CLOUD_REGRESSION_EVENT, abrir);
    return () => window.removeEventListener(CLOUD_REGRESSION_EVENT, abrir);
  }, []);
  const [cuidadoModal, setCuidadoModal] = useState<null | 'pergunta' | 'orgulho'>(null);
  useEffect(() => {
    if (cuidadoModal || demo || !hasCompletedOnboarding) return;
    const hoje = playerDayKey(new Date(), gameState.playerDayTz);
    if (!deveAbrirCuidado(gameState.cuidado, gameState.moodLog, hoje, Date.now())) return;
    setGameState(prev => ({ ...prev, cuidado: marcarCuidadoVisto(prev.cuidado, hoje) }));
    setCuidadoModal('pergunta');
  }, [gameState.moodLog, gameState.cuidado, gameState.playerDayTz, cuidadoModal, demo, hasCompletedOnboarding]); // eslint-disable-line react-hooks/exhaustive-deps
  const specialDesfazerRef = useRef<{ name: string; cuidado: GameState['cuidado'] } | null>(null);
  const handleToggleSpecial = useCallback((id: string) => {
    const { task } = concluirSpecial(gameState.cuidado, id as CuidadoKind);
    if (!task) return;
    specialDesfazerRef.current = { name: cuidadoNome(task.k), cuidado: gameState.cuidado };
    setGameState(prev => ({ ...prev, cuidado: concluirSpecial(prev.cuidado, id as CuidadoKind).state }));
    setCuidadoModal('orgulho');
  }, [gameState.cuidado]);
  /* Desfazer da Special: o mesmo toast de 5 s das tarefas comuns (#57), aberto quando a fala de orgulho fecha (antes ela cobriria o toast). */
  const fecharCuidadoModal = () => {
    const d = specialDesfazerRef.current;
    specialDesfazerRef.current = null;
    if (d) setDoneTag({ id: Date.now(), name: d.name, snapshot: { ...snapshotCompletion(gameState), cuidado: d.cuidado }, xp0: gameState.totalXP ?? 0, bits0: gameState.gamePoints ?? 0, frag0: fragmentosHojeRef.current, gain: null });
    setCuidadoModal(null);
  }; // eslint-disable-line react-hooks/exhaustive-deps

  // Assinatura cosmética (D10): a vigência fica numa store fora do GameState e SÓ abre a vitrine da assinatura.
  const subscription = useSubscriptionStatus();
  /* Pacote mensal da assinatura: o servidor dá o número do período; o save marca o que já recebeu. */
  useEffect(() => {
    if (!subscription.active || !hasCompletedOnboarding || demo) return;
    void claimMemberPack().then(r => {
      if (!r.ok || gameStateRef.current.grants?.[memberPackGrant(r.n)]) return;
      setGameState(prev => applyMemberPack(prev, r.n));
      toast(tx('🌟 Pacote do mês da assinatura entregue em Arquivos.', '🌟 Your monthly membership pack is in Files.'));
    });
  }, [subscription.active, hasCompletedOnboarding, demo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Reabertura do app / reinstalação / aviso perdido: reconcilia com a Play e o servidor (silencioso).
    if (!saveId || demo) return; // demo não tem conta: o token da Play não sai do aparelho
    let off = false;
    // sem o módulo (offline), não mexe na assinatura já conhecida
    void cobranca().then(m => m?.reconcileSubscription(MEMBER_SKUS).then(ent => { if (!off) setSubscriptionFromEntitlement(ent); }));
    return () => { off = true; };
  }, [saveId, demo]);

  /** Resgate (de graça) de um item da assinatura. Nunca gasta moeda; posse permanente depois (utils/subscriptionShop.ts). */
  const handleClaimSubscription = useCallback((itemId: string): boolean => {
    const item = ALL_SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return false;
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (!isShopItemUnlocked(item, missionProgress, subscription.active, gameState.missionsClaimed)) return false;
    if (applySubscriptionClaim(gameState, item, subscription.active).refused) return false;
    setGameState(prev => applySubscriptionClaim(prev, item, subscription.active).state);
    return true;
  }, [gameState, missionProgress, subscription.active, refuseDemo]);

  const handleShopBuy = useCallback((itemId: string): boolean => {
    const item = ALL_SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return false;
    // DEMO LOCAL: a loja é só de vitrine — comprar com Bits fica desligado, sem culpa.
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (!isShopItemUnlocked(item, missionProgress, false, gameState.missionsClaimed)) return false;
    // A recusa lida AQUI decide o retorno do botão e o som — efeito colateral
    // não entra em updater (footgun 6). Ela NÃO é mais a única: `applyShopBuy`
    // reconfere sobre o `prev` (utils/shopBuy.ts). Enquanto era só esta, dois
    // cliques no mesmo lote com saldo exatamente igual ao preço passavam os
    // dois — saldo negativo, e o cenário entrando duas vezes na lista de posse.
    if (shopBuyRefusal(gameState, shopItemPriced(gameState, item))) { playErro(); return false; }
    playCompra();

    // Missão da Lamela (diária, 12/11/2026, REGISTRO §314): comprar no Mercado (recusa devolve o MESMO `prev`).
    // Lasca e Panora (16/11/2026) são SEMANAIS e contam por tipo: decoração (`furniture`) e cenário (`bg`).
    setGameState(prev => { const r = applyShopBuy(prev, shopItemPriced(prev, item)); if (r.refused) return prev;
      const comprou = bumpDailyIn(r.state, 'compra');
      if (item.kind === 'furniture') return countWeeklyMission(comprou, 'buy-decor', new Date());
      if (item.kind === 'bg') return countWeeklyMission(comprou, 'buy-backdrop', new Date());
      return countWeeklyMission(comprou, 'buy-item', new Date()); // Lamela (22/11/2026): o resto do Mercado de Itens
    });
    // C-3 (run `som-01`): comprar deixa de soar como COMER. Era o mesmo som
    // para o unico evento do app que gasta moeda, e o gasto e irreversivel —
    // quem nao olha a tela nao tinha como distinguir os dois. Categoria
    // "transacao" ainda nao tem som proprio; ate ter, o canal e o visual:
    // `setGameState` roda ANTES daqui e saldo/posse ja aparecem no proximo
    // render (R-33).
    return true;
    // `gameState` inteiro: a recusa externa lê saldo em DUAS moedas e as duas
    // listas de posse, e `gameState.emblems` estava faltando na lista antiga —
    // a compra em Emblemas decidia sobre um saldo velho.
  }, [gameState, missionProgress, refuseDemo]);

  /** FEIRA DE VERDADE: o servidor já conferiu a oferta e o limite de 1; aqui só se debita o PREÇO DA OFERTA pelo caminho de sempre (`applyShopBuy`, Bit pago primeiro, recusa reconferida sobre o `prev`). */
  const handleFeiraLojaBuy = useCallback((offer: FeiraLojaItem): boolean => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (applyFeiraLojaBuy(gameState, offer).refused) { playErro(); return false; }
    playCompra();
    setGameState(prev => applyFeiraLojaBuy(prev, offer).state);
    return true;
  }, [gameState, refuseDemo, setGameState]);

  /** FEIRA DE VERDADE (Hexsmith): o servidor cobrou o preço da oferta (sem ingredientes) e entregou o item; o save local o acompanha. */
  const handleFeiraHexBought = useCallback((itemId: string, price: number, paid: boolean) => {
    playCompra();
    setGameState(prev => applyServerFeiraHex(prev, itemId, price, paid));
  }, [setGameState]);

  /** Compra de MOLDURA com Bits, UM handler só (C3 Mercado + B3 Perfil/Torneio): mesma disciplina de `handleShopBuy`
   *  (recusa reconferida sobre o `prev`, em `utils/frameBuy.ts`). `equipar` (Perfil/Torneio, B3) já veste a moldura comprada;
   *  o Mercado só entrega a posse. Devolve se a compra passou. */
  const handleFrameBuy = useCallback((frameId: string, equipar = false): boolean => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (frameBuyRefusal(gameState, frameId)) { playErro(); return false; }
    playCompra();
    setGameState(prev => {
      const { state: comprado, refused } = applyFrameBuy(prev, frameId);
      if (refused) return comprado;
      const state = bumpDailyIn(comprado, 'compra');
      if (!equipar) return state;
      return { ...state, equippedFrame: sanitizeEquippedFrame(frameId) };
    });
    return true;
  }, [gameState, refuseDemo, setGameState]);

  /** Emblemas ganhos: UM caminho só, o do Torneio E o do resgate da Feira (a mesma moeda). */
  const earnEmblems = useCallback((amount: number) => {
    setGameState(prev => ({ ...prev, emblems: (prev.emblems ?? 0) + amount }));
  }, [setGameState]);

  /** Resgate da Feira confirmado pelo servidor (a folha já filtrou o recibo repetido): Emblemas +
   *  a Concha da Maré, quando veio. Idempotente para a peça (`grantGuildTrophy`). */
  const handleGuildClaimed = useCallback((claim: { emblems: number; trophyId: string | null }) => {
    earnEmblems(claim.emblems);
    const trophyId = claim.trophyId;
    if (trophyId) setGameState(prev => grantGuildTrophy(prev, trophyId));
  }, [earnEmblems, setGameState]);

  /** Cenários que a Feira/Salão diz já liberados (chegam pela folha; os do `useGroveWatch` seguem o outro caminho). */
  const handleGuildScenes = useCallback((ids: string[]) => {
    setGameState(prev => grantGuildScenes(prev, ids));
  }, [setGameState]);

  /** CASA DA GUILDA: desconta SÓ o que o servidor aceitou (nunca o pedido). Desde §373 o Bit de Crédito também doa (pago primeiro). */
  const handleGuildSpend = useCallback((bits: number) => {
    // Só o ACEITO pelo servidor: desconta e conta a doação (diária `cla` + conquista do doador).
    setGameState(prev => applyGuildDonation(prev, bits));
  }, [setGameState]);

  /** CASA DA GUILDA: o save segue o slot que o servidor diz (`applyGuildSlot`, idempotente). */
  const handleGuildSlot = useCallback((item: string | null) => {
    setGameState(prev => applyGuildSlot(prev, item));
  }, [setGameState]);

  /** PRÉDIOS DO CLÃ (Praça, Plantio, Mistério): credita o prêmio do servidor no save, UMA vez por recibo (`applyClaRewards`, idempotente). */
  const handleClaReward = useCallback((receipt: string, rewards: ClaCredit[]) => {
    void import('./utils/claCredit').then(({ applyClaRewards }) => {
      setGameState(prev => applyClaRewards(prev, receipt, rewards, playerDayKey(new Date(), prev.playerDayTz)));
    });
  }, [setGameState]);

  /** FEIRA DO CHEFE: credita o que o servidor deu (Emblemas, Bits, troféu) pelos caminhos de sempre. Chamado UMA vez por recibo (`creditFeiraOnce`), fora de updater. */
  const handleFeiraCredit = useCallback((c: FeiraCredit) => {
    // Emblemas + troféu pelo MESMO caminho do resgate semanal (`handleGuildClaimed`); `grantGuildTrophy` ignora ids que o catálogo do cliente não conhece (ex.: `trophy-boss-*`)
    if (c.emblems > 0 || c.trophyId) handleGuildClaimed({ emblems: c.emblems, trophyId: c.trophyId });
    if (c.bits > 0) handleClaReward(`${c.receipt}:bits`, [{ kind: 'bits', amount: c.bits }]);
    // Essências do chefe (28/10/2026, REGISTRO §183): o elemento do chefe, mais quanto mais forte. Recibo único já garante 1×.
    if (c.essences?.length) setGameState(prev => applyEssences(prev, c.essences!.map(e => ({ id: e.id, qty: e.n }))));
  }, [handleGuildClaimed, handleClaReward, setGameState]);

  /** BOSQUE: guarda o pico da árvore da estação (e o ano-ciclo de conclusão). Idempotente: vista igual devolve o MESMO estado. */
  const handleBosquePlantio = useCallback((v: { planted: boolean; mature: boolean; stage: number; season: 'primavera' | 'verao' | 'outono' | 'inverno'; carriedYear?: number }) => {
    void import('./utils/bosqueArvores').then(({ registrarPlantio }) => {
      setGameState(prev => {
        const arv = registrarPlantio(prev.bosqueArvores ?? {}, v, playerDayIso(new Date(), prev.playerDayTz));
        return arv === (prev.bosqueArvores ?? {}) || arv === prev.bosqueArvores ? prev : { ...prev, bosqueArvores: arv };
      });
    });
  }, [setGameState]);

  /** MISSÃO da guilda: manda o Soulmon investigar (some da Home até `returnAt`). Uma por dia do jogador — o servidor também recusa a 2ª volta. */
  const handleGuildMissionSend = useCallback(() => {
    setGameState(prev => {
      if (prev.guildMission) return prev;
      return bumpDailyIn({ ...prev, guildMission: startGuildMission(playerDayKey(new Date(), prev.playerDayTz), Date.now()) }, 'cla'); // 12/11/2026: missão da Aurea
    });
  }, [setGameState]);

  // MISSÃO da guilda: na hora da volta, registra a rodada no servidor (`guildRaidHit`) e o Soulmon aparece de novo.
  // Sem rede, o registro espera (nova tentativa a cada minuto e ao voltar ao app) — mas o pet já está em casa.
  // Qualquer outra resposta (limite do dia, fenômeno dissipado, sem guilda, sem login) encerra a missão em silêncio.
  /** "Ver o que ele achou": reabre o resultado guardado da volta (mistério ou Feira de verdade). Só marca como visto ao FECHAR. */
  const handleFeiraVoltaVer = useCallback(() => {
    const hoje = playerDayKey(new Date(), gameState.playerDayTz);
    const p = feiraVoltaPendente(readFeiraVolta(), hoje);
    if (!p) return;
    // O desafio de hoje já foi cumprido: reabrir o resultado guardado reentraria no combate (a cópia guardada ainda diz `canAttack`).
    if (feiraDesafioStatus(readFeiraDesafio(), hoje) === 'done') { markFeiraVoltaSeen(); return; }
    if (p.kind === 'loja') setFeiraLoja(p.loja);
    else if (p.kind === 'evento') setFeiraEvento(p.evento);
    else markFeiraVoltaSeen();
  }, [gameState.playerDayTz]);
  const guildMission = gameState.guildMission ?? null;
  const [, voltouDaMissao] = useState(0); // re-render na hora da volta: o pet reaparece mesmo se o registro estiver esperando a rede
  useEffect(() => {
    if (!guildMission || !saveId) return;
    // O aviso da volta (dono, 04/11/2026): agendado enquanto ele está fora; cancelado quando a volta é registrada.
    if (Date.now() < guildMission.returnAt) scheduleFeiraVolta(guildMission.returnAt, Date.now(), language, notificationsEnabled);
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let busy = false;
    const encerrar = () => setGameState(prev => (prev.guildMission ? { ...prev, guildMission: null } : prev));
    const tentar = async () => {
      if (!alive || busy || Date.now() < guildMission.returnAt) return;
      voltouDaMissao(n => n + 1);
      busy = true;
      try {
        const { hitGuildRaidEvento } = await import('./utils/community');
        const volta = await hitGuildRaidEvento(saveId, gameState.playerDayTz);
        cancelFeiraVolta();
        // O RESULTADO DA VOLTA fica guardado até o jogador vê-lo (a sala da Feira mostra "Ver o que ele achou"; `utils/feiraVolta.ts`).
        { const hoje = playerDayKey(new Date(), gameState.playerDayTz);
          if (volta.feiraLoja && feiraLojaAbre(volta.feiraLoja)) recordFeiraVolta({ day: hoje, kind: 'loja', loja: volta.feiraLoja });
          else if (volta.evento && feiraEventoAbre(volta.evento)) recordFeiraVolta({ day: hoje, kind: 'evento', evento: volta.evento });
          else if (volta.achado) recordFeiraVolta({ day: hoje, kind: 'achado', achado: volta.achado, seen: true }); // o toast abaixo já o diz
          else recordFeiraVolta({ day: hoje, kind: 'nada' }); }
        // O DESAFIO DO DIA: o inimigo que ele trouxe só vale HOJE (amanhã "escapou"). Descanso não é desafio.
        if (volta.evento && feiraEventoAbre(volta.evento)) recordFeiraDesafio(playerDayKey(new Date(), gameState.playerDayTz), volta.evento.k);
        // FEIRA DO CHEFE: o evento da volta entra na fila (um por vez). Ausente (Feira desligada / servidor antigo) = nada muda.
        // FEIRA DE VERDADE (rara, ~8% das voltas): quando existe, ELA é o que a volta mostra; o mistério segue na sala da Feira. Servidor/cliente antigo: sem `feiraLoja`, tudo como antes.
        // beta12 §G: o encontro NÃO abre sozinho; o Soulmon traz o BALÃO DOURADO (persistente) e o toque abre o encontro (`achadoPendente`).
        if (volta.feiraLoja && feiraLojaAbre(volta.feiraLoja) && readLocal(STORAGE_KEYS.FEIRA_EVENTO_VISTO) !== feiraLojaShownKey(volta.feiraLoja)) setAchadoPendente({ loja: volta.feiraLoja });
        else if (volta.evento && feiraEventoAbre(volta.evento) && readLocal(STORAGE_KEYS.FEIRA_EVENTO_VISTO) !== feiraShownKey(volta.evento, playerDayKey(new Date(), gameState.playerDayTz))) setAchadoPendente({ evento: volta.evento });
        // ACHADO (último recurso do encontro da volta, `_encontro.js`): Bits pessoais pequenos, creditados UMA vez por recibo do dia.
        else if (volta.achado) {
          const rec = `achado:${saveId}:${playerDayKey(new Date(), gameState.playerDayTz)}`;
          const [{ creditFeiraOnce }, { feiraText }] = await Promise.all([import('./utils/feiraCredit'), import('./utils/feiraCopy')]);
          creditFeiraOnce({ receipt: rec, emblems: 0, bits: volta.achado.bits, trophyId: null }, handleFeiraCredit);
          toast(feiraText(language, 'achado.toast', { n: volta.achado.bits }));
        }
        // Servidor antigo (sem encontro): nunca volta sem dizer nada.
        else toast(tx('Seu Soulmon voltou da investigação. Nada novo hoje; amanhã a roda tem mais.', 'Your Soulmon is back from investigating. Nothing new today; the circle has more tomorrow.'));
        if (alive) encerrar();
      } catch (e) {
        const kind = (e as { kind?: string } | null)?.kind;
        if (!alive) return;
        if (kind === 'unavailable' || kind === 'server' || kind === 'rateLimit') timer = setTimeout(() => { busy = false; void tentar(); }, 60_000);
        else {
          // Encerrou sem registrar (limite do dia em outro aparelho, roda desfeita...): avisa em vez de só devolver o botão "Mandar investigar".
          toast(tx('Seu Soulmon voltou. Hoje a roda já tinha recebido a volta (ou mudou); veja a sala do Mercador.', 'Your Soulmon is back. The circle had already received today’s return (or changed); check the Merchant room.'));
          encerrar();
        }
      } finally { busy = false; }
    };
    timer = setTimeout(() => void tentar(), msUntilReturn(guildMission, Date.now()));
    const aoVoltar = () => { if (!document.hidden) void tentar(); };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => { alive = false; if (timer) clearTimeout(timer); document.removeEventListener('visibilitychange', aoVoltar); };
  }, [guildMission, saveId, gameState.playerDayTz, setGameState, language, notificationsEnabled, handleFeiraCredit]);

  const handleEquipBackground = useCallback((id: string | null) => {
    setGameState(prev => ({ ...prev, equippedBackground: id }));
  }, []);

  /** Moldura de avatar (R8): cosmética pura — só grava o id escolhido (`null` = sem moldura). Valer ou não é do `resolveEquippedFrame`. */
  const handleEquipFrame = useCallback((id: string | null) => {
    setGameState(prev => (prev.equippedFrame ?? null) === id ? prev : { ...prev, equippedFrame: sanitizeEquippedFrame(id) });
  }, []);

  /** SKINS DA HOME (§P5-SKIN-HOME, `utils/homeSkin.ts`): cosmética; compra em Bits na Panora e equipar. Interruptor `HOME_SKINS_ATIVAS`. */
  const temaApp = useTheme();
  const peleApp = useUiSkin();
  const { setMode: setThemeMode } = temaApp;
  const { setSkin: setUiSkin } = peleApp;
  const padraoDaSkin = useCallback((id: string | null) => aoEquiparHomeSkin(gameStateRef.current.equippedHomeSkin ?? null, id, (ui, tema) => { setUiSkin(ui); setThemeMode(tema); }), [setUiSkin, setThemeMode]);
  const handleHomeSkinBuy = useCallback((id: string): boolean => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    if (homeSkinBuyRefusal(gameState, id)) { playErro(); return false; }
    playCompra();
    setGameState(prev => {
      const { state: comprado, refused } = applyHomeSkinBuy(prev, id);
      return refused ? comprado : applyHomeSkinEquip(bumpDailyIn(comprado, 'compra'), id);
    });
    padraoDaSkin(id); // a recusa já saiu acima (`homeSkinBuyRefusal`); o updater roda depois, não dá para ler dele
    return true;
  }, [gameState, refuseDemo, setGameState, padraoDaSkin]);
  const skinDaHome = homeSkinAplicada(gameState);
  const painelSkins: HomeSkinsPanel | undefined = HOME_SKINS_ATIVAS
    ? { posse: [...homeSkinsDoJogador(gameState)], onBuy: handleHomeSkinBuy }
    : undefined;
  useEffect(() => {
    const el = document.documentElement;
    let vivo = true;
    // Só liga `data-home-skin` DEPOIS do CSS da skin chegar (sob demanda); se falhar, a Home segue como estava.
    if (pane === 'main' && skinDaHome) void carregarHomeSkin(skinDaHome.id).then(ok => { if (vivo && ok) el.dataset.homeSkin = skinDaHome.id; });
    else delete el.dataset.homeSkin;
    return () => { vivo = false; delete el.dataset.homeSkin; };
  }, [pane, skinDaHome?.id]);

  // SERVIDOR (reskin, `servidores/`): atributo global no <html>, derivado da skin da Home já salva, ligado depois do CSS chegar. Soul Flame não tem regra CSS: visual de sempre.
  const servidor = servidorDaSkin(gameState.equippedHomeSkin);
  useEffect(() => {
    let vivo = true;
    void carregarServidor(servidor).then(ok => { if (vivo && ok) document.documentElement.dataset.servidor = servidor; });
    return () => { vivo = false; };
  }, [servidor]);

  /** Comprar moldura de LOJA no Perfil/Torneio (B3): o handler único da compra, já equipando. */

  /** Nome público do jogador (B8): local + estado da tela; o perfil público é republicado no próximo save. */
  const handleChangeUserName = useCallback((nome: string) => {
    const limpo = nome.trim().slice(0, 24);
    if (limpo.length < 2) return;
    writeLocal(STORAGE_KEYS.USER_NAME, limpo);
    setUserName(limpo);
    setGameState(prev => ({ ...prev }));
    toast.success(tx('Apelido salvo!', 'Nickname saved!'));
  }, [setGameState, language]);

  // 11/11/2026: o nome do Soulmon e o do especial só se trocam na Hexsmith (`HexRenameModal`, servidor debita Bits).

  /**
   * Equipa/desequipa decoração. `id` null limpa o espaço; caso contrário o item
   * ocupa o SEU espaço, substituindo quem estava lá. Não existe "equipar em
   * outro lugar" — o espaço faz parte da identidade do item, porque a arte é
   * desenhada para aquela caixa (utils/petStage.ts).
   */
  const handleEquipFurniture = useCallback((id: string | null, slot: SlotId) => {
    setGameState(prev => ({ ...prev, equippedDecor: applyDecorEquip(prev.equippedDecor ?? {}, id, slot) }));
  }, []);

  /** Editar Home: grava o rascunho inteiro de uma vez (mesmo campo que a loja usa). */
  const handleSaveHomeDecor = useCallback((decor: Partial<Record<SlotId, string>>, background: string | null, skin?: string | null) => {
    setGameState(prev => {
      const next = { ...prev, equippedDecor: { ...decor }, equippedBackground: background };
      return skin === undefined ? next : applyHomeSkinEquip(next, skin);
    });
    if (skin !== undefined) padraoDaSkin(skin);
  }, [padraoDaSkin]);

  // 💎 Créditos (monetização) — TODA operação de saldo passa pelo SERVIDOR
  // (utils/entitlements.ts). O `credits` do GameState é só espelho pra UI;
  // quem decide é functions/api/_entitlements.js. Nunca aplique o efeito de
  // uma compra sem o servidor ter confirmado.
  const syncEntitlement = useCallback((ent: { tier: 'demo' | 'paid'; credits: number }) => {
    setGameState(prev => ({ ...prev, credits: ent.credits, accountTier: ent.tier }));
  }, []);

  /** Escolher a moldura do widget (`null` = a padrão). Só vale se já é do jogador; a leitura (`resolveWidgetFrame`) reconfere. */
  const handleSelectWidgetFrame = useCallback((id: string | null) => {
    const next = sanitizeSelectedWidgetFrame(id);
    setGameState(prev => (prev.widgetFrame ?? null) === next ? prev : { ...prev, widgetFrame: next });
  }, [setGameState]);

  /** Comprar a moldura do widget com DINHEIRO REAL (produto permanente `moldura_<elemento>`). Só concede depois do servidor confirmar na Play. */
  const handleBuyWidgetFrame = useCallback(async (element: string): Promise<{ ok: true } | { ok: false; reason: string }> => {
    if (isDemoMode(gameState)) { refuseDemo(); return { ok: false, reason: 'demo' }; }
    const result = await purchase(widgetFrameProductId(element));
    if (!result.ok) return { ok: false, reason: result.reason };
    playCompra();
    setPaidWidgetFramesFromEntitlement(result.ent);
    syncEntitlement(result.ent);
    handleSelectWidgetFrame(element);
    return { ok: true };
  }, [syncEntitlement, gameState, refuseDemo, handleSelectWidgetFrame]);

  const widgetFramePicker = useMemo<WidgetFramePickerData>(() => {
    const owned = effectiveOwnedFrames(gameState.widgetFramesOwned, paidWidgetFrames);
    return { owned, selected: resolveWidgetFrame(gameState.widgetFrame, owned), onSelect: handleSelectWidgetFrame, onBuy: handleBuyWidgetFrame, petSrc: minhaCriaturaUrl };
  }, [minhaCriaturaUrl, gameState.widgetFramesOwned, gameState.widgetFrame, paidWidgetFrames, handleSelectWidgetFrame, handleBuyWidgetFrame]);

  const handleWatchAd = useCallback(async (): Promise<boolean> => {
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    const ent = await claimAdReward();
    if (!ent) return false;
    syncEntitlement(ent);
    return true;
  }, [syncEntitlement, gameState, refuseDemo]);

  /** Devolve a chave da compra confirmada pelo servidor (o pop-up "Compra concluída" e o aviso por carta usam), ou `false`. */
  const handleBuyCreditPack = useCallback(async (pack: CreditPack): Promise<string | false> => {
    // DEMO LOCAL: nenhuma compra de dinheiro real — a recusa vem ANTES de tocar o billing.
    if (isDemoMode(gameState)) { refuseDemo(); return false; }
    const result = await purchase(pack.id);
    if (!result.ok) return false;
    playCompra();
    syncEntitlement(result.ent);
    const chave = result.orderKey ?? `${pack.id}:${Date.now()}`;
    registrarCompra(chave, pack.credits);
    return chave;
  }, [syncEntitlement, gameState, refuseDemo]);

  /* ⚰️ D7 + D15 (06/09/2026) — a CURA INSTANTÂNEA por Créditos foi REMOVIDA,
     junto com `utils/instantHeal.ts` e o coraçãozinho na loja de Bits.

     O produto vendia a volta do coração por dois caminhos: 10 Créditos aqui, e
     15 Créditos pelo câmbio Créditos→Bits→💗 (sem cap). Enquanto existiam, a
     tese "dinheiro nunca compra a barra de cuidado" precisava de um asterisco,
     e havia incentivo estrutural para o coração doer — se não dói, a cura não
     vale 10 Créditos; se vale, alguém vai querer que doa mais.

     O coraçãozinho CONTINUA existindo e curando: ele só deixou de ser
     comprável. Vem da masmorra (`handleDungeonHeartDrop`, drop raro) e se usa
     na pastinha por `SPECIAL_ITEMS` — catálogo diferente de `SHOP_ITEMS`, e foi
     isso que permitiu cortar a compra sem quebrar o item de quem já tem um.
     Cura mesmo continua sendo CARINHO.

     Não reintroduza por nenhum dos dois caminhos. Ver §15 do
     `docs/PLANO-MELHORIAS.md`. */


  // Reroll: regenera o personagem do oráculo com uma seed NOVA (mesmos dados
  // de nascimento salvos no onboarding) — recomeça do Rookie, mantém
  // atividades/tarefas e Bits. Só existe pra contas 'paid' (modo demo não tem
  // perfil de oráculo salvo).
  /**
   * NOVA LEITURA (WP5.7 / decisão H.4) — o que era um sorteio pago.
   *
   * A semente vinha de `Math.random()`: 50 Créditos de dinheiro real por um
   * resultado aleatório, que o próprio `termos.html` chamava de "sorteio pago".
   * Era a única violação declarada da lista de proibições ainda de pé no
   * código, e ela desmentia a promessa central do produto ("a criatura veio de
   * VOCÊ") exatamente no momento em que essa promessa custa mais caro.
   *
   * Agora a semente sai das RESPOSTAS (`utils/newReading.ts`), e a tela diz a
   * regra antes de cobrar. `readings` é um contador que só avança quando uma
   * leitura é CONCLUÍDA — abrir a tela e desistir não muda nada, e por isso
   * repetir a mesma resposta continua devolvendo a mesma criatura.
   */
  const handleNewReading = useCallback(async (novasRespostas: Record<string, string>): Promise<boolean> => {
    const salvo = readJson<(OracleInput & { seed: number; readings?: number }) | null>(
      STORAGE_KEYS.SOULMON_PROFILE, null);
    // Confere o perfil ANTES de cobrar — cobrar e depois falhar seria roubo.
    if (!salvo) return false;
    const leituras = Number(salvo.readings ?? 0) + 1;
    // `newReading.ts` puxa as perguntas do Oráculo (copy longa): só carrega aqui.
    const { readingSeed } = await import('./utils/newReading');
    const newSeed = readingSeed(novasRespostas, leituras);
    // Leitura nova = pet novo: eixos refeitos na calibração de hoje (o perfil gravado só muda depois da cobrança).
    const { renovarPerfil } = await import('./utils/soulProfile/ficha/renovarPerfil');
    const saved = renovarPerfil({ ...salvo, answers: novasRespostas });
    // GERA ANTES DE COBRAR. Conferir só a existência do perfil não bastava: um
    // perfil salvo corrompido (sem `oracle.classElements`, sem `psychometric`,
    // sem `astrology`) faz a geração lançar — e a ordem antiga já tinha
    // debitado os 50 Créditos de DINHEIRO REAL. Cobrar e falhar seria roubo,
    // e o comentário acima só valia para metade dos modos de falha.
    // Perfil novo (tem soulProfile) → pipeline completo: o reroll re-sorteia
    // também a criatura-inspiração do bestiário, não só a parte criativa.
    // Perfil de antes da troca de motor → caminho legado, intacto.
    let result: OracleResult;
    try {
      if (saved.soulProfile) {
        const { generateOracleComplete } = await import('./utils/soulProfile');
        result = (await generateOracleComplete(saved, newSeed)).result;
      } else {
        const { generateOracleAsync } = await import('./utils/oracle/gerar');
        result = await generateOracleAsync(saved, newSeed);
      }
    } catch {
      return false; // nada foi cobrado
    }
    const caches = await cachesDoPetNovo(saved);
    const ent = await spendCredits(REROLL_COST_CREDITS, 'reroll');
    if (!ent) return false;
    // Reroll JA COBRADO em Creditos (dinheiro real): perder a seed nova e
    // perder o que a pessoa pagou. AVISA.
    writeJson(STORAGE_KEYS.SOULMON_PROFILE, { ...saved, seed: result.seed, readings: leituras });
    const GENERIC_LINES = STARTER_IDS;
    const genericLine = GENERIC_LINES[hashString(String(result.seed)) % GENERIC_LINES.length];
    writeLocal(STORAGE_KEYS.EGG_TYPE, genericLine);
    setGameState(prev => ({
      ...prev,
      credits: ent.credits,
      accountTier: ent.tier,
      eggType: genericLine,
      evolutionStage: 'rookie',
      unlockedEvolutions: ['rookie'],
      healthPoints: getMaxHPForStage('rookie'),
      maxHealthPoints: getMaxHPForStage('rookie'),
      maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
      perfectDays: 0,
      evolutionPoints: 0,
      megaPoints: undefined,
      powerPoints: 0,
      harmonyPoints: 0,
      benevolencePoints: 0,
      attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
        chipsStage: undefined, // D-97: a contagem de chips é por estágio
        chipsReduceStage: undefined, // idem, chips de redução (limite próprio)
      evoStatFloor: undefined,
      currentBranch: 'harmony',
      degeneratedByHP: false,
      soulmonStages: result.creature.stages,
      ...caches,
      fichaJornada: undefined,
      elementoJornada: nascerElementoJornada(result.dominantElement, result.seed, prev.elementoJornada),
      soulmonMeta: {
        ...prev.soulmonMeta,
        seed: result.seed,
        baseName: result.creature.baseName,
        dominantElement: result.dominantElement,
        dominantAlignment: result.dominantAlignment,
        dominantRealm: result.dominantRealm,
      },
    }));
    return true;
  }, []);

  /**
   * RENASCIMENTO (`utils/rebirth.ts`). Parece a Nova Leitura e é o oposto
   * dela em três pontos que importam:
   *  · **não cobra nada** — o preço já foi pago em meses de cuidado, e o
   *    Rebirth é o que se ganha por ter chegado ao ultra;
   *  · **não zera coleção**: `unlockedEvolutions`, `perfectDays` e tudo mais
   *    passam intactos (a Nova Leitura zera, porque ali a criatura é OUTRA
   *    desde a origem; aqui é a mesma alma renascida);
   *  · a semente vem das ESCOLHAS do jogador, não das respostas sobre ele.
   *
   * Gera ANTES de escrever, pelo mesmo motivo do reroll: perfil corrompido
   * faz a geração lançar, e um Rebirth que consome a única chance do save
   * sem entregar criatura seria a pior falha possível deste app.
   */
  const handleRebirth = useCallback(async (choices: RebirthChoices): Promise<boolean> => {
    if (!canRebirth(gameState)) return false;
    // Opções de escola/elemento, `applyRebirth` e a herança vivem em `rebirth.ts`
    // (puxa o class-system) — só carregam aqui, no momento de renascer.
    const { applyRebirth, rebirthEscolaOptions, rebirthElementOptions, herancaDoCiclo } = await import('./utils/rebirth');
    const saved = readJson<(OracleInput & { seed: number }) | null>(
      STORAGE_KEYS.SOULMON_PROFILE, null);
    if (!saved) return false;

    const escolaNome = rebirthEscolaOptions().find(o => o.id === choices.escola)?.nome ?? '';
    const elementoNome = rebirthElementOptions().find(o => o.id === choices.elemento)?.nome ?? '';
    if (!escolaNome || !elementoNome) return false;

    // Fase 3 (decisão 1): o traço herdado do ciclo anterior sai do save
    // (`herancaDoCiclo`), nunca da tela — o jogador escolhe três coisas, e a
    // quarta é o que ficou dele mesmo.
    const heranca = herancaDoCiclo(gameState);
    // Pet novo: eixos refeitos na calibração de hoje.
    const { renovarPerfil } = await import('./utils/soulProfile/ficha/renovarPerfil');
    const comEscolhas: OracleInput = {
      ...renovarPerfil(saved),
      rebirth: {
        criatura: choices.criatura, escolaNome, elementoNome,
        ...(heranca ? { herdado: { elemento: heranca.elemento as ElementId } } : {}),
      },
    };
    // Semente própria: duas pessoas que escolherem a mesma criatura, escola e
    // elemento sobre leituras diferentes continuam recebendo bichos
    // diferentes — a leitura de quem elas são segue no meio.
    const novaSeed = hashString(
      `${saved.seed}|${choices.criatura}|${choices.escola}|${choices.elemento}`,
    );
    let result: OracleResult;
    try {
      if (saved.soulProfile) {
        const { generateOracleComplete } = await import('./utils/soulProfile');
        result = (await generateOracleComplete(comEscolhas, novaSeed)).result;
      } else {
        const { generateOracleAsync } = await import('./utils/oracle/gerar');
        result = await generateOracleAsync(comEscolhas, novaSeed);
      }
    } catch {
      return false; // a chance única NÃO foi gasta
    }

    const caches = await cachesDoPetNovo(comEscolhas);
    // A decisão de SE renasce é tomada aqui fora, sobre o estado que a tela
    // viu; o updater só reaplica a mesma função pura sobre o `prev` — nada de
    // escrever variável de fora dentro dele (footgun 6: StrictMode invoca 2×,
    // e `applyRebirth` é idempotente justamente para a 2ª passada ser inócua).
    const now = new Date();
    if (!applyRebirth(gameState, choices, now).applied) return false;
    writeJson(STORAGE_KEYS.SOULMON_PROFILE, { ...comEscolhas, seed: result.seed });
    setGameState(prev => {
      const { state, applied } = applyRebirth(prev, choices, now);
      if (!applied) return prev;
      return {
        ...state,
        healthPoints: getMaxHPForStage('rookie'),
        maxHealthPoints: getMaxHPForStage('rookie'),
        maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
        attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
        chipsStage: undefined, // D-97: a contagem de chips é por estágio
        chipsReduceStage: undefined, // idem, chips de redução (limite próprio)
        evoStatFloor: undefined,
        currentBranch: 'harmony',
        degeneratedByHP: false,
        soulmonStages: result.creature.stages,
        ...caches,
        fichaJornada: undefined,
        elementoJornada: nascerElementoJornada(result.dominantElement, result.seed, null, `|renasceu:${now.toISOString()}`),
        soulmonMeta: {
          ...prev.soulmonMeta,
          seed: result.seed,
          baseName: result.creature.baseName,
          dominantElement: result.dominantElement,
          dominantAlignment: result.dominantAlignment,
          dominantRealm: result.dominantRealm,
        },
      };
    });
    /* 🥚 #62 — o teto VITALÍCIO de sprite volta a zero no renascimento
       (decisão do dono, 22/09/2026). Ele mora no servidor
       (`ent:<saveId>.aiLifetime.sprite`) porque o cliente é editável, então
       tudo o que cabe aqui é avisar. `void` de propósito: a rota é idempotente
       e confere sozinha que o renascimento aconteceu, e **falhar não pode
       bloquear o renascimento** — ele é uma vez só na vida do save, e perdê-lo
       por um erro de rede seria um dano irreversível para economizar imagem. */
    void resetSpriteLifetimeAfterRebirth();
    return true;
  }, [gameState]);

  // Desbloqueio completo comprado NO MEIO do jogo (UnlockAccountModal.tsx).
  // O servidor já confirmou a compra quando isto roda.
  const handleAccountConfirmed = useCallback((ent: Entitlement) => {
    // `purchase` no ponto em que o SERVIDOR já confirmou — não no clique, que
    // contaria intenção como receita. `flushTelemetry` porque a compra costuma
    // ser seguida de saída do app, e 5s de debounce perderia o evento mais caro
    // que existe aqui.
    // WP0.9 — `reason` com o MESMO vocabulário do convite, para compra e
    // convite serem comparáveis: sem ele, todas as compras eram um número só
    // e não dava para saber qual convite trouxe cada uma.
    track('purchase', { reason: unlockReasonCode(unlockReason ?? 'task-limit') });
    flushTelemetry();
    syncEntitlement(ent);
    ritualPendente();
  }, [syncEntitlement]);
  // Depois do toque no "Parabéns, você desbloqueou o item" (D-31): as cerimônias.
  const handleAccountUnlocked = useCallback(() => {
    setUnlockReason(null);
    // A compra promete "uma criatura gerada só pra você" — o ritual do oráculo
    // é o que entrega isso. Sem este passo o jogador pagaria e continuaria com
    // o personagem de demonstração.
    setUpgradeRitual(true);
  }, []);

  // Fim do ritual pós-compra: troca SÓ a criatura. Estágio, atividades,
  // tarefas, Bits e histórico continuam de pé — mandar quem acabou de pagar de
  // volta pro Rookie seria punir a compra (diferente do reroll, que é escolha
  // explícita e avisa que reseta).
  const handleUpgradeRevealed = useCallback((
    result: OracleResult,
    revealSprite?: { url: string; formId: string; at: number },
  ) => {
    setUpgradeRitual(false);
    ritualConcluido();
    const GENERIC_LINES = STARTER_IDS;
    const genericLine = GENERIC_LINES[hashString(String(result.seed)) % GENERIC_LINES.length];
    writeLocal(STORAGE_KEYS.EGG_TYPE, genericLine);
    setGameState(prev => ({
      ...prev,
      accountTier: 'paid',
      eggType: genericLine,
      demoCharacterId: undefined,
      /* `bornAt` NÃO é tocado aqui, e a ausência é a decisão (D17): o upgrade
         é "trocou de pele", não "nasceu de novo". Quem joga há 40 dias
         continua tendo 40 dias juntos depois de comprar — comprar não pode
         zerar o único número do produto que só sobe. Se um save de antes do
         WP1.16 chegar aqui sem `bornAt`, ele continua sem: inferir a data de
         outra coisa seria inventar. */
      soulmonStages: result.creature.stages,
      fichaJornada: undefined,
      elementoJornada: nascerElementoJornada(result.dominantElement, result.seed),
      /* Adota o desenho do reveal, exatamente como o nascimento faz. Sem isto
         o acervo de quem acabou de comprar (que nasce VAZIO — o demo nunca
         gera sprite) pediria a forma inicial de novo e entregaria outro bicho.
         `adopt: 'now'` porque aqui também não há história a proteger: é a
         primeira criatura autoral deste save. */
      spriteLibrary: (() => {
        // D-32: a arte selvagem do receptáculo sai junto; sem imagem no reveal, o jogo pede a própria.
        const lib = (prev.rookieExclusivo || prev.receptaculo) && prev.spriteLibrary ? semRookieGratis(prev.spriteLibrary) : prev.spriteLibrary;
        return revealSprite ? recordSprite(lib ?? emptySpriteLibrary(), revealSprite, { adopt: 'now' }) : lib;
      })(),
      rookieExclusivo: undefined,
      aguardaRookiePropria: revealSprite ? undefined : true,
      receptaculo: undefined, // D-32: com o Soul Link o summon deixa de ser receptáculo (a Rookie agora é a própria)
      soulmonMeta: {
        ...prev.soulmonMeta,
        seed: result.seed,
        baseName: result.creature.baseName,
        dominantElement: result.dominantElement,
        dominantAlignment: result.dominantAlignment,
        dominantRealm: result.dominantRealm,
      },
      /* WP4.29 — o relógio da incubação zera com a criatura, pelo MESMO motivo
         que zera no Renascimento (`utils/rebirth.ts`): ele é por FORMA e
         sobrevive de propósito à degeneração (parecer R-L), mas a fronteira
         daquele perdão é *dentro da mesma vida*. As formas aqui são outras
         (`soulmonStages` acabou de ser substituído), então um `since` da
         criatura anterior seria carimbo herdado — liberaria a primeira
         evolução da criatura nova sem incubação nenhuma.
         ⚠️ Note que isto NÃO contradiz o `bornAt` logo acima: lá o que se
         preserva é o tempo JUNTOS, que é do jogador; aqui o que se descarta é
         um relógio que pertencia a formas que não existem mais. */
      incubation: emptyIncubation(),
      evolutionCrystal: undefined,
      pocaoEmCurso: undefined,
    }));
  }, []);

  // 🔒 Evolution padlock (Evolution page): tapping the current Soulmon toggles
  // it. While locked, the pet never evolves at the day turn; unlocking lets the
  // (already met) criteria trigger the evolution on the NEXT day turn.
  // Cache das skills no save: a página do Pet recomputa do perfil local e
  // devolve aqui, para o conteúdo sobreviver a um aparelho novo (o perfil do
  // oráculo não sobe para a nuvem, as skills agora sim).
  const handleSkillsComputed = useCallback((skills: NonNullable<GameState['soulmonSkills']>) => {
    setGameState(prev => (prev.soulmonSkills && skillsTemFamilia(prev.soulmonSkills) ? prev : { ...prev, soulmonSkills: skills }));
  }, [setGameState]);

  // REGISTRO §75: os iniciais não têm Oráculo, então a ficha deles é a sintética de `starterSkills.ts` (nome, escola e
  // elemento dos golpes). Mesmo padrão de cache dos outros: grava uma vez no save; import dinâmico (motor da ficha fora do bundle inicial).
  const starterDoSave = isStarterId(gameState.demoCharacterId) ? gameState.demoCharacterId : null;
  const starterSkillsProntas = skillsTemFamilia(gameState.soulmonSkills);
  useEffect(() => {
    if (!starterDoSave || starterSkillsProntas) return;
    let vivo = true;
    import('./utils/starterSkills').then(({ starterSkillsFor }) => {
      if (vivo) handleSkillsComputed(starterSkillsFor(starterDoSave));
    }).catch(() => { /* sem a ficha o inicial luta com o elemento dele e o selo padrão */ });
    return () => { vivo = false; };
  }, [starterDoSave, starterSkillsProntas, handleSkillsComputed]);

  const handleClassTitlesComputed = useCallback((titles: NonNullable<GameState['soulmonClassTitles']>) => {
    setGameState(prev => (prev.soulmonClassTitles ? prev : { ...prev, soulmonClassTitles: titles }));
  }, [setGameState]);

  // Fase 3 do Oráculo (decisão 2): o companheiro visível e nomeado, mesmo
  // padrão de cache — grava uma vez, nunca sobrescreve o que já está no save.
  const handleCompanheiroComputed = useCallback((companheiro: NonNullable<GameState['soulmonCompanheiro']>) => {
    setGameState(prev => (prev.soulmonCompanheiro ? prev : { ...prev, soulmonCompanheiro: companheiro }));
  }, [setGameState]);

  /* Fase 3 do Oráculo (§3, "nenhum cálculo sem manifestação"): talento →
     fala do pet, profissão → jeito na masmorra. Computado AQUI, na primeira
     abertura com perfil, e não só quando a Ficha é visitada — a Home e a fenda
     são as superfícies que consomem, então o cache não pode depender de uma
     visita à página do Pet (o precedente de `soulmonSkills` tem esse buraco).
     Imports dinâmicos: só a ficha (0,06 ms), nunca o barril `soulProfile`. */
  const manifestacaoPronta = !!gameState.soulmonManifestacao;
  const petSeed = gameState.soulmonMeta?.seed;
  useEffect(() => {
    if (manifestacaoPronta) return;
    const saved = readJson<(OracleInput & { seed: number }) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
    if (!saved?.soulProfile || !perfilEhDoPet(saved, petSeed)) return;
    let vivo = true;
    Promise.all([
      import('./utils/soulProfile/ficha/fromInput'),
      import('./utils/soulProfile/identity'),
      import('./utils/soulProfile/ficha/manifestacao'),
    ]).then(([{ buildFichaESkills }, { identityKey }, { manifestacaoDaFicha }]) => {
      if (!vivo) return;
      const m = manifestacaoDaFicha(buildFichaESkills(saved, identityKey(saved)).fichaByStage);
      setGameState(prev => (prev.soulmonManifestacao ? prev : { ...prev, soulmonManifestacao: m }));
    }).catch(() => { /* perfil corrompido: a masmorra e a voz seguem no padrão */ });
    return () => { vivo = false; };
  }, [manifestacaoPronta, petSeed, setGameState]);
  /* Causa do "Especial" genérico em combate: o cache `soulmonSkills` só era gravado ao ABRIR a página do Pet (e para
     os iniciais). Quem tem perfil do Oráculo mas entrou direto numa luta (aparelho novo, save restaurado, cache
     antigo sem família) lutava com `skills` indefinido e via "ESPECIAL!". Mesmo padrão da manifestação: no boot,
     com perfil local, monta a ficha e grava o par de skills; import dinâmico, nunca sobrescreve cache já completo. */
  const jornadaDasSkills = gameState.fichaJornada;
  useEffect(() => {
    if (starterDoSave || starterSkillsProntas) return;
    const saved = readJson<(OracleInput & { seed: number }) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
    if (!saved?.soulProfile || !perfilEhDoPet(saved, petSeed)) return;
    let vivo = true;
    Promise.all([
      import('./utils/soulProfile/ficha/fromInput'),
      import('./utils/soulProfile/identity'),
    ]).then(([{ buildFichaESkills }, { identityKey }]) => {
      if (!vivo) return;
      handleSkillsComputed(buildFichaESkills(saved, identityKey(saved), jornadaDasSkills).stageSkills as NonNullable<GameState['soulmonSkills']>);
    }).catch(() => { /* perfil corrompido: segue o selo padrão */ });
    return () => { vivo = false; };
  }, [starterDoSave, starterSkillsProntas, jornadaDasSkills, petSeed, handleSkillsComputed]);
  // O nome do especial escolhido pelo jogador, por cima da ficha (só leitura: o cache do save não muda).
    const skillsDoJogador = useMemo(() => comNomeDoEspecial(gameState.soulmonSkills, gameState.especialNome), [gameState.soulmonSkills, gameState.especialNome]);
  // Para as lutas que não recebem `skills` (ver `utils/especialDoJogador.ts`): o mesmo par e a mesma Coroa da Arena.
  const especialDaForma = stageSkillsFor(skillsDoJogador, gameState.evolutionStage)?.especial;
  const familiaDaCoroa = hexOverrides(gameState.hexsmith).specialFamily;
  useEffect(() => { definirEspecialDoJogador(gameState.especialNome, especialDaForma, familiaDaCoroa); }, [gameState.especialNome, especialDaForma, familiaDaCoroa]);
  const manifestacaoAtual = gameState.soulmonManifestacao?.[getStageLevel(gameState.evolutionStage) as keyof Manifestacao];

  /* PR15b: depois de uma evolução registrada, os caches da ficha (skills, classes, companheiro, manifestação) são
     refeitos com o comportamento GRAVADO e o registro ganha o espelho derivado (plano + família). O gatilho é
     "há estágio gravado sem família": completo o registro, o efeito se cala. Sem perfil local (demo, corvo,
     aparelho novo) não há o que calcular e nada muda. Import dinâmico — o motor da ficha fica fora do bundle inicial. */
  const jornadaAtual = gameState.fichaJornada;
  const jornadaPendente = ESTAGIOS_COM_JANELA.some(st => {
    const e = gameState.fichaJornada?.estagios?.[st];
    return !!e && !e.familia;
  });
  useEffect(() => {
    if (!jornadaPendente) return;
    const saved = readJson<(OracleInput & { seed: number }) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
    if (!saved?.soulProfile || !perfilEhDoPet(saved, petSeed)) return;
    const jornada = jornadaAtual;
    if (!jornada) return;
    let vivo = true;
    import('./utils/soulProfile/ficha/jornadaRefresh').then(({ recalcularCaches }) => recalcularCaches(saved, jornada)).then(r => {
      if (!vivo) return;
      setGameState(prev => (prev.fichaJornada !== jornada ? prev : {
        ...prev,
        fichaJornada: completarEstagios(prev.fichaJornada, r.derivado),
        soulmonSkills: r.skills as GameState['soulmonSkills'],
        soulmonClassTitles: r.classTitles as GameState['soulmonClassTitles'],
        soulmonManifestacao: r.manifestacao,
        ...(r.companheiro ? { soulmonCompanheiro: r.companheiro } : {}),
        ...(r.evocacao ? { soulmonEvocacao: migrarEvocacao(prev.soulmonEvocacao, r.evocacao) } : {}),
      }));
    }).catch(() => { /* perfil corrompido: a ficha segue no cache que já está no save */ });
    return () => { vivo = false; };
  }, [jornadaPendente, jornadaAtual, petSeed, setGameState]);

  // COMPANHEIRO INVOCADO (PR 2): save que já passou da jornada não volta ao efeito acima, então o cache `soulmonEvocacao` do estágio atual
  // é preenchido aqui, UMA vez, a partir do perfil local. Só com a flag LIGADA; desligada, `faltaEvocacao` é sempre `false` (nada roda).
  const faltaEvocacao = COMPANHEIRO_INVOCADO && !!gameState.fichaJornada && !gameState.soulmonEvocacao?.[fichaStageOf(gameState.evolutionStage)];
  useEffect(() => {
    if (!faltaEvocacao || !jornadaAtual) return;
    const saved = readJson<(OracleInput & { seed: number }) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
    if (!saved?.soulProfile || !perfilEhDoPet(saved, petSeed)) return;
    let vivo = true;
    import('./utils/soulProfile/ficha/jornadaRefresh').then(({ recalcularCaches }) => recalcularCaches(saved, jornadaAtual)).then(r => {
      if (!vivo || !r.evocacao) return;
      setGameState(prev => aplicarEvocacao(prev, r.evocacao, r.companheiro)); // mesma referência quando nada muda: sem spam de cloud save
    }).catch(() => { /* perfil corrompido: segue sem o cache e o estágio fica sem companheiro (nunca adivinha) */ });
    return () => { vivo = false; };
  }, [faltaEvocacao, jornadaAtual, petSeed, setGameState]);

  const handleToggleEvolutionLock = useCallback(() => {
    setGameState(prev => ({ ...prev, evolutionLocked: !(prev.evolutionLocked ?? false) }));
  }, []);

  /* minimal-ui F2: a MOCHILA da Home substitui a pastinha como entrada de
     item. Abrir a mochila apaga o ponto de "item novo", como a pastinha fazia. */
  const handleBackpackSeen = useCallback(() => { setNewItemsReady(false); avisarCoach('folder'); }, [avisarCoach]);

  // Show the daily report once when a fresh reset summary exists.
  useEffect(() => {
    const report = gameState.lastDayReport;
    if (!report) return;
    if (readLocal(STORAGE_KEYS.DAILY_REPORT_SHOWN) === report.date) return;
    setShowDailyReport(true);
  }, [gameState.lastDayReport]);

  /**
   * WP2.15 — os DOIS eventos da virada, emitidos aqui e não lá dentro.
   *
   * `welcome_back` e `shield_used` estavam no `EVENT_SCHEMA` desde o WP0.5 e
   * **nunca eram emitidos**: o schema existia, a régua não. Sem eles, a decisão
   * D3 (baixar `REST_SHIELD_MAX` de 3 para 2) seria tomada no escuro — o escudo
   * é consumido em silêncio de propósito, e por isso ninguém nunca soube com
   * que frequência ele salvou alguém.
   *
   * **Por que num efeito, e não em `computeDailyReset`:** a virada roda dentro
   * de `setGameState(prev => …)`, e o StrictMode invoca updater duas vezes
   * (footgun 6) — telemetria ali contaria tudo em dobro. O efeito observa o
   * RESULTADO, que é a única leitura honesta.
   *
   * A trava é a mesma chave que já impede o relatório de reaparecer: um
   * `lastDayReport` que já foi contado não conta de novo, nem depois de recarregar.
   */
  const viradaContadaRef = useRef<string | null>(null);
  useEffect(() => {
    const report = gameState.lastDayReport;
    if (!report?.date) return;
    if (viradaContadaRef.current === report.date) return;
    viradaContadaRef.current = report.date;

    // `days` é FAIXA, nunca o número cru: dia exato de retorno, cruzado com o
    // resto, começa a descrever uma pessoa. 0 = voltou no dia seguinte,
    // 1 = 2–4 dias, 2 = 5–14, 3 = 15+.
    if (report.welcomeBack) {
      const d = Number(report.daysAway ?? 0);
      track('welcome_back', { days: d <= 1 ? 0 : d <= 4 ? 1 : d <= 14 ? 2 : 3 });
    }
    // UMA vez por virada em que ALGUM escudo foi gasto — a pergunta da D3 é
    // "quantos dias o escudo salvou", que é por dia e não por hábito. O evento
    // não carrega props, então contar por hábito não seria representável.
    if (Number(report.shieldsSpent ?? 0) > 0) track('shield_used');

    /* WP0.10 — `after_bad_day`, fechado NO APARELHO.
       A pergunta é: depois de um dia ruim, a pessoa volta? E ela existe para
       UMA finalidade declarada — saber se o convite de carinho funciona.
       NUNCA para calibrar cobrança, que é o uso que esta mesma métrica torna
       possível e que o produto proíbe.
       A marca do dia ruim (`LAST_BAD_DAY`) fica no localStorage e não sai
       daqui: o que é despachado é a DISTÂNCIA em faixa. Data de dia ruim,
       cruzada com o resto, descreve uma pessoa. */
    /* A marca é `<data>|<kind>`: a data para medir a distância, e o TIPO do
       dia ruim que ficou para trás.
       ⚠️ O `kind` era a constante `1` — um bit que só assume um valor não
       carrega informação nenhuma, e mesmo assim ocupava schema e uma linha na
       política em PT e EN (auditoria de 06/09/2026: o exemplar mais limpo de
       coleta ociosa do repositório). A distinção que o estudo especificou é a
       que importa: perder coração é a hipótese nº1 de churn; a DEGENERAÇÃO é
       outro evento, muito mais raro e muito mais caro. Voltar depois de uma
       não diz nada sobre voltar depois da outra. */
    const marca = readLocal(STORAGE_KEYS.LAST_BAD_DAY);
    const [diaRuim, kindRuim] = (marca ?? '').split('|');
    if (diaRuim && diaRuim !== report.date) {
      const dias = Math.round((Date.parse(report.date) - Date.parse(diaRuim)) / 86400000);
      if (Number.isFinite(dias) && dias > 0) {
        track('after_bad_day', {
          gap: afterBadDayGapBucket(dias),
          // Marca antiga (sem o `|`) cai em `heart`, que era o caso comum — e
          // nunca inventa uma degeneração que não se sabe se houve.
          kind: kindRuim === '1' ? TELEMETRY_BAD_DAY.degeneration : TELEMETRY_BAD_DAY.heart,
        });
      }
      removeLocal(STORAGE_KEYS.LAST_BAD_DAY);
    }
    // Dia ruim é o que CUSTOU coração — não "não foi perfeito". Um dia sem
    // dia perfeito é a maioria dos dias de qualquer pessoa; marcar todos eles
    // como ruins transformaria a métrica num contador de vida normal.
    if (Number(report.heartsLost ?? 0) > 0) {
      const tipo = report.degenerated ? TELEMETRY_BAD_DAY.degeneration : TELEMETRY_BAD_DAY.heart;
      writeLocal(STORAGE_KEYS.LAST_BAD_DAY, `${report.date}|${tipo}`, { silent: true });
    }
  }, [gameState.lastDayReport]);

  /**
   * WP2.15 — `bond_level`, o terceiro evento que existia e não saía.
   *
   * O nível do Vínculo NUNCA é persistido (é sempre `bondLevelFor(totalXP)`,
   * ver o footgun 9): então o evento também é derivado, e o que se compara é o
   * nível DERIVADO agora contra o da renderização anterior. Emitir na subida e
   * só na subida — o nível não desce, e um evento por render seria ruído.
   */
  /**
   * WP4.15 — a escada do Vínculo passa a ENTREGAR.
   *
   * `BOND_REWARDS` (12 itens, níveis 2–13) e `unclaimedBondRewards` estavam
   * escritos e testados, e `bondRewardsClaimed` nunca era escrito por ninguém:
   * um jogador no nível 11 tinha três decorações, dois cenários e três sonhos
   * esperando desde sempre e não sabia. Só o título chegava, porque é derivado.
   *
   * A regra mora em `applyBondRewards` (utils/bond.ts), que é PURA e
   * IDEMPOTENTE — rodar duas vezes no StrictMode não duplica nada. O anúncio
   * (fala do pet) fica FORA do updater, calculado do `gameState` de agora.
   */
  useEffect(() => {
    const pendentes = unclaimedBondRewards(
      gameState.totalXP ?? 0, gameState.bondRewardsClaimed ?? [],
    );
    if (pendentes.length === 0) return;
    setGameState(prev => applyBondRewards(prev).state);
    // Uma frase só, mesmo quando vários degraus caem juntos (save antigo que
    // nasce no nível 9): um toast por item viraria fila de notificação.
    const nomes = pendentes.map(r => (language === 'pt-BR' ? r.namePt : r.nameEn)).join(', ');
    toast(language === 'pt-BR'
      ? `O Vínculo de vocês rendeu: ${nomes}`
      : `Your bond brought you: ${nomes}`);
    setMessageTrigger(prev => prev + 1);
  }, [gameState.totalXP, gameState.bondRewardsClaimed, language, setGameState]);

  /**
   * WP1.16 — o aniversário da criatura.
   *
   * Uma fala, uma vez, no dia. Sem XP, sem item, sem push: o Vínculo não pede
   * ação nova, e um aniversário que rende recompensa vira mais uma coisa a não
   * perder. Usa o canal de fala que o WP3.8 acabou de religar — antes dele,
   * isto seria mais um sinal caindo no vazio.
   */
  const aniversarioRef = useRef<string | null>(null);
  useEffect(() => {
    const hoje = playerDayKey(new Date(), gameState.playerDayTz);
    if (aniversarioRef.current === hoje) return;
    const tipo = anniversaryOn(gameState.bornAt, hoje);
    if (!tipo) return;
    aniversarioRef.current = hoje;
    const nome = soulmonDisplayName(gameState.soulmonMeta);
    toast(language === 'pt-BR'
      ? (tipo === 'year'
        ? `Hoje faz um ano que você e ${nome} se conhecem.`
        : `Hoje faz um mês que você e ${nome} se conhecem.`)
      : (tipo === 'year'
        ? `Today is one year since you and ${nome} met.`
        : `Today is one month since you and ${nome} met.`));
    setMessageTrigger(prev => prev + 1);
  }, [gameState.bornAt, gameState.playerDayTz, gameState.soulmonMeta, language]);

  const bondLevelRef = useRef<number | null>(null);
  useEffect(() => {
    const nivel = bondLevelFor(gameState.totalXP ?? 0);
    const anterior = bondLevelRef.current;
    bondLevelRef.current = nivel;
    // `null` é a montagem: quem abre o app no nível 7 não "subiu" para o 7.
    if (anterior !== null && nivel > anterior) track('bond_level', { level: nivel });
  }, [gameState.totalXP]);

  /**
   * "Eu fiz, só esqueci de marcar." Devolve os corações que a virada cobrou —
   * mas NÃO o dia perfeito, que já passou. É o retro-tracking do Pokémon Sleep:
   * recupera o dano, não a glória.
   *
   * Dá para usar isso para não perder coração nunca. É de propósito: num app de
   * produtividade pessoal quem mente só engana a si mesmo, e o atrito de um
   * antifraude custaria mais aos honestos do que o benefício.
   */
  const handleRecoverHearts = useCallback(() => {
    setGameState(prev => {
      const report = prev.lastDayReport;
      if (!report || report.heartsRecovered || report.heartsLost <= 0) return prev;
      return {
        ...prev,
        healthPoints: Math.min(prev.maxHealthPoints, prev.healthPoints + report.heartsLost),
        lastDayReport: { ...report, heartsRecovered: true },
      };
    });
  }, []);

  /**
   * Check-in de humor. É opcional, e o dado NUNCA entra em pontuação — nem em
   * dia perfeito, nem em HP, nem em evolução (há teste travando isso em
   * utils/mood.test.ts). Se virasse insumo de score, a pessoa passaria a
   * responder o que rende mais ponto em vez do que sente.
   */
  const handlePickMood = useCallback((mood: MoodValue) => {
    // Dia do JOGADOR: `moodLog` mora no save, e com o dia do aparelho o mesmo
    // dia rendia DUAS entradas em fusos diferentes (ver `utils/mood.ts`).
    const today = playerDayKey(new Date(), gameState.playerDayTz);
    // A missão é "em 3 DIAS": só a PRIMEIRA resposta do dia conta. Responder de
    // novo SUBSTITUI o humor (`recordMood`) e antes somava de novo — três toques
    // no mesmo dia fechavam a missão semanal.
    const primeiraDoDia = moodFor(gameState.moodLog, today) === null;
    setGameState(prev => ({ ...prev, moodLog: recordMood(prev.moodLog, today, mood) }));
    if (primeiraDoDia) contarMissao('mood-checkins');
    // Dono, 08/12/2026: o pet reage NA HORA em que a pessoa registra o humor.
    falar(`mood${mood}`);
  }, [gameState.moodLog, gameState.playerDayTz]);

  /**
   * A AVENTURA DA NOITE (`utils/adventure.ts`, `docs/PLANO-TAREFAS.md` §2.4).
   *
   * Derivada, nunca sorteada aqui: a seed é o `date` do próprio relatório, então
   * reabrir a tela devolve sempre o mesmo achado. Se o sorteio morasse num
   * `useState`, cada reabertura daria um achado novo — e a pessoa aprenderia a
   * reabrir o relatório em vez de viver o dia.
   *
   * `done` e `required` vêm do relatório, que é quem já sabe o que o dia foi.
   * Recalcular a meta aqui seria uma segunda cópia da regra (footgun 9).
   */
  /*
   * 🧭 O PASSEIO (30/09/2026, `utils/travessias.ts`) funde-se aqui: o achado
   * da noite passa a depender do destino e das regiões que a noite abriu.
   * O catálogo das regiões NÃO mora no chunk de entrada (orçamento de bytes):
   * `utils/travessias` só é carregado quando o save já mexeu no mapa
   * (`crossingsTouchMap`) — sem isso o achado é EXATAMENTE a Aventura comum,
   * e `adventureOfNight` responde sem o catálogo.
   */
  const crossings = gameState.crossings ?? CROSSINGS_EMPTY;
  const usaMapa = crossingsTouchMap(crossings);
  const [trv, setTrv] = useState<typeof import('./utils/travessias') | null>(null);
  useEffect(() => {
    if (!usaMapa || trv) return;
    let vivo = true;
    import('./utils/travessias').then(m => { if (vivo) setTrv(m); }).catch(() => { /* offline: tenta de novo no próximo render que precisar */ });
    return () => { vivo = false; };
  }, [usaMapa, trv]);

  /* O módulo da Aventura comum (`utils/adventure.ts`, ~9 KB, catálogo de achados) também fica FORA do chunk de entrada
     (orçamento de bytes, 19/10/2026): só carrega quando há um relatório do dia para mostrar. Até chegar (milissegundos) o
     achado é `null` — o mesmo estado "esperando" que o mapa já usa —, e o efeito que guarda no diário só roda depois. */
  const temRelatorioDoDia = !!gameState.lastDayReport;
  const [adv, setAdv] = useState<typeof import('./utils/adventure') | null>(null);
  useEffect(() => {
    if (!temRelatorioDoDia || adv) return;
    let vivo = true;
    import('./utils/adventure').then(m => { if (vivo) setAdv(m); }).catch(() => { /* offline: tenta de novo no próximo render que precisar */ });
    return () => { vivo = false; };
  }, [temRelatorioDoDia, adv]);

  const aventuraDaNoite = useMemo(() => {
    const r = gameState.lastDayReport;
    if (!r || !adv) return null;
    const entries = gameState.adventures ?? [];
    const c = gameState.crossings ?? CROSSINGS_EMPTY;
    if (trv) {
      // A noite se assenta ao ABRIR o relatório (efeito abaixo); a tela já
      // mostra o estado assentado para não piscar o achado comum antes.
      // O MAPA conta os dias em `AAAA-MM-DD` (o `markDone` da folha grava
      // `playerDayIso`); a `date` do relatório é `toDateString`. Sem converter,
      // a região aberta pela noite era descartada no load seguinte e a viagem
      // da noite nunca casava.
      const diaMapa = dayKeyToIso(r.date) ?? r.date;
      const settled = showDailyReport ? trv.settleNight(c, diaMapa).state : c;
      return trv.passeioFindOfDay({ crossings: settled, entries, feito: r.done, meta: r.required, dayKey: r.date, crossDay: diaMapa });
    }
    // Mapa tocado e catálogo ainda chegando: espera um instante em vez de
    // mostrar um achado que vai trocar.
    if (crossingsTouchMap(c)) return null;
    return adv.adventureOfNight(entries, r.done, r.required, r.date);
  }, [gameState.lastDayReport, gameState.adventures, gameState.crossings, trv, adv, showDailyReport]);

  /**
   * O vínculo explícito do resumo (beta-2, 4.3): a missão do Passeio que a pessoa cumpriu no dia anterior e o
   * destino dela. Vem do REGISTRO do mapa (`strollOfDay`) — a mesma fonte da viagem da noite —, então o que o
   * resumo diz é o que de fato levou o Soulmon ao achado. Sem missão cumprida naquele dia, `null`.
   */
  const strollDaNoite = useMemo(() => {
    const r = gameState.lastDayReport;
    if (!r || !trv) return null;
    return trv.strollSummary(gameState.crossings ?? CROSSINGS_EMPTY, dayKeyToIso(r.date) ?? r.date, language === 'pt-BR');
  }, [gameState.lastDayReport, gameState.crossings, trv, language]);

  /** A animação dos corações começou: grava "já vista" no relatório (idempotente; o updater é puro — footgun 6). */
  const handleHeartsAnimSeen = useCallback(() => {
    setGameState(prev => {
      const rep = prev.lastDayReport;
      if (!rep || rep.heartsAnimSeen) return prev;
      return { ...prev, lastDayReport: { ...rep, heartsAnimSeen: true } };
    });
  }, [setGameState]);

  /** Inédito = não estava no diário ANTES desta noite. Só muda o rótulo na tela. */
  const aventuraInedita = useMemo(
    () => !!aventuraDaNoite && !(gameState.adventures ?? []).some(e =>
      e.id === aventuraDaNoite.id && e.day !== gameState.lastDayReport?.date),
    [aventuraDaNoite, gameState.adventures, gameState.lastDayReport],
  );

  /**
   * Guarda no diário assim que o relatório aparece — e, no MESMO passo, assenta
   * a noite do Passeio (`settleNight`: abre no máximo uma região guardada).
   *
   * Ao ABRIR e não ao fechar, ao contrário da memória de marco logo abaixo: a
   * memória é um evento raro que seria desperdiçado se contasse sem ser vista, e
   * o achado é o oposto — ele é o conteúdo da tela, e perdê-lo por fechar rápido
   * seria tirar da pessoa a única coisa que ela ganhou naquele dia.
   *
   * Footgun 6: o updater é PURO e reconfere tudo sobre `prev` (`settleNight` e
   * `collectAdventure` são idempotentes; StrictMode rodando 2× não abre duas
   * regiões nem duplica o diário). Nada mudou → devolve `prev`.
   */
  useEffect(() => {
    const r = gameState.lastDayReport;
    if (!showDailyReport || !r || !aventuraDaNoite || !adv) return;
    const dia = r.date;
    const diaMapa = dayKeyToIso(dia) ?? dia; // o mapa usa AAAA-MM-DD (ver `aventuraDaNoite`)
    setGameState(prev => {
      const c0 = prev.crossings ?? CROSSINGS_EMPTY;
      if (!trv && crossingsTouchMap(c0)) return prev;
      const c1 = trv ? trv.settleNight(c0, diaMapa).state : c0;
      const diario = prev.adventures ?? [];
      const achado = trv
        ? trv.passeioFindOfDay({ crossings: c1, entries: diario, feito: r.done, meta: r.required, dayKey: dia, crossDay: diaMapa })
        : adv.adventureOfNight(diario, r.done, r.required, dia);
      const novoDiario = adv.collectAdventure(diario, achado.id, dia);
      const diarioMudou = novoDiario.length !== diario.length;
      if (c1 === c0 && !diarioMudou) return prev;
      return {
        ...prev,
        ...(c1 !== c0 ? { crossings: c1 } : {}),
        ...(diarioMudou ? { adventures: novoDiario } : {}),
      };
    });
  }, [showDailyReport, aventuraDaNoite, gameState.lastDayReport, trv, adv, setGameState]);

  /** A folha do Passeio muda o estado por uma função PURA sobre `prev` (footgun 6). */
  const handleCrossings = useCallback((f: (c: CrossingsState) => CrossingsState) => {
    setGameState(prev => {
      const c0 = prev.crossings ?? CROSSINGS_EMPTY;
      const c1 = f(c0);
      if (c1 === c0) return prev;
      // Missão da Lisel (12/11/2026, REGISTRO §314): o passeio foi CONCLUÍDO hoje (a transição, 1× por dia).
      const hoje = playerDayIso(new Date(), prev.playerDayTz);
      const salvo = { ...prev, crossings: c1 };
      return c0.doneDay !== hoje && c1.doneDay === hoje ? bumpDailyIn(salvo, 'passeio') : salvo;
    });
  }, [setGameState]);

  /** O Resgatar da linha "Take a stroll": só o recibo do dia (`claimStroll`), nada se paga de novo — o passeio já pagou no "Concluir" do NPC. */
  const resgatarPasseio = useCallback(() => {
    setGameState(prev => {
      const c0 = prev.crossings ?? CROSSINGS_EMPTY;
      const c1 = claimStroll(c0, playerDayIso(new Date(), prev.playerDayTz));
      return c1 === c0 ? prev : { ...prev, crossings: c1, firstTimes: markFirst(prev.firstTimes, 'first-stroll') };
    });
  }, [setGameState]);

  /**
   * O "CONCLUIR" DO PASSEIO (REGISTRO §413): UM caminho para o NPC e para a linha "Stroll" da Home. Roda a cena e paga tudo na hora
   * (`utils/strollNow.ts`): região guardada abre, achado vai ao diário, avistado entra no Drive, Vínculo/missão contam. Idempotente
   * por construção (o `markDone` devolve o mesmo estado no mesmo dia); a trava `strollBusy` só segura o toque duplo antes do commit.
   * O módulo é carregado sob demanda (catálogo das regiões fora do chunk de entrada). A cena sai do updater: ele pode rodar 2× (footgun 6).
   */
  const [strollNow, setStrollNow] = useState<import('./utils/strollNow').StrollNowScene | null>(null);
  const strollBusy = useRef(false);
  const concluirPasseio = useCallback(() => {
    if (strollBusy.current) return;
    strollBusy.current = true;
    const t = Date.now();
    const isPt = language === 'pt-BR';
    void import('./utils/strollNow').then(({ applyStrollNow }) => {
      const feito = applyStrollNow(gameStateRef.current, t, isPt);
      if (!feito) return;
      setGameState(prev => {
        const r = applyStrollNow(prev, t, isPt);
        if (!r) return prev;
        return bumpDailyIn({ ...r.state, firstTimes: markFirst(prev.firstTimes, 'first-stroll') }, 'passeio');
      });
      gameStateRef.current = { ...gameStateRef.current, ...feito.state };
      setStrollNow(feito.scene);
    }).catch(() => { /* offline: o toque some sem custo; tenta de novo */ }).finally(() => { strollBusy.current = false; });
  }, [language, setGameState]);
  /** Escolher a missão do Passeio: o aviso "Tarefa criada" sobe no topo e a Home passa a listar o "Stroll". */
  const [tarefaCriada, setTarefaCriada] = useState(0);

  /** O Caderno muda a lista por uma função PURA sobre `prev` (footgun 6). */
  /* REGISTRO §357: o check automático do hábito linkado NÃO roda no mesmo evento do "Guardar" (antes o toggle do hábito e a gravação
     da entrada entravam juntos na fila do `setGameState` e o app travava num loop de render ao salvar pela missão). O handler só
     anota que um registro NOVO foi guardado; o efeito abaixo dispara o check DEPOIS do commit, lendo o estado já gravado. */
  const [cadernoGuardado, setCadernoGuardado] = useState(0);
  const handleCaderno = useCallback((f: (c: CadernoEntry[]) => CadernoEntry[]) => {
    // beta12 §J (A5): o MESMO evento (registro NOVO guardado) marca o hábito de journaling adotado, 1×/dia. Fora do updater (footgun 6).
    const antes = gameStateRef.current.caderno ?? [];
    const depois = f(antes);
    if (depois !== antes && depois.some(e => !antes.some(o => o.id === e.id))) setCadernoGuardado(n => n + 1);
    setGameState(prev => {
      const c0 = prev.caderno ?? [];
      const c1 = f(c0);
      if (c1 === c0) return prev;
      // O EVENTO REAL do journal: um registro NOVO guardado conta na missão do Trilho (`n-trilho`, REGISTRO §318). O Caderno NÃO conta
      // direto na semanal de journal: ela anda quando a diária do Trilho é RESGATADA (`resgatarDiaria`); o servidor reconfere o dia pelas
      // entradas salvas (`_missionEvents.js`).
      const novo = c1.some(e => !c0.some(o => o.id === e.id));
      if (novo) prev = bumpDailyIn(prev, 'journal');
      return { ...prev, caderno: c1 };
    });
  }, [setGameState]);

  /** Migração ÚNICA: as anotações da 1ª versão (só no aparelho) entram no save e a chave local some. */
  useEffect(() => {
    const legado = loadLegacyEntries();
    if (legado.length === 0) { clearLegacy(); return; }
    setGameState(prev => ({ ...prev, caderno: mergeEntries(prev.caderno, legado) }));
    clearLegacy();
  }, [setGameState]);

  /** O palco "passeando": o nome da região de destino (≠ casa), ou null. */
  const passeandoEm = useMemo(() => {
    const dest = crossings.destination;
    if (!trv || !dest || dest === HOME_REGION) return null;
    const r = trv.regionById(dest);
    return r ? (language === 'pt-BR' ? r.namePt : r.nameEn) : null;
  }, [trv, crossings.destination, language]);

  const handleCloseDailyReport = useCallback(() => {
    if (gameState.lastDayReport) {
      // "ja mostrei o relatorio hoje": no pior caso ele reabre. Silencioso.
      writeLocal(STORAGE_KEYS.DAILY_REPORT_SHOWN, gameState.lastDayReport.date, { silent: true });
    }
    setShowDailyReport(false);
  }, [gameState.lastDayReport]);
  /** Fechar o resumo do dia (botão, ✕, Esc, voltar do Android ou falha): o mesmo caminho para todos. */
  const closeDailyReport = () => {
    /* WP4.8 — o marco é registrado ao FECHAR: se fosse ao abrir, um relatório reaberto no mesmo dia gastaria a memória sem ela ter
       sido vista. `markMemoryShown` é idempotente. */
    const hoje = playerDayKey(new Date(), gameState.playerDayTz);
    const marco = memoryToShow({
      daysWithPet: daysTogether(gameState.bornAt, hoje),
      shown: gameState.memoriesShown,
    });
    if (marco !== null) {
      setGameState(prev => ({
        ...prev,
        memoriesShown: markMemoryShown(prev.memoriesShown, marco),
      }));
    }
    handleCloseDailyReport();
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // OS RITUAIS (docs/PLANO-TAREFAS.md §2.4) — check-in, triagem, sono, semana
  // ═══════════════════════════════════════════════════════════════════════════

  /** 'YYYY-MM-DD' local — o formato que os `<input type="date">` do app usam e
   *  que `taskTriage`/`rituals` sabem ler. `toISOString` daria o dia ERRADO em
   *  fuso negativo (é UTC), que é o bug clássico deste campo. */
  const isoDay = (d: Date) => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  /**
   * Abre o check-in matinal UMA vez por dia.
   *
   * Mesmo padrão do `DailyReportModal` ("mostrar 1× por dia"), só que a marca
   * mora no save (`lastCheckInDate`) em vez do localStorage: o ritual é do
   * jogador, não do aparelho, e reabri-lo em cada celular seria transformar
   * planejamento em interrupção.
   *
   * O `ref` é o que impede o efeito de reabrir a tela a cada `setGameState` —
   * `gameState` está nas deps porque o plano depende dele, e sem a trava o
   * check-in voltaria sozinho depois de qualquer alteração de estado.
   *
   * Não abre com o plano vazio (usuário sem hábito e sem tarefa): um ritual de
   * planejamento sobre uma lista vazia é só uma tela a mais entre a pessoa e o
   * pet dela.
   */
  /* A trava guarda o DIA, não um booleano de sessão. Sendo `true` para sempre,
     ela era definitiva por sessão: numa PWA/desktop deixada aberta a noite
     toda, no dia seguinte `needsCheckIn` voltava a ser verdadeiro e o efeito
     retornava na primeira linha — o ritual só reaparecia depois de um reload
     que ninguém faz. Comparar com o dia de hoje rearma sozinho na virada. */
  const checkInPromptedRef = useRef<string | null>(null);
  useEffect(() => {
    const now = new Date();
    // Mesma régua de `needsCheckIn`: com `dayKeyOf` aqui, a trava de sessão
    // rearmaria na virada do APARELHO e a leitura na virada do JOGADOR.
    const hoje = playerDayKey(now, gameState.playerDayTz);
    // Compromisso da manhã (14/10/2026, interruptor PRÓPRIO `MORNING_COMMITMENT_ENABLED`, REGISTRO §53): o item `checkIn` da fila
    // só depende dele — os 3 check-ins de janela (§40.4-b) seguem ocultos e não entram aqui.
    if (!MORNING_COMMITMENT_ENABLED) return;
    if (checkInPromptedRef.current === hoje) return;
    if (!hasCompletedOnboarding || !hasCompletedTutorial) return;
    if (!needsCheckIn(gameState, now)) return;
    // Reafirmar o dia (REGISTRO §66): o compromisso só enxerga o que a pessoa marcou para hoje (sem reafirmação feita, nada).
    const isoHoje = playerDayIso(now, gameState.playerDayTz);
    const visaoDoDia = dayPlanView(gameState.dayPlan, isoHoje, hasCompletedOnboarding && hasCompletedTutorial,
      bornTodayIds((gameState.activities as any[]).concat(gameState.tasks), isoHoje, gameState.playerDayTz));
    const plan = checkInPlan(
      visaoDoDia.hideAll || visaoDoDia.hidden.size > 0
        ? { ...gameState, activities: gameState.activities.filter(a => !isHiddenByPlan(visaoDoDia, String(a.id))), tasks: gameState.tasks.filter(t => !isHiddenByPlan(visaoDoDia, String(t.id))) }
        : gameState,
      now,
    );
    if (plan.habitsToday.length === 0 && plan.suggestedFocus.length === 0 && plan.carryOver.length === 0) return;
    checkInPromptedRef.current = hoje;
    // WP0.14: o DENOMINADOR de `checkin_commit`, emitido no único ponto que
    // sabe que a oferta chegou à tela — depois de todos os gates, antes do
    // modal. Dedupe diário em `ONCE_PER_DAY`.
    track('checkin_shown');
    setCheckInPlanData(plan);
  }, [gameState, hasCompletedOnboarding, hasCompletedTutorial]);

  /** Fecha o check-in gravando os focos escolhidos (a regra é de `setFocus`). */
  const handleCheckInConfirm = useCallback((focusIds: string[]) => {
    // `playerDayKey` e NÃO `dayKeyOf`: quem lê este carimbo é `needsCheckIn`,
    // que passou a contar o dia do jogador. Gravar aqui com a chave do aparelho
    // deixaria a leitura e a escrita em réguas diferentes — o pior dos dois
    // mundos, porque o ritual reabriria no MESMO aparelho.
    const dayKey = playerDayKey(new Date(), gameState.playerDayTz);
    contarMissao('checkins');
    // 🔗 Vínculo: o check-in é evento de esforço que JÁ existia (`bondXP`), e
    // ele é naturalmente 1×/dia — `lastCheckInDate` é a mesma trava que impede
    // o ritual de reabrir, então não há teto a inventar aqui.
    setGameState(prev => awardBondXP(
      completeCheckIn(prev, focusIds, dayKey), { kind: 'checkIn' }, dayKey,
    ));
    // WP2.3: só o CONFIRM emite — pular não é compromisso e não conta.
    // Fora do updater (footgun 6: StrictMode invoca updater 2×).
    track('checkin_commit', { focus_count: Math.min(focusIds.length, MAX_DAILY_FOCUS) });
    setCheckInPlanData(null);
  }, [setGameState, gameState.playerDayTz]);

  /**
   * Pular. Marca o dia do mesmo jeito — e isso é de propósito: um ritual que
   * reaparece porque você não quis fazê-lo é cobrança, e o app não cobra.
   */
  const handleCheckInSkip = useCallback(() => {
    const dayKey = playerDayKey(new Date(), gameState.playerDayTz);
    setGameState(prev => ({ ...prev, lastCheckInDate: dayKey }));
    setCheckInPlanData(null);
  }, [setGameState, gameState.playerDayTz]);

  /**
   * "Arrumar a pilha" — o Smart Schedule do Todoist com ergonomia de jogo.
   *
   * Cada carta vira uma chamada de `taskTriage`, e nenhuma regra é reescrita
   * aqui: 'today' devolve a tarefa ao Hoje (`toOpen` + `startDate` de hoje),
   * 'week' é um adiamento CONTADO (`postpone`, +7 dias — é o contador do
   * Sunsama que torna evitação crônica um dado), 'someday' é a lista inerte do
   * Things 3 e 'drop' é o Won't Do do TickTick, terminal e reversível.
   */
  const handleOpenTriage = useCallback(() => {
    setTriageTasks(triageQueue(gameState.tasks, new Date()));
  }, [gameState.tasks]);

  /* Handlers do SLOT DO DIA. `useCallback` com deps vazias (todos são setters
     de estado, estáveis por contrato do React) — e não lambdas inline: a Home
     re-renderiza a cada tick de jogo, e função nova por render é o que anula
     `memo()` mundo abaixo (footgun 5). */
  const handleDismissHpBanner = useCallback(() => setHpBannerDismissed(true), []);
  const handleDismissFreshStart = useCallback(() => setFreshStartDismissed(true), []);
  const handleTermsNoticeOk = useCallback(() => {
    // Gravar FORA do updater (footgun 6): a marca é uma string fixa, e a
    // segunda chamada do StrictMode escreveria o mesmo valor — mas o padrão é
    // o padrão.
    const marca = marcaAvisoTermos(TERMS_VERSION, PRIVACY_VERSION);
    writeLocal(STORAGE_KEYS.TERMS_NOTICE_SEEN, marca, { silent: true });
    setTermsNoticeSeen(marca);
  }, []);
  const handleAbrirAvisos = useCallback(() => setAvisosAbertos(true), []);
  const handleFecharAvisos = useCallback(() => setAvisosAbertos(false), []);

  const handleTriageResolve = useCallback((taskId: string, action: TriageAction) => {
    const now = new Date();
    if (action !== 'today') track('task_skipped', { kind: 0 });
    const weekAhead = new Date(now.getTime());
    weekAhead.setDate(weekAhead.getDate() + 7);
    setGameState(prev => {
      const tasks = prev.tasks.map(task => {
        if (task.id !== taskId) return task;
        switch (action) {
          case 'today': return toOpen({ ...task, startDate: isoDay(now) }, now);
          case 'week': return postpone(task, now, isoDay(weekAhead));
          case 'someday': return toSomeday(task, now);
          case 'drop': return drop(task, now);
          default: return task;
        }
      });
      const proximo = { ...prev, tasks };
      /* 🔗 #59b — 🧹 PILHA ARRUMADA. Premia ESVAZIAR a fila, nunca a carta:
         pagar por carta seria recompensa por CONTAGEM (linha vermelha #16), e
         o que alivia é ter terminado de planejar (Masicampo & Baumeister), não
         ter mexido em N itens. A fila é recontada sobre o estado JÁ aplicado. */
      return triageQueue(tasks, now).length === 0 && triageQueue(prev.tasks, now).length > 0
        ? awardBondXP(proximo, { kind: 'triageCleared' }, playerDayKey(now, prev.playerDayTz))
        : proximo;
    });
  }, [setGameState]);

  /**
   * Registra a NOITE quando o pet dorme e quando acorda (`recordNight`).
   *
   * Fica num efeito sobre `isSleeping` — e não dentro do `handleSleep` — porque
   * o sono AUTOMÁTICO (a janela das Configurações) também troca esse estado, e
   * um registro preso ao botão perderia justamente as noites de quem configurou
   * o app para não precisar do botão.
   *
   * O `ref` começa em `null` e a primeira execução só sincroniza: abrir o app
   * com o pet já dormindo não inventa uma noite que não aconteceu (noite sem
   * registro é NEUTRA, nunca uma falha).
   */
  const sleepStateRef = useRef<boolean | null>(null);
  /** O próximo `isSleeping=true` veio do sono AUTOMÁTICO: a noite começa no início da janela, não ao abrir o app. */
  const autoSleepFlagRef = useRef(false);
  useEffect(() => {
    if (sleepStateRef.current === null) { sleepStateRef.current = isSleeping; return; }
    if (sleepStateRef.current === isSleeping) return;
    sleepStateRef.current = isSleeping;
    const now = new Date();
    if (isSleeping) {
      const veioDoAuto = autoSleepFlagRef.current;
      autoSleepFlagRef.current = false;
      const inicioNoite = veioDoAuto ? autoSleepStart((gameStateRef.current.rest ?? createRestState()).window, now) : now;
      // Perder isto só custa a hora de deitar da noite em curso. Silencioso.
      writeLocal(STORAGE_KEYS.SLEEP_STARTED_AT, inicioNoite.toISOString(), { silent: true });
      contarDiaria('sono');
      /* 🔗 #59b — 🛏️ NOITE DE DESCANSO. Só a noite DENTRO da janela rende XP:
         é a MESMA régua da missão `rest-nights` logo abaixo, e premiar toda
         noite pagaria por ir dormir em vez de por ir no horário — o que a
         Janela de Descanso existe para não fazer (nada de score de sono).
         O guard `nights.some(...)` impede que deitar/levantar/deitar na mesma
         noite pague duas vezes: `recordNight` é idempotente por manhã,
         `awardBondXP` não é. */
      setGameState(prev => {
        const rest = prev.rest ?? createRestState();
        // O ledger do Vínculo é do DIA de hoje; a pergunta "esta noite já foi
        // registrada?" é pela MANHÃ da noite (`nightAlreadyRecorded`). Comparar
        // `nights` com o dia de hoje fazia a manhã de ontem (que tem a data de
        // hoje) travar o XP de toda noite depois da primeira.
        const chaveDoDia = playerDayKey(now, prev.playerDayTz);
        const jaRegistrada = nightAlreadyRecorded(rest, now);
        const comNoite = { ...prev, rest: recordNight(rest, inicioNoite) };
        return !jaRegistrada && isWithinWindow(rest.window, now)
          ? awardBondXP(comNoite, { kind: 'restNight' }, chaveDoDia)
          : comNoite;
      });
      // Conta a noite só quando o deitar caiu DENTRO da janela escolhida: a
      // missão premia o comportamento, exatamente como a Janela de Descanso —
      // contar toda noite pagaria por ir dormir, não por ir no horário.
      // Uma vez por NOITE: deitar de novo na mesma noite não soma outra.
      const restAntes = gameState.rest ?? createRestState();
      if (isWithinWindow(restAntes.window, now) && !nightAlreadyRecorded(restAntes, now)) contarMissao('rest-nights');
      return;
    }
    const startedIso = readLocal(STORAGE_KEYS.SLEEP_STARTED_AT);
    const started = startedIso ? new Date(startedIso) : null;
    if (!started || Number.isNaN(started.getTime())) return;
    // Idempotente por manhã: isto ATUALIZA o registro criado ao deitar.
    setGameState(prev => ({ ...prev, rest: recordNight(prev.rest ?? createRestState(), started, now) }));
    removeLocal(STORAGE_KEYS.SLEEP_STARTED_AT, { silent: true });
  }, [isSleeping, setGameState]);

  /**
   * D-37 (dono, 18/10/2026) — BÔNUS DE ENERGIA DA MANHÃ. Noite `onTime` com a manhã de hoje rende
   * `NIGHT_ENERGY_BONUS` de energia, 1×/dia (marca `rest.nightBonusDay` no save), nunca acima do teto do estágio
   * (`setEnergy` limita). Sem noite não acontece nada: ausência não pune. A regra é PURA (`nightEnergyGain`).
   */
  useEffect(() => {
    const agora = new Date();
    if (nightEnergyGain(gameStateRef.current.rest, agora, gameStateRef.current.energyPoints, getMaxEnergyForStage(gameStateRef.current.evolutionStage)) <= 0) return;
    setGameState(prev => {
      const r = prev.rest;
      if (!r) return prev;
      let ganho = 0;
      const e = setEnergy(prev, Date.now(), (cur, max) => { ganho = nightEnergyGain(r, agora, cur, max); return cur + ganho; });
      if (ganho <= 0) return prev;
      return { ...prev, energyPoints: e.energyPoints, energyClock: e.energyClock, rest: stampNightBonus(r, agora) };
    });
  }, [gameState.rest, setGameState]);

  /**
   * O SONHO DA MANHÃ — e a palavra "manhã" é a regra, não o enfeite.
   *
   * Todo feedback de sono acontece de manhã, dentro do app, e vem em forma de
   * recompensa colecionável. NUNCA à noite: a ortossonia é ansiedade ANTES de
   * dormir, e um app que comenta seu sono às 23h45 é exatamente o estímulo que
   * atrapalha o sono que ele diz proteger. Nada aqui exibe nota, duração ou
   * veredito — a raridade sai da REGULARIDADE (`dreamRarity`) e o pior
   * resultado possível é um sonho comum.
   *
   * `rollDream` é determinístico pela seed (o dayKey), então recarregar a
   * página de manhã não re-sorteia até achar um lendário.
   */
  /* Mesma correção do check-in: a trava guarda o DIA. Um booleano de sessão
     nunca rearmava, então o app aberto a noite toda pulava o sonho da manhã
     seguinte inteiro. */
  const dreamShownRef = useRef<string | null>(null);
  useEffect(() => {
    if (isSleeping) return;
    const now = new Date();
    const hour = now.getHours();
    const rest = gameState.rest;
    if (!rest) return;
    /* D-06: dentro de 4h–12h é o modal de sempre. Fora, o sonho só é COLETADO (em silêncio) quando o slot do sono já é do pesadelo/sonho bom — senão não há o que fazer. */
    const modo = dreamMode(hour, hasPendingGoodDream(gameState.nightmares) || hasPendingNightmare(gameState.nightmares ?? EMPTY_NIGHTMARES, rest, now));
    if (modo === 'none') return;
    // `playerDayKey` e NÃO `dayKeyOf`: esta chave é comparada contra
    // `RestNight.date`, que `recordNight` passou a carimbar no dia do JOGADOR.
    // Lida do aparelho, ela não encontraria a noite que o outro aparelho
    // gravou e a manhã inteira (sonho E pesadelo) sumiria em silêncio.
    // `dayKeyOf` continua sendo a chave certa no resto deste arquivo — hábito,
    // streak, semana, fresh start e virada.
    const key = playerDayKey(now, rest.playerDayTz);
    if (dreamShownRef.current === key) return;
    if (!rest.nights.some(n => n.date === key)) return; // nenhuma noite registrada
    // Já coletado nesta noite (`lastDream` vem no save e vai para o outro aparelho): o item é creditado UMA vez, antes de qualquer tela.
    if (dreamOfNight(rest, key)) return;

    const dreamId = rollDream(rest, dreamRarity(rest, now), hashString(key));
    const isNew = !rest.dreams.includes(dreamId);
    dreamShownRef.current = key;
    // WP4.10 — a data entra junto: coleção sem data é lista; com data é
    // história. Dia do JOGADOR, nunca do aparelho.
    /* 🔗 #59b — 🌠 SONHO INÉDITO. Mesma régua da missão `dream-new` logo
       abaixo: repetir um sonho que já está no dex não acrescenta ao acervo, e
       por isso não paga. Um updater só, com o crédito junto da coleta. */
    setGameState(prev => {
      const comSonho = {
        ...prev,
        rest: collectDream(
          prev.rest ?? createRestState(),
          dreamId,
          // mesma âncora do portão da cena (`nightmareDayKey`) — `lastDream.dayKey` tem de casar com ela
          playerDayKey(new Date(), prev.rest?.playerDayTz ?? prev.playerDayTz),
        ),
        /* Dono, 20/12/2026: só o sonho LENDÁRIO, na 1ª vez, dá a decoração (o objeto vira equipável); o resto dá só o objeto simbólico.
           Idempotente. `utils/dreamDecorTwin.ts` e `utils/dreamItems.ts`. */
        ownedFurniture: grantDreamTwin(prev.ownedFurniture, dreamId, !(prev.rest?.dreams ?? []).includes(dreamId)),
      };
      return isNew
        ? awardBondXP(comSonho, { kind: 'dreamNew' }, playerDayKey(new Date(), prev.playerDayTz))
        : comSonho;
    });
    // Só o sonho INÉDITO conta: a missão é de coleção, e repetir um que já
    // está no dex não acrescenta nada ao acervo.
    if (isNew) contarMissao('dream-new');
  }, [gameState.rest, gameState.nightmares, isSleeping, setGameState]);

  /**
   * O PESADELO — a face jogável da mesma noite que rendeu o sonho.
   *
   * O sonho é a COLETA (passiva, colecionável) e o pesadelo é o COMBATE: as
   * duas metades da noite. Pedido do dono 20/10/2026: o pesadelo abre no
   * PRIMEIRO acordar do dia, a QUALQUER hora (sem a janela 4h–12h; 1×/dia por
   * `nightmareDayKey`). Espera o Soulmon sair da masmorra/missão (Q6), o gesto
   * de "Acordar" e, se ele acordou por concluir algo, a celebração/toast (Q5:
   * Home + `NIGHTMARE_AFTER_COMPLETION_MS`). Ver `utils/nightmareWake.ts`.
   *
   * Aparece depois do sonho (`!morningDream`) porque dois modais empilhados
   * fazem o de cima roubar o clique do de baixo — já visto em teste.
   */
  useEffect(() => {
    if (nightmareOpen) return;
    const now = new Date();
    const gate = {
      nowMs: now.getTime(),
      sleeping: isSleeping,
      wakePending: dayWakePending,
      busy: false, // rodada 4 (N9): Fenda/missão do clã não ocupam mais o Soulmon
      onHome: currentView === 'home',
      completionWokeAt,
    };
    if (!nightmareGateOpen(gate)) {
      // Fechado só pelo prazo pós-conclusão: re-dispara o efeito quando vencer.
      const retry = nightmareRetryInMs(gate);
      if (retry != null && retry > 0) {
        const t = setTimeout(() => setNightmareTick(n => n + 1), retry);
        return () => clearTimeout(t);
      }
      return;
    }
    // O SONHO BOM (6 dias de pesadelo fechados) vem ANTES de qualquer luta nova e não depende de noite registrada.
    if (hasPendingGoodDream(gameState.nightmares)) {
      setGoodDreamNow(true);
      setNightmareOpen(true);
      return;
    }
    const rest = gameState.rest;
    if (!rest) return;
    if (!hasPendingNightmare(gameState.nightmares ?? EMPTY_NIGHTMARES, rest, now)) {
      /* Sonho AVULSO (era o modal "Bom dia!", 4h–12h): noite sem convite do Pesadelo. Mesmo caminho do sorteio: aviso → tela cheia.
         O item já foi creditado na coleta; a marca só diz que a cena foi vista (sem Honra: esta noite não tinha sorteio). */
      const noiteAvulsa = nightmareDayKey(now, rest.playerDayTz);
      if (!dreamDeferredRef.current && standaloneDreamPending({
        hour: now.getHours(),
        offerCount: nightmaresFor(rest, now).count,
        collected: dreamOfNight(rest, noiteAvulsa) != null,
        seen: readLocal(STORAGE_KEYS.MORNING_DREAM_SHOWN) === noiteAvulsa,
      })) { setDreamSceneNow(true); setDreamEntered(false); setNightmareOpen(true); }
      return;
    }
    /* S48: SONHO ou PESADELO por semente (`utils/sleepOutcome.ts`), decidido UMA vez por noite e gravado. Sem decisão ainda: grava e o efeito
       roda de novo (a mudança de `nightmares` é dep). 'dream' abre o sonho da noite (paga a Honra e fecha a noite sem pesadelo). */
    const noite = nightmareDayKey(now, rest.playerDayTz);
    const decidido = recordedOutcome(gameState.nightmares, noite);
    if (!decidido) {
      setGameState(prev => {
        const nm = prev.nightmares ?? EMPTY_NIGHTMARES;
        const k = nightmareDayKey(new Date(), prev.rest?.playerDayTz);
        if (recordedOutcome(nm, k)) return prev;
        const r = prev.lastDayReport;
        const f = r ? goalFraction(r.done, r.required) : 0.5;
        return { ...prev, nightmares: recordOutcome(nm, k, sleepOutcome(outcomeSeed(k, saveId), f)) };
      });
      return;
    }
    if (decidido === 'dream') { if (!dreamDeferredRef.current) { setDreamSceneNow(true); setDreamEntered(false); setNightmareOpen(true); } return; }
    setNightmareOpen(true);
  }, [gameState.rest, gameState.nightmares, isSleeping, nightmareOpen, dayWakePending, naMasmorra, guildMission, currentView, completionWokeAt, nightmareTick]);

  /**
   * A onda vem PRONTA de `buildNightmareWave` — o componente não decide inimigo
   * nenhum, e o motor de combate continua sendo o da Masmorra (o módulo delega
   * a `buildDungeonWave`; regra copiada é regra que diverge em silêncio).
   *
   * `nightmareDayKey` nas deps, e não o `Date` inteiro: sem isso a onda seria
   * re-sorteada a cada render e o inimigo trocaria no meio da luta.
   */
  const nightmareKey = nightmareDayKey(new Date(), gameState.rest?.playerDayTz);
  const nightmareRarity = useMemo(
    () => nightmaresFor(gameState.rest ?? createRestState(), new Date(), gameState.evolutionStage).rarity,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nightmareKey, gameState.evolutionStage, gameState.rest],
  );

  /**
   * Fecha a noite. **Sempre** chamado — vitória, derrota ou fechar a tela.
   *
   * Deixar o pesadelo pendente faria a oferta reaparecer na próxima abertura, e
   * uma recompensa que insiste vira cobrança. `markFought` é idempotente por
   * dayKey, então o StrictMode (que roda o updater 2×) não duplica nada.
   */
  const markNightmareDay = useCallback((count: boolean) => {
    // A âncora sai de DENTRO do updater: `prev.rest` é o estado corrente, e
    // carimbar com uma âncora capturada por fechamento seria gravar um nome de
    // dia que o portão (`hasPendingNightmare`, que lê `rest.playerDayTz`)
    // poderia não reconhecer — o modal reabriria para sempre.
    setGameState(prev => ({
      ...prev,
      nightmares: markFought(
        prev.nightmares ?? EMPTY_NIGHTMARES,
        nightmareDayKey(new Date(), prev.rest?.playerDayTz),
        count,
      ),
    }));
  }, [setGameState]);
  /** Lutou (vitória, derrota ou desvanecer): a noite entra na conta dos 6 dias do sonho bom. */
  /* S48: o ciclo "1 sonho bom a cada 6 pesadelos" acabou (o sorteio por semente o substitui); lutar não conta mais dia de ciclo. */
  const markNightmareFought = useCallback(() => markNightmareDay(false), [markNightmareDay]);
  /**
   * Colhe o SONHO BOM: paga a Honra (`emblems`, a moeda do Torneio) e reinicia o ciclo NO MESMO updater
   * (`claimGoodDream`, idempotente: sem sonho pendente devolve o mesmo estado, então StrictMode/2x clique não paga duas vezes).
   */
  const claimGoodDreamNow = useCallback(() => {
    setGameState(prev => {
      const nm = prev.nightmares ?? EMPTY_NIGHTMARES;
      const r = claimGoodDream(nm); // legado: ciclo já fechado em saves antigos (drena uma vez)
      if (r.honor > 0) return { ...prev, nightmares: r.state, emblems: (prev.emblems ?? 0) + r.honor };
      const k = nightmareDayKey(new Date(), prev.rest?.playerDayTz);
      if (recordedOutcome(nm, k) !== 'dream' || nm.fought.includes(k)) return prev; // sonho da noite: paga uma vez (a noite fica lutada)
      return { ...prev, nightmares: markFought(nm, k, false), emblems: (prev.emblems ?? 0) + GOOD_DREAM_HONOR };
    });
    // A cena foi vista: o sonho avulso do dia não volta (o item e a Honra já são desta noite; `claimGoodDream` é idempotente).
    writeLocal(STORAGE_KEYS.MORNING_DREAM_SHOWN, nightmareDayKey(new Date(), gameStateRef.current.rest?.playerDayTz), { silent: true });
    setGoodDreamNow(false);
    setDreamSceneNow(false);
    setDreamEntered(false);
    setNightmareOpen(false);
  }, [setGameState]);
  /** "Agora não" / voltar do Android no aviso do sonho: fecha sem gastar nada (o item já foi creditado; a cena não foi vista). */
  const deferDream = useCallback(() => {
    dreamDeferredRef.current = true;
    setDreamSceneNow(false);
    setNightmareOpen(false);
  }, []);
  /** A oferta sumiu com o convite aberto (virou o dia, noite desfeita): fecha SEM gravar a noite como lutada. */
  const vanishNightmare = useCallback(() => setNightmareOpen(false), []);
  const closeNightmare = useCallback(() => {
    if (dreamSceneNow && !dreamEntered) { deferDream(); return; }
    if (goodDreamNow || dreamSceneNow) { claimGoodDreamNow(); return; }
    markNightmareDay(false); // fechar pelo × sem lutar NÃO conta para os 6 dias do sonho bom (dono, 15/10/2026)
    setNightmareOpen(false);
  }, [markNightmareDay, goodDreamNow, dreamSceneNow, dreamEntered, deferDream, claimGoodDreamNow]);

  /**
   * Vitória: energia (teto do estágio), meio coração no máximo (teto de
   * `NIGHTMARE_MAX_HEART_CURE`, respeitando `maxHealthPoints`) e Bits.
   *
   * Perder não credita nada — `nightmareRewards(rarity,false)` devolve zeros e
   * este caminho nem é chamado. O som/fala ficam FORA do updater (footgun 6).
   */
  const handleNightmareWin = useCallback((rewards: NightmareRewards) => {
    /* 🔗 #59b — 👻 PESADELO VENCIDO. `awardBondXP` envolve o MESMO updater que
       grava `markFought` (footgun 6: nada de efeito colateral fora), e o dia é
       o do JOGADOR, como todo ledger de teto do Vínculo. */
    setGameState(prev => awardBondXP({
      ...prev,
      healthPoints: Math.min(prev.maxHealthPoints, prev.healthPoints + (rewards.hearts ?? 0)),
      // O Pesadelo vencido devolve energia pela porta única (`setEnergy`): acerta a regeneração e não reinicia o relógio.
      ...(() => { const e = setEnergy(prev, Date.now(), (cur) => cur + (rewards.energy ?? 0)); return { energyPoints: e.energyPoints, energyClock: e.energyClock }; })(),
      gamePoints: (prev.gamePoints ?? 0) + (rewards.bits ?? 0),
      bitsOrigin: noteFreeBits(prev, rewards.bits ?? 0, playerDayKey(new Date(), prev.playerDayTz)).bitsOrigin,
      // Essência de pesadelo (28/10/2026, REGISTRO §183): o Pesadelo tem elemento próprio.
      essences: applyEssences(prev, [{ id: NIGHTMARE_ELEMENT, qty: rewards.essence ?? 1 }]).essences,
      nightmares: markFought(
        prev.nightmares ?? EMPTY_NIGHTMARES,
        nightmareDayKey(new Date(), prev.rest?.playerDayTz),
      ),
    }, { kind: 'nightmareCleared' }, playerDayKey(new Date(), prev.playerDayTz)));
    setMessageTrigger(prev => prev + 1);
  }, [setGameState]);

  /** Aceita o recomeço. NUNCA apaga progresso — ver `applyFreshStart`. */
  const handleFreshStart = useCallback(() => {
    setGameState(prev => applyFreshStart(prev, new Date()));
    setFreshStartDismissed(true);
    toast(tx('Recomeço aceito. Nada do seu progresso foi tocado.', 'Fresh start taken. None of your progress was touched.'));
  }, [language, setGameState]);

  /* 🔥 Retrospectiva de segunda (utils/weeklyRetro.ts): guarda a forma do início de cada semana. */
  useEffect(() => {
    if (!hasCompletedOnboarding) return;
    setGameState(prev => {
      if (isDemoMode(prev)) return prev;
      const lista = recordWeekStage(prev.stageByWeek, new Date(), prev.evolutionStage);
      return lista === prev.stageByWeek ? prev : { ...prev, stageByWeek: lista };
    });
  }, [hasCompletedOnboarding, gameState.evolutionStage, setGameState]);
  /** Fecha a retrospectiva: marca a segunda como vista e ativa o bônus de retorno da semana (se houver hábito mais difícil). */
  const handleCloseWeeklyRetro = useCallback(() => {
    const agora = new Date();
    setRetroFechada(true);
    setGameState(prev => {
      const hardest = weeklyRetro(prev, agora).hardest;
      return {
        ...prev,
        lastWeeklyRetroDate: mondayOf(agora).toDateString(),
        ...(hardest ? { weeklyBonus: makeWeeklyBonus(hardest.id, agora) } : {}),
      };
    });
  }, [setGameState]);

  /** A Janela de Descanso (Configurações). Só o usuário escolhe os horários. */
  const handleChangeRestWindow = useCallback((window: RestWindow) => {
    setGameState(prev => ({ ...prev, rest: { ...(prev.rest ?? createRestState()), window } }));
  }, [setGameState]);

  // ═══════════════════════════════════════════════════════════════════════════
  // PASSOS (utils/steps.ts) — opcional, e a palavra opcional é literal
  // ═══════════════════════════════════════════════════════════════════════════

  // Este aparelho tem contador? Na PWA (a maior parte da base) a resposta é
  // `false` e NADA de passos aparece em lugar nenhum — sem erro, sem medidor
  // vazio, sem "você está perdendo isto".
  useEffect(() => {
    let cancelled = false;
    isStepsAvailable().then(ok => { if (!cancelled) setStepsAvailable(ok); });
    hasStepsPermission().then(ok => { if (!cancelled) setStepsPermission(ok); });
    return () => { cancelled = true; };
  }, []);

  /* O agregado anterior por REF: `readStepsToday` precisa dele para calcular o
     delta, e colocá-lo nas deps do efeito abaixo reiniciaria o polling a cada
     leitura. */
  const stepsRecordRef = useRef(gameState.steps);
  stepsRecordRef.current = gameState.steps;

  /**
   * Lê o pedômetro só com o app EM FOREGROUND e só com consentimento.
   *
   * `null` NÃO é 0: sem sensor, sem permissão ou com leitura falha o registro
   * anterior fica exatamente como está — zerar o dia por uma leitura que não
   * respondeu seria apagar passo que a pessoa deu.
   */
  useEffect(() => {
    if (gameState.stepsConsent !== 'granted') return;
    let cancelled = false;
    const read = () => {
      if (document.hidden) return;
      readStepsToday(new Date(), stepsRecordRef.current).then(record => {
        if (cancelled || !record) return; // null nunca vira 0
        setGameState(prev => {
          const p = prev.steps;
          // Só grava quando algo mudou: todo setGameState agenda cloud save.
          if (p && p.date === record.date && p.today === record.today && p.baseline === record.baseline) return prev;
          return { ...prev, steps: record };
        });
      }).catch(() => {});
    };
    read();
    const id = setInterval(read, STEPS_POLL_MS);
    document.addEventListener('visibilitychange', read);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', read);
    };
  }, [gameState.stepsConsent, setGameState]);

  /**
   * Consentimento → diálogo do sistema. NUNCA o contrário: chamar
   * `requestStepsPermission` sem ter mostrado `stepsConsentCopy` (que é o que o
   * `StepsCard` renderiza) é bug de conformidade (política do Play + LGPD).
   */
  const handleStepsRequestPermission = useCallback(async () => {
    const granted = await requestStepsPermission();
    setStepsPermission(granted);
    setGameState(prev => ({ ...prev, stepsConsent: granted ? 'granted' : 'declined' }));
  }, [setGameState]);

  /**
   * Recusar. Grava `'declined'` PARA SEMPRE — sem esta marca o cartão voltaria
   * a cada abertura para quem já disse não, e insistir depois de um "não" é
   * assédio, não onboarding. Não existe custo: quem recusa não perde nada.
   */
  const handleStepsDecline = useCallback(() => {
    setGameState(prev => ({ ...prev, stepsConsent: 'declined' }));
  }, [setGameState]);

  /** "Agora não" no CONVITE: grava a recusa e leva ao cartão dos passos nas Configurações (menu), onde dá para mudar de ideia. */
  const irAoCartaoDePassos = useRef(false);
  const handleStepsInviteDecline = useCallback(() => {
    handleStepsDecline();
    irAoCartaoDePassos.current = true;
    goTo('page:settings');
  }, [handleStepsDecline, goTo]);
  const mostrarCartaoDePassos = useCallback((el: HTMLDivElement | null) => {
    if (!el || !irAoCartaoDePassos.current) return;
    irAoCartaoDePassos.current = false;
    // o cartão mora dentro de "Seu ritmo", que nasce fechado: abre antes de rolar
    el.closest('[data-group-open="false"]')?.querySelector<HTMLButtonElement>('[data-group-toggle]')?.click();
    // a página de Configurações é `lazy`: espera ela ocupar o lugar acima do cartão antes de rolar
    window.setTimeout(() => el.scrollIntoView?.({ block: 'center' }), 400);
  }, []);

  /** O convite curto (§283): grava a meta escolhida e SÓ DEPOIS pede a permissão (consentimento antes do diálogo do sistema). */
  const handleStepsInviteAccept = useCallback((goal: number) => {
    setGameState(prev => ({ ...prev, stepGoal: sanitizeStepGoal(goal) }));
    void handleStepsRequestPermission();
  }, [setGameState, handleStepsRequestPermission]);

  /** MISSÃO ESPECIAL DO DIA (REGISTRO §106): UM ponto de fiação. O gauge é creditado sozinho na virada (dailyReset). */
  const specialHasSteps = stepsAvailable === true && gameState.stepsConsent === 'granted' && stepsPermission === true;
  useEffect(() => {
    // Sondagem do sensor pendente = não decide (senão a 1ª abertura do dia trava em descanso).
    if (stepsAvailable === null || (stepsAvailable === true && gameState.stepsConsent === 'granted' && stepsPermission === null)) return;
    setGameState(prev => {
      const now = new Date();
      const next = resolveSpecialMission(prev.specialMission, playerDayKey(now, prev.playerDayTz), {
        hasSteps: specialHasSteps, steps: prev.steps, stepsDayKey: stepsDayKey(now), stepGoal: prev.stepGoal, rest: prev.rest,
      });
      return next === prev.specialMission ? prev : { ...prev, specialMission: next };
    });
  }, [specialHasSteps, stepsAvailable, stepsPermission, gameState.stepsConsent, gameState.steps, gameState.rest, gameState.stepGoal, gameState.playerDayTz, gameState.lastResetDate, setGameState]);

  const handleChangeStepGoal = useCallback((goal: number) => {
    setGameState(prev => ({ ...prev, stepGoal: sanitizeStepGoal(goal) }));
  }, [setGameState]);

  /** Passos de HOJE (0 se o registro é de outro dia — nada é herdado da véspera). */
  const stepsToday = gameState.steps && gameState.steps.date === stepsDayKey(new Date())
    ? gameState.steps.today
    : 0;

  /**
   * SELO DE "VERIFICADO" — declarado pontua, inferido CONFIRMA.
   *
   * O hábito marcado é que vale: ele já rendeu a comida da categoria, já entrou
   * na meta do dia e já alimentou a constância, com ou sem sensor. Isto aqui
   * acrescenta UMA comida e um selo por cima, e só isso. Não existe meta, item
   * ou conquista alcançável apenas com sensor — quem joga na PWA não fica atrás
   * de nada (regra 2 de `utils/steps.ts`).
   *
   * Fora do updater, como todo efeito colateral (footgun 6).
   */
  const grantStepsVerified = useCallback((category: ActivityCategory) => {
    if (!STEP_VERIFIABLE.includes(category)) return;
    if (stepsToday < STEPS_VERIFIED_MIN) return;
    const food = FOOD_BY_CATEGORY[category];
    if (food) {
      setGameState(prev => ({
        ...prev,
        foodInventory: {
          ...prev.foodInventory,
          [food.emoji]: (prev.foodInventory[food.emoji] ?? 0) + 1,
        },
      }));
      dispararFeedAnim(food.emoji);
    }
    toast(tx(`🥾 Verificado pelos seus passos hoje — +1 comida de bônus.`, `🥾 Verified by today's steps — +1 bonus food.`));
  }, [stepsToday, language, setGameState]);

  /* ── TAREFAS LINKADAS A RECURSOS (beta12 §J, `utils/tarefaLink.ts`) ───────────────────────────────────────────────────────────────
     O CHECK AUTOMÁTICO por recurso: só hábito ADOTADO (catálogo com recurso), devido hoje e ainda não feito; passos exigem permissão,
     registro de HOJE e meta batida. Grava a chave `<dia>|<id>` (`tarefaAuto`) ANTES de marcar (1×/dia, nunca desmarca, recarregar não
     refaz) e depois marca pelo MESMO handler do toque manual (mesmo pagamento, sem bônus). A tag "Tarefa" do topo entra na fila
     `autoTags`: uma por vez, depois de qualquer intersticial. */
  const [autoTags, setAutoTags] = useState<string[]>([]);
  const autoCheck = useCallback((gatilho: AutoRecurso, somenteIds?: string[]) => {
    if (demo) return;
    const gs = gameStateRef.current;
    const now = new Date();
    const ids = atividadesParaAutoCheck(gatilho, {
      activities: gs.activities, habitRhythms: gs.habitRhythms, tarefaAuto: gs.tarefaAuto, now, tz: gs.playerDayTz,
      passos: { consent: gs.stepsConsent, steps: gs.steps, stepGoal: gs.stepGoal }, somenteIds,
    });
    if (ids.length === 0) return;
    const dia = playerDayIso(now, gs.playerDayTz);
    const nomes = ids.map(id => gs.activities.find(a => a.id === id)?.name ?? '').filter(Boolean);
    // a ref anda junto: um segundo disparo no MESMO tick (antes do re-render) já enxerga as chaves e não refaz
    gameStateRef.current = { ...gs, tarefaAuto: ids.reduce<string[] | undefined>((l, id) => registrarAuto(l, dia, id), gs.tarefaAuto) };
    setGameState(prev => ({ ...prev, tarefaAuto: ids.reduce<string[] | undefined>((l, id) => registrarAuto(l, dia, id), prev.tarefaAuto) }));
    for (const id of ids) toggleHabitRef.current(id, { auto: true });
    setAutoTags(q => [...q, ...nomes]);
  }, [demo, setGameState]);
  const autoCheckRef = useRef(autoCheck);
  autoCheckRef.current = autoCheck;
  // §357: pós-commit do "Guardar" do Caderno (idempotente: `tarefaAuto` garante 1×/dia por hábito).
  useEffect(() => {
    if (cadernoGuardado > 0) autoCheckRef.current('caderno');
  }, [cadernoGuardado]);
  /* ── PLANEJAR O DIA (06/12/2026, `utils/agendaSave.ts`): a grade do dia e o hábito que a abre ─────────────────────────────────────
     As atividades da grade são separadas de hábitos/tarefas (sem check, sem pontos). O hábito "Planejar o dia" abre a grade e conta como
     feito 1×/dia quando a pessoa confirma ("Plano ok"; criar/apagar não marca, PD-9): o gatilho `agenda` do check automático (mesmo pagamento do toque
     manual, sem bônus). Adoção padrão UMA vez por conta (`agendaSeeded`): removido, nunca volta; aviso único, remoção em 1 toque. */
  const [agendaOpen, setAgendaOpen] = useState(false);
  // D-134: a Lista (3ª aba do widget). Abre pelo botão da Agenda ou por `soulmon://lista` (aba List vazia no widget).
  const [listaOpen, setListaOpen] = useState(false);
  const handleLista = useCallback((f: (l: ListaItem[]) => ListaItem[]) => {
    setGameState(prev => ({ ...prev, lista: f(prev.lista ?? []) }));
  }, [setGameState]);
  // Widget da Home (08/12/2026): agenda vazia/encerrada abre aqui por `soulmon://planejar-dia` (app fechado ou já aberto).
  useEffect(() => {
    const abre = (url?: string) => {
      if (url?.startsWith(WIDGET_PLAN_DAY_URL)) setAgendaOpen(true);
      else if (url?.startsWith(WIDGET_LIST_URL)) setListaOpen(true);
    };
    void CapApp.getLaunchUrl().then(r => abre(r?.url)).catch(() => {});
    const h = CapApp.addListener('appUrlOpen', e => abre(e.url));
    return () => { void h.then(x => x.remove()).catch(() => {}); };
  }, []);
  const handleAgenda = useCallback((f: (a: AgendaState) => AgendaState) => {
    setGameState(prev => ({ ...prev, agenda: f(prev.agenda ?? EMPTY_AGENDA) }));
  }, [setGameState]);
  const confirmarAgenda = useCallback(() => { autoCheckRef.current('agenda'); }, []);
  const agendaSeedAcao = agendaSeedAction({ agendaSeeded: gameState.agendaSeeded, activities: gameState.activities as ReadonlyArray<{ catalogId?: string | null }> });
  useEffect(() => {
    if (demo || !dayPlanActive || agendaSeedAcao === 'none') return;
    if (agendaSeedAcao === 'mark') { setGameState(prev => (prev.agendaSeeded ? prev : { ...prev, agendaSeeded: true })); return; }
    let vivo = true;
    // `semEvento`: adoção automática não é criação do usuário, então não emite `activity_create`.
    void adotarHabitoAgenda({
      carregar: () => import('./data/activityCatalog').then(m => m.ACTIVITY_CATALOG_BY_ID),
      // `confirmed`: adoção padrão não abre a pergunta de "acima do recomendado"; o teto de cota segue valendo (portão).
      commit: item => commitHabitCreate(activitiesFromCatalogChoice([item], language === 'pt-BR'), TELEMETRY_CREATE_PATH.create_modal, { confirmed: true, semEvento: true }),
      marcar: () => setGameState(prev => ({ ...prev, agendaSeeded: true })),
      vivo: () => vivo,
    }).then(entrou => {
      if (entrou > 0) toast(tx('Adicionamos "Planejar o dia" aos seus hábitos. Você pode remover quando quiser.', 'We added "Plan the day" to your habits. You can remove it whenever you like.'), { id: 'agenda-seeded' });
    });
    return () => { vivo = false; };
  }, [demo, dayPlanActive, agendaSeedAcao, commitHabitCreate, language, setGameState]);
  // Passos: a cada leitura (polling de 5 min) ou mudança de meta/permissão/lista, o gatilho reavalia. Abaixo da meta não faz nada (A4).
  useEffect(() => {
    autoCheckRef.current('steps');
  }, [gameState.steps?.today, gameState.steps?.date, gameState.stepGoal, gameState.stepsConsent, gameState.activities.length, gameState.lastResetDate]);

  // Optional auto-sleep schedule: puts the pet to sleep when entering the
  // configured window and wakes it when leaving. Only acts on window EDGES, so
  // a manual wake/sleep inside the window isn't fought by the automation.
  const autoSleepPrevInWindowRef = useRef<boolean | null>(null);
  useEffect(() => {
    const parseHM = (s: string | null, fallback: string) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(s || fallback);
      return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
    };
    const check = () => {
      // D-25/D-26 (dono, 18/10/2026): sono automático SEMPRE ativo — não há mais interruptor; só os horários são editáveis.
      // Chave local ausente: semeia a partir do SAVE (não sobrescreve o horário confirmado em outro aparelho com o 23/07).
      const salvo = gameStateRef.current.rest?.window ?? createRestState().window;
      const rec = reconcileSleepHours(readLocal(STORAGE_KEYS.AUTO_SLEEP_START), readLocal(STORAGE_KEYS.AUTO_SLEEP_END), salvo);
      const startStr = rec.window.start;
      const endStr = rec.window.end;
      if (rec.seed) {
        writeLocal(STORAGE_KEYS.AUTO_SLEEP_START, startStr, { silent: true });
        writeLocal(STORAGE_KEYS.AUTO_SLEEP_END, endStr, { silent: true });
      }
      const start = parseHM(startStr, '23:00');
      const end = parseHM(endStr, '07:00');
      // B2/B5: a janela de descanso (que decide se a noite foi "no horário" e portanto se há pesadelo/sonho) segue o horário do sono
      // automático — antes eram dois horários separados e o pesadelo exigia que o pet dormisse dentro de um deles.
      setGameState(prev => {
        const r = prev.rest ?? createRestState();
        return r.window.start === startStr && r.window.end === endStr ? prev : { ...prev, rest: { ...r, window: { start: startStr, end: endStr } } };
      });
      const nowD = new Date();
      const horario: RestWindow = { start: startStr, end: endStr };
      /* D-23 — A NOITE ARMADA. O lembrete abre o app ~30 min ANTES da janela; se a pessoa fecha antes do início, o
         pet nunca dormiu "no app" e a manhã não tinha noite (logo, nem pesadelo). Aqui: (1) se há marca de noite
         armada e a janela já terminou, grava a noite (onTime, início NOMINAL) e limpa a marca; (2) abrir no período do
         lembrete arma a noite. Decisão em função PURA (`decideArmedNight`/`isInArmPeriod`, utils/restWindow.ts). */
      let armada = readLocal(STORAGE_KEYS.NIGHT_ARMED_AT);
      if (armada) {
        const dec = decideArmedNight(gameStateRef.current.rest ?? createRestState(horario), armada, nowD);
        if (dec.kind === 'record') {
          setGameState(prev => {
            const r = prev.rest ?? createRestState(horario);
            return nightAlreadyRecorded(r, dec.sleptAt) ? prev : { ...prev, rest: { ...recordNight({ ...r, window: dec.window }, dec.sleptAt, dec.wokeAt), window: r.window } };
          });
        }
        if (dec.kind !== 'none') { removeLocal(STORAGE_KEYS.NIGHT_ARMED_AT, { silent: true }); armada = null; }
      }
      /* §189 — a janela passou com o app fechado: conta a noite pela janela (sem XP de descanso). Antes de carimbar a atividade. */
      const perdida = decideMissedWindowNight(gameStateRef.current.rest ?? createRestState(horario), readLocal(STORAGE_KEYS.LAST_ACTIVE_AT), nowD);
      if (perdida) {
        setGameState(prev => {
          const r = prev.rest ?? createRestState(horario);
          return nightAlreadyRecorded(r, perdida.sleptAt) ? prev : { ...prev, rest: { ...recordNight({ ...r, window: horario }, perdida.sleptAt, perdida.wokeAt), window: r.window } };
        });
      }
      writeLocal(STORAGE_KEYS.LAST_ACTIVE_AT, nowD.toISOString(), { silent: true });
      if (!armada && isInArmPeriod(horario, nowD)) writeLocal(STORAGE_KEYS.NIGHT_ARMED_AT, armMark(nowD, horario), { silent: true });
      /* Hipótese 2 do D-23: o app abre FORA da janela com o pet ainda dormindo (a janela acabou com o app fechado).
         `prev === null` não acordava ninguém. Acorda se o sono começou dentro da janela (sesta manual não é desfeita)
         e grava a noite com o fim da janela como despertar, para a manhã certa. */
      if (autoSleepPrevInWindowRef.current === null && readFlag(STORAGE_KEYS.IS_SLEEPING)) {
        const iniciouIso = readLocal(STORAGE_KEYS.SLEEP_STARTED_AT);
        if (shouldWakeOnOpen(horario, iniciouIso, nowD)) {
          const dormiuAt = new Date(iniciouIso as string);
          const acordouAt = nightWakeAt(horario, dormiuAt, nowD);
          setGameState(prev => ({ ...prev, rest: recordNight(prev.rest ?? createRestState(horario), dormiuAt, acordouAt) }));
          removeLocal(STORAGE_KEYS.SLEEP_STARTED_AT, { silent: true });
          writeFlag(STORAGE_KEYS.IS_SLEEPING, false, { silent: true });
          setIsSleeping(false);
        }
      }
      const cur = nowD.getHours() * 60 + nowD.getMinutes();
      // Window may cross midnight (e.g. 23:00–07:00)
      const inWindow = start <= end ? cur >= start && cur < end : cur >= start || cur < end;
      const prev = autoSleepPrevInWindowRef.current;
      autoSleepPrevInWindowRef.current = inWindow;
      // Act on window transitions, plus on the very first check when already
      // inside the window (app opened after bedtime → pet goes to sleep).
      const shouldAct = prev === null ? inWindow : prev !== inWindow;
      if (!shouldAct) return;
      // S43: com o Soulmon numa atividade o sono automático não deita; fica agendado para o fim dela.
      if (inWindow && busyRef.current) { sleepAfterBusyRef.current = true; return; }
      setIsSleeping(sleeping => {
        if (inWindow === sleeping) return sleeping;
        if (inWindow) autoSleepFlagRef.current = true;
        writeFlag(STORAGE_KEYS.IS_SLEEPING, inWindow, { silent: true });
        return inWindow;
      });
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);

  // Carinho: the ONLY way to heal HP. Called by CompanionHUD after every ~2s of
  // rubbing — each grant restores half a heart, capped at 1 full heart PER DAY
  // (so rubbing can't trivialize the daily heart loss). Animation always plays.
  // O teto diário de cura por carinho mora no SAVE (`gameState.careCaps.rubHeal`):
  // no localStorage, PWA + APK davam 2 corações/dia ao mesmo jogador.
  // Bumped when rubbing can't heal because today's cap was reached → pet comments.
  const [healCapSignal, setHealCapSignal] = useState(0);
  /** Ritmo das refeições: o cartão pede a mochila aberta (bump). */
  const [backpackSignal, setBackpackSignal] = useState(0);
  // O sinal é consumido no mesmo ciclo: o HUD desmonta fora da Home e reabriria a Mochila ao voltar.
  useEffect(() => { if (backpackSignal) setBackpackSignal(0); }, [backpackSignal]);
  /* Toque numa notificação → a tela dela (`utils/notificationRoute.ts`). */
  const modalDepth = useModalDepth();
  useDestinoDaNotificacao({
    pronto: !showIntro && hasCompletedOnboarding && hasCompletedTutorial,
    view: currentView,
    modais: modalDepth,
    irPara: goTo,
    abrirFolha: setPendingSheet,
    abrirMochila: () => setBackpackSignal(1),
  });
  // Desktop: o mapa 3D flutuante pede uma área (ponte `soulmonDesktopNav`; fora do Electron não faz nada).
  useDesktopNav({
    pronto: !showIntro && hasCompletedOnboarding && hasCompletedTutorial,
    view: currentView,
    modais: modalDepth,
    bondLevel: bondLevelFor(gameState.totalXP ?? 0),
    irPara: goTo,
    abrirFolha: setPendingSheet,
  });

  const rubContadoDiaRef = useRef<string | null>(null);
  const handlePet = useCallback(() => {
    if (guardWake('pet')) return;
    // Regra em utils/careRules.ts, compartilhada com o app de desktop. A
    // checagem usa só HP (deps estreitas de propósito: CompanionHUD é memo(),
    // e depender do gameState inteiro anularia o memo — footgun 5).
    // Dia do JOGADOR, em fuso fixo do save (`utils/playerDay.ts`), e não o dia
    // do APARELHO: `careCaps.rubHeal` viaja na nuvem, e com `toDateString()` o
    // aparelho adiantado estreava o teto do dia dele mais cedo — o resíduo que
    // o X-4 (commit 9e9f679f) mediu, travou num teste e deixou aberto.
    const today = playerDayKey(new Date(), gameState.playerDayTz);
    // `petPassive` entra na checagem: sem ele o teto lido aqui era sempre 1, e o
    // traço Carinhoso (que o CLAUDE.md declara como "cura até 1,5/dia") era
    // anulado pela checagem de fora antes de a regra pura sequer rodar.
    // `rubDecision` lê o `petPassive` do ESTADO, e não de um parâmetro que quem
    // chama possa esquecer — foi assim que o Traço Carinhoso ficou desligado na
    // prática, barrado em 1,0 enquanto o CLAUDE.md declarava 1,5 (X-6).
    // O GESTO do primeiro dia é o carinho em si, não a cura: pet com vida cheia
    // (`already-full`, o caso de TODO pet novo) recusa a cura e antes nunca
    // marcava o gesto.
    marcarGestoDoDia('pet');
    /* A3 (beta3): a missão "carinho em N dias" conta TODO carinho, curou ou não (vida cheia e teto do dia também contam).
       Um dia conta uma vez só: trava de sessão + contador do dia que já mora no save (`dailyMissions.counts.carinho`). */
    if (rubContadoDiaRef.current !== today) {
      rubContadoDiaRef.current = today;
      if ((dailyForDay(gameState.dailyMissions, today).counts.carinho ?? 0) === 0) contarMissao('rub-days');
    }
    const refused = rubDecision(gameState, today);
    if (refused) {
      // "Já está cheio" é silencioso; "acabou o carinho de hoje" o pet comenta.
      if (refused === 'daily-cap') setHealCapSignal(n => n + 1);
      return;
    }
    // C-4 (run `som-01`): o carinho deixa de soar como um mordisco. Medido: o
    // gesto NAO e pontual — `CompanionHUD.rubTick` chama isto a cada 2 s de
    // arrasto, entao um arrasto de 10 s disparava `playFeed` cinco vezes. Fica
    // sem som ate a decisao de vinculo sobre C-4 fechar (as saidas em aberto sao
    // "variacao do motivo de presenca" ou "nenhum som"); a recusa por teto
    // continua distinguivel pela fala do pet, que e o canal real (R-34).
    // "em 4 DIAS": só a primeira cura do dia conta (o teto diário concede 2–3
    // pedaços de carinho, e cada um somava um "dia").
    if (!rubFalouRef.current) {
      rubFalouRef.current = true;
      falar('rub');
    }
    marcarGestoDoDia('pet');
    atenderRefeicao('pet');
    // O teto é reconferido sobre o `prev` — quem manda é a regra pura, sobre o
    // registro que está no save. Antes chegava aqui `{ healed: 0 }` fixo, o que
    // desligava o teto DENTRO do updater e deixava a trava inteira dependendo da
    // checagem de fora.
    setGameState(prev => applyRub(prev, today).state);
  }, [gameState.healthPoints, gameState.maxHealthPoints, gameState.careCaps, gameState.petPassive, gameState.playerDayTz, gameState.dailyMissions, guardWake]);

  // targetStage é sempre um ID da árvore ('rookie' | 'champion-power' | ...),
  // não mais um nome de exibição — a árvore é única por jogador, então não dá
  // pra inverter nome→id globalmente como antes (DEGENERATION_STAGE_MAP).
  const handleDegenerate = useCallback((targetStage: string) => {
    setGameState(prev => {
      const newHP = getMaxHPForStage(targetStage);
      const newStageLevel = getStageLevel(targetStage);
      /* MESMA regra da degeneração automática, e a função é a de `dailyReset`
         (dona da regra). Aqui havia uma cópia: `= floor(required/2)`, uma
         ATRIBUIÇÃO onde o outro caminho já era PISO + custo fixo. Um mega com
         39 dias perfeitos que descia de propósito caía para 2; o mesmo mega
         que deixava o HP zerar por descuido ficava com 34. O comentário
         prometia "recuperação mais fácil que o descuido" e a linha entregava o
         oposto exato. Não reescreva a expressão aqui — chame a função. */
      const newPerfectDays = degeneratedPerfectDays(prev.perfectDays, newStageLevel);
      const newEvolutionPoints = degeneratedEvolutionPoints(prev.evolutionPoints ?? 0, newStageLevel);

      const desceu = {
        ...prev,
        evolutionStage: targetStage,
        healthPoints: newHP,
        maxHealthPoints: newHP,
        perfectDays: newPerfectDays,
        ...pontosAoMudarDeEstagio(prev, targetStage, newEvolutionPoints),
        degeneratedByHP: false,
        // Reset recent branch window — next evolution reflects habits going forward
        attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
        chipsStage: undefined, // D-97: a contagem de chips é por estágio
        chipsReduceStage: undefined, // idem, chips de redução (limite próprio)
      };
      // 09/11/2026 (dono): quem cai volta ao elemento (e às skills) da forma em que cai (`utils/formaSnapshot.ts`).
      return aoDescerDeForma(prev, desceu);
    });
    playDegenerate();
    setMessageTrigger(prev => prev + 1);
  }, []);

  // Troca lateral (mesmo nível, outra forma já desbloqueada): grátis, só troca a
  // forma. Sem som nem mensagem de queda; a regra é de `utils/trocaLateral.ts`.
  /* Troca lateral + elemento equipado da forma de destino, UMA transição só (10/11/2026): o elemento/ataque/especial vêm da forma
     (`trocarFormaCompleta`) e a chave de arte equipada é sempre uma que JÁ tem imagem — trocar de forma nunca pede imagem nova. */
  const handleSwitchForm = useCallback((targetStage: string, elemento?: string) => {
    setGameState(prev => trocarFormaEstado(prev, targetStage, elemento));
  }, []);

  const handleEvolveToUnlocked = useCallback((targetStage: string) => {
    setGameState(prev => {
      if (!prev.unlockedEvolutions.includes(targetStage)) return prev;

      const newHP = getMaxHPForStage(targetStage);

      return {
        ...prev,
        evolutionStage: targetStage,
        healthPoints: newHP,
        maxHealthPoints: newHP,
        degeneratedByHP: false,
      };
    });
    setMessageTrigger(prev => prev + 1);
    setShowEvolutionChoice(false);
  }, []);

  // Um só handler para o mudo, usado pela SettingsPage (o caminho vivo do jogador,
  // canvas Conta §29). ⚰️ 21/09/2026: o `SettingsModal` ("Ajustes rápidos"), que
  // também o usava, foi apagado — era duplicata da SettingsPage (decisão #37).
  const handleToggleSound = useCallback(() => {
    const mudo = !soundMuted;
    setMuted(mudo);
    setSoundMuted(mudo);
    // E0: o mudo global também cala a trilha; religar devolve só se ela estava ligada por gesto.
    if (mudo) pausarTrilha('mudo'); else retomarTrilha('mudo');
    // som-01 — só a transição LIGADO → MUDO é medida, e só ela. É o
    // único evento que mede o perfil "usuário em público" sendo
    // punido, e ele mede por REJEIÇÃO explícita, nunca por inferência.
    // Religar o som não emite nada: não há decisão pendurada nisso.
    if (mudo) trackSoundOff();
  }, [soundMuted]);
  const escolherIdioma = (lang: Language) => {
    setLanguage(lang);
    writeLocal(STORAGE_KEYS.LANGUAGE, lang, { silent: true });
  };
  /** Jogar do Fliperama (e do chat). `false` = Soulmon dormindo, só o aviso. */
  const abrirJogo = (g: SalaoGame) => { if (guardWake(g)) return false; setArcadeOpen(false); setArcadeGame(g); setArcadeFromHome(true); goTo(areaView('jogos')); return true; };
  /** Comandos pelo chat (`utils/chatLook.ts`): ref vivo com as MESMAS funções das telas. */
  const appLook = useRef<ChatLookApp>(null!);
  appLook.current = { state: gameState, ui: peleApp, theme: temaApp, language: languageBase, setLanguage: escolherIdioma, saveHome: handleSaveHomeDecor, toggleSound: handleToggleSound,
    tutorial: !!coach, goToBuilding: requestGoToBuilding, goTo, startGame: abrirJogo, openMissions: abrirMissoes, openMail: mostraCarta ? openMailbox : null,
    openAgenda: () => setAgendaOpen(true), openGuide: () => setGuideModalOpen(true), openBackpack: () => setBackpackSignal(1) };

  /**
   * DEMO LOCAL (07/10/2026) — o botão DEMO do portão. Monta o save da demo
   * (`buildDemoPatch`: personagem escolhido entre os 5 iniciais, Vínculo 5 por
   * `totalXP`, 3 atividades de cuidado) e abre o jogo SEM login. O updater é PURO
   * (footgun 6): os carimbos de "onboarding concluído" saem fora dele. Sem e-mail,
   * sem `saveId` de conta, sem nuvem — `isDemoMode` cobre o resto.
   */
  const handleStartDemo = useCallback((characterId: StarterId) => {
    const now = new Date();
    const isPt = language === 'pt-BR';
    const patch = buildDemoPatch(characterId, { isPt, dayKey: playerDayKey(now, gameState.playerDayTz), now });
    if (!patch) return;
    writeLocal(STORAGE_KEYS.EGG_TYPE, characterId);
    writeLocal(STORAGE_KEYS.USER_NAME, tx('Visitante', 'Guest'));
    writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
    writeFlag(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
    setUserName(tx('Visitante', 'Guest'));
    setGameState(prev => ({
      ...prev,
      ...patch,
      eggType: characterId,
      maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
      petPassive: rollPetPassive(),
      firstDay: emptyFirstDay(playerDayKey(now, prev.playerDayTz)),
      // O catálogo de metas não abre em cima da demo: ela já nasce com atividades.
      ...(markCatalogOnboardingSeen({}, now) as Record<string, unknown>),
    }));
    setHasCompletedTutorial(true);
    setHasCompletedOnboarding(true);
  }, [language, gameState.playerDayTz, setGameState]);

  /** Sai da demo: apaga o save local e volta ao portão (`utils/demoStart.ts`). */
  const handleLeaveDemo = useCallback(() => { leaveDemo(); }, []);

  const handleCompleteOnboarding = async (data: OnboardingCompleteData) => {
    /* O ponto de partida (B4) é resolvido ANTES de qualquer `await`, e o
       tutorial é dado como feito NO MESMO lote em que o onboarding é dado
       como completo. Até 01/10/2026 a marca do tutorial vinha DEPOIS das
       idas à nuvem (`emailToSaveId`/`cloudLoad`): nesse intervalo o app já
       renderizava "onboarding completo + tutorial pendente" e o tutorial
       antigo ("crie sua 1ª tarefa") piscava — e ficava, se a pessoa fechasse
       o app ali ou se a adoção de um save da nuvem recarregasse a página. */
    // Os ids vêm da própria UI do catálogo; a marca NÃO espera o carregamento
    // (o catálogo é `import()`) — resolver os itens fica para mais abaixo.
    const tutorialFeito = (data.catalogChoice?.itemIds?.length ?? 0) > 0 || !!data.firstTask;
    writeLocal(STORAGE_KEYS.USER_NAME, data.userName);
    setUserName(data.userName);
    // 14/12/2026: "onboarding concluído" só é gravado JUNTO do save do nascimento. Gravado antes das idas à rede, fechar o app
    // (ou um `import()` falhar) no meio abria a Home com o save vazio: um rookie pronto, sem cena de nascimento.
    const concluirOnboarding = () => {
      if (tutorialFeito) {
        writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
        setHasCompletedTutorial(true);
      }
      // Fim do onboarding: perder isto refaz o ritual do zero. AVISA.
      writeFlag(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
      setHasCompletedOnboarding(true);
    };
    // Início BB (17/11/2026): o jogo só abre DEPOIS de o save do nascimento existir (fim desta função). Antes, a Home
    // aparecia durante as idas à nuvem com o save vazio. O "visto" persistente segue gravado aqui (retomada/recarga).

    // E-mail é OPCIONAL no caminho grátis (ver SoulmonOnboarding). Sem ele o
    // jogo roda local, com o saveId aleatório que já existe — e o app pede o
    // e-mail depois, quando houver progresso a perder (ProtectProgressModal).
    const normalizedEmail = data.email.trim().toLowerCase();
    if (normalizedEmail) {
      // O e-mail vira a identidade de sync — mesmo mecanismo do login manual em
      // Configurações (saveId = hash do e-mail).
      const { emailToSaveId, consultarContaNaNuvem, adoptCloudSave } = await import('./utils/cloudSave');
      const { saveTemProgresso } = await import('./utils/backupRing');
      const newSaveId = await emailToSaveId(normalizedEmail);
      writeLocal(STORAGE_KEYS.USER_EMAIL, normalizedEmail);

      // Esse e-mail já tem um Soulmon salvo na nuvem (reinstalação/outro
      // aparelho) — adota o save existente em vez de sobrescrever com uma
      // criatura nova. Precisa de reload: o gameState inteiro muda de baixo do
      // GameStateProvider, o que setGameState não faz de forma segura.
      const consulta = await consultarContaNaNuvem(newSaveId);
      // Só recarrega se o save da nuvem REALMENTE ficou gravado. Falhou =
      // segue o ritual normal com o progresso local, em vez de recarregar num
      // id que não tem dado nenhum por trás.
      if (consulta.estado === 'existente' && saveTemProgresso(consulta.state) && adoptCloudSave(newSaveId, consulta.state, normalizedEmail) === 'ok') {
        window.location.reload();
        return;
      }

      // QA1: com a nuvem INCERTA (rede/5xx/401) o `saveId` NÃO troca. Apontar
      // para o id derivado agora faria o próximo POST (put cego) sobrescrever o
      // save que talvez exista lá; com o e-mail gravado, `reconcileSaveId` na
      // próxima abertura resolve com a rede de volta (adota ou migra).
      if (consulta.estado !== 'incerta') {
        writeLocal(STORAGE_KEYS.SAVE_ID, newSaveId);
        setSaveId(newSaveId);
      }
    }

    const newActivitiesBase: Activity[] = data.initialActivities.map((item, i) => ({
      id: `${Date.now() + i}`,
      name: item.name,
      category: item.category,
      emoji: item.emoji,
      steps: [],
      weekDays: [0, 1, 2, 3, 4, 5, 6],
    }));
    /* B4 (checklist do dono, 01/10/2026): as metas do catálogo (áreas,
       dificuldades, forças e o ponto de partida) agora são respondidas DENTRO
       do onboarding. O que a pessoa manteve vira atividade aqui, com o mesmo
       construtor do intersticial (`activitiesFromCatalogChoice`), e o
       intersticial do catálogo é dado como visto — perguntar de novo seria a
       mesma pergunta duas vezes. Com ≥1 atividade a home já não nasce vazia,
       então o tutorial de "crie sua 1ª tarefa" também não abre (a pergunta
       aberta de objetivo dele seria a terceira cópia da mesma pergunta). */
    // O onboarding já puxou o catálogo (mesmo chunk): a promessa resolve no mesmo tick.
    const catalogById = (data.catalogChoice?.itemIds?.length ?? 0) > 0 ? await loadCatalog().catch(() => ({} as Awaited<ReturnType<typeof loadCatalog>>)) : {};
    const catalogItems = (data.catalogChoice?.itemIds ?? [])
      .map(id => catalogById[id])
      .filter((c): c is NonNullable<typeof c> => !!c);
    const catalogActivities = activitiesFromCatalogChoice(catalogItems, language === 'pt-BR') as unknown as Activity[];
    const newActivities: Activity[] = [...newActivitiesBase, ...catalogActivities];
    // 11/10/2026: a primeira TAREFA do onboarding (esforço 1, sem prazo — o
    // motor de tarefas a trata como qualquer outra; nada de recompensa extra).
    // Tarefa padrão do nascimento (dono, 21/10/2026): execução única; é também o 1º passo do tutorial da Home.
    const firstTasks: Task[] = [meetTask(language === 'pt-BR'), ...(data.firstTask
      ? [{
          id: `onb-${Date.now().toString(36)}`,
          name: data.firstTask.name,
          category: data.firstTask.category,
          emoji: data.firstTask.emoji,
          completed: false,
          effort: 1,
          status: 'open',
          createdAt: new Date().toISOString(),
        } as Task]
      : [])];
    // 01/10/2026 — o perfil do onboarding (forças + o que atrapalha) entra no
    // save nos DOIS caminhos; quem lê é a personalidade do Soulmon.
    const onboardingProfile = onboardingProfileFrom(data.catalogChoice);
    // 20/10/2026 (dono): quem acabou de gerar o Soulmon já respondeu as metas no onboarding — o convite "Set goals" NUNCA reaparece
    // logo depois, mesmo que nenhuma atividade do catálogo tenha sido mantida (antes: só marcava com ≥1 atividade).
    const catalogSeen = markCatalogOnboardingSeen({}, new Date()) as Record<string, unknown>;

    // O horário de dormir do onboarding (25/11/2026): mesmos campos do antigo modal da Home — as chaves do sono automático
    // e `rest.window` + `windowConfirmed`. Só no nascimento: conta que adotou um save da nuvem saiu antes daqui.
    const sono = data.restWindow;
    if (sono) {
      writeLocal(STORAGE_KEYS.AUTO_SLEEP_START, sono.start, { silent: true });
      writeLocal(STORAGE_KEYS.AUTO_SLEEP_END, sono.end, { silent: true });
    }
    const restDoOnboarding = (prev: GameState) => (sono
      ? { rest: { ...(prev.rest ?? createRestState()), window: sono, windowConfirmed: true } }
      : {});

    // Modo demo (utils/monetization.ts): personagem pré-pronto, sem árvore do
    // oráculo — evolui num caminho ÚNICO (getSpriteForStage resolve o sprite
    // via demoCharacterId, ver utils/sprites.ts).
    if (data.mode === 'demo') {
      const premade = PREMADE_CHARACTERS.find(c => c.id === data.demoCharacterId);
      const estagioGratis = initialStageForNewSave();
      if (estagioGratis === 'bb') { const m: BBNascimento = { pago: false }; gravarBBNascimento(m); setBbNasc(m); }
      const demoEgg = migrateEggType(data.demoCharacterId);
      writeLocal(STORAGE_KEYS.EGG_TYPE, demoEgg);
      setGameState(prev => ({
        ...prev,
        activities: newActivities,
        tasks: firstTasks,
        eggType: demoEgg,
        // Início BB: o grátis nasce BB (do pool, pedido depois de o jogo abrir) e vira este inicial no rookie.
        evolutionStage: estagioGratis,
        unlockedEvolutions: [estagioGratis],
        healthPoints: getMaxHPForStage(estagioGratis),
        maxHealthPoints: getMaxHPForStage(estagioGratis),
        maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
        soulmonStages: premade ? getDemoCreatureStages(premade) : [],
        // `petName` só entra quando a pessoa trocou o sugerido — assim o save
        // de quem manteve continua idêntico ao que sempre foi.
        soulmonMeta: premade
          ? { baseName: premade.name, ...(data.petName && data.petName !== premade.name ? { petName: data.petName } : {}) }
          : undefined,
        accountTier: 'demo',
        demoCharacterId: data.demoCharacterId,
        // WP1.12 — a tonalidade escolhida. Cosmética: nenhuma regra a lê.
        demoTint: data.demoTint ?? 0,
        soulGoal: data.soulGoal,
        soulStruggle: data.soulStruggle,
        // Forças + o que atrapalha, em ids do catálogo → `derivePersonality`.
        onboardingProfile: onboardingProfile ?? prev.onboardingProfile,
        // 01/10/2026 (dono): as 20 do teste longo entram no save também no
        // grátis — o upgrade não pergunta de novo (`utils/soulTestAnswers.ts`).
        soulTestAnswers: sanitizeSoulTestAnswers(data.soulTestAnswers) ?? prev.soulTestAnswers,
        rookieExclusivo: sanitizeRookieExclusivo(data.rookieExclusivo),
        receptaculo: data.receptaculo,
        ...catalogSeen,
        ...restDoOnboarding(prev),
        // Prova do consentimento (timestamp + versão dos documentos). Vem do
        // onboarding e entra no save — é o que sobrevive ao cloud save.
        consent: data.consent ?? prev.consent,
        petPassive: rollPetPassive(),
        // WP1.16 — a data de nascimento da criatura, no dia do JOGADOR.
        bornAt: playerDayKey(new Date(), prev.playerDayTz),
        grants: grantsDeQuemNasce(prev.grants),
        /* WP1.3 — o check-in NÃO dispara no D0.
           A fila de intersticiais podia abrir o ritual de planejamento em
           cima de quem tinha acabado de conhecer a criatura: a primeira coisa
           depois do nascimento seria um formulário de metas. Marcar o dia de
           hoje como já feito é o jeito honesto — não é uma exceção escondida
           na fila, é o ritual de hoje considerado cumprido, que é o que ele
           de fato foi (a pessoa acabou de escolher tudo no onboarding). */
        lastCheckInDate: playerDayKey(new Date(), prev.playerDayTz),
        // WP1.3 — o cartão dos três gestos nasce aqui e morre no fim do dia.
        firstDay: emptyFirstDay(playerDayKey(new Date(), prev.playerDayTz)),
      }));
      concluirOnboarding();
      return;
    }

    // Linha de sprite GENÉRICA (visual provisório até a Fase 2 assumir) —
    // sorteada uma vez, determinística pela seed do oráculo. Não é mais uma
    // escolha do jogador; a árvore de verdade é a de soulmonStages.
    const GENERIC_LINES = STARTER_IDS;
    const genericLine = GENERIC_LINES[hashString(String(data.oracleResult.seed)) % GENERIC_LINES.length];
    writeLocal(STORAGE_KEYS.EGG_TYPE, genericLine);
    // Início BB: o pagante nasce BB e o BB EXCLUSIVO (D31) é pedido depois de o jogo abrir. Já revelado no onboarding
    // (fluxo antigo do Velado, `revealSprite` bb) = nada a chocar.
    if (initialStageForNewSave() === 'bb' && data.revealSprite?.formId !== 'bb') {
      const m: BBNascimento = { pago: true, ...(data.oracleResult.creature.bbPrompts ? { prompts: data.oracleResult.creature.bbPrompts } : {}) };
      gravarBBNascimento(m);
      setBbNasc(m);
    }

    // O onboarding É o ritual de nascimento — o pet já nasce Rookie na SUA
    // forma única (sem ovo/baby).
    setGameState(prev => ({
      ...prev,
      activities: newActivities,
      tasks: firstTasks,
      eggType: genericLine,
      evolutionStage: initialStageForNewSave(),
      unlockedEvolutions: [initialStageForNewSave()],
      healthPoints: getMaxHPForStage(initialStageForNewSave()),
      maxHealthPoints: getMaxHPForStage(initialStageForNewSave()),
      maxActivityCap: FORM_REQUIREMENTS.rookie.cap,
      soulmonStages: data.oracleResult.creature.stages,
      fichaJornada: undefined,
      elementoJornada: nascerElementoJornada(data.oracleResult.dominantElement, data.oracleResult.seed),
      /* WP1.1 — ADOTA o desenho que a pessoa acabou de ver no reveal.
         Sem isto o acervo geraria a forma inicial de novo, e a criatura que
         entra no jogo seria OUTRA — a cerimônia teria mostrado um bicho que
         não é o dela. `adopt: 'now'` porque no nascimento não há história a
         proteger (é a exceção que a regra da adoção já prevê). */
      spriteLibrary: data.revealSprite
        ? recordSprite(prev.spriteLibrary ?? emptySpriteLibrary(), data.revealSprite, { adopt: 'now' })
        : prev.spriteLibrary,
      soulmonMeta: {
        seed: data.oracleResult.seed,
        baseName: data.oracleResult.creature.baseName,
        // Idem: batismo só existe no save de quem batizou.
        ...(data.petName && data.petName !== data.oracleResult.creature.baseName
          ? { petName: data.petName }
          : {}),
        dominantElement: data.oracleResult.dominantElement,
        dominantAlignment: data.oracleResult.dominantAlignment,
        dominantRealm: data.oracleResult.dominantRealm,
      },
      accountTier: 'paid',
      demoCharacterId: undefined,
      // §81: o Soulmon pago CHEGA com vida cheia (acima), energia cheia e fome vazia, o relógio da fome já contando.
      ...paidArrivalVitals(Date.now()),
      soulGoal: data.soulGoal,
      soulStruggle: data.soulStruggle,
      onboardingProfile: onboardingProfile ?? prev.onboardingProfile,
      soulTestAnswers: sanitizeSoulTestAnswers(data.soulTestAnswers) ?? prev.soulTestAnswers,
      ...catalogSeen,
      ...restDoOnboarding(prev),
      consent: data.consent ?? prev.consent,
      petPassive: getPassive(data.petPassive)?.id ?? rollPetPassive(),
      bornAt: playerDayKey(new Date(), prev.playerDayTz),
      grants: grantsDeQuemNasce(prev.grants),
      // WP1.3 — idem ao caminho demo: o ritual de planejamento não abre em
      // cima de quem acabou de conhecer a criatura. Ver a nota lá em cima.
      lastCheckInDate: playerDayKey(new Date(), prev.playerDayTz),
      firstDay: emptyFirstDay(playerDayKey(new Date(), prev.playerDayTz)),
    }));
    concluirOnboarding();
  };

  // Segundo onboarding (GameTutorialFlow): uma atividade de entrada, com
  // semântica escolhida explicitamente (tarefa avulsa ou hábito recorrente).
  const handleCompleteTutorial = (item: { name: string; category: ActivityCategory; emoji: string; kind: 'task' | 'habit' }) => {
    writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
    setHasCompletedTutorial(true);
    criarItemInicial(item);
  };
  /* Criação pelo caminho normal de criar (sem a marca do tutorial): usada pela sequência do ONBOARDING_VELADO. */
  const criarItemInicial = (item: { name: string; category: ActivityCategory; emoji: string; kind: 'task' | 'habit' }) => {
    if (item.kind === 'task') {
      const task: Task = {
        id: `tutorial-${Date.now()}`,
        name: item.name,
        category: item.category,
        emoji: item.emoji,
        completed: false,
        status: 'open',
        effort: 1,
        createdAt: new Date().toISOString(),
      };
      commitTaskCreate(task, TELEMETRY_CREATE_PATH.tutorial);
      return;
    }
    const habit: Activity = {
      id: `tutorial-${Date.now()}`,
      name: item.name,
      category: item.category,
      emoji: item.emoji,
      steps: [],
      weekDays: [0, 1, 2, 3, 4, 5, 6],
    };
    commitHabitCreate([habit], TELEMETRY_CREATE_PATH.tutorial);
  };

  // A geração parou por conta NÃO paga (`avisarContaNaoPaga`, spriteGen): a ação do aviso abre o MESMO desbloqueio do "Gerar personagem"
  // (`setUnlockReason('evolution')`), e só se a conta não for paga — conta paga que recebeu um 402 velho não ganha convite.
  useEffect(() => {
    const abrir = () => { if (gameState.accountTier !== 'paid') setUnlockReason('evolution'); };
    window.addEventListener(UNLOCK_NEEDED_EVENT, abrir);
    return () => window.removeEventListener(UNLOCK_NEEDED_EVENT, abrir);
  }, [gameState.accountTier]);

  // Handle reset onboarding (DEBUG ONLY)
  const handleResetOnboarding = () => setResetOnboardingOpen(true);
  const handleConfirmResetOnboarding = () => {
    removeLocal(STORAGE_KEYS.ONBOARDING_COMPLETE);
    removeLocal(STORAGE_KEYS.USER_NAME);
    removeLocal(STORAGE_KEYS.EGG_TYPE);
    window.location.reload();
  };

  /* ── WP1.5 — O SEGUNDO CONVITE DE NOTIFICAÇÃO ─────────────────────────
     O primeiro convite já estava certo: só depois da PRIMEIRA conclusão real.
     O que faltava era o segundo — quem dispensou no dia 1 nunca mais era
     convidado, e no dia 1 ninguém ainda sabe se este app vai importar.
     A regra (as quatro travas: nunca no D0/D1, nunca depois do D3, uma vez
     só, nunca em cima de quem voltou de ausência) mora em `utils/pushPriming.ts`
     e é testada lá; aqui fica só a leitura do estado e a tela. */
  const [primingDispensado, setPrimingDispensado] = useState(
    () => readFlag(STORAGE_KEYS.NOTIFICATION_PRIMING_DISMISSED),
  );
  const primingDePushElegivel = useMemo(() => shouldPrimePush({
    daysWithPet: daysTogether(gameState.bornAt, playerDayKey(new Date(), gameState.playerDayTz)),
    notificationsEnabled,
    // Sem o carimbo de hora (dispensou antes desta versão) a espera de 24h já
    // passou — é a leitura segura, e não reperguntar seria pior que perguntar.
    firstDismissedAt: (() => {
      const at = Number(readLocal(STORAGE_KEYS.NOTIFICATION_PROMPT_DISMISSED_AT));
      if (Number.isFinite(at) && at > 0) return at;
      return readFlag(STORAGE_KEYS.NOTIFICATION_PROMPT_DISMISSED) ? 0 : null;
    })(),
    secondDismissed: primingDispensado,
    returningFromAbsence: gameState.lastDayReport?.welcomeBack === true,
    now: Date.now(),
  }), [
    gameState.bornAt, gameState.playerDayTz, gameState.lastDayReport?.welcomeBack,
    notificationsEnabled, primingDispensado,
  ]);
  /* O priming de push SAI do início de dia (R2, REGISTRO §111): só numa abertura em que nada do início de dia/celebração foi mostrado. */
  const mostrarPrimingDePush = primingDePushElegivel && !presentation.dayStartActive;

  /**
   * As 3 missões da semana, prontas para a tela. DETERMINÍSTICO por semana: a
   * mesma `weekKey` devolve as mesmas três em qualquer aparelho — se a lista
   * mudasse a cada abertura, a pessoa aprenderia a reabrir o app até cair uma
   * fácil, que é o oposto do que missão semanal existe para fazer.
   */
  const missoesDaSemana = useMemo(() => {
    const semana = isoWeekKey(playerDayKey(new Date(), gameState.playerDayTz));
    if (!semana) return [];
    const progresso = forWeek(gameState.weeklyMissions, semana);
    return weeklyMissionsFor(semana).map(mission => {
      const count = progresso.counts[mission.id] ?? 0;
      return {
        mission,
        count,
        done: count >= mission.target,
        claimed: progresso.claimed.includes(mission.id),
      };
    });
  }, [gameState.weeklyMissions, gameState.playerDayTz]);

  /** As marcas "!" / "?" de todo local de missão (`utils/questMarks.ts`, dono da regra). */
  /** O cartão do primeiro dia ainda está de pé? (uma missão: menu de Missões, nunca a lista de tarefas) */
  /* A linha "Take a stroll" do menu: "!" até o Passeio ser concluído NO NPC, "?" (Resgatar) depois, nada quando resgatada. */
  const diaDoPasseio = playerDayIso(new Date(), gameState.playerDayTz);
  /* A tarefa do Stroll na lista da Home (derivada, nunca no save). O título das travessias carrega sob demanda (fora do chunk de entrada). */
  const [tituloPasseio, setTituloPasseio] = useState<((id: string, pt: boolean) => string | null) | null>(null);
  useEffect(() => {
    if (!crossings.active || tituloPasseio) return;
    void import('./utils/travessiaTitles').then(m => setTituloPasseio(() => m.travessiaTitle)).catch(() => { /* sem título o passeio segue só com o rótulo */ });
  }, [crossings.active, tituloPasseio]);
  const homeTasks = useMemo(() => {
    const isPt = language === 'pt-BR';
    const t = strollHomeTask({
      crossings, todayKey: diaDoPasseio, now: new Date(), isPt,
      title: crossings.active && tituloPasseio ? tituloPasseio(crossings.active.challenge, isPt) : null,
    });
    return t && !primeiroDiaAtivo ? [...gameState.tasks, t] : gameState.tasks;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `now` só serve ao createdAt sintético; muda com o dia/estado
  }, [crossings, diaDoPasseio, language, tituloPasseio, primeiroDiaAtivo, gameState.tasks]);
  const marcasDeMissao = useMemo(() => questMarks({
    firstDay: primeiroDiaAtivo,
    passeio: primeiroDiaAtivo ? null : missionMark(crossings, playerDayIso(new Date(), gameState.playerDayTz), Date.now()), // 17/11/2026 (dono): sem Stroll puxado no 1º dia
    passeioReady: !primeiroDiaAtivo && strollLineState(crossings, diaDoPasseio) === 'ready',
    weekly: missoesDaSemana,
    missionProgress,
    ownedBackgrounds: gameState.ownedBackgrounds ?? [],
    missionsClaimed: gameState.missionsClaimed,
    buildings: buildingMarks(gameState.buildingQuests, playerDayKey(new Date(), gameState.playerDayTz), bondLevelFor(gameState.totalXP ?? 0)),
    dailyExtra: dailyMissionsMark(gameState.dailyMissions, playerDayKey(new Date(), gameState.playerDayTz), bondLevelFor(gameState.totalXP ?? 0)),
    firsts: firstTimesMark(gameState.firstTimes, bondLevelFor(gameState.totalXP ?? 0)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [diaDoPasseio, primeiroDiaAtivo, crossings, gameState.playerDayTz, gameState.ownedBackgrounds, gameState.buildingQuests, gameState.dailyMissions, gameState.firstTimes, gameState.missionsClaimed, gameState.totalXP, missoesDaSemana, JSON.stringify(missionProgress)]);

  /** Resgata uma missão diária dos outros recursos (`utils/dailyMissions.ts`). Idempotente: reconfere sobre o `prev` (toque duplo não paga 2×). */
  const resgatarDiaria = useCallback((id: string) => {
    {
      const cur = gameStateRef.current; const dia = playerDayKey(new Date(), cur.playerDayTz);
      const r = claimDaily(cur, dia, bondLevelFor(cur.totalXP ?? 0), id);
      if (r.paid) anunciarMaterial(tx('Missão resgatada', 'Mission claimed'), r.paid, stockOf(r.state.buildingQuests, r.paid) - stockOf(cur.buildingQuests, r.paid));
    }
    setGameState(prev => {
      const r = claimDaily(prev, playerDayKey(new Date(), prev.playerDayTz), bondLevelFor(prev.totalXP ?? 0), id);
      // A diária do Trilho é a ÚNICA ligação do Caderno com a semanal "journal em 3 dias" (REGISTRO §318; no máx. 1 por dia).
      return r.paid && id === 'n-trilho' ? countWeeklyMission(r.state, 'journal-days', new Date()) : r.state;
    });
  }, []);

  /** Resgata uma PRIMEIRA VEZ (missão única). Idempotente sobre o `prev`. */
  const resgatarPrimeira = useCallback((id: string) => {
    {
      const cur = gameStateRef.current; const dia = playerDayKey(new Date(), cur.playerDayTz);
      const r = claimFirst(cur, dia, bondLevelFor(cur.totalXP ?? 0), id);
      if (r.paid) anunciarMaterial(tx('Primeira vez resgatada', 'First time claimed'), r.paid, stockOf(r.state.buildingQuests, r.paid) - stockOf(cur.buildingQuests, r.paid));
    }
    setGameState(prev => claimFirst(prev, playerDayKey(new Date(), prev.playerDayTz), bondLevelFor(prev.totalXP ?? 0), id).state);
  }, []);

  /** Entrar num prédio conta a missão do dia dele (`utils/buildingQuests.ts`). PURO sobre `prev`; sem mudança devolve `prev`. */
  const visitarPredio = useCallback((id: BuildingId) => {
    /* 8.3: o prédio NÃO listado paga o material e a peça do Soulsmith na própria entrada (`applyBuildingEntry`) — não há tela de Resgatar para ele. */
    setGameState(prev => {
      const entrou = applyBuildingEntry(prev, playerDayKey(new Date(), prev.playerDayTz), id);
      const firstTimes = markFirst(entrou.firstTimes, `visit:${id}`);
      return firstTimes === entrou.firstTimes ? entrou : { ...entrou, firstTimes };
    });
  }, []);

  /** Resgata o material do prédio. Idempotente: a recusa é reconferida sobre o `prev` (resgate duplo não paga 2×). */
  const resgatarPredio = useCallback((id: BuildingId) => {
    {
      const cur = gameStateRef.current;
      const r = claimBuildingQuest(cur.buildingQuests, playerDayKey(new Date(), cur.playerDayTz), id, bondLevelFor(cur.totalXP ?? 0));
      if (r.paid) anunciarMaterial(tx('Missão resgatada', 'Mission claimed'), r.paid, stockOf(r.state, r.paid) - stockOf(cur.buildingQuests, r.paid));
    }
    setGameState(prev => {
      const { state, paid } = claimBuildingQuest(prev.buildingQuests, playerDayKey(new Date(), prev.playerDayTz), id, bondLevelFor(prev.totalXP ?? 0));
      // O Soulsmith (07/10/2026): o 1º resgate do prédio concede a peça de nível 1 dele (`utils/forge.ts`); idempotente.
      return paid === null ? prev : applyForgeGrant({ ...prev, buildingQuests: state }, id);
    });
  }, []);

  /** Paga os Emblemas de uma missão pronta. `claimWeekly` é idempotente e
   *  devolve 0 se já estava paga — pagar duas vezes é bug de economia. */
  const resgatarMissao = useCallback((id: WeeklyMissionId) => {
    {
      const cur = gameStateRef.current;
      const semana = isoWeekKey(playerDayKey(new Date(), cur.playerDayTz));
      const missao = semana ? weeklyMissionsFor(semana).find(m => m.id === id) : undefined;
      if (semana && missao) {
        const { emblems } = claimWeekly(forWeek(cur.weeklyMissions, semana), missao);
        if (emblems > 0) mostrarGanho(tx('Missão da semana resgatada', 'Weekly mission claimed'), [{ kind: 'honor', amount: emblems }]);
      }
    }
    setGameState(prev => {
      const semana = isoWeekKey(playerDayKey(new Date(), prev.playerDayTz));
      if (!semana) return prev;
      const progresso = forWeek(prev.weeklyMissions, semana);
      const missao = weeklyMissionsFor(semana).find(m => m.id === id);
      if (!missao) return prev;
      const { progress, emblems } = claimWeekly(progresso, missao);
      if (emblems === 0) return prev;
      return { ...prev, weeklyMissions: progress, emblems: (prev.emblems ?? 0) + emblems };
    });
  }, []);

  /* WP5.1 — a oferta no primeiro dia perfeito. Quatro travas, e nenhuma delas
     mora nesta tela: nunca no D0 (vender antes de entregar), nunca em cima de
     quem voltou de uma ausência (quem some e volta encontra saudade, não
     vitrine), no máximo 1×/semana e só para quem ainda não comprou. */
  const ofereceNoRelatorio = useMemo(() => {
    const hoje = playerDayKey(new Date(), gameState.playerDayTz);
    const semana = isoWeekKey(hoje);
    if (!semana) return false;
    return shouldOfferAtValueMoment({
      dismissed: gameState.offerDismissed === true,
      tier: gameState.accountTier,
      wasPerfect: gameState.lastDayReport?.wasPerfect === true,
      welcomeBack: gameState.lastDayReport?.welcomeBack === true,
      daysWithPet: daysTogether(gameState.bornAt, hoje),
      lastShownWeek: gameState.offerShownWeek ?? null,
      currentWeek: semana,
    });
  }, [
    gameState.accountTier, gameState.lastDayReport, gameState.bornAt,
    gameState.playerDayTz, gameState.offerShownWeek,
  ]);

  /* 13.11 (dono, 14/09/2026; STATUS i) — a semana da oferta conta ao MOSTRAR,
     não ao tocar. Carimbar `offerShownWeek` derruba `ofereceNoRelatorio` no
     mesmo render, então o relatório ABERTO segura o convite por um trinco
     próprio (a data do relatório); dispensar continua vencendo tudo. */
  const [ofertaMostradaEm, setOfertaMostradaEm] = useState<string | null>(null);
  useEffect(() => {
    if (interstitial !== 'dailyReport' || !ofereceNoRelatorio) return;
    const report = gameState.lastDayReport;
    if (!report || ofertaMostradaEm === report.date) return;
    const semana = isoWeekKey(playerDayKey(new Date(), gameState.playerDayTz));
    setOfertaMostradaEm(report.date);
    if (semana) setGameState(prev => ({ ...prev, offerShownWeek: semana }));
  }, [interstitial, ofereceNoRelatorio, gameState.lastDayReport, gameState.playerDayTz, ofertaMostradaEm, setGameState]);
  const mostraOfertaNoRelatorio = gameState.offerDismissed !== true
    && (ofereceNoRelatorio || (!!gameState.lastDayReport && ofertaMostradaEm === gameState.lastDayReport.date));

  const dispensarPriming = useCallback(() => {
    setPrimingDispensado(true);
    writeFlag(STORAGE_KEYS.NOTIFICATION_PRIMING_DISMISSED, true, { silent: true });
  }, []);

  // Handle toggle notifications
  // Pedido do dono (07/10/2026): ao LIGAR, sempre o pedido NATIVO da plataforma
  // (decisor puro em `utils/notificationPermission.ts`). No web o pedido tem de
  // nascer dentro do gesto — por isso nenhum `await` de outra coisa antes dele.
  const handleToggleNotifications = async () => {
    notifTouchedRef.current = true;
    if (!notificationsEnabled) {
      const platform = platformForPermission();
      const action = decidePermissionAction({
        platform, state: await readPlatformPermission(), trigger: 'toggle',
        firstOpenAsked: readFlag(STORAGE_KEYS.NOTIFICATION_FIRST_OPEN_ASKED),
      });
      let granted = action === 'register';
      if (action === 'request') granted = (await requestPlatformPermission()) === 'granted';
      if (granted) {
        setNotificationsEnabled(true);
      } else {
        // Negada e o sistema não pergunta mais: o caminho, em texto curto.
        const g = settingsGuidance(platform, language === 'pt-BR');
        toast.warning(g.title, {
          description: g.description,
          duration: 8000,
          ...(platform === 'native' ? {
            action: {
              label: tx('Abrir ajustes', 'Open settings'),
              onClick: () => { void openSystemNotificationSettings(); },
            },
          } : {}),
        });
      }
    } else {
      // Disable notifications
      // WP0.11 — desligar o push é o sinal mais direto de que a régua de
      // notificação passou do ponto, e não era medido. Sem prop: é o FATO,
      // nunca o motivo (motivo exigiria perguntar, e perguntar na saída é
      // exatamente o padrão escuro que este produto recusa).
      track('push_optout');
      setNotificationsEnabled(false);
    }
  };

  // Splash de abertura — sempre exibido brevemente antes de tudo o mais.
  if (showIntro) {
    return <IntroScreen onFinish={() => setShowIntro(false)} />;
  }

  // E1 (QA rodada 2): o selo de "sem sinal" era montado só na Home, então o
  // onboarding, o tutorial e o ritual de upgrade — as três telas com mais
  // chamada de rede por minuto (login, geração da criatura, compra) — não
  // sabiam dizer que estavam offline. O mesmo selo, acima dos três `return`.
  const selo = <OfflineSeal language={language} topOffset={8} />;

  // Opening para todos (dono, 01/12/2026): conta antiga vê UMA vez, antes do ChocarBB e de qualquer modal (retorno cedo, com Pular).
  if (!isEmbedMode() && deveTocarAberturaGeral(hasCompletedOnboarding, gameState.coachSeen)) {
    return <Suspense fallback={null}><IntroCinematica language={language} onDone={() => setGameState(prev => markCoachSeen(prev, ABERTURA_GERAL_KEY))} /></Suspense>;
  }

  // Opening antes do login, só na 1ª abertura de quem é novo (com Pular). Retorno cedo: nada da fila de apresentação monta por cima.
  if (!hasCompletedOnboarding && introCinePendente) {
    // Ordem do dono: idioma (só se ainda não escolheu) -> opening no idioma escolhido -> resto.
    if (!isEmbedMode() && !idiomaEscolhido) {
      return <Suspense fallback={null}><SeletorIdiomaAbertura onEscolher={(l, extra) => { writeLocal(STORAGE_KEYS.LANGUAGE, l, { silent: true }); setLanguage(l); if (extra) void trocarIdiomaExtra(extra); setIdiomaEscolhido(true); }} /></Suspense>;
    }
    return <Suspense fallback={null}><IntroCinematica language={language} onDone={() => setIntroCinePendente(false)} /></Suspense>;
  }

  // Show onboarding if not completed — Soulmon: quiz da alma no lugar do ovo
  if (!hasCompletedOnboarding) {
    return (
      <>
        {selo}
        <Suspense fallback={<ScreenSkeleton language={language} />}><SoulmonOnboarding onComplete={handleCompleteOnboarding} onLanguageChange={setLanguage} onStartDemo={handleStartDemo} obterBB={veladoOn ? obterBBDoSorteio : undefined} obterBBExclusivo={veladoOn ? obterBBExclusivo : undefined} /></Suspense>
      </>
    );
  }

  // INÍCIO BB: o BB ficou pronto — o chocar em TELA CHEIA (tocar até rachar; a apresentação só com a arte carregada).
  if (chocarAberto && spriteBB) {
    return (
      <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {selo}
        <ChocarBB language={language} spriteUrl={spriteBB} nome={nomeDoBB} falas={falasDoBB} sizeSeed={sizeSeedOf(gameState)} onDone={terminarChocar} />
      </Suspense>
    );
  }

  // ONBOARDING_VELADO: a sequência narrativa no lugar do tutorial, depois do ritual e do nascimento.
  if (veladoOn && !sequenciaVista && !gameState.demoCharacterId) {
    const terminarSequencia = () => {
      writeFlag(STORAGE_KEYS.ONBOARDING_VELADO_VISTO, true, { silent: true });
      writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
      setHasCompletedTutorial(true);
      setSequenciaVista(true);
    };
    return (
      <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {selo}
        <SequenciaReal language={language} onDone={terminarSequencia} ligacoes={{
          tasks: gameState.tasks,
          maxActivities: activityCap,
          onCreateTask: criarItemInicial,
          onCompleteTask: handleToggleTask,
          foodInventory: gameState.foodInventory,
          onFeed: handleFeed,
          spriteUrl: displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? (petChocando ? PLACEHOLDER_ART.forming : getSpriteForStage(gameState.evolutionStage, petLine)),
          petName: soulmonDisplayName(gameState.soulmonMeta) || undefined,
          evolutionStage: gameState.evolutionStage,
          demoCharacterId: petLine,
        }} />
      </Suspense>
    );
  }

  // Segundo onboarding: tutorial do jogo + criação obrigatória da 1ª tarefa —
  // mostrado uma vez, depois que o Soulmon já nasceu, antes de liberar o app.
  if (!hasCompletedTutorial) {
    return (
      <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {selo}
        <GameTutorialFlow
          language={language}
          maxActivities={activityCap}
          existingActivitiesCount={contaCotaDeHabitos(gameState.activities)}
          /* WP1.4 — o que a pessoa escreveu volta como a PRIMEIRA área da
             lista. Casamento por palavra-chave, no aparelho: o texto não sai
             daqui (decisão D8, e `_redact.js` já declarava a mesma linha). */
          soulGoal={gameState.soulGoal}
          soulStruggle={gameState.soulStruggle}
          /* A criatura que acabou de nascer, no vidro do tutorial (canvas
             Onboarding-funil D-O13): o mesmo sprite/tonalidade da Home. */
          spriteUrl={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? (petChocando ? PLACEHOLDER_ART.forming : getSpriteForStage(gameState.evolutionStage, petLine))}
          petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
          demoTint={gameState.demoCharacterId ? gameState.demoTint : undefined}
          onComplete={handleCompleteTutorial}
        />
      </Suspense>
    );
  }

  /* REACEITE (QA-13, REGISTRO §185): quem já passou do onboarding mas não consentiu à versão ATUAL dos
     documentos (save antigo sem registro, ou aceite de versão anterior) fica nesta tela até aceitar. Grava o
     registro da versão atual; o banner informativo (#24) deixa de aparecer porque o consentimento passa a ser vigente. */
  // /embed (13/11/2026): sem termo e SEM gravar consentimento — no embed nada sai do aparelho (embedGates.ts).
  if (exigeTermo(gameState.consent)) {
    return (
      <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {selo}
        <ConsentGate language={language} onAccept={() => setGameState(prev => ({ ...prev, consent: buildConsentRecord(new Date()) }))} />
      </Suspense>
    );
  }

  // Ritual do oráculo pós-compra — ocupa a tela inteira como o onboarding, mas
  // sem intro nem cadastro (ver SoulmonOnboarding mode='upgrade').
  if (upgradeRitual) {
    return (
      <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {selo}
        <SoulmonOnboarding
          mode="upgrade"
          // 01/10/2026: com as 20 do teste já no save (grátis), o ritual pula o teste.
          savedTestAnswers={gameState.soulTestAnswers}
          introPetPassive={gameState.petPassive}
          introCategories={gameState.activities.map(a => a.category)}
          onComplete={handleCompleteOnboarding}
          onRevealed={handleUpgradeRevealed}
          onCancel={() => setUpgradeRitual(false)}
        />
      </Suspense>
    );
  }

  /* ── CONTEÚDO DO LABORATÓRIO E DO HALL (minimal-ui F5) ──────────────
     Montado aqui, antes do `return`, porque cada peça mora em DOIS lugares
     ou dentro do `AreaSheet`: Estatísticas é também página do menu da Home
     (D6), e Evolução/Soulmon/Biblioteca só existem dentro da folha do lote.
     Nenhuma regra nasce aqui — são os mesmos componentes e handlers de antes
     (`EvolutionPath` + `handleEvolveRequest`, `LibraryPage`), só reempacotados. */
  const statsPage = (<Suspense fallback={<ScreenSkeleton language={language} />}><StatsPage
              /* WP1.6 — a MESMA peça do reveal, agora como lembrança. */
              birth={gameState.bornAt || gameState.soulmonMeta?.baseName || gameState.demoCharacterId ? {
                /* ⚠️ O jogador GRÁTIS tinha o cartão de nascimento
                   permanentemente sem criatura (auditoria de 06/09/2026):
                   `displaySprite` lê o ACERVO, e o demo nunca gera sprite —
                   embora a arte dele exista e seja desenhada todo dia na Home
                   por `getSpriteForStage`.
                   A regra "nunca arte de reserva" no `BirthCard` foi escrita
                   para o oráculo, onde reserva significa OUTRA criatura. No
                   demo o pré-pronto É a criatura da pessoa, então a regra
                   estava bloqueando justamente o caso em que ela não se
                   aplica — e a faixa grátis é a que menos posse recebe. */
                spriteUrl: displaySprite(spriteVisor, 'rookie')?.url
                  ?? (petLine
                    ? getSpriteForStage('rookie', petLine)
                    : null),
                name: soulmonDisplayName(gameState.soulmonMeta) || '—',
                soulGoal: gameState.soulGoal ?? null,
                bornAt: gameState.bornAt ?? null,
              } : null}
              completedTasks={gameState.completedTasks}
              activityStats={gameState.activityStats}
              language={language}
              gamePoints={gameState.gamePoints}
              totalXP={gameState.totalXP}
              streakDays={gameState.totalPerfectDays ?? 0}
              soulLevelText={soulLevelLine(soulLevel(gameState), gameState.degeneratedByHP === true, language)}
              powerPoints={gameState.powerPoints}
              harmonyPoints={gameState.harmonyPoints}
              benevolencePoints={gameState.benevolencePoints}
              petPassive={gameState.petPassive}
              carePattern={carePatternReading.confident ? carePatternReading.pattern : null}
              /* Janela de Descanso: esconde os números da tela, preserva as
                 recompensas (DECISÕES §13 V3; canvas §27, achado 6). */
              hideMetrics={gameState.rest?.hideMetrics === true}
              /* WP2.11 — "N dias juntos". Lê de `bornAt` (WP1.16) e não de um
                 segundo contador: três guardas propuseram medir "há quanto
                 tempo" de três jeitos diferentes, e uma fonte só é o conserto.
                 `null` quando o save não tem data — e aí a linha não aparece,
                 em vez de aparecer com um número inventado. */
              daysTogether={daysTogether(gameState.bornAt, playerDayKey(new Date(), gameState.playerDayTz))}
              season={{
                state: gameState.season,
                counters: {
                  totalPerfectDays: gameState.totalPerfectDays ?? 0,
                  dungeonRunsCompleted: gameState.dungeonRunsCompleted ?? 0,
                },
                rest: gameState.rest,
              }}
              journey={{
                unlockedEvolutions: gameState.unlockedEvolutions,
                soulmonStages: gameState.soulmonStages,
                totalPerfectDays: gameState.totalPerfectDays,
                dungeonKills: gameState.dungeonKills,
                dungeonRunsCompleted: gameState.dungeonRunsCompleted,
                dinoBest: gameState.dinoBest,
                droppedItems: gameState.droppedItems,
                soulGoal: gameState.soulGoal,
              }}
            /></Suspense>);
  const potionContent = (onBack: () => void) => (
    <Suspense fallback={null}><ElementPotionSheet
            open
            inline
            language={language}
            essences={gameState.essences}
            inventory={gameState.foodInventory}
            onBuyFlask={handleBuyFlask}
            recompensa={<FlaskRewards pontos={pontosDaConta(gameState)} grants={gameState.grants} onClaim={handleClaimFrascos} />}
            unlocked={gameState.defeatedElements}
            onBack={onBack}
            onCraft={(id) => {
              // A regra (e a reconferência do saldo sobre o `prev`) mora em `utils/elementPotion.ts`; o toast é efeito, fora do updater.
              if (!isPotionUnlocked(id, gameState.defeatedElements) || !canAffordPotion(gameState.essences, id, gameState.foodInventory)) return false;
              setGameState(prev => craftPotion(prev, id));
              return true;
            }}
          /></Suspense>
  );
  const labContent = (
    <>
          {/* As antigas abas Evolução/Soulmon/Stats saíram (29/09/2026): cada
              uma virou uma construção do mapa do Laboratório (`AreaView`), que
              escolhe `labTab` ao abrir a folha. */}
          {/* Ponto de conversão natural: quem está de frente para a árvore de
              um personagem de demonstração (as 3 linhas iguais) é exatamente
              quem entende o que a própria árvore significa. Só aqui e no
              limite de criação — em nenhum outro lugar do jogo. */}
          {labTab === 'evolution' && gameState.demoCharacterId && !demo && (
            <div style={{ padding: '0 4px 10px' }}>
              <UnlockNudge
                language={language}
                reason="evolution"
                variant={gameState.accountTier === 'paid' ? 'reveal' : 'buy'}
                onOpen={() => {
                  if (gameState.accountTier === 'paid') setUpgradeRitual(true);
                  else setUnlockReason('evolution');
                }}
              />
            </div>
          )}

          {labTab === 'evolution' && evolucaoPaga(veladoOn, gameState) && (
            <div style={{ padding: '0 4px 10px' }}>
              <UnlockNudge language={language} reason="evolve-free" onOpen={() => setUnlockReason('evolve-free')} />
            </div>
          )}

          {labTab === 'evolution' && (
            <Suspense fallback={<ScreenSkeleton language={language} />}><EvolutionPath
              currentStageId={gameState.evolutionStage}
              evolucaoPaga={evolucaoPaga(veladoOn, gameState)}
              revelacaoPendente={revelacaoPendente(gameState)}
              currentBranch={getDominantBranch() === 'balanced' ? 'harmony' : getDominantBranch() as 'power' | 'harmony' | 'benevolence'}
              powerPoints={gameState.powerPoints}
              harmonyPoints={gameState.harmonyPoints}
              benevolencePoints={gameState.benevolencePoints}
              evolutionPoints={gameState.evolutionPoints ?? 0}
              todayGauge={gaugeContribution(dailyDone, gameState.evolutionStage)}
              incubating={incubandoAgora}
              bbPronto={isBBStage(gameState.evolutionStage) && gaugeFull(gameState.evolutionPoints, gameState.evolutionStage, gameState.unlockedEvolutions, gameState.totalXP)}
              gaugeGoal={gaugeGoalFor(gameState.evolutionStage, gameState.unlockedEvolutions)}
              glitchtamaBuffAte={glitchtamaBuffAtivo(gameState.glitchtamaUsadoEm, Date.now()) ? glitchtamaExpiraEm(gameState.glitchtamaUsadoEm) : undefined}
              goldenBuffAte={goldenBuffAtivo(gameState.goldenGlitchtamaUsadoEm, Date.now()) ? goldenExpiraEm(gameState.goldenGlitchtamaUsadoEm) : undefined}
              onDegenerate={handleDegenerate}
              onSwitchForm={handleSwitchForm}
              stages={stagesNomeadas}
              eggType={gameState.eggType}
              demoCharacterId={petLine}
              unlockedEvolutions={gameState.unlockedEvolutions}
              evolutionLocked={gameState.evolutionLocked ?? false}
              onToggleEvolutionLock={handleToggleEvolutionLock}
              // O visor da forma atual é o gesto (V2): com a barra cheia e o
              // cadeado aberto, o toque abre a MESMA cerimônia que o HUD abre.
              onEvolveRequest={handleEvolveRequest}
              language={language}
              carePattern={carePatternReading.confident ? carePatternReading.pattern : null}
              spriteLibrary={spriteVisor}
              spriteLibraryReal={acervoNaTela}
              formasAlt={gameState.formasAlt}
              formaAltEquipada={gameState.formaAltEquipada}
              onEquipFormaAlt={handleEquipFormaAlt}
              dominantElement={petElementOf(gameState)}
              onTuneVisor={handleTuneVisor}
              onRetrySprite={handleRetrySprite}
              onRevertVisor={handleRevertVisor}
              onSeenTune={handleSeenTune}
              // O lote VIVO: sem esta prop o card `GERANDO` (§2.2) existia na
              // copy e em `cardState` e nunca aparecia em runtime.
              generatingSprites={spriteGen.generating}
              forecastBranch={resolveBranch(
                { power: gameState.powerPoints, harmony: gameState.harmonyPoints, benevolence: gameState.benevolencePoints },
                carePatternReading,
                gameState.currentBranch,
              )}
            /></Suspense>
          )}

          {/* "GERAR A APARÊNCIA DE NOVO" mora no CENTRO DE EVOLUÇÃO (27/10/2026, pedido do dono; antes era do Perfil): é sobre o desenho da
              forma, e o desenho da forma é o que esta página mostra. O MESMO componente e o mesmo gancho (`useRegenAparencia`) — só mudou o lugar. */}
          {labTab === 'evolution' && (
            <div style={{ marginTop: 16 }} data-testid="evolucao-regen-aparencia">
              <Suspense fallback={<ScreenSkeleton language={language} variant="inline" />}>
                <RegenAparencia
                  language={language}
                  state={regenAparencia}
                  currentUrl={spriteAcervo.previousSprites?.[chaveAtual]?.url}
                  newUrl={spriteAcervo.sprites[chaveAtual]?.url}
                />
              </Suspense>
            </div>
          )}

          {/* RENASCIMENTO — mora na página de Evolução porque é o último
              degrau da escada que essa página conta, e só aparece para quem
              PODE (ultra + comprou + nunca usou). Nunca abre sozinho: o
              convite é um card, o gesto é do jogador. Quem já renasceu vê a
              marca, não o botão — é um registro, não uma oferta repetida. */}
          {labTab === 'evolution' && canRebirth(gameState) && (
            <div
              data-rebirth-block
              style={{ marginTop: 16, padding: 12, borderRadius: 'var(--sm2-radius-md)', border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)', display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <p style={{ ...sm2Text, margin: 0 }}>
                {tx('Sua criatura chegou ao topo. Você pode devolvê-la ao ovo e escolher quem ela renasce.', 'Your creature reached the top. You can return them to the egg and choose who they are reborn as.')}
              </p>
              {/* "Rebirth" primário com `egg` 24 pelado (canvas EVO-16). */}
              <button
                type="button"
                onClick={() => setRebirthOpen(true)}
                style={{ ...sm2Button('primary'), width: '100%' }}
              >
                <Icon name="egg" size={24} tone="inherit" />
                {tx('Renascimento', 'Rebirth')}
              </button>
            </div>
          )}
          {/* ⚠️ A recusa MOTIVADA, que a auditoria de 06/09/2026 achou morta.
              `rebirthRefusal` distingue `not-paid` de `not-ultra` justamente
              porque cada motivo tem uma saída diferente — e o app só usava
              `canRebirth`, então um jogador `demo` no ultra via NADA, enquanto
              o guia prometia o Renascimento a todos sem dizer que é pago.
              Beco sem saída no ponto mais alto da escada, para o usuário mais
              engajado que existe.
              Só o `not-paid` vira convite: `not-ultra` é "continue subindo" (a
              própria página já conta isso) e `already-used` é registro, não
              oferta repetida. O motivo de telemetria continua sendo
              `evolution` porque é literalmente onde o card está. */}
          {/* Canvas Evolução EVO-20: a recusa `not-paid` é o MESMO card-convite
              âmbar, sem frase em cima — a frase antiga dizia "chegou ao topo"
              para um rookie demo, porque `rebirthRefusal` responde `not-paid`
              antes de olhar o estágio. E só quando o convite do demo (o
              primeiro bloco da página) não está montado: dois convites iguais
              na mesma tela é cobrança, não convite. */}
          {labTab === 'evolution' && rebirthRefusal(gameState) === 'not-paid' && !gameState.demoCharacterId && !demo && (
            <div style={{ marginTop: 16 }} data-rebirth-block>
              <UnlockNudge
                language={language}
                reason="evolution"
                onOpen={() => setUnlockReason('evolution')}
              />
            </div>
          )}
          {/* Copy §5.4 (21/09/2026): `not-ultra` ganha a sua frase — contexto
              em `sm2Hint`, e acabou. NÃO vira convite nem botão: a saída é a
              própria página, que já conta a escada (canvas Evolução §24:
              "not-ultra sem convite"). Só fora do demo, que tem o convite dele. */}
          {labTab === 'evolution' && rebirthRefusal(gameState) === 'not-ultra' && !gameState.demoCharacterId && (
            <p style={{ ...sm2Hint, marginTop: 16, textAlign: 'center' }} data-rebirth-block>
              {tx('O padrão ainda não chegou ao limite do que esta forma ocupa.', "The pattern hasn't yet reached the edge of what this form can hold.")}
            </p>
          )}
          {/* Combate v3 / PR7: Renascimento = conta paga + Vínculo. Paga e no ápice, mas com o Vínculo ainda
              abaixo do portão (`utils/gates.ts`): texto neutro com o Vínculo pedido, sem botão e sem compra
              (o Vínculo nunca é pago). */}
          {labTab === 'evolution' && rebirthRefusal(gameState) === 'low-bond' && !gameState.demoCharacterId && (
            <p style={{ ...sm2Hint, marginTop: 16, textAlign: 'center' }} data-rebirth-block data-rebirth-low-bond>
              {gateLine('renascimento', bondLevelFor(gameState.totalXP ?? 0), language)}
            </p>
          )}
          {/* EVO-21: o registro — linha 12 `muted` com `egg` FILL 1 20; memória,
              nunca oferta repetida (a linha `rebirth` do save nunca é apagada).
              Copy §5.6: a 2ª frase é a família obrigatória da §11 ("É ele.
              Ainda é ele.") — sem ela, somada a "parte da alma" e ao fato de
              renascer ser compra, a cena lê como morte de um ente. Proibidas
              aqui: morrer, morte, partir, despedida, adeus. */}
          {labTab === 'evolution' && gameState.rebirth && (
            <p style={{ ...sm2Hint, marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }} data-rebirth-block>
              <Icon name="egg" size={20} fill={1} tone="muted" />
              <span>
                {language === 'pt-BR'
                  ? `Já aconteceu, uma vez. Renasceu do ${gameState.rebirth.fromStage} como "${gameState.rebirth.criatura}". É ele. Ainda é ele.`
                  : `It already happened, once. Reborn from ${gameState.rebirth.fromStage} as "${gameState.rebirth.criatura}". Same pattern. Still the same one.`}
                {/* Fase 3 (decisão 1): o traço que ficou do ciclo anterior — o
                    mundo nomeia o que continuou, nunca o que se perdeu (L4/L5). */}
                {gameState.rebirth.heranca && ELEMENT_INFO[gameState.rebirth.heranca.elemento as ElementId] && (
                  <span data-rebirth-heranca={gameState.rebirth.heranca.elemento}>
                    {language === 'pt-BR'
                      ? ` Do ciclo anterior ficou ${ELEMENT_INFO[gameState.rebirth.heranca.elemento as ElementId].name.pt.toLowerCase()}.`
                      : ` From the previous cycle, ${ELEMENT_INFO[gameState.rebirth.heranca.elemento as ElementId].name.en.toLowerCase()} stayed.`}
                  </span>
                )}
              </span>
            </p>
          )}

          {labTab === 'pet' && (
            <Suspense fallback={<ScreenSkeleton language={language} />}><PetPage
              headingLevel={2}
              stages={stagesNomeadas}
              dominantElement={petElementOf(gameState)}
              achievements={unlockedAchievements(gameState)}
              achievementLevels={achievementLevels(gameState)}
              achievementProgress={achievementProgress(gameState)}
              achievementPoints={pontosDaConta(gameState)}
              recompensa={<FlaskRewards pontos={pontosDaConta(gameState)} grants={gameState.grants} onClaim={handleClaimFrascos} />}
              unlockedEvolutions={gameState.unlockedEvolutions}
              currentStageId={gameState.evolutionStage}
              demoCharacterId={petLine}
              petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
              savedSkills={gameState.soulmonSkills}
              fichaJornada={gameState.fichaJornada}
              petSeed={petSeed}
              onSkillsComputed={handleSkillsComputed}
              savedClassTitles={gameState.soulmonClassTitles}
              onClassTitlesComputed={handleClassTitlesComputed}
              savedCompanheiro={gameState.soulmonCompanheiro}
              onCompanheiroComputed={handleCompanheiroComputed}
              language={language}
            /></Suspense>
          )}

          {/* POSE do Soulmon ("Virar" e "Soulmon voando"): mora só aqui desde 30/11/2026 (dono). Escrita por
              `applySpritePose` e vale para TODOS (grátis, demo e pago): nenhum tier a esconde. */}
          {labTab === 'pet' && (
            <div style={{ marginTop: 16 }} data-testid="pet-virar">
              <SpritePoseRows language={language} pose={gameState.spritePose} />
            </div>
          )}

          {/* DEX DE SONHOS na página do PET, e não em Configurações: é uma
              COLEÇÃO do bicho — cenas dele dormindo —, então mora onde já vive
              a ficha dele (formas, descrições, habilidades). Em Configurações
              ele leria como um painel de métrica de sono, que é exatamente a
              leitura que a Parte 3 do plano manda evitar. */}
          {labTab === 'pet' && (
            <div style={{ marginTop: 16 }}>
              <Suspense fallback={<ScreenSkeleton language={language} />}>
                <DreamDex rest={gameState.rest ?? createRestState()} language={language} />
              </Suspense>
            </div>
          )}

          {/* ESSÊNCIAS dos elementos (28/10/2026, REGISTRO §183): logo abaixo dos Sonhos; só as com quantidade > 0; só coleta. */}
          {labTab === 'pet' && Object.keys(gameState.essences ?? {}).length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Suspense fallback={null}><EssencesSection essences={gameState.essences} language={language} /></Suspense>
            </div>
          )}

          {/* O diário de aventuras fica ao lado do Dex pelo mesmo motivo dele:
              é coleção DA CRIATURA, não métrica do jogador. Numa tela de
              estatísticas viraria painel de desempenho. */}
          {labTab === 'pet' && (
            <div style={{ marginTop: 16 }}>
              <Suspense fallback={<ScreenSkeleton language={language} />}>
                <AdventureDiary entries={gameState.adventures ?? []} language={language} spriteUrl={minhaCriaturaUrl} sceneId={visibleBackground(gameState.equippedBackground)} />
              </Suspense>
            </div>
          )}
          {labTab === 'stats' && statsPage}
          {/* O PERFIL do Soulmon (beta-2, 11): leitura curta da ficha, do Soulsmith e da personalidade — `utils/soulmonPerfil.ts`. */}
          {labTab === 'perfil' && (
            <Suspense fallback={<ScreenSkeleton language={language} variant="inline" />}>
              <SoulmonPerfil
                language={language}
                petSprite={petChocando ? PLACEHOLDER_ART.forming : minhaCriaturaUrl}
                petName={gameState.soulmonMeta?.petName}
                input={{
                  evolutionStage: gameState.evolutionStage,
                  perfectDays: gameState.perfectDays,
                  powerPoints: gameState.powerPoints,
                  harmonyPoints: gameState.harmonyPoints,
                  benevolencePoints: gameState.benevolencePoints,
                  degeneratedByHP: gameState.degeneratedByHP,
                  evoStatFloor: gameState.evoStatFloor,
                  petPassive: gameState.petPassive,
                  skills: skillsDoJogador,
                  petElement: petElementOf(gameState),
                  equipment: gameState.equipment,
                  forge: gameState.forge,
                }}
                especialNome={gameState.especialNome ?? ''}
                carePattern={carePatternReading.confident ? carePatternReading.pattern : null}
                defeatedElements={gameState.defeatedElements}
              />
            </Suspense>
          )}
    </>
  );
  const hallContent = (view: 'directory' | 'friends') => (<Suspense fallback={<ScreenSkeleton language={language} />}>
              <LibraryPage
                view={view}
                saveId={saveId}
                friends={gameState.friends ?? []}
                canGiftToday={fioMetaCumprida}
                onFriendsChange={(friends) => setGameState(prev => ({ ...prev, friends }))}
                /* Presente ENVIADO (o servidor respondeu ok em `/api/community?action=gift`): conta a missão do dia e a da semana. */
                onGiftSent={() => contarMissao('gift-sent')}
                metaDoDiaCumprida={dailyTotal > 0 && dailyDone >= dailyTotal}
                playerDayTz={gameState.playerDayTz}
                mySprite={minhaCriaturaUrl}
                bestiary={gameState.bestiary}
                defeatedElements={gameState.defeatedElements}
                strayPlayersSeen={gameState.strayPlayersSeen}
                libraryAck={gameState.libraryAck}
                onLibraryOpened={handleLibraryOpened}
                onSocialAlert={setAmigosAlerta}
                trainer={{ petStage: gameState.evolutionStage, petLine, petElement: petElementOf(gameState), skills: skillsDoJogador }}
                language={language}
                embedded
              />
            </Suspense>);


  return (
    <TelasPorIdioma>
    <WakeToEnterProvider isSleeping={isSleeping} dayWakePending={dayWakePending} language={language} onWake={wakeForActivity}>
    <div className="fixed inset-0 overflow-hidden flex flex-col sm-app-bg">
        {demo && <div className="sm-demo-seal" aria-hidden="true">DEMO</div>}
        {/* ── O VISOR SINTONIZOU SOZINHO ───────────────────────────────────
            X-3: a adoção automática da virada do dia trocava o rosto do bicho
            sem nenhum aviso fora da aba Evolução. Esta região vive na RAIZ, e
            não dentro da aba, exatamente porque o achado é sobre quem nunca
            abre a aba.

            Fora da tela em vez de `display:none`: região viva escondida com
            `display:none` não é anunciada por leitor de tela nenhum. */}
        <div
          aria-live="polite"
          data-testid="sm-tuned-live"
          style={{
            position: 'absolute', width: 1, height: 1, overflow: 'hidden',
            clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap',
          }}
        >
          {visorAnunciou ? spriteText('tuned', language) : ''}
        </div>
        {/* ── PULAR PARA O CONTEÚDO ────────────────────────────────────────
            PRIMEIRO nó focável do documento, de propósito: a barra de
            navegação é montada antes do `<main>` no DOM, então quem navega
            por teclado atravessava os 5 botões da nav (e, com o popover
            aberto, mais 4 linhas) antes de alcançar o conteúdo — em TODA
            troca de tela.

            Padrão consagrado, inteiro: fica fora da tela em repouso (nunca
            `display:none`, que o tiraria da ordem de foco e o tornaria
            inútil), aparece ao receber foco e leva ao `<main id="conteudo">`,
            que tem `tabIndex={-1}` para ser um alvo de foco programático de
            verdade — sem isso o `href="#…"` move a âncora do documento mas o
            Tab seguinte volta para a nav, que é o defeito clássico. */}
        <a href="#conteudo" className="sm-skip-link">
          {tx('Pular para o conteúdo', 'Skip to content')}
        </a>
        {/* Aqui morava um `<PixelFrame />` — a borda de cobre fina em volta da
            TELA INTEIRA (`.sm-screen-frame`). Saiu em 27/08/2026 e não deve
            voltar: com o `.sm2-device` ganhando borda própria no mesmo dia
            ("box com bordas onde o Soulmon fica"), o app passou a empilhar
            QUATRO bordas de cobre concêntricas — a da página, a do corpo do
            aparelho, a pintada na foto de fundo e o anel do `.sm2-viewport`.
            A da página era a única sem função: ela tinha perdido os 4 cantos
            de pixel art (pedido do dono no mesmo dia) e virou uma linha de 3px
            sem propósito.

            28/08/2026: o `SoulmonOnboarding` também parou de montá-lo — o dono
            pediu consistência total, nenhuma tela leva mais a borda. O
            COMPONENTE continua existindo, sem chamador nenhum no momento (ver
            `PixelFrame.tsx`): apagar a peça inteira por um pedido de estética
            jogaria fora trabalho que a referência do kit pode pedir de volta. */}
        {/* Selo de "sem sinal": montado UMA vez, aqui, e por isso cobre todas
            as superfícies do app sem redesenhar nenhuma. Ele se acende sozinho
            pelos eventos `online`/`offline` do window (ver OfflineSeal) e some
            quando a rede volta; não bloqueia nada, porque o jogo roda local. */}
        {/* Dentro de uma área o título fica no centro do topo: o selo desce para
            baixo da barra em vez de cobri-lo (QA da Guilda L1 #22). */}
        <OfflineSeal language={language} topOffset={area ? 64 : 8} />
        {soulLinkComprado && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <CompraConcluida kind="unlock" onClose={() => { setSoulLinkComprado(false); handleAccountUnlocked(); }} onDepois={() => setSoulLinkComprado(false)} />
          </Suspense>
        )}
        {paredeSoulLink && (
          <Suspense fallback={null}>
            <SoulLinkParede
              language={language === 'pt-BR' ? 'pt-BR' : 'en-US'}
              onUnlocked={() => { setParedeSoulLink(false); soulLinkPago(); }}
              onFallback={() => { setParedeSoulLink(false); setUnlockReason('evolve-free'); }}
              onClose={() => setParedeSoulLink(false)}
            />
          </Suspense>
        )}
        {unlockReason && (
          <Suspense fallback={null}>
          <UnlockAccountModal
            language={language}
            reason={unlockReason}
            onConfirmed={handleAccountConfirmed}
            onUnlocked={handleAccountUnlocked}
            onClose={() => setUnlockReason(null)}
          />
          </Suspense>
        )}
        {/* ⚠️ `interstitial === 'welcome'` (= nenhum intersticial na tela) é o
            gate, e ele substitui a esperança depositada no `setTimeout(15s)`.
            Este modal monta em z-120 (`ModalSheet`), ABAIXO do relatório
            diário e do check-in (200): numa manhã cheia ele aparecia debaixo,
            com focus-trap próprio, e a pessoa perdia o único pedido semanal
            de proteger o save — o bug que a fila de intersticiais foi criada
            para matar, reintroduzido por uma porta lateral (auditoria de
            06/09/2026). O timer fica: ele evita a montagem instantânea na
            abertura. Quem decide agora é a fila, e o gate é REATIVO — quando
            o último intersticial fecha, o pedido aparece sozinho. */}
        {protectPrompt && interstitial === 'welcome' && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <ProtectProgressModal
            language={language}
            reason={protectPrompt}
            onDismiss={dismissProtectPrompt}
            onConfirm={handleProtectProgress}
          />
          </Suspense>
        )}

        {/* Cartões de estudo do jogador: a Revisão da Malha inteira (lista, editar, revisar), fora do Ateliê. */}
        {studyCardsOpen && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <RevisaoGame
              language={language}
              evolutionStage={gameState.evolutionStage}
              demoCharacterId={petLine}
              onExit={() => setStudyCardsOpen(false)}
              onEarnPoints={handleEarnGamePoints}
              todayKey={playerDayIso(new Date(), gameState.playerDayTz)}
              review={gameState.review ?? REVIEW_EMPTY}
              onReviewChange={(next) => setGameState(prev => ({ ...prev, review: next }))}
            />
          </Suspense>
        )}

        {/* Help Modal */}
        {reviewDone && <Suspense fallback={null}><ReviewResultModal language={language} finished={reviewDone} onClose={() => setReviewDone(null)} /></Suspense>}
        {showHelpModal && (
          <Suspense fallback={null}>
            <HelpModal
              isOpen
              onClose={() => setShowHelpModal(false)}
              language={language}
            />
          </Suspense>
        )}

        {/* Créditos (monetização) — modal próprio, aberto pelo menu sanduíche. */}
        {creditsOpen && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <CreditsModal
              language={language}
              credits={gameState.credits ?? 0}
              accountTier={gameState.accountTier ?? 'paid'}
              canReroll={!!readLocal(STORAGE_KEYS.SOULMON_PROFILE)}
              onWatchAd={handleWatchAd}
              onBuyPack={handleBuyCreditPack}
              /* WP5.7 — a linha da Loja de Créditos apenas ABRE a Nova
                 Leitura; quem cobra é a tela que mostra as perguntas. */
              onReroll={() => { setCreditsOpen(false); setNewReadingOpen(true); }}
              onClose={() => setCreditsOpen(false)}
            />
          </Suspense>
        )}

        {/* WP5.7 (H.4) — a Nova Leitura. O que era um sorteio pago com
            `Math.random()` (e que o `termos.html` chamava de "sorteio pago")
            passou a ser uma leitura DETERMINÍSTICA das respostas. */}
        {newReadingOpen && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <NewReadingModal
              language={language}
              credits={gameState.credits ?? 0}
              answers={readJson<{ answers?: Record<string, string> }>(
                STORAGE_KEYS.SOULMON_PROFILE, {},
              ).answers ?? {}}
              onConfirm={async respostas => {
                const ok = await handleNewReading(respostas);
                if (ok) setNewReadingOpen(false);
                return ok;
              }}
              onClose={() => setNewReadingOpen(false)}
            />
          </Suspense>
        )}

        {/* WP2.4 — a cerimônia do marco. Fora da fila de intersticiais de
            propósito (z-300): ela não pede nada além do gesto e não pode
            esperar a vez — comemorar depois não é comemorar. */}
        {milestoneCeremony && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <MilestoneCeremony
            tier={milestoneCeremony.tier}
            habitName={milestoneCeremony.habitName}
            text={milestoneCeremony.text}
            dateLabel={milestoneCeremony.dateLabel}
            reducedMotion={milestoneCeremony.reducedMotion}
            spriteUrl={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
            language={language}
            onDone={() => setMilestoneCeremony(null)}
          />
          </Suspense>
        )}

        {rebirthOpen && (
          <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <RebirthModal
              language={language}
              onConfirm={async escolhas => {
                const ok = await handleRebirth(escolhas);
                if (ok) setRebirthOpen(false);
                return ok;
              }}
              onClose={() => setRebirthOpen(false)}
            />
          </Suspense>
        )}

        {/* O FAB "Nova Atividade" SAIU da Home (G1/G8). Ele flutuava sobre a
            lista e, em 412×915, cobria exatamente a última linha visível — o
            controle de criar tapava o conteúdo que ele cria. A referência não
            tem FAB: tem CTA largo no fim do painel, que é onde a lista termina
            e onde o gesto de "adicionar mais um" nasce. Ver
            `RitualPanel`/`ctaLabel`. A regra `.sm-px-fab` ficou no index.css
            SEM consumidor — é peça de kit, e apagá-la só criaria trabalho se
            outra tela precisar de um flutuante. */}

        {/* ── O FUNDO DA HOME = o corpo do aparelho (canvas Home, D-H1) ────
            A página É o aparelho: `--sm2-bg` sólido, e por cima dele a TEXTURA
            P4 — `home-scene-1547.png` (a moldura pintada do dono) a 10% de
            opacidade, numa camada `fixed`, `pointer-events: none`, abaixo de
            todo conteúdo (`z-index: 0`; o `<main>` está em 1). É a exceção
            declarada à tese do Visor, decidida pelo dono em 16/09/2026
            (DECISÕES §19): os cards continuam SÓLIDOS e o contraste é medido
            contra a superfície, nunca contra a cena. Estática — nada a cortar
            em `prefers-reduced-motion`.

            O que SAIU daqui: o cenário equipado pintado como fundo de PÁGINA
            (era pixel fora do visor — ele já é pintado DENTRO do vidro pelo
            `CompanionHUD`) e a grade de circuito (`.sm-circuit-bg`, G10).

            O arquivo é `home-scene-texture.webp` (688×1529, 32 KB), derivado
            da arte original de 4,2 MB: a 10% de opacidade nenhum detalhe da
            resolução nativa sobrevive, e 4 MB no caminho do LCP da tela mais
            aberta do app é orçamento de performance jogado fora. A regra do
            `.sm-pet-sticky` (index.css) repete a mesma camada com
            `background-attachment: fixed` para a faixa fixa do pet casar
            pixel a pixel com o fundo que rola por baixo dela. */}
        {pane === 'main' && (
          <div aria-hidden="true" className="sm2-home-bg" data-home-texture>
            <div className="sm2-home-moldura"><i /></div>
          </div>
        )}

        {/* Scrollable Content - padding bottom pra não ficar atrás do link de canto (+ chat na home)

            `<main>` e não `<div>`: o app só tinha `<nav>`. Sem landmark de
            conteúdo principal, um leitor de tela não tem para onde pular
            depois da navegação — ele percorre a barra inferior e cai no meio
            do conteúdo sem saber que entrou nele. É UM `<main>` por documento,
            e ele fica aqui (o container de rolagem que troca de conteúdo por
            `currentView`), não dentro de cada página. */}
        <main
          id="conteudo"
          /* Alvo do "pular para o conteúdo": `-1` = focável por programa,
             fora da ordem de Tab. Ver o comentário no atalho lá em cima. */
          tabIndex={-1}
          /* Gutter 16 na Home (canvas Home, P1) — TEM de casar com o
             `margin-inline: -16px` do `.sm-pet-sticky` (index.css). As outras
             views seguem em 24. */
          className={pane === 'main'
            ? 'flex-1 min-h-0 overflow-hidden flex flex-col px-4'
            : pane === 'map'
              ? 'flex-1 min-h-0 overflow-hidden p-0'
              : 'flex-1 overflow-y-auto px-6'}
          style={{
            position: 'relative', zIndex: 1,
            /* RODADA 4: o `pt-3` virou TOKEN porque a área fixa do pet precisa
               cancelar exatamente este padding no `top` do sticky. Com os dois
               valores cravados em lugares diferentes, sobrava uma fresta de
               12px em que a lista aparecia rolando ACIMA do pet (visto em
               screenshot, 412×700) — e divergiriam na primeira vez que alguém
               mexesse num deles. */
            paddingTop: pane === 'map' ? 0 : 'var(--sm-scroll-pt)',
            /* B5: `--sm-chatdock-h` (altura real do dock) + 16px de folga,
               no lugar do `100px` mágico. Ver o token no index.css. */
            /* `--sm-corner-h`: a faixa do link de canto (Mapa na Home, Home
               no Mapa). A barra inferior saiu; as áreas não têm link de canto,
               mas a folga igual evita o último item colado no rodapé. */
            /* minimal-ui F2: na Home o terminal e o link do Mapa dividem a
               MESMA faixa do rodapé — a folga é a do dock, só. */
            /* H7 (02/10/2026): na Home o `<main>` NÃO rola — header e área do pet
               ficam fixos e só a lista (`data-home-scroll`) tem `overflow-y`.
               A folga do dock mora no scroller, não aqui. */
            paddingBottom: pane === 'main' || pane === 'map'
              ? 0
              : 'calc(var(--sm-corner-h) + env(safe-area-inset-bottom, 0px) + 16px)',
          }}
        >
          {/* ── O `<h1>` DA TELA ──────────────────────────────────────────────
              Nenhuma tela tinha heading; Evolução e Estatísticas não tinham
              NADA. Aqui cada view ganha o seu.

              **O CRITÉRIO (uma página, um `<h1>`):** se o COMPONENTE da view já
              é dono do próprio `<h1>`, o App NÃO injeta; se não é, o App injeta.
              Nada de heurística no meio. Donas do próprio `<h1>` — e por isso
              ausentes do mapa abaixo:
               · `main`       — o wordmark "Soulmon" do `HomeHud`;
               · `pet`        — o nome da criatura, na `PetPage`;
               · `games`      — "Activities"/"Atividades", na `ActivitiesPage`;
               · `tournament` — "Tournament"/"Torneio", na `TournamentPage`;
               · `library`    — "Library"/"Biblioteca", na `LibraryPage`.
              As três últimas estavam no mapa E na própria página: a tela de
              Atividades renderizava DOIS `<h1>` com o mesmo texto (medido), o
              que faz o índice de headings de um leitor de tela anunciar dois
              começos de página. Tela nova: só entra no mapa se o componente
              dela não tiver `<h1>` — e nunca as duas coisas.
              Título de tela nasce em inglês com par PT-BR, como todo texto. */}
          {(() => {
            /* minimal-ui F1: o `<h1>` das áreas e das páginas do menu vem do
               TOPO NOVO (`AreaTopBar`: voltar em círculo + título central).
               Desde a F5 nenhuma área renderiza uma página dona do próprio
               `<h1>` (o conteúdo mora nas folhas do `AreaView`), então o
               `AreaTopBar` é sempre o dono do título. A Home tem o wordmark
               do `HomeHud`; o Mapa, o `<h1>` do `MapPage`. */
            const isPtH = language === 'pt-BR';
            const area = areaOf(currentView);
            const page = menuPageOf(currentView);
            if (!area && !page) return null;
            return (
              <AreaTopBar
                title={area ? areaLabel(area, isPtH) : menuPageLabel(page!, isPtH)}
                backLabel={area
                  ? (isPtH ? 'Voltar ao mapa' : 'Back to map')
                  : (isPtH ? 'Voltar ao início' : 'Back to home')}
                onBack={goBack}
                icon={area ? 'map' : 'arrow_back'}
                overScene={!!area}
                covered={!!area && areaLayerOpen}
              />
            );
          })()}
          {/* Faixa de evoluções (04/11/2026): logo abaixo da linha do voltar; feed global + a própria evolução. */}
          <Suspense fallback={null}>
            <EvoBanner language={language} stage={gameState.evolutionStage} playerName={userName} petName={soulmonDisplayName(gameState.soulmonMeta)} fetchFeed={fetchEvoFeed} />
          </Suspense>

          {/* Barrinha do topo nos prédios (P2, 24/11/2026): a da cena; some junto com o topo quando há folha/jogo por cima (a folha traz a sua, `AreaSheet`). */}
          {area && <TopStatusBar data={topBarData} covered={areaLayerOpen} />}

          {pane === 'map' && (
            <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
            <MapPage
              language={language}
              onOpenArea={(id: AreaId) => goTo(areaView(id))}
              onSecretoGuilda={() => setGuildaOpen(true)}
              bondLevel={bondLevelFor(gameState.totalXP ?? 0)}
              bits={gameState.gamePoints ?? 0}
              emblems={gameState.emblems ?? 0}
              credits={gameState.credits ?? 0}
              energy={topBarData.energy}
              maxEnergy={topBarData.maxEnergy}
              onBuyCredits={topBarData.onBuyCredits}
            />
            </Suspense>
          )}

          {/* ── AS ÁREAS DO MAPA (minimal-ui F4 molde + F5 conteúdo) ─────────
              `AreaScene` (fundo + lotes + NPC anfitrião) + o `AreaSheet` do
              lote aberto. As SEIS áreas têm o conteúdo real (F5), todas num
              `AreaView` só: Mercado (lojinhas com abas por moeda,
              Conquistas), Arena (Torneio, Duelo), Exploração (Masmorra,
              Corrida com obstáculos), Jogos (Pedra, papel e tesoura), Laboratório
              (Evolução/Soulmon/Stats) e Hall (Biblioteca). */}
          {area && (
            <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
              {/* `key` da view: trocar de área remonta e fecha a folha aberta. */}
              <TopStatusBarContext.Provider value={topBarData}>
              <ResultExtrasContext.Provider value={buildResultExtras(gameState, playerDayKey(new Date(), gameState.playerDayTz), bondLevelFor(gameState.totalXP ?? 0), language === 'pt-BR')}>
              <AreaView
                petBase={petBaseOf(gameState)}
                key={currentView}
                unlockedElements={gameState.defeatedElements}
                area={area}
                naMasmorra={naMasmorra}
                emCristal={!!cristal || !!pocao}
                initialGame={area === 'jogos' ? (refugeLaunch ? 'respiracao' : arcadeGame ?? undefined) : undefined}
                onInitialGameConsumed={() => { handleRefugeLaunchConsumed(); setArcadeGame(null); }}
                returnHomeOnGameExit={arcadeFromHome}
                onReturnHome={voltarAHomeDoJogo}
                initialSheet={pendingSheet && pendingSheet.area === area ? pendingSheet.lot : undefined}
                initialSection={pendingSheet && pendingSheet.area === area ? pendingSheet.section : undefined}
                onInitialSheetConsumed={() => setPendingSheet(null)}
                initialStallKind={pendingSheet && pendingSheet.area === area ? pendingSheet.stallKind : undefined}
                weekly={missoesDaSemana}
                onClaimWeekly={resgatarMissao}
                demo={demo}
                bondLevel={bondLevelFor(gameState.totalXP ?? 0)}
                onVisitBuilding={visitarPredio}
                buildingMarks={lotMissionMarks({
                  buildings: buildingMarks(gameState.buildingQuests, playerDayKey(new Date(), gameState.playerDayTz), bondLevelFor(gameState.totalXP ?? 0)),
                  passeio: marcasDeMissao.passeio, weekly: marcasDeMissao.torneio,
                  dailyMissions: gameState.dailyMissions, day: playerDayKey(new Date(), gameState.playerDayTz), bondLevel: bondLevelFor(gameState.totalXP ?? 0),
                  friendsAlert: amigosAlerta,
                })}
                buildingCoins={lotCoins(gameState, Date.now())}
                onLayerChange={setAreaLayerOpen}
                onActivityChange={setAreaAtividade}
                onGoToMap={() => goTo('map')}
                language={language}
                ownership={{
                  ownedBackgrounds: gameState.ownedBackgrounds ?? [],
                  equippedBackground: visibleBackground(gameState.equippedBackground),
                  ownedFurniture: gameState.ownedFurniture ?? [],
                  equippedDecor: gameState.equippedDecor ?? EMPTY_DECOR,
                  missionProgress,
                  missionClaimed: gameState.missionsClaimed,
                  achievementProgress: achievementProgress(gameState),
                  ownedFrames: gameState.ownedFrames ?? [],
                  subscriptionActive: subscription.active,
                  petElement: petElementOf(gameState),
                }}
                widgetFrames={widgetFramePicker}
                homeSkins={painelSkins}
                actions={{ onBuy: handleShopBuy, onBuyFrame: id => handleFrameBuy(id), onEquip: handleEquipBackground, onEquipFurniture: handleEquipFurniture, onClaimSubscription: handleClaimSubscription }}
                points={gameState.gamePoints ?? 0}
                emblems={gameState.emblems ?? 0}
                credits={gameState.credits ?? 0}
                onExchangeCredits={handleExchangeCredits}
                onRecoverPendingBits={recuperarBitsPendentes}
                onGetCredits={demo ? undefined : openCredits}
                onBuyEssence={handleBuyEssence}
                onBuyRecovery={handleBuyRecovery}
                recoveryState={{ energy: gameState.energyPoints, maxEnergy: getMaxEnergyForStage(gameState.evolutionStage), hp: gameState.healthPoints, maxHp: gameState.maxHealthPoints }}
                essences={gameState.essences}
                accountTier={gameState.accountTier}
                onUnlock={() => setUnlockReason('shop')}
                onSoulLinkBought={soulLinkPago}
                tournament={{
                  saveId,
                  ocultoDaLista: gameState.hideFromPublicList === true,
                  petStage: gameState.evolutionStage,
                  petLine,
                  trophies: gameState.trophies ?? [],
                  equippedFrame: gameState.equippedFrame ?? null,
                  ownedFrames: gameState.ownedFrames ?? [],
                  onEquipFrame: handleEquipFrame,
                  /* Ticket extra do Treino: o saldo inteiro paga (§373); o servidor já confirmou a compra, aqui só se cobra, reconferido sobre o `prev`. */
                  spendableBits: spendableBits(gameState),
                  onChargeTreinoTicket: () => {
                    if (demo) { refuseDemo(); return false; }
                    if (spendableBits(gameState) < TREINO_EXTRA_TICKET_BITS) return false;
                    setGameState(prev => chargeTreinoTicket(prev));
                    return true;
                  },
                  playerDayTz: gameState.playerDayTz,
                  petElement: petElementOf(gameState),
                  language,
                  emblems: gameState.emblems ?? 0,
                  onEarnEmblems: amount => {
                    earnEmblems(amount);
                    // A missão conta a PARTIDA, não a vitória: pagar só por
                    // vitória faria a missão semanal recompensar resultado, e o
                    // Torneio já mede o jogador contra ele mesmo pela faixa.
                    contarMissao('tournament-match');
                  },
                  totalXP: gameState.totalXP,
                  onElementsDefeated: handleElementsDefeated,
                  onMatchPlayed: won => setGameState(prev => awardBondXP(
                    prev, { kind: 'tournamentMatch', won }, playerDayKey(new Date(), prev.playerDayTz),
                  )),
                }}
                evolutionStage={gameState.evolutionStage}
                demoCharacterId={petLine}
                petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
                playerLevel={soulLevel(gameState)}
                skills={skillsDoJogador}
                profissao={manifestacaoAtual?.profissao}
                profissaoNome={manifestacaoAtual?.profissaoNome}
                petElement={petElementOf(gameState)}
                onEarnPoints={handleEarnGamePoints}
                onDailyEvent={contarDiaria}
                /* Exploração + Jogos: os MESMOS handlers que a antiga
                   `ActivitiesPage` recebia. */
                play={{
                  onDungeonEnter: handleDungeonEnter,
                  onDungeonLose: handleDungeonLose,
                  onDungeonHeartDrop: handleDungeonHeartDrop,
                  onGlitchtama: handleGlitchtama,
                  /* 🔗 #59b — ⚔️ ANDAR LIMPO. O teto `BOND_DAILY_CAP.dungeon`
                     (`bond.ts`) é quem decide quanto uma segunda run ainda
                     rende; aqui só se emite o evento. */
                  onFloorCleared: handleDungeonFloorCleared,
                  onRunEnd: handleDungeonRunEnd,
                  onDungeonEnemyDefeated: handleDungeonEnemyDefeated,
                  onBestiarySeen: handleBestiarySeen,
                  onRefugioComplete: () => setGameState(prev => grantRefugioEnergy(prev, Date.now())),
                  funSession: {
                    status: (now) => funTicketStatus(gameState, now),
                    /* Comprar o lote (1 energia → 3 tickets): espelha a recusa sobre o estado da tela e reconfere dentro do updater. */
                    onBuy: () => {
                      const now = Date.now();
                      if (ticketBuyRefusal(gameState, now)) return false;
                      setGameState(prev => buyFunTickets(prev, now));
                      return true;
                    },
                    /* Começa UMA rodada: gasta 1 ticket (porta única `startFunRound`, reconfere sobre o `prev`). */
                    onStartRound: () => {
                      const now = Date.now();
                      if (!funTicketStatus(gameState, now).canPlay) return false;
                      setGameState(prev => startFunRound(prev, now));
                      return true;
                    },
                  },
                  onElementsDefeated: handleElementsDefeated,
                  onBossShard: () => setGameState(prev => ({ ...prev, bossShards: addBossShards(prev.bossShards) })),
                  // §473: Honra do PVP do Elemental Fusion, pelo MESMO caminho da Honra do Torneio (`earnEmblems`); a demo não entra em PvP.
                  onEarnHonor: amount => { if (!demo) earnEmblems(amount); },
                  mindTutorials: { seen: gameState.mindGameTutorials ?? {}, onShown: id => setGameState(prev => { const m = markMindGameTutorial(prev.mindGameTutorials, id); return m === prev.mindGameTutorials ? prev : { ...prev, mindGameTutorials: m }; }) },
                  onDinoScore: handleDinoScore,
                  /* 🏛️ Prédios de Jogos (30/09/2026): o dia do JOGADOR em ISO
                     (Picross do dia, Revisão) e os cartões da Revisão da
                     Malha, que moram no save. A regra é de `utils/mente/revisao`;
                     aqui só se grava o estado que o jogo devolveu. */
                  todayKey: playerDayIso(new Date(), gameState.playerDayTz),
                  focusKeyActive: hasFocusKeyOrLegacy(gameState, Date.now(), focusSessionStamp(readJson<unknown>(STORAGE_KEYS.FOCO_WORKSHOP_PLAN, null))),
                  rogue: { saved: gameState.rogueDungeon, onChange: (run: RogueRun) => setGameState(prev => {
                    // Andar concluído (rodada 6): sobe `floorsCleared` dentro do MESMO dia → feito vitalício + missão do dia do Calabouço.
                    const antes = prev.rogueDungeon && prev.rogueDungeon.day === run.day ? Math.floor(prev.rogueDungeon.step / ROGUE_PER_FLOOR) : 0;
                    const ganhos = Math.max(0, Math.floor(run.step / ROGUE_PER_FLOOR) - antes);
                    if (ganhos === 0) return { ...prev, rogueDungeon: run };
                    const dia = playerDayKey(new Date(), prev.playerDayTz);
                    return { ...prev, rogueDungeon: run, feats: applyFeat(prev.feats, 'rogueFloors', ganhos), dailyMissions: bumpDaily(prev.dailyMissions, dia, 'calabouco') };
                  }), combatant: soulCombatant(gameState) },
                  dungeonKeyActive: hasDungeonKey(gameState, Date.now()),
                  dungeonKeyExpired: dungeonKeyExpired(gameState, Date.now()),
                  dungeonKeyExpiresAt: dungeonKeyExpiresAt(gameState, Date.now()),
                  journeyKeysCredited: keysCreditedOn(gameState.journeyCredited, playerDayIso(new Date(), gameState.playerDayTz)),
                  dayMarks: marksOfToday(gameState.dayPlan, playerDayIso(new Date(), gameState.playerDayTz)),
                  onDayMark: (kind: 'frog' | 'cricket', id: string) => setGameState(prev => ({ ...prev, dayPlan: markInDayPlan(prev.dayPlan, playerDayIso(new Date(), prev.playerDayTz), kind, id) })),
                  onJourneyGrants: (day: string, grants: JourneyGrants, dungeonKeyDay?: string) => setGameState(prev => applyJourneyGrants(prev, day, grants, dungeonKeyDay)),
                  onFocusSessionComplete: () => setGameState(prev => grantDungeonKey(prev, Date.now())),
                  onFocusPrepared: () => { emitFeat('focusPrepared'); setGameState(prev => grantFocusKey(prev, Date.now())); },
                  onFocusStart: (focusEndsAt?: number) => {
                    const now = Date.now();
                    const why = focusDescentRefusal(gameStateRef.current, now);
                    if (why) return why;
                    setGameState(prev => startFocusDescent(prev, now, undefined, focusEndsAt));
                    return 'started' as const;
                  },
                  // o timer de foco manda na descida: pausar a congela, continuar a retoma, cancelar RETIRA (Soulmon livre, com o que já rendeu)
                  onFocusPause: () => setGameState(prev => pauseFocusDescent(prev, Date.now())),
                  onFocusResume: (focusEndsAt?: number) => setGameState(prev => resumeFocusDescent(prev, Date.now(), focusEndsAt)),
                  onFocusCancel: () => {
                    if (!isFocusDescent(gameStateRef.current)) return;
                    void import('./utils/dungeonAway').then(({ settleDungeonAwayNow }) => {
                      if (!isFocusDescent(gameStateRef.current)) return;
                      settleDungeonAwayNow(gameStateRef.current, setGameState, Date.now(), true);
                    });
                  },
                  /* Focus Workshop (01/11/2026, pedido do dono): os HÁBITOS de hoje ainda abertos entram na escolha junto das
                     tarefas, com id `habit:<id>` (não colide com tarefa) e `kind: 'habit'` (etiqueta "Hábito" na lista). */
                  /* Focus Workshop: tarefas + HÁBITOS de hoje (id `habit:<id>`, `kind: 'habit'`). Também vão os já CONCLUÍDOS
                     hoje (`completed: true`): a sessão mostra ✓ quando a origem foi marcada fora da Oficina (a tarefa concluída
                     sai de `tasks` e vive em `completedTasks`; o hábito concluído continua na lista do dia). */
                  focusTasks: (() => {
                    const hoje = new Date();
                    const dk = hoje.toDateString();
                    return focusTasksFor(gameState.tasks, gameState.completedTasks ?? [], activitiesForWeekDay(gameState as any, hoje.getDay(), dk) as any, dk);
                  })(),
                  /* "Se puxou de lá, marca nos dois" (dono, 01/11/2026): o ✓ da Oficina conclui a ORIGEM pelo handler real —
                     tarefa, hábito simples ou hábito com etapas (todas as etapas abertas num só updater). */
                  onCompleteFocusTask: (id: string) => {
                    const alvo = focusCheckTarget(id, gameState.activities);
                    if (alvo?.kind === 'task') handleToggleTask(alvo.id);
                    else if (alvo?.kind === 'habit') handleToggleActivityCompletion(alvo.id);
                    else if (alvo?.kind === 'steps') handleCompleteSteps(alvo.id, alvo.stepIds);
                  },
                  onToggleFocusStep: (taskId: string, stepId: string) => handleToggleTaskStep(taskId, stepId),
                  /* beta12 §J (Q5): a sessão concluída que USOU um hábito de foco adotado o marca (1×/dia); sessão sem hábito escolhido não marca. */
                  onFocusSessionTask: (taskId?: string) => { if (taskId?.startsWith('habit:')) autoCheck('foco', [taskId.slice('habit:'.length)]); },
                  /* Prioridades (ICE): só grava `ice` na tarefa; a ordem da Home não muda. */
                  onSetFocusIce: (taskId: string, ice: Ice | null) => setGameState(prev => ({ ...prev, tasks: prev.tasks.map(t => { if (t.id !== taskId) return t; const { ice: _old, ...rest } = t; return ice ? { ...rest, ice } : rest; }) })),
                  onCreateFocusTask: (name: string, category: ActivityCategory) => handleQuickAdd({ kind: 'task', name, category, tokens: [] }),
                  onFocusReward: (request: FocusLootRequest, completedCycles: number) => {
                    const roll = rollFocusLoot(request.environment, completedCycles);
                    const preview = applyFocusLoot(gameState, request, roll);
                    if (preview.accepted) setGameState(prev => {
                      const committed = applyFocusLoot(prev, request, roll);
                      return committed.accepted ? { ...prev, ...committed.state } : prev;
                    });
                    return { accepted: preview.accepted, items: preview.items, chancePercent: roll.chancePercent };
                  },
                  /* Concluir o PROCESSO da Oficina: 1 item, teto de 2/dia dentro do de 8 — a regra é de `applyFocusLoot`. */
                  onPlanReward: (request: FocusLootRequest) => {
                    const roll = rollPlanLoot(request.environment);
                    const preview = applyFocusLoot(gameState, request, roll);
                    if (preview.accepted) setGameState(prev => {
                      const committed = applyFocusLoot(prev, request, roll);
                      return committed.accepted ? { ...prev, ...committed.state } : prev;
                    });
                    return { accepted: preview.accepted, items: preview.items, chancePercent: 0 };
                  },
                  review: gameState.review,
                  minigameBitsToday: minigameBitsToday(gameState, playerDayKey(new Date(), gameState.playerDayTz)),
                  onReviewChange: (next) => setGameState(prev => ({ ...prev, review: next })),
                  /* WP4.5 — o sumidouro. A cobrança é conferida sobre o `prev`
                     (dois toques no mesmo lote do React leriam o mesmo saldo e
                     comprariam duas vezes com o dinheiro de uma). */
                  arena: {
                    dayIso: playerDayIso(new Date(), gameState.playerDayTz),
                    reroll: gameState.arenaReroll,
                    runs: gameState.arenaRuns,
                    ladder: arenaRollover(gameState.arenaLadder, gameState.arenaSeason).ladder,
                    /* ⚔️ Convite de Duelo (§458): 1 por run. O gasto reconfere sobre o `prev` (porta única `spendDuelInvite`). */
                    invites: {
                      count: duelInviteCount(gameState),
                      max: DUEL_INVITE_MAX,
                      perEnergy: duelInvitesPerEnergy(gameState),
                      canExchange: !duelInviteExchangeRefusal(gameState, Date.now()),
                      onExchange: () => {
                        const now = Date.now();
                        if (duelInviteExchangeRefusal(gameStateRef.current, now)) return false;
                        setGameState(prev => exchangeDuelInvites(prev, now));
                        return true;
                      },
                      onBegin: () => {
                        if (duelInviteCount(gameStateRef.current) < 1) return false;
                        setGameState(prev => spendDuelInvite(prev));
                        return true;
                      },
                    },
                    // Fim de run (vitória/derrota/empate): novo trio de graça, sem gastar o reroll; a vitória sobe a escada (§222).
                    onRunEnd: (outcome) => setGameState(prev => applyArenaRunEnd(prev, playerDayIso(new Date(), prev.playerDayTz), outcome)),
                    // ⚰️ §372 `onRunCleared` (+1 Presa 1×/dia) revogado por §384: o último adversário dropa em dobro (`utils/arenaUltimoAdversario.ts`).
                    onReroll: () => {
                      const dia = playerDayIso(new Date(), gameState.playerDayTz);
                      const custo = arenaRerollCost(arenaRerollsThisHour(gameState.arenaReroll));
                      if (custo > 0 && demo) { refuseDemo(); return false; }
                      if ((gameState.gamePoints ?? 0) < custo) return false;
                      setGameState(prev => applyArenaReroll(prev, dia)); // o preço é reconferido sobre o `prev`
                      return true;
                    },
                  },
                  onSpendBits: (pts) => {
                    if (demo) { refuseDemo(); return false; }
                    if ((gameState.gamePoints ?? 0) < pts) return false;
                    setGameState(prev => spendBits(prev, pts));
                    return true;
                  },
                }}
                /* Laboratório e Hall: o conteúdo real (`labContent`,
                   `hallContent`, montados antes do `return`). */
                /* 🧭 Passeio + Travessias (30/09/2026): o estado do save e o
                   ÚNICO caminho de escrita (função pura sobre `prev`). */
                passeio={{ crossings, onChange: handleCrossings, seed: saveId, onDone: concluirPasseio, onPicked: () => setTarefaCriada(n => n + 1) }}
                caderno={{ entries: gameState.caderno ?? [], onChange: handleCaderno }}
                labTab={labTab}
                onLabTab={setLabTab}
                labContent={labContent}
                potionContent={potionContent}
                onOpenPotion={handleOpenPotion}
                hallContent={hallContent}
                guild={{ saveId, metaDoDiaCumprida: fioMetaCumprida, fioGoal, pendentesDoDia, mySprite: minhaCriaturaUrl, playerDayTz: gameState.playerDayTz, onClaimed: handleGuildClaimed, onScenes: handleGuildScenes, accountTier: gameState.accountTier, onUnlock: () => setUnlockReason('shop'), onLogin: () => goTo('page:settings'), casa: { bits: gameState.gamePoints ?? 0, ownedFurniture: gameState.ownedFurniture ?? [], equippedDecor: gameState.equippedDecor ?? {}, donatedItem: gameState.guildDonatedItem ?? null, onSpend: handleGuildSpend, onSlot: handleGuildSlot, sincronizar: async () => (await import('./utils/cloudSave')).cloudSave(saveId, gameState) }, missao: { state: guildMission, onSend: handleGuildMissionSend, onVerAchado: handleFeiraVoltaVer }, feira: { me: feiraMe, onCredit: handleFeiraCredit }, cla: { onReward: handleClaReward, arvores: gameState.bosqueArvores ?? EMPTY_ARVORES, onPlantio: handleBosquePlantio } }}
              />
              </ResultExtrasContext.Provider>
              </TopStatusBarContext.Provider>
            </Suspense>
          )}

          {pane === 'main' && (
            <div data-home-col style={{ flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* §213 emenda: o Soulmon de quem voltou depois de 90+ dias está desgarrado até 2 dias completos seguidos. */}
              <StrayRecoveryNotice saveId={saveId} language={language} disabled={demo} refreshKey={dailyDone} />
              {/* HUD do topo: SÓ a marca (o `<h1>` da Home) + o selo do dia.
                  A leitura de HP/energia mora no VIDRO (`VisorBar`, em pixel,
                  no `CompanionHUD`) — e só lá. A barra DOM que este componente
                  desenhava (a "segunda leitura", achado 1 do canvas Home)
                  SAIU em 16/09/2026 (DECISÕES §19). */}
              <HomeHud
                /* WP2.12 — o selo do dia. `focusComplete` existia com teste e
                   nenhum chamador, e o guia prometia "completar os 3 rende o
                   selo". Binário de propósito: nunca "2 de 3". */
                focusSealed={focoDoDiaCompleto}
                language={language}
                /* D6 — o menu SÓ ÍCONE da Home: tudo que morava no sanduíche
                   da barra inferior. Ícone `acoes` (grade 3×3 de gemas, arte
                   do squad de arte) pelado (regra do dono),
                   alvo de 44 no botão, divulgação com `aria-expanded`. */
                petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
                leading={demo ? (
                  <DemoSoundButton muted={soundMuted} language={language} onToggle={handleToggleSound} />
                ) : (
                  <>
                    <ProfileAvatarButton
                      avatarId={gameState.avatarId}
                      frameId={gameState.equippedFrame}
                      seed={saveId}
                      level={bondLevelFor(gameState.totalXP ?? 0)}
                      language={language}
                      onClick={() => goTo('page:settings')}
                    />
                  </>
                )}
              />

              {/* Pet — acima, sem estar contido em uma caixa */}
              <CompanionHUD
                equippedFrame={gameState.equippedFrame}
                onChatSent={() => contarDiaria('humor')}
                chatFocusRequest={chatFocusAt}
                companionMood={getCompanionMood()}
                energyLevel={progress}
                message={getCompanionMessage()}
                currentStage={getCurrentStageName()}
                evolutionStage={gameState.evolutionStage}
                eggType={gameState.eggType}
                demoCharacterId={petLine}
                spritePose={gameState.spritePose}
                /* Sprite próprio SÓ depois de adotado (§2.3.1) — senão o visor
                   segue na arte de reserva, que nunca é erro. */
                ownSpriteUrl={bbNoCristal ? undefined : displaySprite(spriteVisor, gameState.evolutionStage)?.url}
                chocando={petChocando}
                emCristal={cristalFase ?? (pocao ? 'gerando' : null)}
                onCristalCancelar={pocao && !pocaoCena ? cancelarPocao : undefined}
                onCristalRetry={cristal && canManualRetry(spriteAcervo, cristal.to) ? handleCristalRetry : undefined}
                onCristalSeguir={handleCristalSeguir}
                healthPoints={gameState.healthPoints}
                maxHealthPoints={gameState.maxHealthPoints}
                dominantBranch={getDominantBranch()}
                currentXP={gameState.totalXP}
                nextLevelXP={getNextLevelXP()}
                triggerMessage={messageTrigger}
                energyPoints={energiaStatus.energy}
                energyInfo={energiaStatus}
                maxEnergyPoints={getMaxEnergyForStage(gameState.evolutionStage)}
                talento={manifestacaoAtual?.talento}
                equippedDecor={gameState.equippedDecor ?? EMPTY_DECOR}
                trophies={gameState.trophies ?? EMPTY_TROPHIES}
                fullSignal={fullSignal}
                perfectDays={gameState.perfectDays}
                onEvolve={handleEvolve}
                canEvolve={!pocao && (() => {
                  // Início BB (17/11/2026): travado pelo pagamento, o botão APARECE quando a barra enche — o toque abre o convite.
                  const paga = evolucaoPaga(veladoOn, gameState);
                  // Inicial não evolui; o PAGO com inicial vê o botão (barra cheia) e o toque abre o ritual de revelação.
                  if (!paga && inicialNaoEvolui(gameState.demoCharacterId, gameState.evolutionStage) && !revelacaoPendente(gameState)) return false;
                  if (gameState.evolutionLocked || !gaugeFull(gameState.evolutionPoints, gameState.evolutionStage, gameState.unlockedEvolutions, gameState.totalXP)) return false;
                  // #59 — depois de uma queda por HP, o botão só acende na
                  // virada seguinte. Mesma função que o `handleEvolve` commita.
                  if (!podeEvoluirDepoisDaQueda(gameState)) return false;
                  if (esperandoRookiePropria(gameState)) return false; // D-32
                  // Mesma fonte que anuncia e que commita (utils/evolutionTarget.ts):
                  // `getDominantBranch` mandava todo empate para `data` e podia
                  // liberar/travar o botão contra um destino que não era o real.
                  const { stage: next } = evolutionTarget({
                    points: { power: gameState.powerPoints, harmony: gameState.harmonyPoints, benevolence: gameState.benevolencePoints },
                    reading: carePatternReading,
                    currentBranch: gameState.currentBranch,
                    evolutionStage: gameState.evolutionStage,
                    unlockedEvolutions: gameState.unlockedEvolutions,
                    evolutionPoints: gameState.evolutionPoints,
                  });
                  if (next === gameState.evolutionStage) return false;
                  // 💎 31/10/2026: o botão aparece assim que a barra chega a 100%; no CRISTAL ele some (o Soulmon já está evoluindo).
                  return !activeCrystal(gameState);
                })()}
                onEvolveRequest={handleEvolveRequest}
                evolveLabel={rotuloEvoluir(evolucaoPaga(veladoOn, gameState))}
                careEvent={careEvent}
                onCareEventComplete={handleCareEventComplete}
                foodInventory={gameState.foodInventory}
                materials={gameState.buildingQuests?.materials}
                materialExtras={materialExtras}
                onGoToBuilding={handleMaterialGoTo}
                demoMode={demo}
                onFeed={handleFeed}
                effectState={gameState}
                onShower={handleShower}
                hasNewItems={newItemsReady}
                onBackpackSeen={handleBackpackSeen}
                closeBackpackSignal={fecharMochilaSignal}
                onSleep={handleSleep}
                onOpenArcade={() => setArcadeOpen(true)}
                isSleeping={isSleeping || dayWakePending}
                onPet={handlePet}
                healCapSignal={healCapSignal}
                openBackpackSignal={backpackSignal}
                speakSignal={speakSignal}
                /* WP3.10 — o traço de nascimento chega à VOZ. Ele existia só
                   como efeito de regra e uma linha em Estatísticas: dois pets
                   do mesmo estágio se comportavam diferente e falavam igual. */
                petPassive={gameState.petPassive}
                /* WP3.1 — o chat passa a saber há quanto tempo estão juntos. */
                bondLevel={bondLevelFor(gameState.totalXP ?? 0)}
                /* WP1.12 — a tonalidade do demo. Cosmética e só. */
                demoTint={gameState.demoTint}
                /* WP3.3 — nome e título do Vínculo na home. O título é
                   DERIVADO na leitura (`bondLevelFor(totalXP)`); guardá-lo no
                   save seria duas fontes para o mesmo número (footgun 9). */
                /* B1 (02/10/2026): o nome NÃO é mais desenhado sob o pet — mora
                   no header, junto do logo (`HomeHud`) — e o título do Vínculo
                   ("Companheiro", nível 2) saiu da Home (sem `bondTitleText`).
                   O nome continua indo para a Mochila (rótulo). */
                petDisplayName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
                redeemedMark={!!gameState.redeemed && !!gameState.showRedeemed}
                hauntedWatching={hauntedWatching}
                /* 🧭 O palco "passeando" (30/09/2026): só o nome da região de
                   destino — um marcador sem texto perto do pet, que não bloqueia
                   gesto nenhum. Nunca vai ao widget, ao desktop nem ao push. */
                walkingTo={passeandoEm}
                missionAway={isMissionAway(guildMission, Date.now())}
                naMasmorra={naMasmorra}
                balaoDourado={balaoDouradoHud}
                onBalaoDourado={handleBalaoDourado}
                onBalaoIgnorado={handleBalaoIgnorado}
                dicaFala={dicaFalaHud}
                onDicaFalada={marcarDica}
                onSinalMasmorra={() => abrirAvisoMasmorra(null)}
                masmorraRetornoMs={naMasmorra ? masmorraRetorno.msLeft : null}
                /* WP2.7 — o reencontro é por DIAS. `welcomeBack` do relatório
                   já sabia quantos; a VOZ é que não sabia. */
                daysAway={gameState.lastDayReport?.welcomeBack ? (gameState.lastDayReport.daysAway ?? 0) : 0}
                /* WP3.1 — humor de HOJE para o chat. Mesma leitura do
                   DailyReportModal; opcional por definição (o check-in é
                   opcional) e nunca alimenta pontuação. */
                moodToday={moodFor(gameState.moodLog, playerDayKey(new Date(), gameState.playerDayTz))}
                equippedBackground={visibleBackground(gameState.equippedBackground)}
                useAI={useAI}
                aiSettings={chatPersonality}
                onChatCreate={handleChatCreate}
                onUnusualDay={abrirAtipicoPeloChat}
                appLook={appLook}
                getBehavior={getChatBehavior}
                language={language}
                evolutionFlash={evolutionFlash}
                feedAnim={feedAnim}
                play={playDeck}
              />
              {/* §486: o Fliperama de Canto abre SÓ o modal de minigames, aqui na Home (sem o Pipo, sem ir ao mapa). Jogar fecha o modal e abre o jogo na área Jogos. */}
              <ArcadeModal
                open={arcadeOpen}
                onClose={() => setArcadeOpen(false)}
                language={language}
                bitsToday={minigameBitsToday(gameState, playerDayKey(new Date(), gameState.playerDayTz))}
                funStatus={(now) => funTicketStatus(gameState, now)}
                onBuyTickets={() => {
                  const now = Date.now();
                  if (ticketBuyRefusal(gameState, now)) return false;
                  setGameState(prev => buyFunTickets(prev, now));
                  return true;
                }}
                onStart={abrirJogo}
              />

              {/* H7 (02/10/2026): ÚNICA região que rola na Home — tudo abaixo da área
                  do Soulmon (avisos + lista). `min-height: 0` deixa o flex
                  encolher quando o teclado do chat abre; a folga embaixo é a
                  do dock fixo. */}
              <div
                data-home-scroll
                style={{
                  flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain',
                  display: 'grid', alignContent: 'start', gap: 16,
                  paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + var(--sm-chatdock-h) + 16px)',
                }}
              >
              {/* O gauge "Caminho até a próxima forma" NÃO mora mais na Home (pedido
                  do dono, 11/10/2026): fica só no Perfil/Evolução (`EvolutionPath`).
                  `EvolutionGaugeMini` segue no repo, sem uso na Home. */}
              {/* minimal-ui F2 (abordagem B): o SLOT DO DIA mora logo abaixo da
                  faixa do pet — a ordem da tela é marca → cena → avisos → lista.
                  A fila e a prioridade não mudaram (filaDeAvisos.contract). */}
              {/* ═══════════════════════════════════════════════════════════
                  SLOT DO DIA — UM cartão contextual por vez, e essa é a REGRA
                  ═══════════════════════════════════════════════════════════

                  PRIORIDADE FIXA:  HP  >  TRIAGEM  >  RECOMEÇO

                  **Só o primeiro da fila renderiza.** Os demais viram uma
                  linha discreta ("+2 avisos") que expande sob toque.

                  Por que isto existe, e por que a prioridade é escrita aqui e
                  não distribuída: os quatro avisos podem coincidir. Num
                  DOMINGO que também seja DIA 1, com a pilha atrasada e o HP em
                  1, a Home abria com banner de HP + botão de arrumar a pilha +
                  relatório semanal + cartão de recomeço — quatro superfícies
                  de meta-gestão empilhadas ANTES da primeira tarefa, no dia em
                  que a pessoa está pior. Cada um deles foi acrescentado
                  sozinho e parecia barato sozinho; o custo só existe na soma,
                  e ninguém é dono da soma. Esta lista é a dona.

                  A ordem não é estética, é de CONSEQUÊNCIA:
                   1. HP — é a única com dano de jogo em curso hoje;
                   0. PRIMEIRO DIA — o mais perecível: morre na virada;
                   1. HP;
                   2. (SEMANAL saiu em 16/11/2026, REGISTRO §432: a
                      retrospectiva é o modal de segunda, `WeeklyRetroModal`);
                   3. TRIAGEM — a única acionável em um toque, e planejar é o
                      que alivia (Masicampo & Baumeister);
                   4. PRIMING DE PUSH — pedido do app, e pedido cede a vez;
                   5. RECOMEÇO — convite, e o mais adiável de todos.

                  **Cartão novo na Home entra NESTA fila, com posição
                  declarada — nunca como mais um `&&` solto.** É a mesma
                  restrição da fila única de intersticiais (App.tsx, mais
                  acima), que continua intacta e independente desta. */}
              {(() => {
                const isPtA = language === 'pt-BR';
                const agoraA = new Date();
                const pilhaA = triageQueue(gameState.tasks, agoraA).length;
                const recomecoA = freshStartDismissed ? null : freshStartOffer(gameState, agoraA, language);
                const hpA = gameState.healthPoints <= 1 && gameState.healthPoints > 0
                  && dailyDone < hpSafeToday && !hpBannerDismissed;

                const avisos: { key: string; node: ReactNode }[] = [];

                /* D-32b: Soul Link pago e o ritual ainda não feito (fechou a celebração com "Depois", cancelou ou o app fechou).
                   Primeiro da fila: é o que a pessoa pagou. Toque abre o ritual; some sozinho quando a Rookie própria nasce. */
                if (revelacaoPendente(gameState)) avisos.push({
                  key: 'soulLinkRitual',
                  node: (
                    <button type="button" data-soullink-ritual-aviso style={{ ...sm2Button('outline'), width: '100%' }}
                      onClick={() => { setAvisosAbertos(false); setUpgradeRitual(true); }}>
                      {isPtA ? 'Seu Soul Link espera o ritual' : 'Your Soul Link awaits the ritual'}
                    </button>
                  ),
                });

                /* ── 0. (PRIMEIRO DIA SAIU DAQUI, 07/10/2026) ─────────────
                   O cartão dos três gestos é uma MISSÃO: vive no menu de
                   Missões (`MissionsSheet`, seção "Primeiro dia", com a marca
                   "!" do ícone da Home), nunca na lista de tarefas. Missão não
                   aparece em tarefa nem em prédio.
                   Histórico da posição: ──────────────────────────────────
                   Entra na fila em PRIMEIRO porque é o mais perecível de
                   todos: ele morre na virada, completo ou não. Um cartão que
                   tem um dia de vida não pode ceder a vez para outro que
                   volta amanhã.
                   ⚠️ Ele e o priming abaixo eram dois `&&` SOLTOS acima do
                   HUD — furando a fila logo abaixo do comentário que manda
                   entrar nela (auditoria de 06/09/2026). */
                /* ── 0b. CONVITE AO REFÚGIO ───────────────────────────────
                   Logo depois do primeiro dia e ANTES do HP: num dia difícil,
                   o primeiro cartão não pode ser coração perdido (parecer do
                   psicólogo, 30/09/2026). A regra (humor 1–2, 1×/dia, 3 dias
                   de intervalo, silêncio após 2 recusas) é de
                   `utils/refugio/convite.ts`; o cartão marca "exibido" ao
                   montar, então escondido no "+N" não gasta a vez. */
                if (shouldInviteRefuge(gameState.refugeInvite, moodFor(gameState.moodLog, playerDayKey(agoraA, gameState.playerDayTz)), playerDayIso(agoraA, gameState.playerDayTz))) avisos.push({
                  key: 'refugio',
                  node: (
                    <RefugeInviteCard
                      language={language}
                      onShown={handleRefugeShown}
                      onDismiss={handleRefugeDismiss}
                      onAccept={() => { handleRefugeAccept(); goTo(areaView('forja')); }}
                    />
                  ),
                });

                // ── 1. HP ────────────────────────────────────────────────
                // O número vem de `tasksToAvoidHeartLoss`, dono da regra.
                // ÂMBAR (token de ouro), nunca `danger`: vermelho + prazo +
                // imperativo fazia deste o texto mais duro do app, exatamente
                // no dia pior. O perdão (o carinho) vem na MESMA frase.
                if (hpA) avisos.push({
                  key: 'hp',
                  node: (
                    <div className="sm2-notice sm2-notice-warn">
                      <div className="sm2-notice-row">
                        <Icon name="volunteer_activism" size={20} fill={1} tone="gold" />
                        <p className="sm2-notice-body" style={{ flex: 1, minWidth: 0, marginTop: 0 }}>
                          {isPtA
                            ? `Seu Soulmon está com pouco fôlego. ${hpSafeToday} ${hpSafeToday === 1 ? 'item' : 'itens'} hoje já seguram — ou um carinho devolve meio coração.`
                            : `Your Soulmon is short of breath. ${hpSafeToday} ${hpSafeToday === 1 ? 'item' : 'items'} today already holds it — or a rub gives half a heart back.`}
                        </p>
                        <button
                          type="button"
                          className="sm2-notice-dismiss"
                          onClick={handleDismissHpBanner}
                          aria-label={isPtA ? 'Dispensar' : 'Dismiss'}
                        >
                          <Icon name="close" size={20} />
                        </button>
                      </div>
                    </div>
                  ),
                });

                /* ── 1-A. INCUBAÇÃO (D-G8c, parecer R-N/R-O) ──────────────
                   Depois do HP, que é a única coisa que cobra, e antes de tudo
                   o mais: é raro (uma vez por evolução) e some sozinho.

                   A copy diz a VERDADE INTEIRA na entrada, que é a condição
                   R-N: leva um tempo · volta quando quiser · nada se perde.
                   Quem não sabe que nada expira se comporta como se expirasse,
                   e aí a mecânica vira o gate que ela não é.

                   ⚠️ R-I: **nenhuma contagem**. Nada de dígito que decresce,
                   barra em tempo real ou hora impressa — nem aqui, nem na
                   Evolução, nem em fala do pet. Palavra grossa só ("leva um
                   tempo"), porque relógio visível é o motor da reabertura
                   compulsiva que o corte do push (#76) existe para evitar. */
                if (incubandoAgora) avisos.push({
                  key: 'incubacao',
                  node: (
                    <div className="sm2-notice">
                      <div className="sm2-notice-row">
                        <Icon name="egg" size={20} fill={1} tone="gold" />
                        <p className="sm2-notice-body" style={{ flex: 1, minWidth: 0, marginTop: 0 }}>
                          {isPtA
                            ? 'Seu Soulmon está no cristal, evoluindo. A forma nova está tomando corpo — volte quando quiser, ela espera por você.'
                            : 'Your Soulmon is in the crystal, evolving. The new form is taking shape — come back whenever you like, it waits for you.'}
                        </p>
                      </div>
                    </div>
                  ),
                });

                // ── 3. TRIAGEM ───────────────────────────────────────────
                // 200 itens vermelhos viram uma sequência de decisões de um
                // clique. Só existe com pilha de verdade — um botão de arrumar
                // sobre uma lista limpa é cobrança gratuita.
                if (pilhaA > 0) avisos.push({
                  key: 'triagem',
                  node: (
                    <button
                      type="button"
                      className="sm2-notice-more"
                      style={{ borderStyle: 'solid', color: 'var(--sm2-ink)' }}
                      onClick={handleOpenTriage}
                    >
                      <Icon name="cleaning_services" size={20} tone="primary" />
                      <span>{isPtA ? 'Arrumar a pilha' : 'Tidy the pile'}</span>
                      <span className="sm2-num" style={{ fontWeight: 600 }}>({pilhaA})</span>
                    </button>
                  ),
                });

                /* ── 4. PRIMING DE PUSH ──────────────────────────────────
                   O segundo convite de notificação, na voz do PET. Cartão e
                   não modal: o primeiro pedido já foi um modal e foi recusado,
                   e repetir a mesma interrupção seria insistir. Aparece uma
                   vez só; "agora não" encerra. Fica abaixo do que descreve o
                   DIA porque é um pedido do app, e pedido cede a vez. */
                if (mostrarPrimingDePush) avisos.push({
                  key: 'priming',
                  node: (

                  <section
                    style={{
                      padding: 14, borderRadius: 12, marginBottom: 12,
                      border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)',
                    }}
                  >
                    <p style={{ ...sm2Text, margin: '0 0 10px' }}>{pushPrimingLine(language === 'pt-BR')}</p>
                    <div className="sm2-acoes">
                      <button
                        type="button"
                        style={sm2Button('primary')}
                        onClick={() => { dispensarPriming(); void handleToggleNotifications(); }}
                      >
                        {tx('Pode sim', 'Yes, please')}
                      </button>
                      <button
                        type="button"
                        style={sm2Button('outline')}
                        onClick={dispensarPriming}
                      >
                        {tx('Agora não', 'Not now')}
                      </button>
                    </div>
                  </section>
                  ),
                });

                // ── 5. RECOMEÇO (segunda / dia 1) ────────────────────────
                // Cartão discreto, JAMAIS um modal que tranca a tela: o *fresh
                // start effect* funciona porque relega as imperfeições ao
                // período anterior; um convite que bloqueia o app viraria mais
                // uma cobrança de segunda.
                if (recomecoA) avisos.push({
                  key: 'recomeco',
                  node: (
                    <div className="sm2-notice">
                      <p className="sm2-notice-title">{recomecoA.title}</p>
                      <p className="sm2-notice-body">{recomecoA.body}</p>
                      <div className="sm2-acoes">
                        <button type="button" className="sm-btn" style={{ fontSize: 12, padding: '10px 14px' }} onClick={handleFreshStart}>
                          {isPtA ? 'Recomeçar' : 'Start fresh'}
                        </button>
                        <button
                          type="button"
                          className="sm-btn sm-btn-secondary"
                          style={{ fontSize: 12, padding: '10px 14px' }}
                          onClick={handleDismissFreshStart}
                        >
                          {isPtA ? 'Agora não' : 'Not now'}
                        </button>
                      </div>
                    </div>
                  ),
                });

                // ── 6. CARGA DO DIA (canvas Atividades, `CargaDoDia` / D10) ──
                // `plannedEffort` (ponderado) > `OVERCOMMIT_EFFORT` → um TEXTO
                // em `gold-ink` com `info` 20, `role="status"`, sem moldura
                // (PRINCÍPIOS §2: aviso é texto; âmbar = convite). É AVISO,
                // NUNCA BLOQUEIO: a lista inteira continua viva. Última da
                // fila — é o mais adiável de todos os avisos.
                /* ── 5b. RITMO DAS REFEIÇÕES: o cartão-convite do pet saiu (dono, 18/10/2026, ajustes da revisão 2) — agia como
                   notificação "o pet tem algo pra você". Os lembretes de refeição seguem só como push/in-app agendado. */

                /* CHECK-IN DA JANELA (beta-2 4.1): um atalho discreto que abre o bottom sheet com as 3 janelas. Independe do ritmo das
                   refeições estar ligado (usa os horários padrão ou os editados). Some quando a janela em curso já foi resgatada. */
                if (availableCheckIn(gameState, agoraA.getTime()) !== null) avisos.push({
                  key: 'checkin',
                  node: (
                    <button type="button" data-checkin-open style={{ ...sm2Button('outline'), width: '100%' }} onClick={() => { setAvisosAbertos(false); setCheckInsAbertos(true); }}>
                      {isPtA ? 'Check-ins do dia' : 'Daily check-ins'}
                    </button>
                  ),
                });

                if (isOvercommitted(plannedEffort(gameState.tasks, gameState.activities, dayKeyOf(agoraA), gameState.habitRhythms))) avisos.push({
                  key: 'carga',
                  node: (
                    <p
                      role="status"
                      style={{
                        display: 'flex', gap: 8, alignItems: 'flex-start', margin: 0, padding: '4px 4px',
                        fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-sm)', lineHeight: 1.4,
                        color: 'var(--sm2-gold-ink)',
                      }}
                    >
                      <Icon name="info" size={20} tone="gold" style={{ marginTop: 1, flexShrink: 0 }} />
                      <span>
                        {isPtA
                          ? 'É bastante pra um dia só — quer deixar uma pra amanhã? (Tudo bem de qualquer jeito.)'
                          : 'That’s a lot for one day — want to leave one for tomorrow? (It’s fine either way.)'}
                      </span>
                    </p>
                  ),
                });

                /* ── 6-A. MARCO DO BOSQUE (Guilda, `PLANO-GUILDA.md` §4) ─────
                   Um aviso, ÚLTIMO dos que falam do bosque e só NO DIA em que
                   este aparelho viu o estágio novo (`groveAvisoFor` compara com
                   o dia do jogador; na virada some sozinho — é aviso, não
                   pendência). Fica atrás de recomeço e de carga: é o mais
                   adiável de todos. Sem "não perca", sem número (L4). */
                const marcoBosque = groveAvisoFor(grove, playerDayKey(new Date(), gameState.playerDayTz));
                if (marcoBosque) {
                  const idAviso = groveStageAt(marcoBosque);
                  if (idAviso) avisos.push({
                    key: 'marcoBosque',
                    node: (
                      <div className="sm2-notice" data-guild-marco-aviso>
                        <div className="sm2-notice-row">
                          <Icon name="eco" size={20} fill={1} tone="primary" />
                          <p className="sm2-notice-body" style={{ flex: 1, minWidth: 0, marginTop: 0 }}>
                            {guildCoreText(language, 'guild.marco.aviso', { estagio: groveStageName(language, idAviso) })}
                          </p>
                        </div>
                      </div>
                    ),
                  });
                }

                // ── 7. TERMOS ATUALIZADOS (decisão #24, 21/09/2026) ────────
                // Informativo, sem re-aceite, o ÚLTIMO da fila: é o único
                // aviso que não fala do dia da pessoa. A regra de quando
                // aparecer é de `utils/termsNotice.ts`.
                // EXCEÇÃO (A3, QA rodada 2): na PRIMEIRA abertura em que a
                // versão nova aparece, ele vai para a posição 1 — senão a
                // triagem diária o escondia atrás do "+N" e ninguém ficava
                // sabendo que o texto mudou. Da abertura seguinte em diante,
                // último de novo (`termsNoticePrimeiraVez`).
                if (precisaAvisarTermos(gameState.consent, TERMS_VERSION, PRIVACY_VERSION, termsNoticeSeen)) {
                  const termos = {
                    key: 'termos',
                    node: <TermsUpdateBanner language={language} changed={qualDocMudou(gameState.consent!, TERMS_VERSION, PRIVACY_VERSION)} onOk={handleTermsNoticeOk} />,
                  };
                  if (termsNoticePrimeiraVez) avisos.unshift(termos); else avisos.push(termos);
                }

                /* F3: NADA ocupa a faixa acima de "HOJE" (altura 0, com ou sem aviso) — a fila vai para o botão do canto e a folha. */
                avisosDoDia.lista = avisos;
                avisosKeysRef.current = avisos.map(a => a.key);
                return null;
              })()}

              {/* BRINCAR saiu do card (`PlayCard`) e virou a 5ª célula do deck
                  do `CompanionHUD` (canvas Home, E1+E2 / PlayEstados): é um
                  gesto de CUIDADO, ao lado de banho/dormir/itens. A linha do
                  buff ("+20% Bits · N min") sai da Home e vai para o canvas
                  Jogos. O gate é o mesmo: não existe antes da PRIMEIRA
                  conclusão (`jaConcluiuAlgo`) — célula inerte, não card
                  ausente. */}

              {/* MISSÕES saíram da Home (07/10/2026): moram só no ícone do canto
                  direito (`MissionsLink` → `MissionsSheet`), com "!"/"?". */}
              <div id="lista-do-dia" aria-hidden="true" />

              {/* ── A LISTA DO DIA (canvas Atividades, §20) ─────────────────
                  UM painel de rituais, linhas de 56px, e a gaveta do que saiu
                  de vista — tudo em `components/DailyRituals.tsx` (a
                  composição da linha em `components/pixel/RitualPanel.tsx`). */}
              {(() => {
                /* A trilha de evolução (`EvoTrail`) SAIU da Home — decisão S1
                   do canvas Home (`DECISOES-WIREFRAME.md` §5, aprovada em
                   14/09/2026): escada de altura fora da própria tela, e o
                   destino (a célula Evolução da barra) está a um toque. O
                   componente foi apagado no canvas Evolução (§24), quando o nó
                   virou SVG por token e a trilha ficou sem consumidor. */
                const agora = new Date();
                /* Recomeço e "arrumar a pilha" NÃO moram
                   mais aqui: os três entraram no SLOT DO DIA lá em cima, com
                   posição declarada na fila de prioridade. Eram três `&&`
                   independentes que, no domingo dia 1 com pilha atrasada,
                   empilhavam antes da primeira tarefa. */

                return (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                  {/* minimal-ui F2: a captura de uma linha (`QuickAddBar`) saiu da
                      Home — o mock aprovado tem só o "+" do cabeçalho da lista,
                      que abre o `CreateModal`. O componente segue no repo. */}

                  {/* P4 — "Equilibrar minha semana". Convite, nunca alarme:
                      aparece só quando algum dia passou do requisito E a
                      proposta melhora de fato (`valeEquilibrar`). Oferecer
                      isso a quem já está equilibrado insinuaria falha onde não
                      há — e a voz do produto encoraja, nunca cobra. */}
                  {podeEquilibrar && (
                    <button
                      type="button"
                      onClick={() => setBalanceOpen(true)}
                      style={{
                        width: '100%', marginBottom: 10, minHeight: 44,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        borderRadius: 12, cursor: 'pointer',
                        border: '1px solid var(--sm2-line)',
                        backgroundColor: 'var(--sm2-surface-2)',
                        color: 'var(--sm2-ink)',
                        fontFamily: 'var(--sm2-font-text)',
                        fontSize: 'var(--sm2-text-sm)', fontWeight: 500,
                      }}
                    >
                      {/* `calendar_month` (D-A8): `eco` é o glifo de MATURIDADE
                          do hábito e não pode ter dois papéis; `balance` não
                          está no subset (nome fora do inventário renderiza
                          VAZIO, sem erro — `src/styles/tokens.md`). */}
                      <Icon name="calendar_month" size={24} />
                      {tx('Equilibrar minha semana', 'Balance my week')}
                    </button>
                  )}
                  <DailyRituals
                    bonusActivityIds={bonusActivityIdsOf(gameState.bonusTask, new Date().toDateString())}
                    specials={(gameState.cuidado?.tasks ?? []).map(t => ({ id: t.k, name: cuidadoNome(t.k) }))}
                    onToggleSpecial={handleToggleSpecial}
                    weeklyBonusActivityId={weeklyBonusActivityToday(gameState.weeklyBonus, new Date().toDateString())}
                    tasks={homeTasks}
                    activities={gameState.activities}
                    completedTasks={gameState.completedTasks}
                    habitRhythms={gameState.habitRhythms}
                    playerDayTz={gameState.playerDayTz}
                    /* WP2.8 — a MESMA chave da Janela de Descanso. */
                    hideMetrics={gameState.rest?.hideMetrics === true}
                    language={language}
                    now={agora}
                    expanded={expandedRituals}
                    onExpand={handleExpandRitual}
                    /* Beta-2 (2.4): a meta do dia, só para exibir (mesma `dailyTotal` do selo). */
                    goal={dailyTotal}
                    onToggleTask={handleToggleTask}
                    onToggleTaskStep={handleToggleTaskStep}
                    onEditTask={handleEditTask}
                    onHoldDoneTask={(r) => { if (!isStrollTaskId(r.id)) setHoldDone(r); }}
                    onPostponeNudge={handlePostponeNudge}
                    onEditActivity={handleEditActivity}
                    onToggleActivity={(id: string) => handleToggleActivityCompletion(id)}
                    /* beta12 §J: recurso na linha do hábito linkado (passos de hoje / "Ir ao Caderno"). */
                    stepsInfo={progressoDePassos({ steps: gameState.steps, stepGoal: gameState.stepGoal, consent: gameState.stepsConsent, now: agora })}
                    onGoToBuilding={(b: string, f?: string) => handleMaterialGoTo(b as BuildingId, f)}
                    onOpenAgenda={() => setAgendaOpen(true)}
                    onUpdateStep={handleUpdateStep}
                    onRestoreTask={handleRestoreTask}
                    onCreate={handleAddNewActivity}
                    ctaLabel={t.activities.addNew}
                    emptyMessage={t.main.noActivityRegistered}
                    /* Home B: cabeçalho "Hoje N/M" + botão "+" (CreateModal) e o
                       selo do DIA COMPLETO — derivado da MESMA regra da virada
                       (`completeDayReached`, utils/dailyReset.ts), nunca uma
                       segunda definição (footgun 9). */
                    variant="home"
                    dayComplete={diaCompletoHoje}
                    /* Reafirmar o dia (REGISTRO §66): só o que foi marcado para hoje aparece; o convite abre o modal pela fila. */
                    dayPlan={{
                      view: dayPlanViewNow,
                      invite: dayPlanInvite(gameState.dayPlan, dayPlanToday, dayPlanActive) && (dayPlanCandidatesNow.length > 0 || dayGoalsSuggestions.length > 0),
                      /* 1ª abertura do dia: o botão vira "Começar o dia" e acorda o Soulmon (o MESMO gesto do deck) antes de abrir o modal. */
                      startDay: dayWakePending,
                      marks: marksOfToday(gameState.dayPlan, dayPlanToday),
                      onInvite: () => { if (dayWakePendingRef.current) handleSleep(); setDayGoalsOpen(true); },
                    }}
                  />
                  </div>
                  </div>
                );
              })()}
              </div>
            </div>
          )}

          {guildaOpen && pane === 'map' && (
            <Suspense fallback={null}>
              <GuildaMapPage language={language} onClose={() => setGuildaOpen(false)}
                dayKey={playerDayKey(new Date(), gameState.playerDayTz)}
                hoje={gameState.mercMission && gameState.mercMission.day === playerDayKey(new Date(), gameState.playerDayTz) ? gameState.mercMission : null}
                bb={gameState.evolutionStage === 'bb'}
                onAccept={escolherMercenario} onConfirm={confirmarMercenario}
                glitchtama={{
                  left: glitchtamaBuysLeft(gameState, new Date()),
                  bits: gameState.gamePoints ?? 0,
                  onBuy: comprarGlitchtama,
                }} />
            </Suspense>
          )}
          {reverIntro && <Suspense fallback={null}><IntroCinematica language={language} onDone={() => setReverIntro(false)} /></Suspense>}
          {pane === 'settings' && (
            <Suspense fallback={<ScreenSkeleton language={language} />}><SettingsPage
              /* PASSOS dentro de "Seu ritmo" (dono, 30/11/2026): preferência de privacidade (ligar/desligar um sensor).
                 Some sem sensor; quem disse "agora não" continua vendo o cartão aqui. */
              diaAtipicoRestam={Math.max(0, DIA_ATIPICO_POR_SEMANA - usosNaSemana(gameState.diaAtipico ?? [], diaAtipicoHoje))}
              steps={shouldShowStepsSettingsEntry(stepsAvailable) ? (
                <div ref={mostrarCartaoDePassos} data-steps-settings="">
                  <Suspense fallback={null}><StepsCard
                    embedded
                    steps={stepsToday}
                    available
                    hasPermission={gameState.stepsConsent === 'granted' && stepsPermission === true}
                    language={language}
                    onRequestPermission={handleStepsRequestPermission}
                    onDismiss={handleStepsDecline}
                    goal={sanitizeStepGoal(gameState.stepGoal)}
                    todayGoal={specialMissionGoal(gameState.specialMission?.day === playerDayKey(new Date(), gameState.playerDayTz) ? gameState.specialMission : undefined, gameState.stepGoal)}
                    onChangeGoal={handleChangeStepGoal}
                  /></Suspense>
                </div>
              ) : undefined}
              soundMuted={soundMuted}
              onToggleSound={handleToggleSound}
              /* WP4.19 — a marca da volta. Só existe para quem já caiu e
                 subiu de novo, e vem desligada: contar isso é escolha do
                 jogador, não do app. */
              redeemed={gameState.redeemed}
              showRedeemed={gameState.showRedeemed}
              onToggleShowRedeemed={() => setGameState(prev => ({ ...prev, showRedeemed: !prev.showRedeemed }))}
              showInPublicList={gameState.hideFromPublicList !== true}
              onToggleShowInPublicList={() => setGameState(prev => ({ ...prev, hideFromPublicList: prev.hideFromPublicList !== true }))}
              voiceMode={gameState.soulmonVoiceMode ?? 'complementar'}
              onChangeVoiceMode={(m) => setGameState(prev => ({ ...prev, soulmonVoiceMode: m }))}
              gm={isAdmin ? gmActions : undefined}
              profile={{
                saveId,
                email: readLocal(STORAGE_KEYS.USER_EMAIL),
                avatarId: gameState.avatarId ?? null,
                equippedFrame: gameState.equippedFrame ?? null,
                ownedFrames: gameState.ownedFrames ?? [],
                fundadorPremios: gameState.fundadorPremios ?? [],
                petElement: petElementOf(gameState),
                petStage: gameState.evolutionStage,
                petLine,
                totalXP: gameState.totalXP ?? 0,
                onChangeAvatar: (id) => setGameState(prev => prev.avatarId === id ? prev : { ...prev, avatarId: sanitizeAvatarId(id) }),
                onChangeFrame: handleEquipFrame,
                userName,
                onChangeName: handleChangeUserName,
                petName: soulmonDisplayName(gameState.soulmonMeta),
                especial: { nome: gameState.especialNome ?? '' },
                editHome: {
                  ownedFurniture: gameState.ownedFurniture ?? [],
                  equippedDecor: gameState.equippedDecor ?? EMPTY_DECOR,
                  equippedBackground: gameState.equippedBackground ?? null,
                  ownedBackgrounds: gameState.ownedBackgrounds ?? [],
                  homeSkins: HOME_SKINS_ATIVAS ? { owned: [...homeSkinsDoJogador(gameState)], equipped: skinDaHome?.id ?? null } : undefined,
                  // D-93: salvar fecha o menu e cai direto na Home.
                  onSave: (d, b, s) => { handleSaveHomeDecor(d, b, s); goTo('home'); },
                  onOpenShop: () => { setPendingSheet({ area: 'mercado', lot: 'decoracao' }); goTo(areaView('mercado')); },
                },
                widgetFrames: widgetFramePicker,
              }}
              onOpenCredits={demo ? undefined : openCredits}
              demo={demo ? { onLeave: handleLeaveDemo } : undefined}
              onOpenOracle={() => goTo('page:oracle')}
              onResetOnboarding={handleResetOnboarding}
              onReplayIntro={() => setReverIntro(true)}
              useAI={useAI}
              onToggleAI={() => setUseAI(!useAI)}
              language={language}
              onChangeLanguage={escolherIdioma}
              onOpenGuide={() => setGuideModalOpen(true)}
              onReplayWelcomeTour={handleReplayWelcomeTour}
              onOpenGlossary={() => setShowHelpModal(true)}
              onHelpOpen={() => avisarCoach('help')}
              review={reviewSnapshot ? reviewRow : undefined}
              onOpenStudyCards={() => setStudyCardsOpen(true)}
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={handleToggleNotifications}
              mealRhythm={gameState.mealRhythm}
              onChangeMealRhythm={next => setGameState(prev => ({ ...prev, mealRhythm: next }))}
              onRestoreFromCloud={async (id) => {
                const { cloudLoad, adoptCloudSave } = await import('./utils/cloudSave');
                const state = await cloudLoad(id);
                if (!state) return false;
                // `false` (e não um reload cego) quando a gravação local falha:
                // a UI já trata isso como "não deu" e o save antigo continua.
                if (adoptCloudSave(id, state) !== 'ok') return false;
                window.location.reload();
                return true;
              }}
              onLoginWithEmail={async (email) => {
                const { emailToSaveId, consultarContaNaNuvem, cloudSave, adoptCloudSave, checarContaExcluidaNoLogin } = await import('./utils/cloudSave');
                // F1 (QA rodada 2): e-mail com lápide não vira identidade —
                // lançar cai no estado de erro do SettingsPage.
                if (await checarContaExcluidaNoLogin(email)) throw new Error('account-deleted');
                const id = await emailToSaveId(email);
                const consulta = await consultarContaNaNuvem(id);
                // QA1: dúvida não é "primeiro login" — o `cloudSave` do ramo
                // `else` é um put cego e apagaria o save do outro aparelho.
                // Lançar cai no estado de erro do SettingsPage; nada foi tocado.
                if (consulta.estado === 'incerta') throw new Error('cloud-unreachable');
                const state = consulta.estado === 'existente' ? consulta.state : null;
                if (consulta.estado === 'existente') {
                  // Existing account on this email — adopt its cloud progress.
                  // Dado primeiro, identidade depois: trocar o `saveId` sem o
                  // save gravado faz o próximo cloud save subir o estado LOCAL
                  // por cima do save do outro aparelho.
                  // Lançar aqui é de propósito: o `catch` do SettingsPage já
                  // mostra o estado de erro, e é melhor do que recarregar num
                  // `saveId` sem save por trás.
                  if (adoptCloudSave(id, state, email) !== 'ok') {
                    throw new Error('adoptCloudSave falhou');
                  }
                } else {
                  writeLocal(STORAGE_KEYS.SAVE_ID, id);
                  writeLocal(STORAGE_KEYS.USER_EMAIL, email.trim().toLowerCase());
                  // First login for this email — claim it with the current progress
                  await cloudSave(id, gameState);
                }
                window.location.reload();
                return consulta.estado === 'existente' ? 'loaded' : 'created';
              }}
            /></Suspense>
          )}

          {/* B5 (18/10/2026): o cartão da Janela de Descanso saiu das Configurações — o ÚNICO horário de sono é o do sono automático
              (grupo "Seu ritmo"), e `rest.window` passa a seguir esse horário (efeito do sono automático, acima). */}

          {pane === 'oracle' && (
            <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
              <OraclePage language={language} />
            </Suspense>
          )}


        </main>

      {/* ── NAVEGAÇÃO (minimal-ui F1) ──────────────────────────────────────
          A barra inferior de 5 abas SAIU (decisão 1 do dono, 23/09/2026).
          Sobra UM link de canto por tela de topo: o Mapa no canto inferior
          direito da Home e a Home no canto inferior esquerdo do Mapa. As
          áreas voltam pelo topo (`AreaTopBar`). **Depois do `<main>` no DOM**,
          pelo mesmo motivo da barra antiga: é `fixed` no rodapé, e a ordem de
          foco tem que visitar o conteúdo antes (WCAG 2.4.3). */}
      {currentView === 'home' && (
        <CornerLink
          icon="mapa"
          side="right"
          label={tx('Mapa', 'Map')}
          onClick={() => goTo('map')}
        />
      )}
      {/* O ícone só aparece com carta na caixa (dono, 09/11/2026); caixa vazia some. */}
      {currentView === 'home' && mostraCarta && (
        <MailLink
          unread={mailbox.unread}
          label={tx('Caixa de cartas', 'Mailbox')}
          unreadLabel={tx('carta nova', 'new letter')}
          onClick={openMailbox}
        />
      )}
      {currentView === 'home' && (
        <MissionsLink
          row={mostraCarta ? 2 : 1} /* sem carta, o !/? sobe para o lugar do envelope (dono, 09/11/2026) */
          mark={marcasDeMissao.corner}
          tone="gold"
          markLabel={questMarkLabel(marcasDeMissao.corner, language === 'pt-BR')}
          label={tx('Missões', 'Missions')}
          onClick={abrirMissoes}
        />
      )}
      {warReplay && <GuildWarReplay replay={warReplay} isPt={language === 'pt-BR'} onClose={() => setWarReplay(null)} />}
      {currentView === 'home' && !demo && mailOpen && (
        <MailboxSheet
          open
          language={language}
          mail={mailbox.mail}
          onClose={() => setMailOpen(false)}
          onOpenLetter={mailbox.openLetter}
          onClaim={mailbox.claim}
          onClaimAll={mailbox.claimAll}
          onDelete={mailbox.remove}
          onDeleteRead={mailbox.removeRead}
          onAnswerInvite={mailbox.answerInvite}
          onJoinGuild={mailbox.joinGuildFromLetter}
          onWatchWar={() => { void getGuildWarReplay(saveId).then(r => { if (r) setWarReplay(r); else toast(tx('O replay não está mais disponível.', 'The replay is no longer available.')); }).catch(() => toast(tx('Sem conexão.', 'No connection.'))); }}
        />
      )}
      {currentView === 'home' && (
        <AvisosLink
          count={avisosDoDia.lista.length}
          row={2}
          label={tx('Avisos', 'Notices')}
          countLabel={language === 'pt-BR'
            ? `${avisosDoDia.lista.length} ${avisosDoDia.lista.length === 1 ? 'aviso' : 'avisos'}`
            : `${avisosDoDia.lista.length} ${avisosDoDia.lista.length === 1 ? 'notice' : 'notices'}`}
          onClick={handleAbrirAvisos}
        />
      )}
      {currentView === 'home' && (
        <AvisosSheet open={avisosAbertos} language={language} items={avisosDoDia.lista} onClose={handleFecharAvisos} />
      )}
      {currentView === 'home' && celebrarMeta && (
        <Celebration fixed onDone={() => setCelebrarMeta(false)} />
      )}
      {CHECKINS_ENABLED && checkInsAbertos && <Suspense fallback={null}><CheckInSheet
        open
        language={language}
        windows={checkInWindows(gameState, Date.now())}
        onClaim={resgatarCheckIn}
        onClose={() => setCheckInsAbertos(false)}
      /></Suspense>}
      {missionsOpen && <Suspense fallback={null}><MissionsSheet
        key={missionsOpen}
        initialTab={missionsOpen}
        open
        onClose={fecharMissoes}
        language={language}
        crossings={crossings}
        onClaimStroll={resgatarPasseio}
        onDoneStroll={concluirPasseio}
        onGoStroll={irAoPasseio}
        todayKey={playerDayIso(new Date(), gameState.playerDayTz)}
        weekly={missoesDaSemana}
        onClaimWeekly={resgatarMissao}
        missionProgress={missionProgress}
        marks={marcasDeMissao}
        firstDay={primeiroDiaAtivo ? gameState.firstDay : null}
        natal={demo ? undefined : gameState}
        lugares={demo ? undefined : { abertos: lugaresAbertos(gameState, lugaresDatas), visitado: l => lugarVisitado(gameState, l), onVisitar: id => { setLugarConvite(null); setLugarVisita(id); } }}
        saveId={saveId}
        buildings={{
          state: gameState.buildingQuests,
          day: playerDayKey(new Date(), gameState.playerDayTz),
          bondLevel: bondLevelFor(gameState.totalXP ?? 0),
          onClaim: resgatarPredio,
          onGo: irAoPredioDaMissao,
        }}
        dailies={{
          state: gameState.dailyMissions,
          day: playerDayKey(new Date(), gameState.playerDayTz),
          bondLevel: bondLevelFor(gameState.totalXP ?? 0),
          onClaim: resgatarDiaria,
        }}
        special={{
          state: gameState.specialMission?.day === playerDayKey(new Date(), gameState.playerDayTz) ? gameState.specialMission : undefined,
          stepsToday,
          stepGoal: specialMissionGoal(gameState.specialMission?.day === playerDayKey(new Date(), gameState.playerDayTz) ? gameState.specialMission : undefined, gameState.stepGoal),
          tomorrowKind: tomorrowSpecialKind(playerDayKey(new Date(), gameState.playerDayTz), specialHasSteps),
        }}
        missionsClaimed={gameState.missionsClaimed}
        achievementProgress={achievementProgress(gameState)}
        onClaimMission={resgatarConquista}
        bondLevel={bondLevelFor(gameState.totalXP ?? 0)}
        onGoBuilding={irAoDestinoDaMissao}
        firsts={{ state: gameState.firstTimes, bondLevel: bondLevelFor(gameState.totalXP ?? 0), onClaim: resgatarPrimeira }}
      /></Suspense>}
      {currentView === 'map' && (
        <CornerLink
          icon="home"
          side={guildaOpen ? 'right' : 'left'}
          label={tx('Início', 'Home')}
          onClick={() => { setGuildaOpen(false); goBack(); }}
        />
      )}
      {/* Missões também no MAPA (dono, 04/11/2026): o mesmo ícone "!"/"?" da Home, no canto superior DIREITO
          (espelho da casinha; as moedas moram embaixo), abrindo a mesma folha de Missões. */}
      {currentView === 'map' && !guildaOpen && (
        <MissionsLink
          mark={marcasDeMissao.corner}
          tone="gold"
          row={0}
          markLabel={questMarkLabel(marcasDeMissao.corner, language === 'pt-BR')}
          label={tx('Missões', 'Missions')}
          onClick={abrirMissoes}
        />
      )}

      {vescaFrascos && (
        <Suspense fallback={null}><VescaFlaskIntro language={language} status={vescaFrascos} onClose={() => setVescaFrascos(null)} /></Suspense>
      )}
      {/* Vesca: oferta da poção ao juntar 100 essências de um elemento base (08/11/2026). */}
      {vescaAtual && (
        <Suspense fallback={null}>
          <VescaPotionOffer language={language} elementId={vescaAtual} elementIds={vescaQueue} key={vescaAtual}
            flasks={gameState.foodInventory[FLASK_KEY] ?? 0} onBuyFlask={handleBuyFlask}
            onMake={(id) => { if (!canAffordPotion(gameState.essences, id, gameState.foodInventory)) { return needsFlask(id) && !gameState.foodInventory[FLASK_KEY] ? tx('Falta 1 Frasco de Alma (Laboratório > Criar poção).', 'You need 1 Soul Flask (Laboratory > Create potion).') : tx('Faltam essências ou ingredientes para esta poção.', 'Not enough essences or ingredients for this potion.'); } setGameState(prev => craftPotion(prev, id)); return true; }}
            onDismiss={() => { writeVescaOffered(new Set([...readVescaOffered(), ...vescaQueueRef.current])); setVescaQueue([]); setVescaNaTela(false); }} />
        </Suspense>
      )}
      {/* P4 — a tela de antes/depois. Nunca monta sozinha: só por gesto no
          convite acima, e aplicar exige confirmação dentro dela. */}
      {balanceOpen && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <BalanceWeekModal
            open={balanceOpen}
            onClose={() => setBalanceOpen(false)}
            language={language}
            atividades={atividadesDeDiasFixos}
            teto={FORM_REQUIREMENTS[getStageLevel(gameState.evolutionStage)].required}
            onAplicar={handleAplicarEquilibrio}
          />
        </Suspense>
      )}

      {editModalOpen && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <EditModal
            isOpen={editModalOpen}
            onClose={() => {
              setEditModalOpen(false);
              setEditingActivity(null);
            }}
            onSave={handleSaveActivity}
            onNivelChange={editingActivity ? (passos) => setGameState(prev => ({ ...prev, activities: (prev.activities ?? []).map((a: any) => a.id === editingActivity ? { ...a, levelPassos: passos } : a) }) as any) : undefined}
            onConvertToTask={editingActivity ? (data) => {
              // "Uma vez" no editar: nasce a tarefa pelo portão de sempre e a atividade sai.
              const nowIso = new Date().toISOString();
              const nova: Task = {
                id: `task-${Date.now()}`, name: data.name, category: data.category as ActivityCategory, emoji: data.emoji,
                completed: false, steps: data.steps, deadline: data.deadline, alarm: data.alarm, effort: data.effort,
                startDate: data.startDate, status: 'open', createdAt: nowIso, lastTouchedAt: nowIso,
              };
              if (commitTaskCreate(nova, TELEMETRY_CREATE_PATH.home_edit, 'topo')) handleDeleteActivity(editingActivity);
            } : undefined}
            onDelete={editingActivity ? () => handleDeleteActivity(editingActivity) : undefined}
            initialData={
              editingActivity
                ? gameState.activities.find(a => a.id === editingActivity)
                : undefined
            }
            canEditWeekdays={canSelectWeekdays(gameState.evolutionStage)}
            rhythm={editingActivity ? (gameState.habitRhythms?.[editingActivity] ?? EMPTY_RHYTHM) : undefined}
            hideMetrics={gameState.rest?.hideMetrics === true}
            language={language}
          />
        </Suspense>
      )}

      {taskEditModalOpen && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <TaskEditModal
            isOpen={taskEditModalOpen}
            onClose={() => {
              setTaskEditModalOpen(false);
              setEditingTask(null);
            }}
            onSave={handleSaveTask}
            onConvertToActivity={editingTask ? (data) => {
              // Desmarcaram "Uma vez": a atividade entra pelo portão (teto incluído) e só então a tarefa sai.
              const id = editingTask;
              commitHabitCreate([{ ...data, id: `activity-${Date.now()}`, category: data.category as ActivityCategory }], TELEMETRY_CREATE_PATH.home_edit, {
                onSettled: (n) => { if (n > 0) handleDeleteTask(id); },
              });
              setEditingTask(null);
            } : undefined}
            onDelete={editingTask ? () => {
              handleDeleteTask(editingTask);
              setTaskEditModalOpen(false);
              setEditingTask(null);
            } : undefined}
            initialData={
              editingTask
                ? gameState.tasks.find(t => t.id === editingTask)
                : undefined
            }
            language={language}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <CatalogBrowserModal
        isOpen={catalogBrowserOpen}
        onClose={() => setCatalogBrowserOpen(false)}
        language={language}
        existingActivities={gameState.activities as ReadonlyArray<{ catalogId?: string | null }>}
        /* §376: o item do catálogo é hábito de todo dia e ocupa a cota; com ela cheia o catálogo AVISA em vez de fechar calado. */
        habitsCount={contaCotaDeHabitos(gameState.activities)}
        habitsCap={hardHabitCap}
        capIsDemoBoundary={gameState.accountTier === 'demo' && !demo}
        /* §385: conta grátis no limite = o MESMO convite do CreateModal. */
        onUnlock={() => { setCatalogBrowserOpen(false); setUnlockReason('task-limit'); }}
        onAdd={(item) => {
          // Só fecha se entrou: 0 = não coube no teto, e fechar faria parecer que foi adicionado (§376).
          // Pagante acima do recomendado: o catálogo só fecha DEPOIS da resposta do modal de sugestão, e só se criou (`onSettled`).
          commitHabitCreate(activitiesFromCatalogChoice([item], language === 'pt-BR'), TELEMETRY_CREATE_PATH.create_modal, {
            onSettled: criados => { if (criados > 0) setCatalogBrowserOpen(false); },
          });
        }}
        onCreateFromScratch={() => { setCatalogBrowserOpen(false); setCreateInitialKind('habit'); setCreateModalOpen(true); }}
      />
      </Suspense>

      {holdDone && (() => {
        const isPt = language === 'pt-BR';
        const entrada = holdDone.completedAt ? gameState.completedTasks.find(c => c.id === holdDone.id && c.completedAt === holdDone.completedAt) : undefined;
        const bloqueio = holdDone.completedAt ? uncompleteBlock(gameState, holdDone.id, holdDone.completedAt, new Date()) : 'not-found';
        // Editar: a tarefa ainda na lista (3 s da animação) ou a próxima ocorrência; sem nenhuma, não há o que editar.
        const alvo = gameState.tasks.find(t => t.id === holdDone.id)?.id
          ?? (entrada?.receipt?.nextId && gameState.tasks.some(t => t.id === entrada.receipt!.nextId) ? entrada.receipt.nextId : undefined);
        const nome = entrada?.name ?? gameState.tasks.find(t => t.id === holdDone.id)?.name ?? '';
        const dica = { ...sm2Hint, margin: '4px 0 0' } as const;
        return (
          <ModalSheet open title={nome} language={language} onClose={() => setHoldDone(null)} placement="center" maxWidth={360}>
            <div style={{ display: 'grid', gap: 10 }} data-hold-menu>
              <div>
                <button type="button" data-hold-action="uncheck" disabled={!!bloqueio} aria-disabled={!!bloqueio}
                  style={{ ...sm2Button('outline'), width: '100%', ...(bloqueio ? { color: 'var(--sm2-muted)', cursor: 'default' } : {}) }}
                  onClick={() => { if (!bloqueio && holdDone.completedAt) handleUncompleteTask({ id: holdDone.id, completedAt: holdDone.completedAt }); }}>
                  {tx('Desmarcar', 'Uncheck')}
                </button>
                {bloqueio && <p data-hold-why style={dica}>{uncompleteBlockText(bloqueio, isPt)}</p>}
              </div>
              <div>
                <button type="button" data-hold-action="edit" disabled={!alvo} aria-disabled={!alvo}
                  style={{ ...sm2Button('outline'), width: '100%', ...(!alvo ? { color: 'var(--sm2-muted)', cursor: 'default' } : {}) }}
                  onClick={() => { if (alvo) { setHoldDone(null); handleEditTask(alvo); } }}>
                  {tx('Editar', 'Edit')}
                </button>
                {!alvo && <p data-hold-why style={dica}>{tx('Não se repete: desmarque para editar.', 'It doesn’t repeat: uncheck it to edit.')}</p>}
              </div>
            </div>
          </ModalSheet>
        );
      })()}

      <CreateChoicePopup
        open={createChoiceOpen}
        language={language}
        onClose={() => setCreateChoiceOpen(false)}
        onPick={(kind) => {
          setCreateChoiceOpen(false);
          if (kind === 'habit') setCatalogBrowserOpen(true); else { setCreateInitialKind('task'); setCreateModalOpen(true); }
        }}
        onCommit={dayPlanActive && uncommittedNow.length > 0 ? () => { setCreateChoiceOpen(false); setCommitMoreOpen(true); } : undefined}
      />

      <HabitOverRecommendedPopup
        open={habitOverAsk !== null}
        language={language}
        recommended={habitOverAsk?.recommended ?? 0}
        onDecline={() => { habitOverAsk?.onSettled?.(0); setHabitOverAsk(null); }}
        onCommitAnyway={() => {
          const pedido = habitOverAsk;
          setHabitOverAsk(null);
          if (pedido) commitHabitCreate(pedido.novos, pedido.createPath, { confirmed: true, onSettled: pedido.onSettled });
        }}
      />

      {commitMoreOpen && uncommittedNow.length > 0 && (
        <Suspense fallback={null}>
          <DayGoalsModal
            mode="add"
            candidates={uncommittedNow}
            language={language}
            fuse={{
              plan: checkInPlan(gameState as any, new Date()),
              taskIds: new Set(gameState.tasks.map(t => String(t.id))),
            }}
            /* ACRESCENTA ao compromisso do dia: o plano é a união (nunca remove), o foco novo soma ao que já era foco
               (até MAX_DAILY_FOCUS, o corte é de `setFocus`). Sem Vínculo nem missão de novo: o check-in do dia é um só. */
            onConfirm={(ids, focusIds) => {
              const dia = playerDayKey(new Date(), gameState.playerDayTz);
              const hoje = playerDayIso(new Date(), gameState.playerDayTz);
              if (ids.length > 0) {
                setGameState(prev => {
                  const jaFoco = focusTasks(prev.tasks as any[], dia).map(t => String(t.id));
                  return {
                    ...prev,
                    dayPlan: addToDayPlan(prev.dayPlan, hoje, ids),
                    tasks: setFocus(prev.tasks as any, [...jaFoco, ...focusIds], dia) as any,
                  } as any;
                });
              }
              setCommitMoreOpen(false);
            }}
            onClose={() => setCommitMoreOpen(false)}
          />
        </Suspense>
      )}

      {createModalOpen && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}><CreateModal
          isOpen={createModalOpen}
          initialKind={createInitialKind}
          presetWeekDays={weekendPreset ? WEEKEND_DAYS : undefined}
          presetName={weekendPreset ? weekendName : undefined}
          onClose={() => {
            const outra = weekendSavedRef.current; weekendSavedRef.current = false;
            setCreateModalOpen(false); setWeekendPreset(false); setWeekendName(undefined);
            if (outra) { setWeekendMore(true); setWeekendOpen(true); } // salvou uma do convite: pergunta "Criar outra?" pela fila central
          }}
          evolutionStage={gameState.evolutionStage}
          activitiesCount={contaCotaDeHabitos(gameState.activities)}
          activitiesCap={hardHabitCap}
          /* O convite de compra so faz sentido para quem PODE comprar, e so
             quando o teto que morde e o do modo gratis. Um pagante no teto do
             estagio dele nao esta encontrando uma fronteira de monetizacao. */
          capIsDemoBoundary={gameState.accountTier === 'demo' && !demo}
          onUnlock={() => { weekendSavedRef.current = false; setCreateModalOpen(false); setWeekendPreset(false); setWeekendName(undefined); setUnlockReason('task-limit'); }}
          onSaveTask={(data) => {
            // Esforço, "quando" e idade vêm do modal e são gravados — sem eles
            // a tarefa nasce sem peso (meta do dia contaria item, não esforço)
            // e sem idade (nunca envelheceria, nunca assombraria).
            const newTask: Task = {
              id: `task-${Date.now()}`,
              name: data.name,
              category: data.category as ActivityCategory,
              emoji: data.emoji,
              completed: false,
              deadline: data.deadline,
              alarm: data.alarm,
              steps: data.steps,
              effort: data.effort,
              startDate: data.startDate,
              ...(data.repeatEveryDays ? { repeatEveryDays: data.repeatEveryDays } : {}),
              status: data.status ?? 'open',
              createdAt: data.createdAt ?? new Date().toISOString(),
              lastTouchedAt: data.lastTouchedAt ?? new Date().toISOString(),
            };
            if (commitTaskCreate(newTask, TELEMETRY_CREATE_PATH.create_modal, 'fim') && weekendPreset) weekendSavedRef.current = true;
          }}
          onSaveActivity={(data) => {
            const newActivity: Activity = {
              id: `activity-${Date.now()}`,
              name: data.name,
              category: data.category as ActivityCategory,
              emoji: data.emoji,
              steps: data.steps,
              weekDays: data.weekDays,
              alarm: data.alarm,
              // Recorrência flexível + âncora ("depois do café da manhã"): o
              // modal já pergunta as duas coisas, e jogá-las fora aqui era o
              // buraco principal do motor de hábitos.
              schedule: data.schedule,
              anchor: data.anchor,
            };
            if (commitHabitCreate([newActivity], TELEMETRY_CREATE_PATH.create_modal) > 0 && weekendPreset) weekendSavedRef.current = true;
          }}
          language={language}
        /></Suspense>
      )}

      {ocupadoAviso !== null && <Suspense fallback={null}><DungeonBusyModal
        open={ocupadoAviso !== null && (naMasmorra || ocupadoAviso.acao === 'masmorra-em-missao')}
        acao={ocupadoAviso?.acao ?? null}
        language={language}
        onRetire={() => void retirarDaMasmorra()}
        onGo={irAFenda}
        onClose={() => setOcupadoAviso(null)}
        busy={retirando}
      /></Suspense>}

      <ConfirmDialog
        isOpen={!!pocaoPedida}
        centered
        language={language}
        title={potionConfirmTitle(language === 'pt-BR', elementLabel(pocaoPedida?.replace(/^potion:/, '') ?? '', language === 'pt-BR'))}
        message={potionConfirmText(language === 'pt-BR')}
        confirmLabel={tx('Dar a poção', 'Give potion')}
        onClose={() => { setPocaoPedida(null); setBackpackSignal(1); /* cancelar volta à mochila, como o Cancelar do cristal */ }}
        onConfirm={() => { if (pocaoPedida) usarPocao(pocaoPedida); }}
      />
      <ConfirmDialog
        isOpen={douradoConflito !== null}
        centered
        language={language}
        title={tx('Golden Glitchtama já ativo', 'Golden Glitchtama already active')}
        message={language === 'pt-BR'
          ? `Você já tem um Golden Glitchtama ativo (${douradoConflito} ${douradoConflito === 1 ? 'dia' : 'dias'}). Espere ele acabar, ou converta este dourado em um Glitchtama comum.`
          : `You already have an active Golden Glitchtama (${douradoConflito} ${douradoConflito === 1 ? 'day' : 'days'} left). Wait for it to end, or convert this golden one into a regular Glitchtama.`}
        confirmLabel={tx('Converter', 'Convert')}
        cancelLabel={tx('Cancelar', 'Cancel')}
        onClose={() => setDouradoConflito(null)}
        onConfirm={() => {
          setDouradoConflito(null);
          setGameState(prev => ({ ...prev, foodInventory: converterDouradoEmComum(prev.foodInventory) }));
          toast(tx('🌟 virou 🌀 na mochila.', '🌟 became 🌀 in your backpack.'));
        }}
      />
      {pocaoCena && (
        <Suspense fallback={null}>
          <EvolutionCeremony
            fromStage={pocaoCena.formId}
            toStage={pocaoCena.formId}
            toName={getStageNameById(pocaoCena.formId)}
            language={language}
            demoCharacterId={petLine}
            fromSpriteUrl={pocaoCena.fromUrl}
            toSpriteUrl={pocaoCena.toUrl}
            esperando={false}
            elementoRotulo={elementLabel(pocaoCena.element, language === 'pt-BR')}
            onEvolved={concluirPocao}
            onClose={fecharCena}
          />
        </Suspense>
      )}
      <ConfirmDialog
        isOpen={resetOnboardingOpen}
        onClose={() => setResetOnboardingOpen(false)}
        onConfirm={handleConfirmResetOnboarding}
        /* O botão dizia "Recomeçar do zero", o diálogo falava em inglês de
           "egg choice" (estágio que não existe mais) e o código só limpa nome e
           linha de sprite — o save de jogo continua inteiro. Os três agora
           dizem a mesma coisa, e ela é verdade. */
        title={tx('Refazer o ritual', 'Redo the ritual')}
        message={tx('Você vai responder o ritual de novo e escolher seu nome outra vez. Seu Soulmon, suas atividades, seus Bits e todo o progresso continuam como estão.', 'You will go through the ritual again and pick your name once more. Your Soulmon, activities, Bits and all progress stay exactly as they are.')}
        confirmLabel={tx('Refazer', 'Redo')}
        cancelLabel={tx('Cancelar', 'Cancel')}
      />

      <ContentModals
        guideModalOpen={guideModalOpen}
        onCloseGuide={() => setGuideModalOpen(false)}
        language={language}
      />

      {showFirstTaskPopup && <Suspense fallback={null}><FirstTaskCompletedPopup
        isOpen
        onClose={() => setShowFirstTaskPopup(false)}
        language={language}
        spriteUrl={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
      /></Suspense>}

      {avisoCristal !== null && cristal?.since === avisoCristal && cristalFase === 'gerando' && (
        <Suspense fallback={null}>
          <EvolvingNoticeModal language={language} onClose={() => setAvisoCristal(null)} />
        </Suspense>
      )}

      {evolutionCeremony && freeRookie === 'loading' && <p data-free-rookie-loading role="status" style={{ position: 'fixed', bottom: 12, left: 0, right: 0, textAlign: 'center', zIndex: 1000, pointerEvents: 'none', fontSize: 12, opacity: 0.8 }}>{tx('Desenhando sua nova forma…', 'Drawing your new form…')}</p>}
      {evolutionCeremony && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <EvolutionCeremony
          fromStage={evolutionCeremony.from}
          toStage={evolutionCeremony.to}
          toName={getStageNameById(evolutionCeremony.to)}
          language={language}
          demoCharacterId={petLine}
          fromSpriteUrl={displaySprite(spriteVisor, evolutionCeremony.from)?.url}
          toSpriteUrl={(cristalKey && cristal?.to === evolutionCeremony.to ? spriteAcervo.sprites[cristalKey]?.url : undefined) ?? displaySprite(spriteVisor, evolutionCeremony.to)?.url}
          reachedAt={gameState.formReachedAt?.[evolutionCeremony.to]}
          fragmentsSpent={evolutionCeremony.spent}
          onEvolved={handleEvolve}
          onClose={() => { setEvolutionCeremony(null); setFreeRookie('idle'); }}
        />
        </Suspense>
      )}

      {/* O sheet das três saídas da tarefa adiada. Vive aqui em cima e não
          dentro da lista: a lista re-renderiza a cada conclusão, e um sheet
          montado lá dentro perderia o estado da decomposição no meio dela. */}
      {nudgeTaskId && (
        <Suspense fallback={null}>
          <PostponeNudgeSheet
            task={gameState.tasks.find(t => t.id === nudgeTaskId) ?? null}
            language={language}
            onClose={handleCloseNudge}
            onShrink={handleShrinkTask}
            onDrop={handleDropTask}
            onDecompose={handleDecomposeTask}
          />
        </Suspense>
      )}

      {/* ⚠️ `evolutionCeremony === null` é o encadeamento, e ele faltava
          (auditoria de 06/09/2026): evoluir abria a CERIMÔNIA (z-500) e este
          modal montava por baixo (z-50), reaparecendo assim que ela fechava.
          O momento mais emocional do produto terminava num modal cobrando
          "crie mais atividades" — a cerimônia entrega identidade e o modal
          seguinte cobra requisito, na ordem emocionalmente invertida. O gate
          é reativo: quando a cerimônia fecha, o modal aparece se ainda fizer
          sentido. */}
      <Suspense fallback={null}>
        <EvolveTaskModal
        isOpen={interstitial === 'evolveTask'}
        onClose={() => setEvolveModalStage(null)}
        onCreateTask={() => { setEvolveModalStage(null); setCreateModalOpen(true); }}
        requiredTasks={FORM_REQUIREMENTS[getStageLevel(evolveModalStage ?? gameState.evolutionStage)].required}
        /* Cadastradas PARA HOJE (dia da semana + tarefas já concluídas hoje),
           via o dono da regra. Com `activities.length` cru, o modal de evolução
           contava atividades de seg–sex para quem estava olhando aquilo num
           sábado e dizia "você já tem tarefas suficientes" sobre um dia vazio. */
        registeredTasks={registeredForDay(gameState, new Date().getDay(), new Date().toDateString())}
        stageName={evolveModalStage ? getStageNameById(evolveModalStage) : ''}
        language={language}
      />
      </Suspense>

      {interstitial === 'evoStats' && evoStatsShown && (
        <Suspense fallback={null}>
          <EvolutionStatsModal
            delta={evoStatsShown.delta}
            stageName={getStageNameById(evoStatsShown.stage)}
            language={language}
            onClose={() => setEvoStatsShown(null)}
          />
        </Suspense>
      )}

      {interstitial === 'elementoNovo' && elemMostrados && (
        <Suspense fallback={null}>
          <ElementosNovosModal language={language} elementIds={elemMostrados} onClose={() => setElemMostrados(null)} />
        </Suspense>
      )}

      <AppUpdateGate language={language} />
      {regressaoNaNuvem && <Suspense fallback={null}><CloudRegressionPrompt language={language} /></Suspense>}

      {playReviewOpen && <Suspense fallback={null}><PlayReviewModal language={language} onAccept={playReviewAccept} onLater={playReviewLater} /></Suspense>}

      {/* Notification Manager */}
      <Suspense fallback={null}>
        <NotificationManager
          activities={gameState.activities}
          tasks={gameState.tasks}
          userName={userName}
          petName={notificationPetName(gameState.soulmonMeta, getCurrentStageName())}
          /* WP1.17 — a idade da criatura viaja com a inscrição de push, e morre
             com ela: cancelar o push apaga a idade junto. */
          bornAt={gameState.bornAt}
          /* WP3.11 — a janela da PESSOA é quem dá a hora do único push que esta
             mecânica manda. `sleepReminderAt` existia, com teste, e nunca tinha
             sido chamado por ninguém. */
          restWindow={gameState.rest?.window ?? null}
          mealRhythm={gameState.mealRhythm}
          isSleeping={isSleeping}
          /* REGISTRO §113: o estado de que os pushes de evento (fome mediana, energia cheia,
             cocô) projetam a hora; o teto de 4/dia mora em `utils/petPushEvents.ts`. */
          petState={{
            hunger: gameState.hunger,
            energyPoints: gameState.energyPoints,
            energyClock: gameState.energyClock,
            evolutionStage: gameState.evolutionStage,
            dungeonAway: gameState.dungeonAway,
            poopEventsScheduled: gameState.poopEventsScheduled,
            poopEventsShown: gameState.poopEventsShown,
            foodCount: Object.values(gameState.foodInventory ?? {}).reduce((a, n) => a + (n > 0 ? n : 0), 0),
          }}
          /* #23 — a inscrição de push leva o `saveId` para que apagar a conta
             alcance o push no servidor; muda no login e o manager reenvia. */
          saveId={saveId}
          language={language}
          enabled={notificationsEnabled}
          healthPoints={gameState.healthPoints}
          maxHealthPoints={gameState.maxHealthPoints}
          completedSteps={dailyDone}
          diaAtipicoDisponivel={atipicoDisponivel}
          /* A meta é min(cadastradas, requisito do estágio) — a MESMA de
             computeDailyReset, e por isso vem de `dailyGoalFor` em vez de uma
             cópia da fórmula. Passar o requisito puro fazia as notificações
             cobrarem quem já tinha cumprido a própria meta: um rookie com 2
             atividades tem meta 2, mas levava 3 cobranças por dia por "faltar"
             até 4. A correção da época consertou o TETO e deixou a FONTE: com
             `activities.length` cru, uma atividade de seg–sex ainda contava na
             meta de sábado, e a cobrança voltava exatamente no fim de semana. */
          /* Com o `dayKey`: `completedSteps` (dailyDone) JÁ conta as tarefas que
             saíram da lista ao serem concluídas; sem o dayKey aqui o denominador
             ignorava essas mesmas tarefas e as duas props do mesmo componente
             passavam a medir populações diferentes. */
          totalRequired={dailyGoalFor(gameState, new Date().getDay(), new Date().toDateString())}
        />
      </Suspense>
      {/* Ordem da fila em `interstitial` (perto do topo do componente). */}
      {interstitial === 'welcomeTour' && (
        <PresentationSlot id="welcomeTour" onFail={() => presentation.fail('welcomeTour')} fallback={null}>
          <WelcomeTour language={language} onDone={handleWelcomeTourDone} />
        </PresentationSlot>
      )}
      {interstitial === 'homeCoach' && coach && (
        <PresentationSlot id="homeCoach" onFail={() => { encerrarCoach(); presentation.fail('homeCoach'); }} fallback={null}>
          <HomeCoach
            state={coach}
            language={language}
            meetTaskId={gameState.tasks.find(t => isMeetTask(t))?.id}
            semComida={!Object.values(gameState.foodInventory).some(n => n > 0) || feedTimesFor(gameState.careCaps, Date.now()).length >= FOOD_LIMIT_PER_HOUR}
            onPular={encerrarCoach}
            onAvancar={de => {
              if (de === 'feed') setFecharMochilaSignal(n => n + 1);
              if (de === 'later') setCreateChoiceOpen(false);
              setCoach(s => homeCoachNext(s, de));
            }}
          />
        </PresentationSlot>
      )}
      {interstitial === 'skinCoach' && skinCoachAberto && (
        <PresentationSlot id="skinCoach" onFail={() => { setSkinCoachAberto(false); presentation.fail('skinCoach'); }} fallback={null}>
          <SkinCoach language={language} onFim={() => setSkinCoachAberto(false)} />
        </PresentationSlot>
      )}
      {interstitial === 'formaCoach' && formaCoach && (
        <PresentationSlot id="formaCoach" onFail={() => { setFormaCoach(null); presentation.fail('formaCoach'); }} fallback={null}>
          <VescaFormaCoach {...formaCoach} language={language} onFim={() => setFormaCoach(null)} />
        </PresentationSlot>
      )}
      {interstitial === 'pocaoCoach' && pocaoCoach && (
        <PresentationSlot id="pocaoCoach" onFail={() => { setPocaoCoach(null); presentation.fail('pocaoCoach'); }} fallback={null}>
          <VescaPocaoCoach pocao={pocaoCoach} language={language} onFim={() => setPocaoCoach(null)} />
        </PresentationSlot>
      )}
      {interstitial === 'vescaSurvey' && surveyAutoOpen && (
        <PresentationSlot id="vescaSurvey" onFail={() => presentation.fail('vescaSurvey')} fallback={null}>
          <VescaSurveyDoor language={language} onAutoClose={closeSurveyAuto} />
        </PresentationSlot>
      )}
      {cuidadoModal && (
        <Suspense fallback={null}><CuidadoModal
          modo={cuidadoModal}
          nick={userName}
          petName={soulmonDisplayName(gameState.soulmonMeta) || 'Soulmon'}
          petArt={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
          language={language}
          checkboxMudo={mostraCheckboxMudo(gameState.cuidado)}
          onCriar={(kinds) => { setGameState(prev => ({ ...prev, cuidado: criarSpecials(prev.cuidado, kinds, Date.now()) })); setCuidadoModal(null); }}
          onNao={(mudo) => { if (mudo) setGameState(prev => ({ ...prev, cuidado: silenciarCuidado(prev.cuidado, Date.now()) })); setCuidadoModal(null); }}
          onClose={fecharCuidadoModal}
        /></Suspense>
      )}
      {interstitial === 'areaIntro' && areaIntroShown !== null && (
        <PresentationSlot id="areaIntro" onFail={() => presentation.fail('areaIntro')} fallback={null}>
          <AreaIntro area={areaIntroShown} language={language} onFinish={() => setAreaIntroShown(null)} />
        </PresentationSlot>
      )}
      {/* LEVEL UP — o mais prioritário depois do tour e da triagem. z 300, só sai ao toque. */}
      {interstitial === 'mapTutorial' && (
        <PresentationSlot id="mapTutorial" onFail={() => presentation.fail('mapTutorial')} fallback={null}>
          <MapTutorial language={language} onFinish={() => setMapTutorialShown(false)} />
        </PresentationSlot>
      )}
      {stepGoalAsk && (
        <Suspense fallback={null}>
          <StepGoalModal language={language} currentGoal={sanitizeStepGoal(gameState.stepGoal)} onClose={() => setStepGoalAsk(false)} onPick={(g) => { handleChangeStepGoal(g); setStepGoalAsk(false); }} />
        </Suspense>
      )}
      {/* REGISTRO §413: a escolha do passeio virou tarefa — o aviso sobe no topo (mesmo molde da tag "Tarefa"). */}
      {tarefaCriada > 0 && <TaskCreatedToast key={tarefaCriada} language={language} onDone={() => setTarefaCriada(0)} />}
      {/* REGISTRO §413: a cena do Passeio roda NA HORA do "Concluir" (NPC ou linha da Home); o pagamento já saiu em `applyStrollNow`. */}
      {strollNow && (
        <Suspense fallback={null}>
          <StrollNowScene scene={strollNow} playerSprite={minhaCriaturaUrl} language={language} onClose={() => { setStrollNow(null); setCurrentView('home'); }} />
        </Suspense>
      )}
      {/* beta12 §J (A7): a tag "Tarefa" do check automático — UM aviso por vez no topo (espera qualquer intersticial) */}
      {autoTags.length > 0 && interstitial === 'welcome' && (
        <TaskAutoTag key={`${autoTags.length}:${autoTags[0]}`} name={autoTags[0]} language={language} onDone={() => setAutoTags(q => q.slice(1))} />
      )}
      {interstitial === 'noticeToast' && noticeKey && (
        <NoticeToast noticeKey={noticeKey} language={language} onOpen={handleAbrirAvisos} onDone={() => setNoticeKey(null)} />
      )}
      {interstitial === 'unlockToast' && unlockToastIds.length > 0 && (
        <PresentationSlot id="unlockToast" onFail={() => presentation.fail('unlockToast')} fallback={null}>
          <UnlockToast ids={unlockToastIds} language={language} onDone={() => setUnlockToastIds([])} />
        </PresentationSlot>
      )}
      {interstitial === 'levelUp' && levelUpShown && (
        <PresentationSlot id="levelUp" onFail={() => presentation.fail('levelUp')} fallback={null}>
          <LevelUpOverlay event={levelUpShown} language={language} spriteUrl={minhaCriaturaUrl} onDone={() => setLevelUpShown(null)} />
        </PresentationSlot>
      )}
      {interstitial === 'dailyReport' && gameState.lastDayReport && (
        <PresentationSlot id="dailyReport" onFail={() => presentation.fail('dailyReport')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <DailyReportModal
          report={gameState.lastDayReport}
          /* 24/11/2026 (dono, P3): a aventura/Passeio NÃO abre mais no início do dia (sem `adventure`/`strollScene`); o Passeio só abre por ação do jogador (prédio/Home). */
          maxHearts={gameState.maxHealthPoints}
          heartsAnimSeen={gameState.lastDayReport.heartsAnimSeen}
          onHeartsAnimSeen={handleHeartsAnimSeen}
          onClose={closeDailyReport}
          onGoHome={() => { setCurrentView('home'); closeDailyReport(); }}
          onRecoverHearts={handleRecoverHearts}
          moodToday={moodFor(gameState.moodLog, playerDayKey(new Date(), gameState.playerDayTz))}
          onPickMood={handlePickMood}
          moodNote={moodSummary(gameState.moodLog, language === 'pt-BR' ? 'pt-BR' : 'en-US')}
          language={language}
          soulGoal={gameState.soulGoal}
          /* WP5.1 — o convite no VALUE MOMENT (o primeiro dia perfeito). A
             regra de quando ele pode aparecer é de `utils/offerMoment.ts`;
             aqui só chega o resultado dela. */
          /* WP4.8 — as memórias de 30/90 dias. `memoryToShow` compara com
             IGUALDADE, não com `>=`: com `>=` o cartão apareceria todo dia
             depois do trigésimo, e a coisa que fazia dele um momento (ser
             raro) desapareceria na segunda vez. */
          memories={(() => {
            const hoje = playerDayKey(new Date(), gameState.playerDayTz);
            const marco = memoryToShow({
              daysWithPet: daysTogether(gameState.bornAt, hoje),
              shown: gameState.memoriesShown,
            });
            if (marco === null) return null;
            return {
              mark: marco,
              petName: soulmonDisplayName(gameState.soulmonMeta) || '—',
              spriteUrl: displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine),
              formNames: (gameState.unlockedEvolutions ?? []).map(id => {
                const st = (gameState.soulmonStages ?? []).find(
                  x => (x.branch ? `${x.stage}-${x.branch}` : x.stage) === id,
                );
                return st ? ravenName(st.name) : id;
              }),
              dreamCount: (gameState.rest?.dreams ?? []).length,
              soulGoal: gameState.soulGoal ?? null,
            };
          })()}
          showOffer={mostraOfertaNoRelatorio && !demo}
          /* A semana já foi carimbada ao MOSTRAR (13.11) — aqui só abre. */
          onOpenOffer={() => setUnlockReason('report')}
          /* R4 / D-H7 — a criatura na peça do retorno. */
          spriteUrl={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
          onDismissOffer={() => setGameState(prev => ({ ...prev, offerDismissed: true }))}
        />
        </PresentationSlot>
      )}
      {interstitial === 'evoRecap' && evoRecap && (
        <PresentationSlot id="evoRecap" onFail={() => presentation.fail('evoRecap')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <EvoRecapModal recap={evoRecap} language={language} onClose={() => setEvoRecap(null)} />
        </PresentationSlot>
      )}
      {/* CHECK-IN MATINAL — o ritual de ≤20s. Só um por dia e pulável sem
          culpa. Posição na fila: depois do relatório diário. */}
      {interstitial === 'checkIn' && checkInPlanData && (
        <PresentationSlot id="checkIn" onFail={() => presentation.fail('checkIn')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <MorningCheckIn
          open
          plan={checkInPlanData}
          /* WP2.5 — `soulStruggle` era escrito no onboarding e NUNCA lido em
             lugar nenhum do app. Ele volta aqui, no único momento em que
             reconhecer o que a pessoa contou não é enfeite: a segunda falta
             seguida, quando o pet oferece a versão de 5 minutos. */
          soulStruggle={gameState.soulStruggle}
          /* WP2.10 → 13/11/2026: aceitar a versão reduzida NÃO conclui mais (o "já conta como feito" pré-marcava a
             tarefa). Vira a TAREFA BÔNUS do dia (`utils/bonusTask.ts`): a pessoa marca pelo caminho de sempre. */
          onTinyHabit={handleAcceptBonusTask}
          /* D-R5 — a etiqueta do hábito leva o `eco` de maturidade (o mesmo
             glifo da lista), então o check-in precisa do tier de cada um. */
          habitTiers={Object.fromEntries(checkInPlanData.habitsToday.map(h =>
            [h.id, habitTier(gameState.habitRhythms?.[h.id]?.totalDone ?? 0)]))}
          language={language}
          onConfirm={handleCheckInConfirm}
          onSkip={handleCheckInSkip}
        />
        </PresentationSlot>
      )}

      {/* MARCO DO BOSQUE — a irmã da cerimônia de hábito: espera o gesto, z 300,
          movimento reduzido reduz o movimento e NUNCA a pausa. Posição na fila:
          depois de relatório e check-in, antes do sonho. Uma vez por estágio novo. */}
      {interstitial === 'messenger' && mailToAnnounce.length > 0 && (
        <PresentationSlot id="messenger" onFail={() => presentation.fail('messenger')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <MessengerSequence count={mailToAnnounce.length} language={language} onDone={closeMessenger} />
        </PresentationSlot>
      )}
      {interstitial === 'groveMilestone' && grovePendente && grove?.pending && (
        <PresentationSlot id="groveMilestone" onFail={() => presentation.fail('groveMilestone')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <GroveMilestoneCeremony
          stage={grovePendente}
          spriteUrl={minhaCriaturaUrl}
          dateLabel={formatDayLabel(grove.pending.day, language)}
          sceneGranted={(grove.scenes ?? 0) >= grove.pending.index}
          language={language}
          onDone={acknowledgeGroveMilestone}
        />
        </PresentationSlot>
      )}

      {/* 🏠 A VOLTA SOZINHA DA MASMORRA (beta3 A2): resumo centralizado do que a descida rendeu. */}
      {(interstitial === 'dungeonReturn' || demo) && dungeonReturnSummary && (
        <PresentationSlot id="dungeonReturn" onFail={() => presentation.fail('dungeonReturn')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <DungeonReturnModal summary={dungeonReturnSummary} language={language} onClose={() => setDungeonReturnSummary(null)} />
        </PresentationSlot>
      )}

      {/* 🎪 FEIRA DO CHEFE: o que o clã encontra quando o Soulmon VOLTA da Missão (chefe, desafio ou dia calmo). Desligada = nunca monta. */}
      {interstitial === 'feiraEvento' && feiraEvento && saveId && (
        <PresentationSlot id="feiraEvento" onFail={() => presentation.fail('feiraEvento')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <FeiraEventoSheet
            language={language}
            saveId={saveId}
            tz={gameState.playerDayTz}
            evento={feiraEvento}
            me={feiraMe}
            onClose={() => { markFeiraVoltaSeen(); setFeiraEvento(null); }}
            onCredit={handleFeiraCredit}
          />
        </PresentationSlot>
      )}

      {/* 🎪 FEIRA DE VERDADE (rara): a volta encontrou uma feira — vendedor próprio, itens do Mercado com desconto, só Bits. Mesma vaga da fila do `feiraEvento`. */}
      {interstitial === 'feiraEvento' && feiraLoja && saveId && (
        <PresentationSlot id="feiraEvento" onFail={() => presentation.fail('feiraEvento')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <FeiraLojaSheet
            language={language}
            saveId={saveId}
            tz={gameState.playerDayTz}
            loja={feiraLoja}
            points={gameState.gamePoints ?? 0}
            ownership={{
              ownedBackgrounds: gameState.ownedBackgrounds ?? [],
              equippedBackground: null,
              ownedFurniture: gameState.ownedFurniture ?? [],
              equippedDecor: gameState.equippedDecor ?? EMPTY_DECOR,
              missionProgress,
              missionClaimed: gameState.missionsClaimed,
                  achievementProgress: achievementProgress(gameState),
              petElement: petElementOf(gameState),
            }}
            getState={() => gameStateRef.current}
            onBuyShop={handleFeiraLojaBuy}
            onHexBought={handleFeiraHexBought}
            onClose={() => { markFeiraVoltaSeen(); setFeiraLoja(null); }}
          />
        </PresentationSlot>
      )}

      {/* "Quanto você fez?" (SPEC-v5 §3b): só pelo "Ajustar" do toast do check. */}
      {interstitial === 'diaAtipico' && atipicoAberto && (
        <PresentationSlot id="diaAtipico" onFail={() => presentation.fail('diaAtipico')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <DiaAtipicoModal language={language} onClose={fecharAtipico}
            onAnswer={(sim, esc) => {
              // `poupou` depende de haver ALGUM escudo agora; calculado fora do setState para a frase da resposta.
              const temEscudo = Object.values(gameState.habitRhythms ?? {}).some(r => (r?.shields ?? 0) > 0);
              const nova = registrarDiaAtipico(gameState.diaAtipico ?? [], { day: diaAtipicoHoje, sim, esc, temEscudo }, Date.now());
              setGameState(prev => ({ ...prev, diaAtipico: registrarDiaAtipico(prev.diaAtipico ?? [], { day: diaAtipicoHoje, sim, esc, temEscudo }, Date.now()) }));
              return { poupou: nova.some(e => e.day === diaAtipicoHoje && e.poupou === true) };
            }} />
        </PresentationSlot>
      )}
      {interstitial === 'valorFeito' && valorFeito && (
        <PresentationSlot id="valorFeito" onFail={() => presentation.fail('valorFeito')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <ValorFeitoModal language={language} valor={valorFeito.valor} meta={valorFeito.meta}
            onClose={() => setValorFeito(null)}
            onSave={(v) => {
              const { id, dia } = valorFeito;
              setGameState(prev => {
                const r = prev.habitRhythms?.[id];
                return r ? { ...prev, habitRhythms: { ...prev.habitRhythms, [id]: registrarValor(r, dia, v, Date.now()) } } : prev;
              });
              setValorFeito(null);
              toast(tx('Salvo', 'Saved'));
            }} />
        </PresentationSlot>
      )}
      {/* ARRUMAR A PILHA — fila de cartas com quatro saídas grandes. Topo da
          fila de intersticiais: é a única aberta por toque do usuário. */}
      {interstitial === 'triage' && triageTasks && (
        <PresentationSlot id="triage" onFail={() => presentation.fail('triage')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <TriagePile
          open
          tasks={triageTasks}
          language={language}
          /* A reação do pet no fim: o MESMO sprite do visor. */
          petSprite={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
          onResolve={handleTriageResolve}
          onClose={() => setTriageTasks(null)}
        />
        </PresentationSlot>
      )}

      {/* G8 — o convite do sono (sono automático + janela), uma vez só. */}

      {/* O CONVITE CURTO DOS PASSOS (§283): sim/não + meta. Aceitar grava a meta e SÓ ENTÃO abre o diálogo do sistema. */}
      {interstitial === 'stepsInvite' && (
        <PresentationSlot id="stepsInvite" onFail={() => presentation.fail('stepsInvite')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <StepsInviteModal
            language={language}
            initialGoal={sanitizeStepGoal(gameState.stepGoal)}
            onAccept={handleStepsInviteAccept}
            onDecline={handleStepsInviteDecline}
          />
        </PresentationSlot>
      )}

      {/* O CONVITE DA LILIA: "Colher" abre o Grove (o mesmo caminho do balão dourado); "Agora não" fecha sem custo. */}
      {interstitial === 'groveColheita' && (
        <PresentationSlot id="groveColheita" onFail={() => presentation.fail('groveColheita')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <GroveColheitaConviteModal
            language={language}
            onAccept={() => { setGroveColheitaOpen(false); requestGoToBuilding('hall.grove'); }}
            onDecline={() => setGroveColheitaOpen(false)}
          />
        </PresentationSlot>
      )}

      {/* ALÉM DOS PORTÕES: o convite e a visita que nasce dele ocupam a mesma vaga da fila; pela aba Evento, a visita abre direto (gesto). */}
      {interstitial === 'visitaLugar' && lugarConvite && !lugarVisita && (
        <PresentationSlot id="visitaLugar" onFail={() => presentation.fail('visitaLugar')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <ConviteLugar id={lugarConvite} onVisitar={() => setLugarVisita(lugarConvite)} onDepois={fecharLugar} />
        </PresentationSlot>
      )}
      {lugarVisita && (
        <Suspense fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <VisitaLugar key={lugarVisita} id={lugarVisita} posse={gameState} petSprite={getSpriteForStage(gameState.evolutionStage, petLine, 256)} language={language} onEquipar={equiparAchado} onFim={fecharLugar} />
        </Suspense>
      )}

      {/* O CONVITE DO FIM DE SEMANA: sim abre o criar-tarefa com sábado e domingo marcados; "Agora não" fecha sem custo. */}
      {interstitial === 'weekendInvite' && (
        <PresentationSlot id="weekendInvite" onFail={() => presentation.fail('weekendInvite')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <WeekendInviteModal
            mode={weekendMore ? 'more' : undefined}
            language={language}
            onAccept={(titulo) => { setWeekendOpen(false); setWeekendMore(false); setWeekendName(titulo); setWeekendPreset(true); setCreateInitialKind('task'); setCreateModalOpen(true); }}
            onDecline={() => { setWeekendOpen(false); setWeekendMore(false); }}
          />
        </PresentationSlot>
      )}

      {/* O PESADELO — a face jogável da mesma noite do sonho. Abre no primeiro
          acordar do dia, a qualquer hora; espera masmorra/missão e a celebração
          da conclusão (utils/nightmareWake.ts). Perder não custa nada,
          e a tela diz isso. */}
      {/* O convite abre direto (sem loading); a tela de loading própria do Pesadelo roda DENTRO do `NightmareBattle`, só depois do "Encarar o pesadelo".
          Falha ou estouro PULA (`skip`), nunca consome: a noite e o Sonho bom voltam na próxima abertura. */}
      {/* Sonho em tela cheia (S47) e Pesadelo dividem o mesmo slot: um contrato, um skip. */}
      {interstitial === 'nightmare' && !goodDreamNow && (
        <PresentationSlot id="nightmare" timeoutMs={PRESENTATION_COM_LOADING_TIMEOUT_MS} onFail={() => presentation.skip('nightmare')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
        {dreamSceneNow && !dreamEntered ? (
          <DreamInvite dream={dreamOfNight(gameState.rest, nightmareKey)} onEnter={() => setDreamEntered(true)} onLater={deferDream} />
        ) : dreamSceneNow ? (
          <>
          {(() => {
            // O item que a cena acha = o que o modal "Bom dia!" entregava (sonho da coleção + decoração gêmea); a Honra só existe na noite do sorteio 'dream'.
            const sonho = dreamOfNight(gameState.rest, nightmareKey);
            const novo = sonho != null && gameState.rest?.dreamDates?.[sonho.id] === nightmareKey;
            const twin = novo ? dreamTwin(sonho?.id) : null; // decoração só na 1ª vez do sonho lendário
            return (
              <DreamScene
                petSprite={getSpriteForStage(gameState.evolutionStage, petLine, 256)}
                dream={sonho}
                honor={recordedOutcome(gameState.nightmares, nightmareKey) === 'dream' ? GOOD_DREAM_HONOR : 0}
                isNew={novo}
                {...(twin ? { decor: { namePt: twin.item.namePt, nameEn: twin.item.nameEn }, onEquip: () => { handleEquipFurniture(twin.decorId, twin.slot); } } : {})}
                seed={dreamSceneSeed(nightmareKey)}
                language={language}
                onClaim={claimGoodDreamNow}
              />
            );
          })()}
          <SeguraMinimo />
          </>
        ) : (
        <NightmareBattleHost
          open
          rest={gameState.rest}
          nightKey={nightmareKey}
          rarity={nightmareRarity}
          petStage={gameState.evolutionStage}
          demoCharacterId={petLine}
          petElement={petElementOf(gameState)}
          skills={skillsDoJogador}
          soul={gameState}
          profissao={manifestacaoAtual?.profissao}
          language={language}
          onWin={handleNightmareWin}
          /* Derrota SÓ grava a noite como lutada: fechar aqui desmontava o modal
             no mesmo instante e a tela "O sonho passou — e você acorda bem" (a
             que diz que perder não custou nada) nunca aparecia. Quem fecha é o
             "Bom dia" (`onClose`). */
          onLose={markNightmareFought}
          onClose={closeNightmare}
          onVanish={vanishNightmare}
        />
        )}
        </PresentationSlot>
      )}
      {interstitial === 'nightmare' && goodDreamNow && (
        <PresentationSlot id="nightmare" timeoutMs={PRESENTATION_COM_LOADING_TIMEOUT_MS} onFail={() => presentation.skip('nightmare')} fallback={<LoadingComDicas language={language}><ScreenSkeleton language={language} variant="overlay" /></LoadingComDicas>}>
          <GoodDream
            open
            honor={GOOD_DREAM_HONOR}
            petStage={gameState.evolutionStage}
            demoCharacterId={petLine}
            language={language}
            onClaim={claimGoodDreamNow}
          />
          <SeguraMinimo />
        </PresentationSlot>
      )}

      {/* ÚLTIMO da fila: ele mesmo decide se tem algo a pedir (instalar a PWA /
          notificações) e devolve `null` quando não tem — por isso não dá para
          consultá-lo daqui e ele só é montado quando mais nada está aberto.
          Efeito colateral aceito: se um ritual estiver aberto na abertura do
          app, o `beforeinstallprompt` daquela sessão pode passar sem ouvinte e
          o convite de instalar volta na sessão seguinte. Perder um convite
          adiável é mais barato que dois diálogos empilhados com dois
          focus-traps. */}
      {interstitial === 'catalogOnboarding' && (
        <PresentationSlot id="catalogOnboarding" onFail={() => presentation.fail('catalogOnboarding')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <CatalogOnboardingFlow
          language={language}
          existingActivities={gameState.activities as ReadonlyArray<{ catalogId?: string | null }>}
          onComplete={(chosenRaw) => {
            // 7.3: defesa em profundidade — mesmo que a tela mande um item que já está na lista, ele não entra duplicado.
            const chosen = withoutExisting(chosenRaw, gameState.activities as ReadonlyArray<{ catalogId?: string | null }>);
            // ACRESCENTA, nunca substitui — nenhuma atividade existente é
            // tocada (decisão do dono, 28/09/2026). Mas pelo PORTÃO de criação
            // (D-12): escrever em `activities` por fora furava o teto do demo e
            // o do estágio (o tutorial já pode ter enchido a lista), sem contar
            // `activity_create`. Mesmo caminho do catálogo avulso (`create_modal`).
            const pedidas = activitiesFromCatalogChoice(chosen, language === 'pt-BR');
            const entraram = commitHabitCreate(pedidas, TELEMETRY_CREATE_PATH.create_modal);
            // §385: o teto cortou a seleção → aviso com quantos entraram (nunca corte calado).
            const avisoTeto = habitCapPartialText(entraram, pedidas.length, language === 'pt-BR');
            if (avisoTeto) toast(avisoTeto, { id: 'habit-cap-partial' });
            setGameState(prev => markCatalogOnboardingSeen(prev as any, new Date()) as any);
          }}
        />
        </PresentationSlot>
      )}
      {agendaOpen && (
        <Suspense fallback={null}>
          <AgendaSheet language={language} todayIso={playerDayIso(new Date(), gameState.playerDayTz)} agenda={gameState.agenda ?? EMPTY_AGENDA}
            onChange={handleAgenda} onConfirm={confirmarAgenda} onClose={() => setAgendaOpen(false)} onOpenLista={() => setListaOpen(true)} />
        </Suspense>
      )}
      {listaOpen && (
        <Suspense fallback={null}>
          <ListaSheet language={language} lista={gameState.lista ?? []} onChange={handleLista} onClose={() => setListaOpen(false)} />
        </Suspense>
      )}
      {/* REAFIRMAR O DIA — o modal centralizado de caixas (desmarcadas) com o que já está cadastrado; só o marcado vai para o Hoje (REGISTRO §66). */}
      {interstitial === 'dayGoals' && (
        <PresentationSlot id="dayGoals" onFail={() => presentation.fail('dayGoals')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <DayGoalsModal
            candidates={dayPlanCandidatesNow}
            suggestions={dayGoalsSuggestions}
            onAcceptSuggestions={items => {
              const novas = activitiesFromCatalogChoice(items, language === 'pt-BR');
              // §376: só os que COUBERAM (prefixo de `fitHabitCreates`) — id do que não entrou seria marcado no plano sem existir.
              // Só os ids REALMENTE criados voltam (o `dayPlan` nunca recebe id de hábito que não existe): com o modal de sugestão
              // aberto a resposta é assíncrona ("Você tem razão" → nenhum id; "mesmo assim" → todos).
              return new Promise<string[]>(resolve => {
                commitHabitCreate(novas, TELEMETRY_CREATE_PATH.create_modal, {
                  onSettled: criados => {
                    // §385: o teto (só do demo) cortou a seleção → aviso com quantos entraram.
                    const avisoTeto = habitCapPartialText(criados, novas.length, language === 'pt-BR');
                    if (avisoTeto && tierForRules === 'demo') toast(avisoTeto, { id: 'habit-cap-partial' });
                    resolve(novas.slice(0, criados).map(a => a.id));
                  },
                });
              });
            }}
            language={language}
            initiallyPicked={gameState.dayPlan?.day === dayPlanToday ? gameState.dayPlan.picked : []}
            initialMarks={marksOfToday(gameState.dayPlan, dayPlanToday)}
            /* "HOJE" (REGISTRO §111): metas + compromisso num modal só. Confirmar grava o plano do dia E o foco (as tarefas marcadas, até 3) pelo
               MESMO caminho do check-in (`completeCheckIn` + Vínculo + missão); fechar não cobra (o "visto" já foi gravado ao MOSTRAR). */
            fuse={{
              plan: checkInPlan(gameState as any, new Date()),
              taskIds: new Set(gameState.tasks.map(t => String(t.id))),
              onTinyHabit: handleAcceptBonusTask,
              soulStruggle: gameState.soulStruggle,
              coach: { seen: !!gameState.grants?.[COACH_SAPO_GRILO], onSeen: () => setGameState(prev => ({ ...prev, grants: { ...(prev.grants ?? {}), [COACH_SAPO_GRILO]: true as const } })) },
            }}
            onConfirm={(ids, focusIds, marks = {}) => {
              const agora = new Date();
              const hoje = playerDayIso(agora, gameState.playerDayTz);
              const dia = playerDayKey(agora, gameState.playerDayTz);
              contarMissao('checkins');
              // D-84 (dono): a chave do sapo/grilo se pega na Oficina; aqui o compromisso só grava o marcador no item.
              setGameState(prev => awardBondXP(
                completeCheckIn({ ...prev, dayPlan: confirmDayPlan(prev.dayPlan, hoje, ids, marks) } as any, focusIds, dia) as any,
                { kind: 'checkIn' }, dia,
              ));
              track('checkin_commit', { focus_count: Math.min(focusIds.length, MAX_DAILY_FOCUS) });
              setDayGoalsOpen(false);
            }}
            onClose={() => setDayGoalsOpen(false)}
          />
        </PresentationSlot>
      )}
      {interstitial === 'habitLevelUp' && habitLvUp && (
        <PresentationSlot id="habitLevelUp" onFail={() => presentation.fail('habitLevelUp')} fallback={null}>
          <HabitLevelUpCelebration language={language} habitName={habitLvUp.name} level={habitLvUp.level} goal={habitLvUp.goal} petUrl={minhaCriaturaUrl} onClose={() => setHabitLvUp(null)} />
        </PresentationSlot>
      )}
      {interstitial === 'catalogLevelInvite' && catalogLevelInviteCandidate && (
        <PresentationSlot id="catalogLevelInvite" onFail={() => presentation.fail('catalogLevelInvite')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <CatalogLevelInviteModal
          isOpen
          direction={catalogLevelInviteCandidate.suggestion === 'up' ? 'up' : 'down'}
          itemName={catalogLevelInviteCandidate.item ? (language === 'pt-BR' ? catalogLevelInviteCandidate.item.name.pt : catalogLevelInviteCandidate.item.name.en) : String((catalogLevelInviteCandidate.activity as any).name ?? '')}
          item={catalogLevelInviteCandidate.item}
          nivelAtual={nivelDe(catalogLevelInviteCandidate.activity)}
          anteriores={contagemAtributos(catalogLevelInviteCandidate.activity as any)}
          language={language}
          onAccept={(escolha) => {
            // Efeito fora do updater (footgun 6): o aviso confirma o passo, sem número de recompensa.
            toast(catalogLevelInviteCandidate.suggestion === 'up'
              ? (language === 'pt-BR' ? `Agora você está no LV${Math.min(3, nivelDe(catalogLevelInviteCandidate.activity) + 1)}.` : `You are now on LV${Math.min(3, nivelDe(catalogLevelInviteCandidate.activity) + 1)}.`)
              : catalogLevelDownCopy(language).toast);
            // A celebração só abre se o hábito segue na lista e o nível de fato sobe (no teto de LV3 nada muda: sem festa).
            const alvoAtual = (gameState.activities ?? []).find((a: any) => a.id === catalogLevelInviteCandidate.activity.id);
            if (catalogLevelInviteCandidate.suggestion === 'up' && alvoAtual && nivelDe(alvoAtual) < 3) {
              const novoNivel = nivelDe(alvoAtual) + 1;
              const itemC = catalogLevelInviteCandidate.item;
              const metaNova = itemC?.levels[novoNivel - 1]?.target;
              setHabitLvUp({
                name: itemC ? (language === 'pt-BR' ? itemC.name.pt : itemC.name.en) : String((alvoAtual as any).name ?? ''),
                level: novoNivel,
                goal: metaNova ? (language === 'pt-BR' ? metaNova.pt : metaNova.en) : undefined,
              });
            }
            setGameState(prev => {
            const hoje = dayKeyOf(new Date());
            const agora = new Date();
            const alvo = catalogLevelInviteCandidate.activity;
            const sobe = catalogLevelInviteCandidate.suggestion === 'up';
            // A meta de passos do nível novo PROPÕE o stepGoal (aceitar o convite é o aceite); nunca baixa uma meta maior da pessoa (SPEC-v5 §2).
            const metaNova = sobe ? catalogLevelInviteCandidate.item?.levels[Math.min(3, nivelDe(alvo) + 1) - 1]?.meta : undefined;
            return {
              ...prev,
              ...(metaNova?.tipo === 'passos' && metaNova.valor > sanitizeStepGoal(prev.stepGoal) ? { stepGoal: sanitizeStepGoal(metaNova.valor) } : {}),
              lastCatalogLevelInviteDayKey: hoje,
              activities: (prev.activities ?? []).map((a: any) => a.id !== alvo.id ? a
                : sobe ? { ...a, ...subirNivel(a, escolha, agora), catalogLevelDeclinedAt: undefined }
                : { ...a, level: applyLevelChange(a.level ?? 1, 'down'), catalogLevelSetAt: agora.toISOString(), catalogLevelDeclinedAt: undefined }),
            } as any;
          });
          }}
          onDecline={declineCatalogLevelInvite}
        />
        </PresentationSlot>
      )}
      {/* O pedido de instalar/notificar (o ocioso) SAI do início de dia (R2, REGISTRO §111): espera uma abertura sem nada dele. */}
      {interstitial === 'welcome' && !presentation.dayStartActive && (
        <PresentationSlot id="welcome" onFail={() => presentation.fail('welcome')} fallback={<ScreenSkeleton language={language} variant="overlay" />}>
          <WelcomePromptModal
          language={language}
          notificationsEnabled={notificationsEnabled}
          /* CONDIÇÃO DE ENTRADA do pedido de notificação — ver a fila de
             intersticiais lá em cima. `jaConcluiuAlgo` é o momento de valor:
             uma conclusão, qualquer uma, algum dia. */
          notificationsUnlocked={jaConcluiuAlgo}
          onEnableNotifications={handleToggleNotifications}
        />
        </PresentationSlot>
      )}
      <Suspense fallback={null}><XpGainDisplay totalXP={gameState.totalXP} language={language} demo={isDemoMode(gameState)} /></Suspense>
      {/* Só na Home: flutuando sobre mapa/jogos ele cobria títulos e botões (QA em produção, 26/10/2026). Fora da Home, a saída fica em Configurações. */}
      {demo && hasCompletedOnboarding && currentView === 'home' && <DemoExitButton language={language} onLeave={handleLeaveDemo} />}
      {doneTag && (
        <Suspense fallback={null}>
          <CompletionTag
            language={language}
            name={doneTag.name}
            items={doneTag.gain ?? []}
            fragments={doneTag.fragments}
            onUndo={() => {
              const snap = doneTag.snapshot;
              setGameState(prev => {
                const volta = { ...undoCompletion(prev, snap), ...('cuidado' in snap ? { cuidado: snap.cuidado } : {}) };
                return 'tasks' in snap ? { ...volta, tasks: snap.tasks as GameState['tasks'], completedTasks: snap.completedTasks as GameState['completedTasks'] } : volta;
              });
              setDoneTag(null);
            }}
          />
        </Suspense>
      )}
      {!retroFechada && hasCompletedOnboarding && !showIntro && !isDemoMode(gameState) && currentView === 'home' && needsWeeklyRetro(gameState, new Date()) && (() => {
        const agora = new Date();
        const prevStage = evolvedLastWeek(gameState.stageByWeek, agora, gameState.evolutionStage);
        const spriteDe = (stage: string) => displaySprite(spriteVisor, stage)?.url ?? getSpriteForStage(stage, petLine);
        return (
          <Suspense fallback={null}>
            <WeeklyRetroModal
              language={language}
              retro={weeklyRetro(gameState, agora)}
              spriteNow={spriteDe(gameState.evolutionStage)}
              spritePrev={prevStage ? spriteDe(prevStage) : null}
              petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
              onClose={() => { handleCloseWeeklyRetro(); askPlayReview(); }}
            />
          </Suspense>
        );
      })()}
      {hasCompletedOnboarding && !showIntro && !isDemoMode(gameState) && currentView === 'home' && needsMonthlyRetro(gameState, new Date()) && (() => {
        const retro = monthlyRetro(gameState, new Date());
        return (
          <Suspense fallback={null}>
            <MonthlyRetroModal
              language={language}
              retro={retro}
              sprite={displaySprite(spriteVisor, gameState.evolutionStage)?.url ?? getSpriteForStage(gameState.evolutionStage, petLine)}
              petName={soulmonDisplayName(gameState.soulmonMeta) || undefined}
              onClose={() => { setGameState(prev => ({ ...prev, lastMonthlyRetro: retro.month })); askPlayReview(); }}
            />
          </Suspense>
        );
      })()}
      {/* Aviso do Conjunto Fundador: item `fundador` da fila central (um modal por vez, nunca por cima de outro). */}
      {interstitial === 'fundador' && fundadorPend.length > 0 && (
        <PresentationSlot id="fundador" onFail={() => presentation.fail('fundador')} fallback={null}>
          <FundadorAvisoModal key={fundadorPend[0]} language={language} premio={fundadorPend[0]} onClose={() => fecharFundadorAviso(fundadorPend[0])}
            onEquip={(id) => {
              if (id === 'founder-fundo') handleEquipBackground(id);
              else if (id === 'founder-moldura') handleEquipFrame(id);
              else if (id === 'founder-retrato') setGameState(prev => (prev.avatarId === id ? prev : { ...prev, avatarId: sanitizeAvatarId(id) }));
              fecharFundadorAviso(id);
            }} />
        </PresentationSlot>
      )}
      {interstitial === 'earlyAccess' && eaPend.length > 0 && (
        <PresentationSlot id="earlyAccess" onFail={() => presentation.fail('earlyAccess')} fallback={null}>
          <EarlyAccessAvisoModal key={eaPend[0]} language={language} premio={eaPend[0]} onClose={() => fecharEaAviso(eaPend[0])}
            onEquip={(id) => {
              if (id === 'ea-fundo' || id === 'natal-fundo' || id === 'natal-fundo-neve') handleEquipBackground(id);
              else if (id === 'ea-moldura' || id === 'natal-moldura' || id === 'moldura-arco-do-portao') handleEquipFrame(id);
              else handleSelectWidgetFrame(id);
              fecharEaAviso(id);
            }} />
        </PresentationSlot>
      )}
      {bonusIntroOpen && (
        <Suspense fallback={null}>
          <BonusTaskIntroModal
            open
            language={language}
            onClose={() => { setBonusIntroOpen(false); setGameState(prev => (prev.bonusIntroSeen ? prev : { ...prev, bonusIntroSeen: true })); }}
          />
        </Suspense>
      )}
      {interstitial === 'bbDemora' && bbEspera.demorando && (
        <PresentationSlot id="bbDemora" onFail={() => presentation.fail('bbDemora')} fallback={null}>
          <BBDemorando language={language} ocupado={bbEspera.escolhendo} dourado={bbEspera.oferta.dourado} entregue={bbEspera.oferta.entregue} onEsperar={bbEspera.esperar} onGenerico={bbEspera.pegarGenerico} />
        </PresentationSlot>
      )}
      <Toaster richColors />
      {/* Depois do Toaster: o efeito deste roda com ele já inscrito. */}
      <AoMontar avisar={setToasterMontado} />
    </div>
      {sleepBusyAsk && (
        <Suspense fallback={null}>
          <SleepBusyPrompt open language={language} kind={sleepBusyAsk}
            onSchedule={() => { sleepAfterBusyRef.current = true; setSleepBusyAsk(null); }}
            onLater={() => setSleepBusyAsk(null)} />
        </Suspense>
      )}
    </WakeToEnterProvider>
    </TelasPorIdioma>
  );
}
