import { typeOfStage } from '../utils/typeAdvantage';
import { efeitoElementoPve } from '../utils/combate/elementEffects';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHexOverrides } from '../hooks/useHexOverrides';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import { hexFamily, hexIdentity } from '../utils/hexsmith';
import type { CSSProperties, ReactNode } from 'react';
import { App as CapApp } from '@capacitor/app';
import { useBackLayer } from '../utils/backStack';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { RewardLine } from './ui/RewardLine';
import { STAIRS_ICON, ENERGY_ICON, rewardItemLabel } from '../utils/rewardIcons';
import { InfoTip } from './ui/InfoTip';
import { sm2Button } from './form/FormKit';
import { GameRoot, GameHeader, GameVisor, VisorSprite, StatTag, phaseTitle, phaseLine } from './games/GameKit';
import { BitsAmount } from './ui/BitsAmount';
import { ResultScreen } from './games/ResultScreen';
import { RiftResultExtras } from './games/RiftResultExtras';
import { EnergyCost } from './ui/EnergyCost';
import { essenceLedgerRows } from '../utils/resultEssences';
import { essenceDropsOfFoe, type EssenceDrop } from '../utils/essences';
import { rosterEntryOfKey, tipoDoInimigo } from '../utils/enemyRoster';
import { RankingPanel } from './RankingPanel';
import { applyRiftLayer, riftBestThisMonth, RIFT_RANKING_FROM, RIFT_GAME_ID, type RiftMonthState } from '../utils/endlessRift';
import { submitScore as submitRankingScore } from '../utils/rankings';
import { getSpriteForStage } from '../utils/sprites';
import { usePetScale } from '../hooks/usePetScale';
import { petScaleStyle } from '../utils/spriteScale';
import { playDefeat, playVictory } from '../utils/sounds';
import { clearBonus } from '../utils/dungeon';
import {
  DUNGEON_AUTO_FIGHT_MS, DUNGEON_MILESTONE_FLOOR, DUNGEON_MIN_HP_TO_ENTER_PCT, DUNGEON_HP_REGEN_FULL_HOURS,
  hpAgora, gravarHpOuMorte, podeDescer, msAteDescer, formatarEspera,
  DUNGEON_ENERGY_PER_LAYER, DUNGEON_FIGHTS_PER_FLOOR, DUNGEON_MAX_LAYER, layersToday, isMilestoneLayer,
  layersAffordable, spendLayer, layerRefusal, recordLayerCleared, sanitizeDepthRecord,
  DUNGEON_AWAY_MAX_HOURS, type DungeonAway, type DungeonAwayPlayer,
  passPortalLayer,
} from '../utils/dungeonIdle';
import { glitchtamaDraw, glitchtamaDropFor } from '../utils/glitchtamaDrop';
import { consumeResume, isRiftPortalLayer, riftCombatLayer, markPortalsSeen, parkAtPortal, riftPortalRedirect, riftPortalsUnlocked, riftStartLayer } from '../utils/riftMap';
import { riftMapCopy } from '../utils/riftMapCopy';
import { applyRiftLayerPaid, dungeonWaveOf, settleDungeonAwayNow, type AwayReport } from '../utils/dungeonAway';
import { marcarTelaMasmorra } from '../utils/dungeonScreenOpen';
import { pushDrop, popDrop, type DropGroup, type DropKind } from '../utils/dungeonDrops';
import { DropNotice } from './games/DropNotice';
import { HEART_ITEM_EMOJI, SPARK_ITEM_EMOJI } from '../utils/shop';
import { canOfferRevive, consumeOne, addOne, heartsOwned, reviveSeed, reviveStart, rollSparkDrop } from '../utils/dungeonRevive';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { getMaxEnergyForStage } from '../types/progression';
import { settleEnergy } from '../utils/hunger';
import { addFragments } from '../utils/equipment';
import { minigameBitsCap, minigameBitsToday, remainingMinigameBits } from '../utils/currencies';
import { playerDayKey } from '../utils/playerDay';
import { newDefenseSeed } from '../utils/autoDefesa';
import {
  getDungeonBest, recordDungeonScore, LADDER_TIERS,
  type DungeonEnemy,
} from '../utils/dungeon';
import { dungeonFamily, dungeonFight, dungeonFightSeed, dungeonPlayerSide, type DungeonPlayerCfg } from '../utils/dungeonFight';
import { CHEER, ENERGY_TRIGGER } from '../utils/combate/specials';
import { hpPoints } from '../utils/combate/fight';
import { CHEER_TAPS_FULL } from '../utils/energia';
import type { GroupResult } from '../utils/combate/group';
import { stageSkillsFor, type FichaSkills } from '../utils/soulProfile/ficha/stageSkillsFor';
import { fighterIdentity } from '../utils/fighterIdentity';
import { fxElementId, dungeonEnemyElement, dungeonFoeSpecialLabel, prefersReducedMotion, elementStrikeForm, foeStrikeForm, specialLabel } from '../utils/combatFx';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { TorcidaLayer } from './games/TorcidaKit';
import { useBattleSpeed, BattleSpeedButton } from './games/BattleSpeed';
import { BattleStage, BATTLE_LAYER_STYLE } from './games/BattleStage';
import { entrarNaSuperficie } from '../utils/musica';
import { useGroupBattle, type GroupRound, type GroupScene } from './games/useGroupBattle';
import { RING_TAG, DODGE_TAG, PERSONAL_TAG } from './games/pveTags';
import { buildRunScenes, DUNGEON_SCENES, type DungeonScene } from '../utils/dungeonScenes';
import { elementoDaCamada } from '../utils/dungeonElementos';
import { isMiniBossFight, riftFloorName, riftSetOfLayer } from '../utils/riftSets';
import { tileElementName } from '../utils/match3Pvp';
import { DungeonPotionsModal } from './DungeonPotionsModal';
import { deixarPocoes, devolverPocoes, pocoesDoJogador, potionsTotal, recolherPocoes, type PotionStock } from '../utils/dungeonPotions';
import { combatSceneBgDaCamada } from '../utils/combatArt';
import { preloadImages } from '../utils/preloadImage';
import { jeitoDaProfissao, fraseDaProfissao, jeitoParaPve } from '../utils/profissaoMasmorra';
import { useGameStateOptional, type GameState } from '../contexts/GameStateContext';
import { companheiroDoEstado } from '../utils/companheiroInvocado';
import { summonsDoGrupo } from './games/SummonLayer';
import { soulCombatant, type SoulXPState } from '../utils/soulXP';
import { useDungeonBonus, useRiftTalents } from '../contexts/useTalentBonus';
import { XP_DUNGEON_FLOOR, XP_DUNGEON_RUN } from '../utils/bond';
import { RewardPreview } from './ui/RewardPreview';
import type { LText } from '../utils/oracle';
import type { Language } from '../utils/i18n';
import { wildFoeLabel } from '../utils/wildFoeLabel';
import { useStrayPlayerEncounters } from '../utils/strayPlayerEncounter';
import { tx } from '../utils/i18n';

/**
 * Dungeon minigame — an AUTOMATIC, endless descent, in the full-screen `BattleStage`.
 *
 * ── A DESCIDA IDLE (08/10/2026, decisão do dono; constantes em `utils/dungeonIdle.ts`) ─────────────
 * Ao tocar em "Descer" as lutas encadeiam SOZINHAS (uma a cada `DUNGEON_AUTO_FIGHT_MS`); não há botão de
 * "próximo oponente" nem de "próximo andar". Cada andar é uma escada de 6 criaturas (baby-i → mega); a cada
 * 6 lutas desce-se um andar, SEM teto (a dificuldade de `dungeonFoe`/`DUNGEON_FLOOR_GROWTH` é o que a
 * encerra). O HP NÃO enche entre descidas: persiste no save (`dungeonHp`, lido por `hpAgora`) e regenera com
 * o tempo, inclusive com o app fechado. Limpar o andar `DUNGEON_MILESTONE_FLOOR` (5) é um MARCO (uma vez por
 * descida): Glitchtama + sobe a base semanal. A descida acaba quando o HP zera (ou quando o portão do
 * Vínculo fecha o próximo andar alto); perder não custa coração nem Bits. Sem Pausar (§71); Sair é o X da cena.
 *
 * Floor difficulty = base level + (floor-1). Each floor has its own retro scene. The base level resets
 * WEEKLY. A pequena cura ao limpar um andar (`curaAndar` do ofício + talento) SEGUE valendo — é cura
 * DENTRO da descida (a parede calibrada do combate v3 a pressupõe), não o enchimento entre descidas que saiu.
 *
 * ── A LUTA (04/10/2026, REGISTRO §20.10) ──────────────────────────────────────
 * A cena é a MESMA tela cheia do Duelo (`games/BattleStage.tsx`): o Soulmon grande embaixo à
 * esquerda, o inimigo em cima à direita, HP e ENERGIA em cima de cada um. SEM torcida (contexto §2.19):
 * o Soulmon vai sozinho.
 *
 * ── COMBATE v3 (PR4, `docs/squad-alpha-runs/combate-v3-01`, contexto §2.18) ───────────────────────────
 * O MOTOR é o núcleo v3 (`utils/combate/`, `groupFightSteps` com 1 inimigo, igual ao 1v1): o pet é
 * `soulCombatant(estado)` (level e ramo → ATK/DEF/SPD/HP), o inimigo é RELATIVO ao level dele
 * (`dungeonFoe`, andar = base semanal + camada − 1) e o OFÍCIO da ficha entra por `jeitoParaPve`. As
 * regras de cada luta moram em `utils/dungeonFight.ts` (a MESMA que o balanço simula); o relógio da cena
 * é `games/useGroupBattle.ts`. O Soulmon golpeia e se defende sozinho (defesa automática); **a energia e o HP PERSISTEM entre os
 * inimigos e as camadas da run** (a masmorra é contínua). Energia cheia = o ESPECIAL, com o ANEL (toque
 * na hora certa); quando o inimigo (o mega) solta o dele, dá para ESQUIVAR deslizando o dedo. Sem
 * `Math.random` na luta nem na onda: a semente da run (`newDefenseSeed`) decide tudo.
 *
 * A `TimingBar` de ataque/esquiva saiu desta tela (`TIMING_DODGE_ENABLED = false`, `utils/autoDefesa.ts`;
 * o componente `pixel/TimingBar.tsx` fica no repo para reaproveitar).
 * Sem limite diário e SEM gate de entrada: a masmorra não cobra da barra de
 * cuidado do pet (perder custa a run — bônus de andar, Glitchtama e placar —
 * nunca corações). Coraçõezinhos (raramente) dropam; o placar alimenta o ranking.
 */

// Bits for clearing a floor — scales with how deep you are. Era 10/15/20/25/30;
// desde 30/09/2026 passa pelo `DUNGEON_BITS_FACTOR` (0,4 → 4/6/8/10/12), a
// decisão do dono que trouxe a run completa para perto do teto diário; desde
// 14/11/2026 o fator é 0,2 → 2/3/4/5/6 (REGISTRO §372).
export { clearBonus };

type Phase = 'intro' | 'fight' | 'enemy-down' | 'floor-clear' | 'ended' | 'away';

/** O cartão de resultado sobre a cena (entre inimigos, camadas e no fim). */

/** Texto só para leitor de tela (a camada já está no título; a linha viva não se repete na tela). */
const SR_ONLY: CSSProperties = {
  position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0,
};

const PANEL: CSSProperties = {
  position: 'absolute', left: 12, right: 12, zIndex: 7, boxSizing: 'border-box',
  bottom: 'calc(var(--sm-corner-h, 68px) + env(safe-area-inset-bottom, 0px) + 62px)',
  maxHeight: '52vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, padding: 12,
  backgroundColor: 'color-mix(in srgb, var(--sm2-surface) 92%, transparent)',
  border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)',
};

// ── Game ───────────────────────────────────────────────────────────────────
export function DungeonGame({ evolutionStage, demoCharacterId, petElement, skills, profissao, profissaoNome, language, onEnter, onLose, onHeartDrop, onGlitchtama, onFloorCleared, onRunEnd, onEnemyDefeated, onEnemySeen, onEarnPoints, onExit, onExitToMap, onOpenRiftMap, autoStart = false, bits = 0, onSpendBits, rankSaveId }: {
  evolutionStage: string;
  /** Modo demo (utils/monetization.ts): personagem pré-pronto — sobrepõe o sprite do pet (nunca dos inimigos). */
  demoCharacterId?: string;
  /** Elemento dominante do Soulmon (`soulmonMeta.dominantElement`): a arte dos golpes dele. Sem ele, o neutro. */
  petElement?: string;
  /** As skills da ficha (o mesmo `skills` da Arena). Com elas, a escola decide o golpe e o selo leva o nome do especial (PR1b B2/N1); sem elas, o elemento. */
  skills?: FichaSkills;
  /** Fase 3 do Oráculo — id da profissão da ficha (`ficha/manifestacao.ts`).
   *  Ausente = `JEITO_PADRAO`. Nunca toca Bits, drops nem dificuldade. */
  profissao?: string | null;
  /** O nome do ofício, já PT+EN (vem do cache `soulmonManifestacao`) — este
   *  componente NÃO importa o snapshot do class-system: `buildSheet.ts`
   *  arrasta o `oracle.ts` inteiro, e a folha lazy da fenda passava a demorar
   *  segundos para abrir. Sem nome, a linha do lobby não aparece. */
  profissaoNome?: LText | null;
  language: Language;
  /** Inicia a run. Sem gate: a masmorra não cobra da barra de cuidado. */
  onEnter: () => { ok: true; level?: number; best: number };
  /** Perder encerra a run — não custa HP. */
  onLose: () => void;
  /** Rolls for a heart drop (added to Items); returns whether one dropped. */
  onHeartDrop: () => boolean;
  /** Todo MARCO (camada 5, 10, …): `runReward` = a recompensa da run (1× por descida, no primeiro marco); `drop` = o 🌀 raro
   *  (1%/marco, 1/semana — `utils/glitchtamaDrop.ts`) caiu. Só é chamado se uma das duas for verdadeira. */
  onGlitchtama: (m: { runReward: boolean; drop: boolean }) => void;
  /** 🔗 #59b — um ANDAR limpo (os 6 inimigos da escada). O componente não
   *  expunha este momento: só `onEnemyDefeated`, `onEarnPoints` e
   *  `onGlitchtama` (a run inteira). Era por isso que o `BondEvent`
   *  `dungeonFloor` da tabela do §55 nunca tinha emissor. Opcional para não
   *  obrigar quem monta a masmorra fora da Home a saber do Vínculo. */
  onFloorCleared?: () => void;
  /** beta3 A4: uma descida que terminou (energia/HP/teto) com ≥1 camada limpa = UMA run para a missão semanal. */
  onRunEnd?: () => void;
  /** Mission counter: called once per defeated enemy.
   *  WP4.6 — recebe também a CHAVE do inimigo, para o bestiário registrar o
   *  que o jogador enfrentou. A chave é a mesma do sprite (`stage`), que já é
   *  única por linha e tier — inventar um id novo aqui criaria uma segunda
   *  identidade para a mesma criatura. */
  onEnemyDefeated: (enemyKey?: string) => void;
  /** Bestiário (31/10/2026): o inimigo ENCONTRADO entra na Biblioteca mesmo que o jogador perca (antes só o abate registrava). */
  onEnemySeen?: (enemyKey: string) => void;
  /** Grants Bits. */
  onEarnPoints: (pts: number, extraCap?: number) => number | void;
  /** WP4.5 — Bits em caixa, para a compra de profundidade. */
  bits?: number;
  /** WP4.5 — cobra os Bits e devolve se deu. Quem decide é quem tem o save. */
  onSpendBits?: (pts: number) => boolean;
  /** Endless Rift (M6): saveId para enviar o score mensal ao ranking (só a partir da faixa 3) e ler o painel. Ausente = sem ranking. */
  rankSaveId?: string;
  onExit: () => void;
  /** Sair DIRETO para o mapa (o ícone do mapa no lugar do X, 14/10/2026). Ausente (demo/testes) → `onExit`. */
  onExitToMap?: () => void;
  /** PORTAIS (REGISTRO §471): a descida parou num portal que tem outro mais fundo liberado e manda o jogador para a tela do mapa. Ausente (demo/testes) → segue para o próximo andar. */
  onOpenRiftMap?: () => void;
  /** "Entrar no Rift" (pedido do dono, 16/11/2026): larga a descida sozinha, do ponto onde parou (`riftStartLayer`), sem o lobby nem 2º toque. Só com o piso de HP e a energia em dia; senão fica no lobby, que diz o porquê. */
  autoStart?: boolean;
}) {
  // Música (11/10/2026): na masmorra toca o "Stone Hall Combat" (se o interruptor "Música" está ligado; 19/10/2026). Abrir o jogo é o gesto do jogador.

  const isPt = language === 'pt-BR';
  const lang = isPt ? 'pt' : 'en';
  const jeito = jeitoDaProfissao(profissao);
  const pve = jeitoParaPve(jeito);
  const par = stageSkillsFor(skills, evolutionStage);
  const profissaoRotulo = profissao && profissaoNome ? (isPt ? profissaoNome.pt : profissaoNome.en) : undefined;
  const profissaoFrase = fraseDaProfissao(profissao, isPt);

  // O level e o ramo vêm do estado do save (`soulCombatant`); sem provider (demo, testes) cai no estágio.
  const ctx = useGameStateOptional();
  const hx = useHexOverrides(); // 🔣 Hexsmith: o que os itens equipados reescrevem
  const gs = ctx?.gameState;
  const estado = useMemo<SoulXPState>(
    () => (gs
      ? { evolutionStage: gs.evolutionStage, perfectDays: gs.perfectDays, powerPoints: gs.powerPoints, harmonyPoints: gs.harmonyPoints, benevolencePoints: gs.benevolencePoints, degeneratedByHP: gs.degeneratedByHP, evoStatFloor: gs.evoStatFloor }
      : { evolutionStage }),
    [gs, evolutionStage],
  );
  /** O jogador do núcleo: `soulCombatant(estado)` com o jeito do ofício (`jeitoParaPve`). */
  const bonusTalento = useDungeonBonus(); // canal único de bônus (teto 5%): ATK/DEF/SPD (PR7 + PR12a)
  const rift = useRiftTalents(); // Tarefa B: cura entre andares, Bits e escudo de largada (fora do canal de 5%: não são % de combate)
  const ident = useMemo(() => hexIdentity(fighterIdentity(par, petElement), hx), [par, petElement, hx]);
  const jogador = useMemo<DungeonPlayerCfg>(() => ({
    tipo: typeOfStage(evolutionStage), // D-110
    combatant: soulCombatant(estado, bonusTalento),
    family: hexFamily(dungeonFamily(par?.especial), hx),
    efeitoElemento: efeitoElementoPve(hexFamily(dungeonFamily(par?.especial), hx), ident.especial.elemento, hx),
    companheiro: companheiroDoEstado(gs), // PR 2: sempre `null` com a flag desligada
    jeito,
    startShield: rift.startShield,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [hx, estado, gs, bonusTalento, rift.startShield, par?.especial?.escolaId, par?.especial?.familia, profissao, ident.especial.elemento]);
  const jogadorRef = useRef(jogador);
  jogadorRef.current = jogador;
  const nivelJogador = jogador.combatant.level;
  const hpMax = hpPoints(dungeonPlayerSide(jogador).combatant.hp);

  /* ⏩ AVANÇO RÁPIDO (REGISTRO §36): 1×/3×, preferência do aparelho. Só encurta o relógio da cena e a pausa entre lutas. */
  const { speed, speedRef, cycle: cycleSpeed } = useBattleSpeed();
  /* 🎁 O modalzinho de DROP: fila (a lógica é de `utils/dungeonDrops.ts`; em 3× tudo vira um aviso só). */
  const [drops, setDrops] = useState<DropGroup[]>([]);
  const dropSeq = useRef(0);
  const noteDrop = (kind: DropKind, qty: number) => setDrops(q => pushDrop(q, kind, qty, speedRef.current, ++dropSeq.current));
  const closeDrop = useCallback(() => setDrops(q => popDrop(q)), []);
  /** O que a ausência rendeu (a descida seguiu sozinha) — o cartão que abre ao voltar. */
  const [awayReport, setAwayReport] = useState<AwayReport | null>(null);
  const awaySettledRef = useRef(false);
  /** Ausência menor que isto não rende nada: é só a cena retomando. */
  const AWAY_MIN_MS = 5_000;
  const [enemies, setEnemies] = useState<DungeonEnemy[]>([]);
  const [enemyIdx, setEnemyIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const phaseRef = useRef<Phase>('intro');
  phaseRef.current = phase;
  const [rewardMsg, setRewardMsg] = useState('');
  /** Bits do último inimigo (D-62: vão ao `BitsAmount`, não a uma string). */
  const [rewardBits, setRewardBits] = useState(0);
  /** O coraçãozinho caiu neste inimigo (JOGO-10) — vira glifo, não emoji na string. */
  const [gotHeart, setGotHeart] = useState(false);
  /** E1: o texto longo do lobby mora atrás do "?". */
  const [floor, setFloor] = useState(1);
  /** Camada onde a descida começou (o ponto de retorno). */
  const [startLayer, setStartLayer] = useState(1);
  const [best, setBest] = useState(() => getDungeonBest());
  const [runScore, setRunScore] = useState(0);
  // 5 scenes drawn per run from the classic pool + the shop backdrops.
  const [runScenes, setRunScenes] = useState<DungeonScene[]>(() => buildRunScenes());
  const runScoreRef = useRef(0);
  /** A SEMENTE da run: o sabor das ondas, a defesa automática, o anel e a esquiva. Nunca `Math.random` (o `newDefenseSeed` só a sorteia). */
  const runSeedRef = useRef(newDefenseSeed());
  const [seedLuta, setSeedLuta] = useState(() => runSeedRef.current);
  /** Muda a cada inimigo: reinicia o relógio da cena. */
  const [fightKey, setFightKey] = useState(0);
  /** O que passa de um inimigo para o outro: HP (fração) e energia do pet. */
  const hpCarryRef = useRef(1);
  const energyCarryRef = useRef(0);
  /** 💗 A oferta "Usar Coraçãozinho" aberta na queda (30/10/2026, REGISTRO §180) e a CONTINUAÇÃO da luta depois dela: n-ésima retomada + HP do inimigo na queda. */
  const [reviveOffer, setReviveOffer] = useState(false);
  // Foco no "Usar", Tab preso nos 2 botões; Esc não decide.
  const reviveDialogRef = useDialogA11y<HTMLDivElement>(reviveOffer, () => {}, { closeOnEscape: false });
  const contRef = useRef<{ n: number; foeFrac: number } | null>(null);
  const lastFoeFracRef = useRef(1);
  const [hpFrac, setHpFrac] = useState(1);
  /** A confirmação de sair está aberta: a luta espera. */
  const [pausadoConfirm, setPausado] = useState(false);
  /* Sem botão de Pausar (dono, 15/10/2026, REGISTRO §71): só a pausa de sistema (confirmação de sair aberta) segura a luta. */
  /** O app saiu da frente (home/trocar app/tela apagada): o Android congela os timers, então a cena para e a conta fica com o `dungeonAway`. */
  const [fora, setFora] = useState(false);
  const pausado = pausadoConfirm || fora;
  /** Por que a descida acabou: HP zerado, energia acabou, o portão do Vínculo fechou, ou o teto de camadas do Lv. */
  const [endReason, setEndReason] = useState<'hp' | 'energy' | 'deep' | 'portal'>('hp');
  /** O RESUMO da descida (REGISTRO §31): o que ela rendeu, contado aqui e mostrado no fim. */
  const resumoRef = useRef({ layers: 0, enemies: 0, bits: 0, hearts: 0, glitchtama: 0, fragments: 0, energy: 0, recordFrom: 0, recordTo: 0, essences: [] as EssenceDrop[] });
  const [resumo, setResumo] = useState(resumoRef.current);
  /** O marco do andar 5 já foi pago NESTA descida (idempotência: uma vez por descida). */
  const milestoneRef = useRef(false);
  const [milestoneNow, setMilestoneNow] = useState(false);
  /** Relógio de PAREDE só para repintar a contagem do lobby; a conta é `hpAgora(estado, agora)`, nunca acumulada. */
  const [agora, setAgora] = useState(() => Date.now());
  const reduzido = useRef(prefersReducedMotion());
  const enemiesRef = useRef<DungeonEnemy[]>([]);
  const enemyIdxRef = useRef(0);

  const enemy = enemies[enemyIdx];
  const enemySeenKey = enemy?.stage;
  // §213: desgarrado de JOGADOR por cima do inimigo (só arte/rótulo; raro, determinístico por andar+posição+inimigo).
  const [wildPlayer] = useStrayPlayerEncounters([enemy ? `dungeon|${floor}|${enemyIdx}|${enemy.stage}` : null]);
  useEffect(() => { if (enemySeenKey) onEnemySeen?.(enemySeenKey); }, [enemySeenKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const petSprite = getSpriteForStage(evolutionStage, demoCharacterId, 256);
  const petScale = usePetScale(evolutionStage, petSprite);
  const ladderLen = LADDER_TIERS.length;
  // 08/11/2026: o cenário da camada é o do ELEMENTO dela (2 camadas por elemento, `dungeonElementos.ts`); o sorteio antigo fica só de reserva.
  const sceneReserva = runScenes[(floor - 1) % Math.max(1, runScenes.length)] ?? DUNGEON_SCENES[0];
  const scene = { ...sceneReserva, bg: combatSceneBgDaCamada(elementoDaCamada(floor), floor) ?? sceneReserva.bg };
  // A identidade de combate (dono único): o mesmo golpe básico/especial da Arena, do Torneio e do PvP.
  const petEl = fxElementId(ident.basico.elemento);
  const enemyEl = fxElementId(dungeonEnemyElement(enemy));
  const foeMax = enemy ? hpPoints(enemy.foe.combatant.hp) : 1;

  const addPoints = (pts: number) => {
    // Bits ganhos: a Agulha de bússola (`tal-pve-04`) eleva o TETO diário (§393), não o ganho; o funil aplica o teto
    const creditado = onEarnPoints(pts, rift.riftBitsCap) ?? pts;
    runScoreRef.current += pts;
    resumoRef.current.bits += creditado; // o que entrou (teto diário), não o pedido
  };

  // Record the run score, then leave the dungeon.
  const exitRun = () => {
    recordDungeonScore(runScoreRef.current);
    onExit();
  };
  /** O ícone do mapa (e o voltar do Android): sai da TELA direto para o mapa, sem confirmação. Sair ≠ abandonar: o registro `dungeonAway`
      (posição persistida) NÃO é tocado — a descida segue; quem retira o Soulmon é o "Retirar da masmorra" da Home / do cartão de volta. */
  const sairParaMapa = () => {
    recordDungeonScore(runScoreRef.current);
    (onExitToMap ?? onExit)();
  };
  /** 🧪 Com a descida viva e poções de cura no inventário, antes de sair pergunta quantas deixar com o Soulmon (08/11/2026). */
  const [pocoesModal, setPocoesModal] = useState(false);
  const exitToMap = () => {
    const g = gsRef.current;
    const emCurso = phaseRef.current === 'fight' || phaseRef.current === 'enemy-down' || phaseRef.current === 'floor-clear';
    if (ctx && g?.dungeonAway && emCurso && potionsTotal(pocoesDoJogador(g)) > 0) { setPocoesModal(true); return; }
    sairParaMapa();
  };
  const confirmarPocoes = (wanted: PotionStock) => {
    ctx?.setGameState(prev => deixarPocoes(prev, wanted));
    setPocoesModal(false);
    sairParaMapa();
  };
  useBackLayer(true, exitToMap);

  /** Põe um inimigo da escada na luta. */
  const enterEnemy = (list: DungeonEnemy[], idx: number) => {
    enemiesRef.current = list;
    enemyIdxRef.current = idx;
    contRef.current = null; // luta nova: sem continuação pendente
    setEnemyIdx(idx);
    setFightKey(k => k + 1);
  };

  /** A onda de uma CAMADA: a força é a do andar EFETIVO (`effectiveFloor`: a zona de conforto do Lv luta no andar 1);
      o sabor e a semente da luta saem da camada de verdade, para duas camadas da zona não repetirem a mesma luta. */
  const waveOf = (layer: number) => dungeonWaveOf(runSeedRef.current, layer, nivelJogador, evolutionStage);
  // Durante a camada N, baixa e decodifica o resto da escada dela e a arte da próxima camada de combate (a mesma de `avancar`).
  useEffect(() => {
    if (phase !== 'fight') return;
    const prox = riftCombatLayer(floor + 1);
    void preloadImages([
      combatSceneBgDaCamada(elementoDaCamada(prox), prox),
      ...[...enemies, ...(prox <= DUNGEON_MAX_LAYER ? waveOf(prox) : [])].map(e => e.sprite),
    ]);
  }, [phase, floor, enemies]); // eslint-disable-line react-hooks/exhaustive-deps

  /* 🔋 ENERGIA, TETO E RECORDE (REGISTRO §31). Sem provider (demo, testes) não há save: nada é cobrado nem fecha. */
  const recorde = sanitizeDepthRecord(gs?.dungeonDepthRecord);
  /** A energia de AGORA (a regeneração até o instante já acertada), não a do último tick. */
  const energia = gs ? settleEnergy(gs, agora).energyPoints ?? 0 : Number.POSITIVE_INFINITY;
  const energiaMax = getMaxEnergyForStage(evolutionStage);
  /** 🚧 Por que a PRÓXIMA camada não pode começar (só a energia, sem limite por dia) — a UI só ESPELHA o que `spendLayer` decide no updater. */
  const recusaCamada = gs ? layerRefusal(gs, agora) : undefined;
  const temEnergia = !gs || recusaCamada !== 'no-energy';
  /** Andares já começados hoje (estatística do `dungeonDaily`, sem teto: o Rift é infinito e quem freia é a energia). */
  const camadasHoje = gs ? layersToday(gs, agora) : 0;
  const inicio = gs ? riftStartLayer(gs) : 1;
  /** O ESPELHO do save no instante do gasto: a tela decide por ele, mas quem manda é o updater (`spendLayer` reconfere energia e limite
      diário sobre o `prev`). Cada camada paga atualiza o espelho na hora, para dois toques no mesmo lote não passarem os dois. */
  const gsRef = useRef(gs);
  gsRef.current = gs;
  /** O aviso de topo "Portal desbloqueado" (REGISTRO §471): nasce quando o recorde libera um portal que o save ainda não registrou como avisado (1× por portal). */
  const [portalToast, setPortalToast] = useState(false);
  const portaisLiberados = riftPortalsUnlocked(gs);
  const portaisAvisados = gs?.riftPortalsSeen ?? 0;
  useEffect(() => {
    if (!ctx || portaisLiberados <= portaisAvisados) return;
    ctx.setGameState(prev => markPortalsSeen(prev));
    setPortalToast(true);
  }, [ctx, portaisLiberados, portaisAvisados]);
  useEffect(() => {
    if (!portalToast) return;
    const id = window.setTimeout(() => setPortalToast(false), 4500);
    return () => window.clearTimeout(id);
  }, [portalToast]);
  // a tela é a dona da conta da descida enquanto está montada: o retorno automático da Home espera (sem crédito duplicado)
  useEffect(() => marcarTelaMasmorra(), []);
  /** Começa UMA camada (energia + limite diário, pela porta única). Devolve se deu (sem provider, sempre). */
  const pagarCamada = (): boolean => {
    if (!ctx) return true;
    const now = Date.now();
    const atual = gsRef.current;
    if (!atual || layerRefusal(atual, now)) return false;
    gsRef.current = spendLayer(atual, now);
    ctx.setGameState(prev => spendLayer(prev, now));
    resumoRef.current.energy += DUNGEON_ENERGY_PER_LAYER;
    return true;
  };
  /** Registra a camada LIMPA: recorde (só sobe) e os fragmentos dos marcos de profundidade (1× na vida). */
  const registrarCamada = (layer: number) => {
    if (!ctx) return;
    const { marks } = recordLayerCleared({ dungeonDepthRecord: recordeRef.current }, layer);
    recordeRef.current = Math.max(recordeRef.current, layer);
    resumoRef.current.recordTo = Math.max(resumoRef.current.recordTo, layer);
    // Endless Rift (M6): score mensal e faixas do mês. As faixas são pagas DENTRO do updater (`applyRiftLayerPaid`, puro e idempotente sobre o
    // `prev`: a faixa só paga se o `prev` ainda não a tinha) — o MESMO caminho da conta de quem ficou fora. Nada de cópia local congelada.
    const agoraMs = Date.now();
    const riftBefore = riftBestThisMonth(riftRef.current, agoraMs); // só para decidir o envio ao ranking; não paga nada
    riftRef.current = applyRiftLayer(riftRef.current, layer, agoraMs).next;
    if (rankSaveId && (riftRef.current.riftMonth?.best ?? 0) >= RIFT_RANKING_FROM && (riftRef.current.riftMonth?.best ?? 0) > riftBefore) {
      // melhor do mês a partir da faixa 3: entra no ranking mensal (o servidor guarda só o melhor; falha de rede é silenciosa)
      submitRankingScore(RIFT_GAME_ID, rankSaveId, riftRef.current.riftMonth?.best ?? 0, 'monthly').catch(() => { /* sem rede: o ranking nunca atrapalha a descida */ });
    }
    const frag = marks.reduce((a, m) => a + m.fragments, 0);
    resumoRef.current.fragments += frag;
    if (frag > 0) noteDrop('fragments', frag);
    ctx.setGameState(prev => {
      const r = recordLayerCleared(prev, layer);
      const rr = applyRiftLayerPaid(r.next, layer, agoraMs, playerDayKey(new Date(agoraMs), prev.playerDayTz));
      // idempotente por camada (o StrictMode roda o updater 2×): o resumo soma isto no fim da descida
      riftPagoRef.current.set(layer, { bits: rr.bits, fragments: rr.fragments });
      const ganho = r.marks.reduce((a, m) => a + m.fragments, 0);
      return ganho > 0 ? addFragments(rr.next, ganho) : rr.next;
    });
  };
  /** A etapa de PORTAL (29/11/2026): sem combate; conta no dia, no recorde, nos marcos e nas faixas, sem gastar energia. */
  const atravessarPortal = (layer: number) => {
    const now = Date.now();
    if (gsRef.current) gsRef.current = passPortalLayer(gsRef.current, now);
    ctx?.setGameState(prev => passPortalLayer(prev, now));
    registrarCamada(layer);
  };
  /** O que as faixas do mês pagaram nesta descida, por camada (preenchido DENTRO do updater; ver acima). */
  const riftPagoRef = useRef(new Map<number, { bits: number; fragments: number }>());
  const recordeRef = useRef(recorde);
  const riftRef = useRef<RiftMonthState>({ riftMonth: gs?.riftMonth });
  const riftBest = gs ? riftBestThisMonth({ riftMonth: gs.riftMonth }, agora) : 0;

  /** Grava o HP da descida no save (fração do máximo + instante). Só o cliente: não compra vantagem. */
  const salvarHp = (frac: number) => {
    ctx?.setGameState(prev => ({ ...prev, dungeonHp: gravarHpOuMorte(frac, Date.now()) }));
  };
  /** O instantâneo do jogador que vai junto da descida: a conta de quem ficou fora (`utils/dungeonAway.ts`) não depende de hook nem de tela. */
  const instantaneoDoJogador = (): DungeonAwayPlayer => {
    const j = jogadorRef.current;
    const c = j.combatant;
    return {
      level: c.level, atk: c.atk, def: c.def, spd: c.spd, hp: c.hp, bonus: c.bonus,
      fam: j.family, prof: profissao ?? undefined, sh: rift.startShield ?? 0, hb: rift.healBoost ?? 0, rc: rift.riftBitsCap ?? 0, stage: evolutionStage,
    };
  };
  /** 🏠 GRAVA onde a descida está (camada, lugar na escada, HP, energia): é isso que faz sair da tela NÃO cancelar nada — e que
      deixa o Soulmon OCUPADO na masmorra (`soulmonNaMasmorra`). Sem provider (demo, testes) não há save e nada é gravado. */
  const gravarAway = (layer: number, slot: number) => {
    if (!ctx) return;
    const reg: DungeonAway = {
      since: Date.now(), seed: runSeedRef.current, layer, slot, hp: hpCarryRef.current, en: energyCarryRef.current,
      ms: milestoneRef.current, player: instantaneoDoJogador(),
    };
    ctx.setGameState(prev => ({ ...prev, dungeonAway: reg }));
  };
  /** A descida acabou (ou o jogador retirou o Soulmon): ele volta para casa. */
  const limparAway = () => { ctx?.setGameState(prev => (prev.dungeonAway ? devolverPocoes({ ...prev, dungeonAway: undefined }) : prev)); };
  /** O estado de onde sai o HP de agora (sem provider — demo, testes —: cheio). */
  const hpState = { dungeonHp: gs?.dungeonHp };

  // Começa a descida no andar 1 (level = base persistida). O piso de HP é o único portão — e não custa nada.
  const startRun = () => {
    const now = Date.now();
    if (!podeDescer(hpState, now)) return;
    resumoRef.current = { layers: 0, enemies: 0, bits: 0, hearts: 0, glitchtama: 0, fragments: 0, energy: 0, recordFrom: recorde, recordTo: recorde, essences: [] };
    riftPagoRef.current.clear();
    recordeRef.current = recorde;
    if (!pagarCamada()) return; // a 1ª camada também custa energia; sem ela o botão nem acende
    if (gs?.dungeonResumeLayer !== undefined) ctx?.setGameState(prev => consumeResume(prev)); // a volta do mapa vale UMA descida
    const res = onEnter();
    runSeedRef.current = newDefenseSeed();
    setSeedLuta(runSeedRef.current);
    // largada numa etapa de portal: atravessa sem lutar (a energia paga vale para a camada seguinte)
    if (isRiftPortalLayer(inicio)) atravessarPortal(inicio);
    const primeira = riftCombatLayer(inicio);
    const list = waveOf(primeira);
    setRunScenes(buildRunScenes());
    setBest(res.best);
    setStartLayer(primeira);
    setFloor(primeira);
    setEnemies(list);
    hpCarryRef.current = hpAgora(hpState, now); // o HP NÃO enche: sai do que o save e o relógio dizem
    energyCarryRef.current = 0;
    setHpFrac(hpCarryRef.current);
    enterEnemy(list, 0);
    runScoreRef.current = 0;
    setRunScore(0);
    setRewardMsg('');
    setGotHeart(false);
    milestoneRef.current = false;
    setMilestoneNow(false);
    setAwayReport(null);
    gravarAway(primeira, 0); // a descida já fica registrada: fechar o app agora não a perde
    setPhase('fight');
  };

  // Enemy defeated: grant points + roll a heart drop, then confirm.
  // C-1 (run `som-01`): a morte de inimigo NAO usa o som de conclusao. Uma run
  // sao 5 andares x 6 inimigos = 30 disparos do som que o produto reserva para
  // "voce concluiu uma coisa real" — gastar celebracao no evento frequente e
  // gasta-la. O canal visual (inimigo saindo da escada) e sincrono e continua.
  const defeatEnemy = () => {
    const e = enemiesRef.current[enemyIdxRef.current];
    if (!e) return;
    onEnemyDefeated(e.stage);
    addPoints(e.points);
    resumoRef.current.enemies += 1;
    { const r = rosterEntryOfKey(e.stage); const d = essenceDropsOfFoe(r, r?.stage); if (d.length) resumoRef.current.essences = [...resumoRef.current.essences, ...d]; }
    if (ctx && rollSparkDrop()) { ctx.setGameState(prev => ({ ...prev, foodInventory: addOne(prev.foodInventory, SPARK_ITEM_EMOJI) })); noteDrop('spark', 1); }
    const caiuCoracao = onHeartDrop();
    if (caiuCoracao) { resumoRef.current.hearts += 1; noteDrop('heart', 1); }
    setGotHeart(caiuCoracao);
    setRewardMsg(''); setRewardBits(e.points);
    if (enemyIdxRef.current + 1 >= enemiesRef.current.length) clearFloor();
    else { gravarAway(e.floor, enemyIdxRef.current + 1); setPhase('enemy-down'); }
  };

  /** O andar limpo (os 6 da escada): bônus, Vínculo, o MARCO (1×/descida), a cura do ofício — e o portão do próximo. */
  const clearFloor = () => {
    playVictory(); // PR18: vitória do andar (era `playFeed`, o som de COMER — R-CAT: o evento decide)
    addPoints(clearBonus(floor));
    // 🔗 #59b — o andar limpo; o teto diário de `bond.ts` é quem limita.
    onFloorCleared?.();
    recordDungeonScore(runScoreRef.current);
    setBest(getDungeonBest());
    setRunScore(runScoreRef.current);
    resumoRef.current.layers += 1;
    registrarCamada(floor); // recorde + marcos de profundidade (fragmentos, 1× na vida)
    // 05/11/2026: o 🌀 é RARO (1% por marco, 1 por semana, sorteio semeado por descida e camada — a MESMA regra da descida fora do app, `glitchtamaDrop.ts`); a recompensa da
    // run (Vínculo, fragmentos) segue 1× por descida, no primeiro marco. Marco sem drop é silencioso: nem aviso nem item.
    const marco = isMilestoneLayer(floor);
    const drop = marco && glitchtamaDropFor(gsRef.current ?? {}, floor, new Date(), glitchtamaDraw(runSeedRef.current, floor));
    const runReward = marco && !milestoneRef.current;
    if (runReward) milestoneRef.current = true; // idempotente: a recompensa da run sai uma vez por descida
    if (drop) {
      resumoRef.current.glitchtama += 1;
      noteDrop('glitchtama', 1);
    }
    setMilestoneNow(drop);
    if (runReward || drop) onGlitchtama({ runReward, drop }); // 🌀 (1 uso/dia: `specialItemUse.ts`)
    // A cura entre andares (`curaAndar` do ofício) é fração do HP máximo; fica fora da régua do TTK.
    const cura = pve.cura + rift.healBoost; // Tarefa B (`tal-pve-03`): a cura entre andares sobe poucos pontos do HP máximo
    // VIDA INTEIRA (30/10/2026): a cura é em pontos inteiros e o texto mostra exatamente o que a barra subiu
    const ptsNow = Math.round(Math.max(0, hpCarryRef.current) * hpMax);
    const heal = Math.max(0, Math.min(hpMax - ptsNow, Math.round(hpMax * cura)));
    hpCarryRef.current = (ptsNow + heal) / hpMax;
    setHpFrac(hpCarryRef.current);
    salvarHp(hpCarryRef.current);
    setRewardMsg(isPt ? `Recuperou ${heal} de HP` : `Recovered ${heal} HP`);
    // Sem teto por Lv/Vínculo (16/11/2026): só o fim da escada (999) fecha a descida por profundidade.
    if (floor + 1 > DUNGEON_MAX_LAYER) { endDescent('deep'); return; }
    // 🔋 A próxima camada custa energia: sem ela, a descida para aqui com uma frase calma (nunca cobrança).
    const recusa = !ctx || !gsRef.current ? undefined : layerRefusal(gsRef.current, Date.now());
    if (recusa) { endDescent('energy'); return; }
    gravarAway(floor, DUNGEON_FIGHTS_PER_FLOOR); // camada limpa; a de baixo ainda não foi paga
    setPhase('floor-clear');
  };


  const endDescent = (why: 'hp' | 'energy' | 'deep' | 'portal') => {
    // as faixas do mês foram pagas no estado (updater): entram no resumo aqui, uma vez
    for (const v of riftPagoRef.current.values()) { resumoRef.current.bits += v.bits; resumoRef.current.fragments += v.fragments; }
    riftPagoRef.current.clear();
    setResumo({ ...resumoRef.current });
    if (resumoRef.current.layers > 0) onRunEnd?.();
    recordDungeonScore(runScoreRef.current);
    setBest(getDungeonBest());
    setRunScore(runScoreRef.current);
    setEndReason(why);
    setAgora(Date.now());
    limparAway(); // a descida acabou: o Soulmon volta para casa
    setPhase('ended');
  };

  /* A luta é o núcleo v3 (`utils/combate/`, `groupFightSteps` com 1 inimigo): o `dungeonFight` monta o
     jogador (`soulCombatant` + o jeito do ofício), o inimigo relativo ao level (`dungeonFoe`), a defesa
     automática e o contra-ataque; o relógio da cena é o `useGroupBattle`, que consome os eventos no relógio do
     núcleo. A defesa perfeita não dá dano; o especial do inimigo (o mega) pode ser esquivado. */
  const rodadaDoNucleo = useCallback((): GroupRound => {
    const e = enemiesRef.current[enemyIdxRef.current];
    const f = dungeonFight(jogadorRef.current, e.foe, dungeonFightSeed(runSeedRef.current, e.floor, e.slot), e.slot === 0, tipoDoInimigo(e.stage)); // o escudo de largada (`tal-pve-07`) é só do 1º da escada de cada andar
    const cont = contRef.current; // continuação após o Coraçãozinho: semente derivada, inimigo com o HP da queda
    return {
      player: f.player, foes: f.foes, seed: cont ? reviveSeed(f.seed, cont.n) : f.seed,
      startHp: hpCarryRef.current, startEnergy: energyCarryRef.current,
      ...(cont ? { options: { startFoesHp: reviveStart(cont.foeFrac).foesHp } } : {}),
      hitScale: f.hitScale,
      castScale: ({ who, ring, dodge }) => f.castScale({ who, ring, dodge }),
    };
  }, []);

  const cena = useCallback((): GroupScene => {
    const e = enemiesRef.current[enemyIdxRef.current];
    const p = jogadorRef.current;
    const foeEl = fxElementId(dungeonEnemyElement(e));
    return {
      playerMaxHp: hpPoints(dungeonPlayerSide(p).combatant.hp),
      foeMaxHp: [hpPoints(e?.foe.combatant.hp ?? 1)],
      playerElement: sp => fxElementId(sp ? ident.especial.elemento : ident.basico.elemento),
      foeElement: () => foeEl,
      playerKind: sp => (sp ? ident.especial.forma : ident.basico.forma),
      playerImpact: sp => (sp ? ident.especial : ident.basico).impacto || meleeImpactOf({ element: sp ? ident.especial.elemento : ident.basico.elemento, key: chaveDaIdentidade(ident) }),
      foeImpact: (_f, sp) => meleeImpactOf({ element: foeEl, key: e?.name ?? foeEl, name: e?.name, forma: foeStrikeForm(foeEl, sp ? 'especial' : 'basica', e?.stage), ...(sp ? {} : { formKey: e?.stage }) }),
      foeKind: (_f, sp) => foeStrikeForm(foeEl, sp ? 'especial' : 'basica', e?.stage),
      labels: { blocked: tx('Defendeu!', 'Defended!'), ring: RING_TAG[lang], dodge: DODGE_TAG[lang] },
      personalTag: PERSONAL_TAG[lang][p.family],
      playerSpecialEscola: ident.especial.escola,
      playerSpecialElemento: ident.especial.elemento,
    };
  }, [ident, par, isPt, lang]);

  const aoFimImpl = (res: GroupResult) => {
    if (res.winner === 'player') {
      hpCarryRef.current = res.hpLeft;
      energyCarryRef.current = res.energyLeft;
      setHpFrac(res.hpLeft);
      salvarHp(res.hpLeft); // o HP persiste a cada luta: fechar a tela agora não o perde
      defeatEnemy();
      return;
    }
    // 💗 Antes da derrota: com ao menos 1 Coraçãozinho, oferece a volta com 50% do HP (a luta continua de onde parou).
    if (ctx && canOfferRevive(gsRef.current?.foodInventory)) {
      lastFoeFracRef.current = battleRef.current?.foesHp[0] ?? 1;
      setReviveOffer(true);
      return;
    }
    perder();
  };
  /** A derrota de sempre (sem oferta, ou oferta recusada). */
  const perder = () => {
    // Derrota ou empate (o empate conta como derrota, sem custo): o HP zerou e a descida acaba.
    // C-6 (run `som-01`): sem som de degeneracao. Perder a descida nao custa coracao nem Bits —
    // `handleDungeonLose` é um callback vazio, de propósito. O HP volta com o TEMPO (`hpAgora`).
    playDefeat(); // D-92: o som NEUTRO de fim de luta (`arcade`) — não é o `playDegenerate`, que segue só do App (C-6).
    onLose();
    hpCarryRef.current = 0;
    salvarHp(0);
    setHpFrac(0);
    endDescent('hp');
  };
  /* O fim da luta é lido por um PROXY estável sobre a versão do render mais novo: `clearFloor` lê andar, base e
     talentos, e um `useCallback` com deps fixas os congelaria no andar 1 (a descida não tem mais teto de andares). */
  const aoFimRef = useRef(aoFimImpl);
  aoFimRef.current = aoFimImpl;
  const aoFimDaLuta = useCallback((res: GroupResult) => aoFimRef.current(res), []);

  const aceitarRevive = () => {
    if (!reviveOffer || !ctx || !canOfferRevive(gsRef.current?.foodInventory)) return;
    setReviveOffer(false);
    if (gsRef.current) gsRef.current = { ...gsRef.current, foodInventory: consumeOne(gsRef.current.foodInventory, HEART_ITEM_EMOJI) };
    ctx.setGameState(prev => ({ ...prev, foodInventory: consumeOne(prev.foodInventory, HEART_ITEM_EMOJI) }));
    const st = reviveStart(lastFoeFracRef.current);
    contRef.current = { n: (contRef.current?.n ?? 0) + 1, foeFrac: st.foesHp[0] };
    hpCarryRef.current = st.hp;
    energyCarryRef.current = st.energy;
    setHpFrac(st.hp);
    salvarHp(st.hp);
    setFightKey(k => k + 1);
  };
  const recusarRevive = () => { setReviveOffer(false); perder(); };
  const battle = useGroupBattle({
    running: phase === 'fight' && !!enemy,
    paused: pausado, reduced: reduzido.current, runKey: fightKey, seed: seedLuta,
    round: rodadaDoNucleo, scene: cena, onEnd: aoFimDaLuta, torcida: true,
    speed,
    // §202 (dono, 30/10/2026): o anel e a esquiva voltam a ser do JOGADOR na tela (o especial automático do §36 fica só na conta fora do app).
  });

  const battleRef = useRef<typeof battle | null>(null);
  battleRef.current = battle;

  // O próximo passo da descida, SEM toque: outro inimigo do andar, ou o andar de baixo (sem teto).
  const avancar = () => {
    if (phase === 'enemy-down') {
      enterEnemy(enemies, enemyIdx + 1); // a energia do pet PERSISTE
      setRewardMsg('');
      setPhase('fight');
    } else if (phase === 'floor-clear') {
      // PORTAL (§471; 29/11/2026): a camada seguinte é uma etapa sem combate, atravessada ao AVANÇAR; havendo outro portal mais fundo liberado, o jogador vai ao MAPA, parado neste.
      if (isRiftPortalLayer(floor + 1)) {
        atravessarPortal(floor + 1);
        const portal = ctx && onOpenRiftMap ? riftPortalRedirect({ dungeonDepthRecord: recordeRef.current, riftPortalsSeen: gsRef.current?.riftPortalsSeen }, floor + 1) : undefined;
        if (portal !== undefined) {
          endDescent('portal');
          ctx?.setGameState(prev => parkAtPortal(prev, portal));
          onOpenRiftMap?.();
          return;
        }
      }
      const f = riftCombatLayer(floor + 1);
      if (!pagarCamada()) { endDescent('energy'); return; } // a energia pode ter mudado entre o fim do andar e agora
      const list = waveOf(f);
      setFloor(f);
      setEnemies(list);
      enterEnemy(list, 0);
      setRewardMsg('');
      setMilestoneNow(false);
      gravarAway(f, 0);
      setPhase('fight');
    }
  };
  const avancarRef = useRef(avancar);
  avancarRef.current = avancar;

  /** Põe a tela na posição de um registro `dungeonAway` (a descida que seguiu sozinha enquanto o jogador estava fora). */
  const posicionar = (a: DungeonAway, hp: number) => {
    runSeedRef.current = a.seed;
    setSeedLuta(a.seed);
    const list = waveOf(a.layer);
    setRunScenes(buildRunScenes());
    setStartLayer(a.layer);
    setFloor(a.layer);
    setEnemies(list);
    hpCarryRef.current = hp;
    energyCarryRef.current = a.en;
    setHpFrac(hp);
    milestoneRef.current = a.ms;
    setMilestoneNow(false);
    runScoreRef.current = 0;
    setRunScore(0);
    enterEnemy(list, Math.min(a.slot, list.length - 1));
  };
  /** O Soulmon sai da masmorra de vez (o botão "Retirar da masmorra"): o que rendeu até aqui já foi creditado; ele volta para casa. */
  const retirar = () => {
    recordDungeonScore(runScoreRef.current);
    ctx?.setGameState(prev => devolverPocoes({ ...prev, dungeonAway: undefined, dungeonHp: gravarHpOuMorte(hpCarryRef.current, Date.now()) }));
    onExit();
  };
  const gsVivoRef = useRef(gs);
  gsVivoRef.current = gs;
  /** 🏠 A ÚNICA conta de quem ficou fora (mount e volta do app): liquida o `dungeonAway` de `base` até agora e põe a tela no ponto novo.
      `recolher`: só no mount (o jogador acabou de entrar); na volta do app as poções deixadas seguem no estoque da descida. */
  const liquidarAway = (base: GameState, recolher: boolean) => {
    if (!ctx || !base.dungeonAway) return;
    const antes = base.dungeonAway;
    const r = settleDungeonAwayNow(base, ctx.setGameState, Date.now(), false);
    if (!r) return;
    const { report, away, hp } = r;
    // As poções deixadas já foram usadas pela conta de fora; o que sobrou volta ao inventário (o jogador está na tela e decide de novo ao sair).
    if (recolher) ctx.setGameState(prev => recolherPocoes(prev));
    resumoRef.current = {
      layers: report.layers, enemies: report.enemies, bits: report.bits, hearts: report.hearts, glitchtama: report.glitchtama,
      fragments: report.fragments, energy: report.energy, recordFrom: report.recordFrom, recordTo: report.recordTo, essences: [],
    };
    setResumo({ ...resumoRef.current });
    recordeRef.current = Math.max(recordeRef.current, report.recordTo);
    if (!away) {
      // a descida acabou sozinha (HP, energia, portão ou teto): o Soulmon já voltou para casa
      posicionar({ ...antes, layer: report.toLayer, slot: DUNGEON_FIGHTS_PER_FLOOR - 1 }, hp);
      setAwayReport(report);
      setEndReason((report.ended === 'energy' || report.ended === 'deep') ? report.ended : 'hp');
      setAgora(Date.now());
      setPhase('ended');
      return;
    }
    posicionar(away, hp);
    if (report.enemies === 0 && report.layers === 0) {
      setPhase(away.slot >= DUNGEON_FIGHTS_PER_FLOOR ? 'floor-clear' : 'fight'); // não houve avanço para contar: segue direto
    } else {
      setAwayReport(report);
      setPhase('away'); // o cartão "enquanto você esteve fora" — a luta espera o "Ver a descida"
    }
  };
  // 🏠 AO ENTRAR: se a descida seguiu sozinha enquanto o jogador estava fora, acerta a conta (UMA vez) e mostra o que rendeu.
  useEffect(() => {
    if (awaySettledRef.current || !ctx || !gs?.dungeonAway) return;
    awaySettledRef.current = true;
    liquidarAway(gs, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // 🌙 O APP SAI DA FRENTE com a Fenda montada: grava onde a descida está (since = agora) e para a cena; ao voltar, a MESMA conta do mount
  // rende o tempo fora (teto 8 h, poções só as deixadas no modal). `foraRef` é a trava: um par hidden→visible liquida uma única vez.
  const foraRef = useRef(false);
  const sair = () => {
      const ph = phaseRef.current;
      if (foraRef.current || !ctx || !gsVivoRef.current?.dungeonAway) return;
      if (ph !== 'fight' && ph !== 'enemy-down' && ph !== 'floor-clear') return;
      foraRef.current = true;
      const idx = enemyIdxRef.current;
      gravarAway(enemiesRef.current[0]?.floor ?? floor, ph === 'floor-clear' ? DUNGEON_FIGHTS_PER_FLOOR : ph === 'enemy-down' ? idx + 1 : idx);
      setFora(true);
    };
  const voltar = () => {
      if (!foraRef.current) return;
      foraRef.current = false;
      setFora(false);
      const base = gsVivoRef.current;
      const since = base?.dungeonAway?.since ?? Date.now();
      if (!base?.dungeonAway || Date.now() - since < AWAY_MIN_MS) return; // foi só um piscar: a cena segue de onde parou
      liquidarAway(base, false);
    };
  const foraFns = useRef({ sair, voltar });
  foraFns.current = { sair, voltar }; // sempre os closures do render atual (o efeito abaixo roda 1×)
  useEffect(() => {
    const onVis = () => (document.visibilityState === 'hidden' ? foraFns.current.sair() : foraFns.current.voltar());
    document.addEventListener('visibilitychange', onVis);
    const h = CapApp.addListener('appStateChange', ({ isActive }) => (isActive ? foraFns.current.voltar() : foraFns.current.sair()));
    return () => { document.removeEventListener('visibilitychange', onVis); void Promise.resolve(h).then(x => x?.remove()).catch(() => {}); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const verDescida = () => {
    const a = ctx?.gameState.dungeonAway;
    setAwayReport(null);
    setPhase(a && a.slot >= DUNGEON_FIGHTS_PER_FLOOR ? 'floor-clear' : 'fight');
  };
  // O relógio entre lutas: uma a cada `DUNGEON_AUTO_FIGHT_MS`; pausar (ou a confirmação de sair) o segura.
  useEffect(() => {
    if ((phase !== 'enemy-down' && phase !== 'floor-clear') || pausado) return;
    const t = setTimeout(() => avancarRef.current(), DUNGEON_AUTO_FIGHT_MS / speed);
    return () => clearTimeout(t);
  }, [phase, pausado, fightKey, floor, speed]);

  // No lobby, repinta a contagem de recuperação (o valor vem de `hpAgora`, nunca é acumulado aqui).
  useEffect(() => {
    if (phase !== 'intro' && phase !== 'ended') return;
    const t = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(t);
  }, [phase]);

  // S18: lobby, fim da descida e retorno (intro/ended/away) tocam o "Dungeon Theme"; a descida (luta, entre lutas, entre andares: o
  // intervalo é de 4 s) segue no "Stone Hall Combat" — trocar de faixa a cada andar seria barulho, não música.
  const emDescida = phase === 'fight' || phase === 'enemy-down' || phase === 'floor-clear';
  useEffect(() => entrarNaSuperficie(emDescida ? 'masmorra' : 'masmorra-mapa'), [emDescida]);

  const inStage = enemies.length > 0 && phase !== 'intro';
  const capBits = !!gs && minigameBitsToday(gs, playerDayKey(new Date(), gs.playerDayTz)) >= minigameBitsCap(rift.riftBitsCap);
  /** Quanto falta para o HP chegar ao piso de entrada (0 = já pode descer). */
  const espera = msAteDescer(hpState, agora);
  // "Entrar no Rift" da folha: o lobby não é parada, é a descida que já começa. Uma vez só; quem já tem descida em andamento é restaurado pelo efeito de volta.
  const autoStartedRef = useRef(false);
  const startRunRef = useRef(startRun);
  startRunRef.current = startRun;
  const temDescidaAndando = !!ctx?.gameState.dungeonAway;
  useEffect(() => {
    if (!autoStart || autoStartedRef.current || phase !== 'intro' || temDescidaAndando) return;
    if (espera > 0 || !temEnergia) return;
    autoStartedRef.current = true;
    startRunRef.current();
  }, [autoStart, phase, espera, temEnergia, temDescidaAndando]);
  const exitLabel = tx('Sair', 'Exit');
  const scoreLine = isPt ? `Placar: ${runScore} · Recorde: ${best}` : `Score: ${runScore} · Best: ${best}`;
  /** O indicador único do HUD: "Camada 3 · luta 2 de 6 · Fogo 2" / "Layer 3 · fight 2 of 6 · Fire 2" (o andar do conjunto leva o sufixo 1 ou 2, pedido do dono 16/11/2026). Na última luta do conjunto (REGISTRO §445) acrescenta o rótulo calmo "mini-boss". */
  const conjuntoNome = riftFloorName(tileElementName(riftSetOfLayer(floor).element, isPt), riftSetOfLayer(floor).part);
  const miniBossTag = isMiniBossFight(floor, enemyIdx) ? ' · mini-boss' : '';
  const hudLabel = isPt ? `Camada ${floor} · luta ${enemyIdx + 1} de ${ladderLen} · ${conjuntoNome}${miniBossTag}` : `Layer ${floor} · fight ${enemyIdx + 1} of ${ladderLen} · ${conjuntoNome}${miniBossTag}`;

  /* A LUTA e os cartões de resultado moram na MESMA cena de tela cheia: a energia
     segue visível entre os inimigos (a masmorra é contínua). */
  if (inStage && enemy) {
    const fighting = phase === 'fight';
    const ended = phase === 'ended';
    // Entre o começo da luta nova e o 1º passo do relógio, o estado do hook ainda é o do inimigo anterior: a cena pinta o novo cheio.
    const pronto = battle.stateKey === fightKey;
    const foeHpFrac = pronto ? (battle.foesHp[0] ?? 1) : 1;
    const meHpFrac = fighting && pronto ? battle.hp : hpFrac;
    return (
      <TorcidaLayer
        onTap={battle.cheer}
        active={fighting && !pausado && battle.phase === 'idle'} /* torcida de volta na Masmorra (dono, 15/10/2026, REGISTRO §70) */
        isPt={isPt}
        style={BATTLE_LAYER_STYLE}
        mascot
        belowMascot={!ended && phase !== 'away' ? (<>
          <BattleSpeedButton speed={speed} onCycle={cycleSpeed} isPt={isPt} attr="data-dungeon-speed" />
        </>) : undefined}
        cheerRatio={fighting && pronto ? battle.meter / CHEER_TAPS_FULL : 0}
        swipeActive={fighting && battle.phase === 'dodge'}
        onSwipe={battle.swipe}
      >
        <BattleStage
          summon={summonsDoGrupo(battle.summon, jogador.companheiro)}
          specialLabel={specialLabel(isPt, par?.especial, hexFamily(dungeonFamily(par?.especial), hx))}
          foeSpecialLabel={(f) => dungeonFoeSpecialLabel(isPt, enemy, f.element, f.name)}
          isPt={isPt}
          scene={scene.bg}
          me={{
            key: 'me', sprite: petSprite, scale: petScale, stageIcon: evolutionStage, name: tx('Você', 'You'), hp: Math.round(Math.max(0, meHpFrac) * hpMax), maxHp: hpMax,
            element: petEl, energy: (pronto ? battle.petEnergy : energyCarryRef.current) / ENERGY_TRIGGER,
            status: pronto ? battle.status.me : undefined,
            cheerPending: pronto ? (battle.meter / CHEER_TAPS_FULL) * (CHEER.energyPerDischarge / ENERGY_TRIGGER) : 0,
          }}
          foes={[{
            key: `${floor}-${enemyIdx}`, sprite: wildPlayer?.spriteUrl ?? enemy.sprite, stage: enemy.stage, caminho: tipoDoInimigo(enemy.stage) ?? undefined, name: wildPlayer ? wildFoeLabel('rookie', isPt) : wildFoeLabel(enemy.stage, isPt), hp: Math.round(Math.max(0, foeHpFrac) * foeMax), maxHp: foeMax,
            element: enemyEl, down: foeHpFrac <= 1e-9,
            // só quem tem especial (o mega) mostra a barra de energia
            energy: enemy.foe.special && pronto ? (battle.foeEnergy[0] ?? 0) / ENERGY_TRIGGER : undefined,
            status: pronto ? battle.status.foes[0] : undefined,
          }]}
          action={pronto ? battle.action : null}
          hit={pronto ? battle.hits : []}
          charging={pronto && battle.charging}
          ring={pronto ? battle.ring : null}
          onRingGrade={battle.resolveRing}
          dodge={pronto ? battle.dodge : null}
          onDodge={battle.swipe}
          petDodge={pronto ? battle.petDodge : null}
          mechLabels={{
            strike: tx('Golpear', 'Strike'),
            dodgeLeft: tx('Esquivar para a esquerda', 'Dodge left'),
            dodgeRight: tx('Esquivar para a direita', 'Dodge right'),
          }}
          /* UM indicador só (pedido do dono, 11/10/2026, REGISTRO §36): "Camada N · luta k de 6". O "6" NÃO é o número de camadas (elas vão
             até a 999, sem fim de andares): é a escada de criaturas da camada (`LADDER_TIERS`, baby-i → mega). Copy §4: "camada/layer" é o
             termo canônico (§12). */
          title={hudLabel}
          fast={speed > 1}
          closeLabel={tx('Ir ao mapa (ele continua descendo sozinho)', 'Go to the map (he keeps going down on his own)')}
          closeIcon="map"
          onClose={exitToMap}
          onPauseChange={setPausado}
        >
          {/* A linha viva (`aria-live`) é só para o leitor de tela e só muda quando a CAMADA muda. O AVANÇO RÁPIDO 1×/3× mora no canto,
              ABAIXO da torcida (`belowMascot`, sem caixa); o Sair é o X da cena. Sem Pausar (§71). */}
          {!ended && phase !== 'away' && (
            <p data-dungeon-floor-live aria-live="polite" style={SR_ONLY}>
              {isPt ? `Camada ${floor}` : `Layer ${floor}`}
            </p>
          )}
          {phase === 'away' && awayReport && (
            <div role="status" style={PANEL} data-dungeon-away-report>
              <p style={phaseTitle}>{tx('Enquanto você esteve fora, a descida seguiu.', 'While you were away, the descent went on.')}</p>
              <DungeonSummary isPt={isPt} resumo={resumo} capBits={capBits} />
              <p className="sm2-num" style={phaseLine}>
                {isPt ? `Agora ele está na camada ${floor}.` : `He is on layer ${floor} now.`}
              </p>
              {awayReport.capped && (
                <p style={phaseLine} data-dungeon-away-capped>
                  {isPt ? `Contei até ${DUNGEON_AWAY_MAX_HOURS} h de descida por vez; o resto do tempo fica para a próxima.` : `I count up to ${DUNGEON_AWAY_MAX_HOURS} h of descent at a time; the rest waits for next time.`}
                </p>
              )}
              <div className="sm2-acoes">
                <button type="button" onClick={verDescida} data-dungeon-away-continue style={sm2Button('primary')}>
                  {tx('Ver a descida', 'Watch the descent')}
                </button>
                <button type="button" onClick={retirar} data-dungeon-retire style={sm2Button('outline')}>
                  {tx('Retirar da Fenda', 'Take him out of the Rift')}
                </button>
              </div>
            </div>
          )}
          {phase === 'enemy-down' && (
            <div role="status" style={PANEL}>
              {/* Copy §4 (§5.12, L3): vencer é PASSAR, não matar — nenhuma
                  criatura da Malha morre. ⚠️ EN nunca "{name} passed": é o
                  eufemismo de velório. O verbo canônico é "parar de insistir". */}
              <p style={phaseTitle}>
                {isPt
                  ? `${wildFoeLabel(enemy.stage, true)} parou de insistir aqui. O padrão dele reassenta noutro lugar.`
                  : `${wildFoeLabel(enemy.stage, false)} stopped holding here. The pattern settles somewhere else.`}
              </p>
              {/* "+N Bits" e, raramente, o coraçãozinho — o emoji da string virou
                  glifo `favorite` 20 FILL `primary-ink` + "+1 heart" (D-J9). */}
              <p style={phaseLine}>
                {/* D-71: a linha de recompensa com ícones (Bits + coração) é a `RewardLine`. */}
                {rewardBits > 0 || gotHeart
                  ? <RewardLine bits={rewardBits} hearts={gotHeart ? 1 : 0} language={isPt ? 'pt-BR' : 'en-US'} />
                  : <span className="sm2-num">{rewardMsg}</span>}
              </p>
            </div>
          )}
          {phase === 'floor-clear' && (
            <div role="status" style={PANEL}>
              <p style={phaseTitle}>{isPt ? `Camada ${floor} limpa.` : `Layer ${floor} cleared.`}</p>
              {/* Copy §4: dá sentido ao escalonamento de tier (`LADDER_TIERS`)
                  sem falar em dificuldade como mérito. */}
              <p style={phaseLine}>{tx('A próxima camada é mais antiga. A fauna também.', 'The next layer is older. So is what lives in it.')}</p>
              <p className="sm2-num" style={phaseLine}>{scoreLine}</p>
              {/* A cura é FATO em `muted`, não prêmio (D-J8). */}
              <p style={phaseLine}>{rewardMsg}{rewardMsg ? ' · ' : ''}<BitsAmount value={clearBonus(floor)} sign="+" /></p>
              {/* O MARCO (cada 5 camadas) SÓ aparece quando o 🌀 raro caiu (1%, 1/semana). Marco sem drop é silencioso. Copy §4, o nó (§7, L4): o nome `Glitchtama` FICA
                  (`EXCECOES` da régua). "Usar" é o verbo da mochila. Fato, nunca "você dominou a masmorra" (L12). */}
              {milestoneNow && (
                <div data-dungeon-milestone>
                  <p style={phaseLine}>{isPt ? `Marco: a camada ${DUNGEON_MILESTONE_FLOOR} ficou para trás. Da fenda ele trouxe algo raro.` : `Milestone: layer ${DUNGEON_MILESTONE_FLOOR} is behind you. From the rift he brought something rare.`}</p>
                  <p style={phaseLine}>
                    {tx('Um Glitchtama, com um dia inteiro preso dentro. Usar dá àquele dia o fechamento que ele não teve. Cai raramente, no máximo um por semana. (Arquivos)', 'A Glitchtama, with a whole day caught inside. Using it gives that day the closing it never had. It drops rarely, at most one a week. (Files)')}
                  </p>
                  <p style={phaseLine}>{tx('A próxima descida ficou mais difícil.', 'The next descent got harder.')}</p>
                </div>
              )}
            </div>
          )}
          {phase === 'ended' && (
            /* Fim de descida SEM vereditos: não é derrota nem cobrança, é o HP que acabou — e ele volta com o tempo.
               Copy §4 (L5, §7): perda só sobre o que foi apostado de propósito (a descida). Sem "descansar" (§5.12:
               vocabulário da criatura que acaba) — o verbo é RECUPERAR. Tela padrão: `ResultScreen` (Proposta D). */
            <RiftResultExtras extraCap={rift.riftBitsCap}>
            <ResultScreen
              playAgainIcon={lotIconName('exploracao', 'dungeon')} playAgainArt={lotIconArt('exploracao', 'dungeon')} dailyEvent="masmorra"
              language={language}
              outcome={resumo.recordTo > resumo.recordFrom ? 'record' : endReason === 'hp' ? 'tired' : 'calm'}
              gameName={tx('Fenda Sem Fim', 'Endless Rift')}
              title={tx('Descida encerrada', 'Descent over')}
              rootAttrs={{ 'data-dungeon-ended': endReason }}
              // Herói = camadas limpas NESTA descida, com UMA escada por camada estourando (até 10; acima disso 10 + "×N").
              hero={{ label: tx('Camadas limpas', 'Layers cleared'), value: resumo.layers, big: true, unit: { icon: STAIRS_ICON, count: resumo.layers } }}
              // "Mais fundo até hoje" aparece UMA vez, em destaque, logo abaixo do herói (saiu da lista de estatísticas).
              deepest={{ label: tx('Mais fundo até hoje', 'Deepest so far'), value: isPt ? `camada ${resumo.recordTo}` : `layer ${resumo.recordTo}` }}
              recordNote={tx('Novo recorde!', 'New record!')}
              stats={[
                { key: 'enemies', label: tx('Criaturas que pararam de insistir', 'Creatures that stopped holding'), value: resumo.enemies },
                ...(resumo.energy > 0 ? [{ key: 'energy', label: tx('Energia usada', 'Energy used'), value: resumo.energy, icon: ENERGY_ICON }] : []),
              ]}
              strip={[
                { key: 'score', label: tx('Placar', 'Score'), value: runScore },
                // Primeira descida (sem recorde anterior): a célula repetiria o próprio placar.
                ...(resumo.recordFrom > 0 ? [{ key: 'best', label: tx('Recorde', 'Best'), value: best, hideOnRecord: true }] : []),
              ]}
              ledger={[
                { key: 'bits', kind: 'bits', value: resumo.bits },
                { key: 'xp', kind: 'xp' as const, value: resumo.layers * XP_DUNGEON_FLOOR },
                // O "coração da mochila" é o ITEM de recuperar vida (a poção em forma de coração), com a arte do item.
                ...(resumo.hearts > 0 ? [{ key: 'hearts', kind: 'item' as const, itemKind: 'heart' as const, label: rewardItemLabel('heart', isPt), amount: resumo.hearts }] : []),
                ...(resumo.glitchtama > 0 ? [{ key: 'glitchtama', kind: 'item' as const, itemKind: 'glitchtama' as const, label: tx('Glitchtama (Arquivos)', 'Glitchtama (Files)'), amount: resumo.glitchtama }] : []),
                ...(resumo.fragments > 0 ? [{ key: 'fragments', kind: 'item' as const, itemKind: 'fragments' as const, label: rewardItemLabel('fragments', isPt), amount: resumo.fragments }] : []),
                ...essenceLedgerRows(resumo.essences),
              ]}
              emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
              petSrc={petSprite}
              opponentSrc={wildPlayer?.spriteUrl ?? enemy?.sprite}
              scene={scene.bg}
              notes={(
                <>
                  {endReason === 'energy' && (
                    <p style={phaseLine} data-dungeon-no-energy>
                      {tx('Volte mais tarde: a energia volta com o tempo, e mais depressa quando ele está bem alimentado.', 'Come back later: energy returns with time, and faster when he is well fed.')}
                    </p>
                  )}
                  {endReason === 'deep' && (
                    <p style={phaseLine} data-dungeon-deep>
                      {isPt
                        ? `Ele chegou à camada ${DUNGEON_MAX_LAYER}, o fundo da Fenda.`
                        : `He reached layer ${DUNGEON_MAX_LAYER}, the bottom of the Rift.`}
                    </p>
                  )}
                  {awayReport && (
                    <p style={phaseLine} data-dungeon-away-note>
                      {tx('Isto aconteceu enquanto você esteve fora; ele já voltou para casa.', 'This happened while you were away; he is back home now.')}
                    </p>
                  )}
                  {espera > 0 && (
                    <p style={phaseLine} data-dungeon-recovering>
                      {isPt ? `Recuperando… pode descer de novo em ${formatarEspera(espera, true)}.` : `Recovering… ready to go down again in ${formatarEspera(espera, false)}.`}
                    </p>
                  )}
                </>
              )}
              playAgainLabel={tx('Descer de novo', 'Go down again')}
              onPlayAgain={espera === 0 && temEnergia ? startRun : undefined}
              homeLabel={exitLabel}
              onHome={onExit}
            />
            </RiftResultExtras>
          )}
        </BattleStage>
        {/* O modalzinho de drop: a luta continua por trás (nada pausa), toque no véu/cartão fecha, a fila é de `dungeonDrops.ts`. */}
        {pocoesModal && gs && <DungeonPotionsModal owned={pocoesDoJogador(gs)} initial={gs.dungeonPotions ?? {}} language={language} onConfirm={confirmarPocoes} onClose={() => setPocoesModal(false)} />}
        {drops.length > 0 && <DropNotice group={drops[0]} isPt={isPt} speed={speed} onClose={closeDrop} />}
        {/* 💗 A queda: antes da derrota, "Usar Coraçãozinho". Esquerda = recusar (derrota normal), direita = confirmar (volta com 50% do HP). */}
        {reviveOffer && (
          <div ref={reviveDialogRef} role="dialog" aria-modal="true" data-revive-offer style={{ position: 'absolute', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.6)', padding: 16 }}>
            <div style={{ background: 'var(--sm2-surface, #14221f)', color: 'var(--sm2-ink, #fff)', borderRadius: 12, padding: 16, maxWidth: 320, width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>{tx('Seu Soulmon caiu', 'Your Soulmon went down')}</p>
              <p style={{ margin: 0 }}>
                {tx('Usar um Coraçãozinho para ele voltar com metade da vida e seguir a luta?', 'Use a Little heart to bring him back with half his HP and keep fighting?')}
              </p>
              <p style={{ margin: 0 }} data-revive-count>{isPt ? `Você tem: ${heartsOwned(gs?.foodInventory)}` : `You have: ${heartsOwned(gs?.foodInventory)}`}</p>
              <div className="sm2-acoes">
                <button type="button" data-revive-confirm onClick={aceitarRevive} style={sm2Button('primary')}>{tx('Usar Coraçãozinho', 'Use Little heart')}</button>
                <button type="button" data-revive-decline onClick={recusarRevive} style={sm2Button('outline')}>{tx('Não usar', "Don't use")}</button>
              </div>
            </div>
          </div>
        )}
      </TorcidaLayer>
    );
  }

  return (
    <GameRoot moldura={{ tela: 'fenda', title: tx('Fenda', 'Rift') }}>
      {portalToast && (
        <div role="status" data-rift-portal-toast onClick={() => setPortalToast(false)} style={{
          position: 'fixed', zIndex: 150, left: '50%', transform: 'translateX(-50%)', bottom: 'var(--sm-toast-bottom)', maxWidth: 'min(92vw, 420px)', minHeight: 44,
          padding: '10px 16px', boxSizing: 'border-box', cursor: 'pointer', background: 'rgba(15,42,41,.96)', color: '#E9F5F2', border: '2px solid var(--sm2-gold-fill)', borderRadius: 16,
          boxShadow: '0 6px 18px rgba(0,0,0,.45)', font: '500 14px/1.35 var(--sm2-font-text)', textAlign: 'center', display: 'flex', alignItems: 'center',
        }}>{riftMapCopy(isPt).portalUnlockedToast}</div>
      )}
      <GameHeader
        run={false}
        title={tx('Fenda Sem Fim', 'Endless Rift')}
        sub={tx('Descida automática', 'Automatic descent')}
        closeLabel={exitLabel}
        onClose={exitRun}
      />

      {/* O VISOR do lobby: a cena do andar em `cover` e só o pet, centrado. */}
      <GameVisor height={88} scene={scene.bg}>
        <VisorSprite
          src={petSprite}
          alt=""
          style={{ left: '50%', marginLeft: -64, bottom: 8, ...petScaleStyle(petScale) }}
          data-visor-pet
        />
      </GameVisor>

      {/* Lobby */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <StatTag label={tx('Mais fundo', 'Deepest')} value={recorde} />
        <StatTag label={tx('Neste mês', 'This month')} value={riftBest} />
        <StatTag label={tx('Energia', 'Energy')} value={gs ? `${energia}/${energiaMax}` : '—'} />
        {/* E1 (02/10/2026): o texto longo do lobby mora atrás do "?" — toque lê.
            I13: agora é o `InfoTip` padrão (antes era um "?" próprio). */}
        <InfoTip language={language} label={tx('Como funciona a descida', 'How the descent works')} align="right">
          <span data-dungeon-help-panel style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span>
                  {isPt
                    ? `A descida é automática: a cada ${ladderLen} lutas, uma camada (${DUNGEON_ENERGY_PER_LAYER} de energia, a da Home).`
                    : `The descent is automatic: every ${ladderLen} fights, a layer (${DUNGEON_ENERGY_PER_LAYER} energy, the Home energy).`}
                </span>
                <span>
                  {isPt
                    ? `O HP volta com o tempo e precisa de ${DUNGEON_MIN_HP_TO_ENTER_PCT}% para descer. Perder nunca custa seus corações.`
                    : `HP comes back over time and you need ${DUNGEON_MIN_HP_TO_ENTER_PCT}% to go down. Losing never costs your hearts.`}
                </span>
                <span>
                  {tx('Aqui o assentamento falhou e as camadas se empilharam. Ninguém mora numa fenda.', 'Here the settling failed and the layers piled up. Nobody lives in a rift.')}
                </span>
                <span>
                  {tx('Seu Soulmon luta e solta o especial sozinho (a energia passa de um inimigo para o outro). O botão do canto acelera a cena (1× ou 3×).', 'Your Soulmon fights and unleashes its special by itself (energy carries over between enemies). The corner button speeds up the scene (1× or 3×).')}
                </span>
                <span>
                  {tx('Pode sair da tela: a descida segue. Para chamá-lo de volta, use "Retirar da Fenda".', 'You can leave the screen: the descent goes on. To call him back, use "Take him out of the Rift".')}
                </span>
          </span>
        </InfoTip>
      </div>
      {/* Endless Rift (M6): o ranking MENSAL (faixa 3 em diante envia o melhor do mês; os Créditos do top 3 são pagos pelo servidor). */}
      {rankSaveId && <RankingPanel key={riftBest} game={RIFT_GAME_ID} period="monthly" saveId={rankSaveId} language={language} score={riftBest >= RIFT_RANKING_FROM ? riftBest : null} />}
      {/* Fase 3 do Oráculo: o OFÍCIO da ficha e o jeito dele na fenda —
          uma palavra nomeada e uma frase de mundo sobre a criatura; o
          número fica dentro da run. Sem profissão, nada aqui. */}
      {profissaoRotulo && profissaoFrase && (
        <p style={phaseLine} data-profissao={profissao}>
          {isPt ? `Ofício ${profissaoRotulo} — ${profissaoFrase}` : `${profissaoRotulo} craft — ${profissaoFrase}`}
        </p>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        {/* Antes de descer, o que a descida vai custar e até onde ela vai (REGISTRO §31): fatos, sem cobrança. */}
        {gs && (
          <p style={phaseLine} data-dungeon-plan className="sm2-num">
            {isPt
              ? `Começa na camada ${inicio} · dá para ${layersAffordable(energia)} agora · hoje: ${camadasHoje} ${camadasHoje === 1 ? 'andar' : 'andares'}`
              : `Starts at layer ${inicio} · enough for ${layersAffordable(energia)} now · today: ${camadasHoje} ${camadasHoje === 1 ? 'floor' : 'floors'}`}
          </p>
        )}
        {gs && (
          <RewardPreview mode="before" language={isPt ? 'pt-BR' : 'en-US'} items={[
            { kind: 'bits', max: remainingMinigameBits(gs, playerDayKey(new Date(), gs.playerDayTz), rift.riftBitsCap) },
            { kind: 'xp', max: XP_DUNGEON_FLOOR * 5 + XP_DUNGEON_RUN },
            { kind: 'item', item: 'heart' },
          ]} />
        )}
        <button type="button" onClick={startRun} disabled={espera > 0 || !temEnergia} style={{ ...sm2Button('primary', espera > 0 || !temEnergia), width: '100%', maxWidth: 320 }}>
          {/* Copy §4: fenda se DESCE; não se "entra" nem se "inicia run". */}
          {tx('Descer', 'Go down')}
          <EnergyCost amount={DUNGEON_ENERGY_PER_LAYER} />
        </button>
        {/* Abaixo do piso: recuperação, não punição — sem culpa, sem coração, sem Bits. Verbo RECUPERAR (a bíblia veta "descansar" sobre a criatura). */}
        {espera > 0 && (
          <p style={phaseLine} role="status" data-dungeon-recovering>
            {isPt ? `Recuperando… pode descer de novo em ${formatarEspera(espera, true)}.` : `Recovering… ready to go down again in ${formatarEspera(espera, false)}.`}
          </p>
        )}
        {/* Sem energia: um convite, nunca cobrança. A energia volta com o tempo e a fome decide a velocidade (comida enche a fome). */}
        {!temEnergia && (
          <p style={phaseLine} role="status" data-dungeon-no-energy>
            {tx('Sem energia por agora. Ela volta com o tempo, mais depressa com ele bem alimentado: conclua algo do seu dia, dê a comida a ele e volte.', 'No energy for now. It returns with time, faster when he is well fed: finish something from your day, feed him, and come back.')}
          </p>
        )}
      </div>
    </GameRoot>
  );
}

/** O RESUMO da descida (REGISTRO §31): o que ela rendeu, em linhas de fato — sem placar de cobrança. */
function DungeonSummary({ isPt, resumo, capBits, statsOnly = false }: {
  isPt: boolean; capBits: boolean;
  /** Só as linhas de estatística (camadas, criaturas, recorde, energia): Bits e itens vão para o livro da `ResultScreen`. */
  statsOnly?: boolean;
  resumo: { layers: number; enemies: number; bits: number; hearts: number; glitchtama: number; fragments: number; energy: number; recordFrom: number; recordTo: number };
}) {
  const linhas: Array<{ k: string; n: ReactNode }> = [
    { k: 'layers', n: isPt ? `Camadas limpas: ${resumo.layers}` : `Layers cleared: ${resumo.layers}` },
    { k: 'enemies', n: isPt ? `Criaturas que pararam de insistir: ${resumo.enemies}` : `Creatures that stopped holding: ${resumo.enemies}` },
    // D-62/D-80: o valor em Bits é o `BitsAmount` (moeda + número); o rótulo "Bits" fica só para leitor de tela.
    { k: 'bits', n: <><BitsAmount value={resumo.bits} />{capBits ? tx(' (o teto diário de Bits já foi atingido)', ' (the daily Bits cap was already reached)') : ''}</> },
  ].filter(l => !statsOnly || l.k !== 'bits');
  const add = (k: string, n: string) => linhas.push({ k, n });
  if (!statsOnly && resumo.hearts > 0) linhas.push({ k: 'hearts', n: <><RewardLine hearts={resumo.hearts} language={isPt ? 'pt-BR' : 'en-US'} size={16} />{tx(' (Arquivos)', ' (Files)')}</> });
  if (!statsOnly && resumo.glitchtama > 0) add('glitchtama', isPt ? `Glitchtama: +${resumo.glitchtama} (Arquivos)` : `Glitchtama: +${resumo.glitchtama} (Files)`);
  if (!statsOnly && resumo.fragments > 0) add('fragments', isPt ? `Fragmentos do Soulsmith: +${resumo.fragments}` : `Soulsmith fragments: +${resumo.fragments}`);
  if (resumo.recordTo > resumo.recordFrom) add('record', isPt ? `Mais fundo até hoje: camada ${resumo.recordTo}` : `Deepest so far: layer ${resumo.recordTo}`);
  if (resumo.energy > 0) add('energy', isPt ? `Energia usada: ${resumo.energy}` : `Energy used: ${resumo.energy}`);
  return (
    <ul data-dungeon-summary aria-label={tx('Resumo da descida', 'Descent summary')} style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {linhas.map(l => <li key={l.k} className="sm2-num" style={phaseLine}>{l.n}</li>)}
    </ul>
  );
}
