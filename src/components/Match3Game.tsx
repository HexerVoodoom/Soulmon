import { EstagioIcone } from './ui/EstagioIcone';
import { ATTR_LABEL } from '../types/attributes';
import { typeOfStage } from '../utils/typeAdvantage';
import type { BranchType } from '../types/attributes';
import { RankingPanel } from './RankingPanel';
import { BotaoEspecial } from './ui/BotaoEspecial';
import { ResultScreen } from './games/ResultScreen';
import { essenceLedgerRows } from '../utils/resultEssences';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import { getOpponents } from '../utils/community';
import { opponentSprite } from '../utils/opponentArt';
import { Match3Escolha } from './play/Match3Escolha';
import type { M3Choice } from '../utils/match3Escolha';
import { useTalent } from '../contexts/useTalentBonus';
import { pickPvpOpponent, mixedElementsForSeed, pvpElementName, pvpRewards, simulatedFoe, tileElementName, type PvpFoe } from '../utils/match3Pvp';
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { EarningGameProps } from './mente/types';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { GameRoot, GameHeader, HpBars, StatTag, phaseTitle, phaseLine, gameExitConfirm } from './games/GameKit';
import { BitsAmount } from './ui/BitsAmount';
import { Icon } from './ui/Icon';
import { bitsStyle } from '../utils/currencies';
import { usePrefersReducedMotion } from './ui/Viewport';
import { SpriteFx } from './ui/SpriteFx';
import { SCENE_BG } from '../utils/fxPackArt';
import { elementIcon } from '../utils/elementIconArt';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readNumber, writeLocal } from '../utils/safeStorage';
import {
  M3_COLS, M3_ROWS, M3_TILE_ELEMENTS, M3_PVP_ELEMENTS, M3_TILE_NAMES, M3_POINTS_PER_BIT, M3_MAX_BITS,
  hasMoves, match3Bits, newRound, shuffleBoard, trySwap, type Board, type BoardRules, type Pos, type Rng, type Step, type Tile,
} from '../utils/match3';
import {
  BOSS_CLOCK_MS, bossBoardRules, bossRuleInfo, bossTurn, bossTurnOpts, clockTick, drawBossRules, isBossMatch, newBossCombat, newBossTrack, passTurn, petrify, tideKind,
  type BossRuleId, type BossTrack,
} from '../utils/match3Boss';
import {
  M3C_DEFEAT_BONUS, M3C_MAX_STREAK, M3_HINTS_PER_GAME, M3_HINT_PRICE_BITS, applyEnemySteps, applyPlayerSteps, mirarInimigo, m3BoardAdvantage, chooseMove, combatScore, hintAction, newCombat, newPvpCombat, playTurn, type M3Combat, type M3Element, type M3Exchange,
} from '../utils/match3Combat';
import { tocarAlvo } from '../utils/combate/alvo';
import { useMiraFlash } from './games/useMiraFlash';
import { mulberry32 } from '../utils/combate/rng';
import { FX_AURA_MS, FX_BURST_MS, FX_NUM_MS, FX_ORB_PX, FX_ORB_PX_BIG, FX_TRAVEL_MS, planFx, powerShots, type FxSlot, type PowerShot } from '../utils/match3Powers';
import { fxFrame } from '../utils/combatFx';
import { fxMirror } from '../utils/fxFacing';
import { OWN_LINE_SPRITES, getSpriteForStage } from '../utils/sprites';
import { rosterEntryOfKey, tipoDoInimigo } from '../utils/enemyRoster';
import { dexIdsOfFoe } from '../utils/elementDex';
import { essenceDropsOfFoe, essenceOnePerDefeated, type EssenceDrop } from '../utils/essences';
import { ElementAdvantageBadge } from './games/ElementAdvantageBadge';
import { rosterSpriteOf } from '../utils/novosSoulmon';
import { wildFoeLabel } from '../utils/wildFoeLabel';
import { useStrayPlayerEncounters } from '../utils/strayPlayerEncounter';
import { petScaleStyle } from '../utils/spriteScale';
import { BossSplash } from './games/BossSplash';
import { BOSS_SHARD_ART } from '../utils/itemArt';
import { fusionBossMonster, bossBattleTitleArt, resultOpponentSrc } from '../utils/bossSplash';
import { entrarNaSuperficie } from '../utils/musica';
import { tx } from '../utils/i18n';
import { SpecialAnnounce, SpecialCutscene } from './games/BattleStage';
import { specialLabel } from '../utils/combatFx';
import { combatGlowPair } from '../utils/combatArt';
import { playImpactoEspecial, playM3Dica, playM3Embaralhar, playM3Selecionar, playM3Trocar, playM3TrocaInvalida, playSpecial, playTempoAcabando, prepararSonsDoJogo } from '../utils/sounds';
import { M3_EXTRA_TURN_MS, Match3ExtraTurn } from './Match3ExtraTurn';
import { somDoCair, somDoLimpar, tocarPasso, tocarTurnoExtra } from '../utils/match3Sons';
import { prepararSfxCombate } from '../utils/sfxCombateCarga';
import { prepararSonsInterface } from '../utils/sonsInterfaceCarga';
import { finalBlow, M3_SPECIAL_BANNER_MS, M3_SPECIAL_PAUSE_MS } from '../utils/match3Special';
/* Rodada 4 (N2): o porte reduzido por estágio vale só na Home e nos combates; no minigame o bicho tem o tamanho cheio. */
const PET_SCALE_MINIGAME = 1;

/**
 * ELEMENTAL FUSION — o jogo de combinar peças do Salão de Jogos (pedido do dono, 11/10/2026, REGISTRO §36), agora um COMBATE (18/10/2026, D-03…D-07):
 * combinar peças de um elemento é um golpe daquele elemento no inimigo ATIVO; são 3 Soulmon inimigos em fila (um time só), e depois de
 * cada jogada VÁLIDA o inimigo ativo responde. Regras e conta em `utils/match3.ts` (tabuleiro) e `utils/match3Combat.ts` (combate) — puros,
 * com semente; aqui só a TELA: tocar/arrastar para trocar, a cascata animada passo a passo, a arena (você à esquerda, os 3 à direita), o teclado.
 *
 * Peças: os ícones de ELEMENTO que já existem no repo (`utils/elementIconArt`); sprites: os de `getSpriteForStage` e das linhas da masmorra —
 * nada de arte nova. Nasce MUDO (R-NOVA). A rodada acaba quando um lado cai (o limite de 20 movimentos saiu); perder não custa nada.
 * Os Bits saem UMA vez, no fim, do PLACAR do combate (`combatScore`) pelo funil único do `App` (`onEarnPoints` → teto diário de minijogo).
 * Tela quase cheia (D-02): `GameRoot full` tira a faixa vazia da nav; a arena cresce para ocupar tudo o que o tabuleiro não usa.
 *
 * Acessível: tabuleiro `role="grid"` com foco rotativo (setas movem, Enter/Espaço seleciona e troca), nome acessível por peça
 * ("Fogo, linha 2, coluna 3"), avisos em `aria-live`, alvos ≥ 44 px na largura de um celular comum, formas distintas (ícones de
 * elemento: a cor nunca é a única pista; o inimigo ativo leva borda E o marcador ▸). Movimento reduzido: sem deslize, tremida nem queda.
 */

const SWIPE_PX = 22;
const T_SWAP = 170;
/** Pausa entre o fim da cascata e o carimbo "Extra Turn" (aviso + som): deixa o som épico da combinação assentar. */
const M3_EXTRA_DELAY_MS = 400;
const T_ENEMY_SELECT = 320;
const T_ENEMY_DELAY = 1000;
const T_TURN_BANNER = 1500;
/** Pausa entre o fim da ação (jogador ou inimigo) e o banner "<nome> turn". Com movimento reduzido não há banner (ver showTurnBanner), então o atraso não se aplica. */
export const TURN_BANNER_DELAY_MS = 900;
const T_ENEMY_PRE_AURA = 450;
const T_CLEAR = 280;
const T_FALL = 240;
const HINT_MS = 2600;
const CONFIRM_MS = 3000;
/** A arte do inimigo 1→4 sobe de estágio (o modo desafio usa só os 3 primeiros): o último do time é o mais imponente. */
const ENEMY_STAGES = ['rookie', 'champion', 'champion', 'ultimate'] as const;
const ENEMY_SPRITE = 64;
/** Largura máxima da casa de cada inimigo do time (4 em fila); em tela estreita as casas dividem a linha por igual. */
const ENEMY_CELL_MAX = 84;
/** BOSS: o sprite do boss é maior que o de um inimigo comum. */
const BOSS_SPRITE_SCALE = 1.5;
/** D-102: os tempos do poder (aura → viagem → burst → número) estão em `utils/match3Powers.ts`; aqui só o tamanho da aura (como a do especial do `BattleStage`: 1,3× o sprite). */
const AURA_SCALE = 1.3;
const CAN_ANIMATE = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
const PLAYER_SPRITE = 88;
/** Abaixo desta altura de janela (px) a arena do Elemental Fusion compacta (QA L11-15; subiu de 700 para 800 no L06-09: em 411×766 a Dica ficava na dobra). */
const COMPACT_BELOW_H = 800;
const PLAYER_SPRITE_COMPACT = 56;
const ENEMY_SPRITE_COMPACT = 44;

const key = (p: Pos) => p.r * M3_COLS + p.c;
const same = (a: Pos | null, b: Pos | null) => !!a && !!b && a.r === b.r && a.c === b.c;
const adjacent = (a: Pos, b: Pos) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
const elementName = (el: M3Element, isPt: boolean, pvp = false): string => {
  if (pvp) return pvpElementName(el, isPt); // D-141: Eletricidade aparece como Lightning no PVP
  const n = M3_TILE_NAMES[M3_TILE_ELEMENTS.indexOf(el as (typeof M3_TILE_ELEMENTS)[number])];
  return n ? (isPt ? n.pt : n.en) : tileElementName(el, isPt);
};
/** Ícone do elemento do Soulmon (jogador e oponente): maior que os 18/14 px de antes (pedido do dono, 26/10/2026). */
const EL_ICON_PLAYER = 32;
const EL_ICON_ENEMY = 26;
const LINES = Object.keys(OWN_LINE_SPRITES);

export interface Match3Props extends EarningGameProps {
  /** Modo já escolhido na pergunta do Pipo (`MinigameModeGate`, 30/10/2026): 'pve' = AVENTURA (o nome interno ficou; REGISTRO §473) ou 'pvp'; pula o seletor de dentro. */
  /** Sessão de diversão: 'De novo' conta uma rodada (também no PvP). `false` = sem energia. */
  onReplayRound?: () => boolean;
  initialMode?: 'pve' | 'pvp';
  /** §488: a opção escolhida na lista de 3 do Salão (`Match3Escolha`). Com ela a partida é a da escolha e o "De novo" volta à lista. */
  initialChoice?: M3Choice;
  /** Semente da rodada (testes). Sem ela, sorteada ao abrir/reabrir. */
  seed?: number;
  /** D-85: saldo de Bits e a via de gasto do app (`play.onSpendBits`, devolve `false` se não cobrou). Sem elas, não dá para comprar dica. */
  bits?: number;
  onSpendBits?: (n: number) => boolean;
  /** Nome do Soulmon do jogador (para o banner de turno). */
  petName?: string;
  /** Elemento do Soulmon do jogador (id do Oráculo); só é mostrado, não muda a regra. */
  petElement?: string;
  /** §232: a base nº 1 do Soulmon combinado; é ela que mede a vantagem. */
  petBase?: string;
  /** M10: level do jogador. Com ele, os inimigos vêm do roster (`enemyRoster.ts`, estágio limitado pelo level). Sem ele, linhas próprias. */
  playerLevel?: number;
  /** M10: inimigo do roster que entrou em cena (bestiário). */
  onEnemySeen?: (rosterKey: string) => void;
  /** Dex de elementos (27/10/2026): ao VENCER, os elementos dos inimigos identificados (roster) do time. Derrota não libera nada. */
  onElementsDefeated?: (ids: readonly string[], drops?: readonly EssenceDrop[]) => void;
  /** Onboarding (cena 4): avisa cada troca válida, com a pontuação que ela rendeu (0 = trocou sem formar linha). Só observa. */
  onMove?: (info: { scored: boolean; score: number }) => void;
  /** BOSS (03/11/2026): venceu um boss → +1 Fragmento de Boss no save (`utils/bossShards.ts`). */
  onBossShard?: () => void;
  /** PVP (§473): a Honra da partida (3 na vitória, 1 na derrota; `pvpRewards`), pelo mesmo caminho da Honra do Torneio. Boss e Aventura nunca chamam. */
  onEarnHonor?: (amount: number) => void;
  /** BOSS só nasce quando o jogador tocou em jogar e ESCOLHEU Aventura ou PVP (a entrada decide); sem isso (tutorial, Masmorra) nunca. */
  bossAllowed?: boolean;
}

/** BOSS da partida (`utils/match3Boss.ts`): a semente e as 3 regras sorteadas. `null` = partida comum. */
interface BossRound { seed: number; rules: BossRuleId[] }
const bossFor = (sd: number, challenge: unknown, allowed: boolean, bonus: number): BossRound | null => (allowed && !challenge && isBossMatch(sd, bonus) ? { seed: sd, rules: drawBossRules(sd) } : null);

function freshSeed(): number { return Math.floor(Math.random() * 2 ** 31); }

/** O combate de uma rodada a partir da semente (o rng do tabuleiro NÃO é tocado: os dois têm fluxo próprio). */
function combatFor(sd: number, playerLine: string | undefined, level?: number, pvp?: PvpFoe, petElement?: string, boss?: BossRound | null, challenge?: unknown, adventureElement?: string, tipo?: BranchType | null): { combat: M3Combat; rng: Rng; elements: readonly string[] } {
  const r = combatForBase(sd, playerLine, level, pvp, petElement, boss, challenge, adventureElement);
  // D-110: tipo do jogador e semente do tipo dos inimigos só nos modos PvE (Aventura/desafio); PvP e boss ficam como estão.
  return !pvp && !boss ? { ...r, combat: { ...r.combat, tipoSeed: sd, ...(tipo ? { playerTipo: tipo } : {}) } } : r;
}
function combatForBase(sd: number, playerLine: string | undefined, level?: number, pvp?: PvpFoe, petElement?: string, boss?: BossRound | null, challenge?: unknown, adventureElement?: string): { combat: M3Combat; rng: Rng; elements: readonly string[] } {
  // BOSS: UM inimigo com o HP do jogador, os 6 elementos fixos (vale na Aventura e no PvP).
  if (boss) return { combat: newBossCombat(mulberry32(sd + 99), undefined, petElement), rng: mulberry32(sd ^ 0x5eed), elements: M3_TILE_ELEMENTS };
  // PVP (§473): os 6 elementos básicos FIXOS e UM inimigo com o HP do jogador.
  if (pvp) return { combat: newPvpCombat(mulberry32(sd + 99), M3_PVP_ELEMENTS, pvp.roster, petElement, pvp.element), rng: mulberry32(sd ^ 0x5eed), elements: M3_PVP_ELEMENTS };
  // Modo desafio do Calabouço: INTACTO (6 fixos, time de 3).
  if (challenge) return { combat: newCombat(mulberry32(sd + 99), LINES, playerLine, level, petElement), rng: mulberry32(sd ^ 0x5eed), elements: M3_TILE_ELEMENTS };
  // AVENTURA (§473): 6 elementos sorteados do pool inteiro (semente por partida) e o time de 4; §488: com a escolha, o time é do elemento escolhido.
  const elements = mixedElementsForSeed(sd);
  return { combat: newCombat(mulberry32(sd + 99), LINES, playerLine, level, petElement, { elements, ...(adventureElement ? { element: adventureElement } : {}) }), rng: mulberry32(sd ^ 0x5eed), elements };
}

/** M10: arte e nome de um inimigo do roster (`enemyRoster.ts`), ou `undefined` (combate sem level: linhas próprias, como antes). */
function rosterOf(e: { roster?: string } | undefined): { src: string; name: string } | undefined {
  const entry = rosterEntryOfKey(e?.roster);
  const src = entry ? rosterSpriteOf(entry) : undefined;
  return entry && src ? { src, name: entry.name } : undefined;
}

function Match3Round({ pvp: pvpProp, adventureElement, onReplayRound, language, evolutionStage, demoCharacterId, onEarnPoints, onExit, seed, bits = 0, onSpendBits, petName, petElement, petBase, playerLevel, onEnemySeen, onElementsDefeated, onMove, rankSaveId, challenge, onNewOpponent, onBossShard, onEarnHonor, bossAllowed = false }: Match3Props & { pvp?: PvpFoe; adventureElement?: string; onNewOpponent?: () => void }) {
  const isPt = language === 'pt-BR';
  const bossBonus = useTalent('bossChance');
  const first = useMemo(() => {
    const sd = seed ?? freshSeed();
    const boss = bossFor(sd, challenge, bossAllowed, bossBonus);
    return { sd, boss, round: newRound(sd), battle: combatFor(sd, demoCharacterId, playerLevel, pvpProp, petBase ?? petElement, boss, challenge, adventureElement, typeOfStage(evolutionStage)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, demoCharacterId, playerLevel, pvpProp]);
  const [boss, setBoss] = useState<BossRound | null>(first.boss);
  /** Essências da rodada (as mesmas creditadas por `onElementsDefeated`): entram no livro "Ganhou". */
  const [essenciasRodada, setEssenciasRodada] = useState<EssenceDrop[]>([]);
  const bossRef = useRef(boss);
  bossRef.current = boss;
  // no BOSS a partida é contra o boss, mesmo vindo do PvP: a tela não mostra o oponente
  const pvp = boss ? undefined : pvpProp;
  const bossShardRef = useRef(onBossShard);
  bossShardRef.current = onBossShard;
  const honorRef = useRef(onEarnHonor);
  honorRef.current = onEarnHonor;
  const [honorEarned, setHonorEarned] = useState(0);
  const bossTrackRef = useRef<BossTrack>(newBossTrack());
  const [bossIntro, setBossIntro] = useState(!!first.boss);
  const bossIntroRef = useRef(bossIntro);
  bossIntroRef.current = bossIntro;
  const bossMonster = useMemo(() => (boss ? fusionBossMonster(boss.seed, language === 'pt-BR') : null), [boss, language]);
  // música de chefe (superfície própria; hoje a faixa de combate, a `chefe-adrenalina` do dono é pendente)
  useEffect(() => (boss ? entrarNaSuperficie('chefe-minigame') : undefined), [boss]);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [clock, setClock] = useState(BOSS_CLOCK_MS);
  const boardRules: BoardRules = useMemo(() => (boss ? bossBoardRules(boss.rules) : {}), [boss]);
  const boardRulesRef = useRef(boardRules);
  boardRulesRef.current = boardRules;
  const pvpRef = useRef(pvp);
  pvpRef.current = pvp;
  const challengeRef = useRef(challenge);
  challengeRef.current = challenge;
  const elementsDefeatedRef = useRef(onElementsDefeated);
  elementsDefeatedRef.current = onElementsDefeated;
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const [elements, setElements] = useState<readonly string[]>(first.battle.elements);
  const [board, setBoard] = useState<Board>(first.round.board);
  const boardRef = useRef(first.round.board);
  const rngRef = useRef<Rng>(first.round.rng);
  const [combat, setCombat] = useState<M3Combat>(first.battle.combat);
  const combatRef = useRef<M3Combat>(first.battle.combat);
  /** ALVO POR TOQUE (03/11/2026, dono): o inimigo escolhido (`null` = o ativo, regra de sempre); vale a partir da PRÓXIMA jogada. */
  const [alvo, setAlvo] = useState<number | null>(null);
  const alvoRef = useRef<number | null>(null);
  const [miraFlash, flashMira] = useMiraFlash();
  const mirar = useCallback((i: number) => {
    const next = tocarAlvo(combatRef.current.enemies.map(e => e.hp), alvoRef.current, i);
    alvoRef.current = next;
    setAlvo(next);
    if (next === i) flashMira(i); // marcador só por 1 s após o toque
  }, [flashMira]);
  // M10: os 3 inimigos do roster entram em cena juntos → bestiário (idempotente no App).
  useEffect(() => {
    if (!onEnemySeen || pvp || boss) return;
    for (const e of combat.enemies) if (e.roster) onEnemySeen(e.roster);
  }, [combat.enemies, onEnemySeen]);
  // §213: desgarrado de JOGADOR por cima de um inimigo da Fenda (só arte/rótulo; nunca no PvP). Raro, determinístico pela semente.
  const wildPlayers = useStrayPlayerEncounters(combat.enemies.map((_, i) => (pvp || boss ? null : `m3|${first.sd}|${i}`)));
  const enemyRngRef = useRef<Rng>(first.battle.rng);
  const [sel, setSelState] = useState<Pos | null>(null);
  const selRef = useRef<Pos | null>(null);
  const setSel = useCallback((p: Pos | null) => { selRef.current = p; setSelState(p); }, []);
  const [cursor, setCursor] = useState<Pos>({ r: 0, c: 0 });
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [clearing, setClearing] = useState<ReadonlySet<number>>(new Set());
  const [fresh, setFresh] = useState<{ id: number; cells: ReadonlySet<number> }>({ id: 0, cells: new Set() });
  const [shake] = useState<{ id: number; cells: ReadonlySet<number> }>({ id: 0, cells: new Set() });
  const [chain, setChain] = useState(0);
  const [note, setNote] = useState('');
  const [over, setOver] = useState(false);
  const [earned, setEarned] = useState(0);
  const [best, setBest] = useState(() => readNumber(STORAGE_KEYS.MATCH3_BEST, 0));
  const [newBest, setNewBest] = useState(false);
  const [hadBest, setHadBest] = useState(false);
  const [hint, setHint] = useState<{ a: Pos; b: Pos } | null>(null);
  const [enemyPick, setEnemyPick] = useState<{ a: Pos; b: Pos } | null>(null);
  const [turnBanner, setTurnBanner] = useState<{ text: string; by: 'player' | 'enemy' } | null>(null);
  const [enemyAura, setEnemyAura] = useState<{ element: M3Element; activeIndex: number } | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hintsLeft, setHintsLeft] = useState(M3_HINTS_PER_GAME);
  const [confirmBuy, setConfirmBuy] = useState(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [extraFlash, setExtraFlash] = useState(0);
  const [enemyExtra, setEnemyExtra] = useState(0); // a vez extra do INIMIGO: o mesmo letreiro, com contorno vermelho e "ENEMY"
  const [fx, setFx] = useState<Fx[]>([]);
  const fxId = useRef(0);
  /** O especial do Soulmon no golpe final (só apresentação): a cena montada e o contador do impacto (clarão + tremor). */
  const [scene, setScene] = useState<{ id: number; element: string } | null>(null);
  const sceneId = useRef(0);
  const [impacto, setImpacto] = useState(0);
  /** D-102: quando cada uma das 2 pistas de poder fica livre e onde começou a janela de 2,5 s do lado da jogada (ms de `Date.now()`). */
  const fxLanes = useRef<number[]>([0, 0]);
  const fxWindow = useRef(0);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const streakRef = useRef(1);

  // o som e a fonte da faixa do especial já prontos no 1º golpe final (como no `BattleStage`)
  useEffect(() => { prepararSonsDoJogo('match3'); void prepararSfxCombate(); void prepararSonsInterface(['playSpecial']); void document.fonts?.load?.("italic 900 32px Kanit"); }, []);

  const alive = useRef(true);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const overRef = useRef(false);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const swipe = useRef<{ x: number; y: number; pos: Pos } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    alive.current = true;
    const t = timers.current;
    return () => { alive.current = false; t.forEach(clearTimeout); t.clear(); if (hintTimer.current) clearTimeout(hintTimer.current); if (confirmTimer.current) clearTimeout(confirmTimer.current); };
  }, []);

  /** Espera `ms` (0 em movimento reduzido); some se a tela saiu. */
  const wait = useCallback((ms: number) => new Promise<void>(resolve => {
    const id = setTimeout(() => { timers.current.delete(id); resolve(); }, reducedRef.current ? 0 : ms);
    timers.current.add(id);
  }), []);

  // Fecha a rodada UMA vez e paga UMA vez (fora de updater — footgun 6). O pagamento sai SÓ do placar do combate.
  const finish = useCallback(() => {
    if (overRef.current) return;
    overRef.current = true;
    const aventura = !pvpRef.current && !bossRef.current;
    if (elementsDefeatedRef.current && aventura) {
      // D-90: aventura paga 1 essência por inimigo derrotado, mesmo sem vencer todos.
      const caidos = combatRef.current.enemies.filter(e => e.hp <= 0);
      const drops = essenceOnePerDefeated(caidos, e => { const r = rosterEntryOfKey(e.roster); return essenceDropsOfFoe(r, r?.stage); });
      if (drops.length > 0) {
        elementsDefeatedRef.current(caidos.flatMap(e => dexIdsOfFoe(rosterEntryOfKey(e.roster))), drops);
        setEssenciasRodada(drops);
      }
    } else if (combatRef.current.outcome === 'win' && elementsDefeatedRef.current) {
      const ids = combatRef.current.enemies.flatMap(e => dexIdsOfFoe(rosterEntryOfKey(e.roster)));
      if (ids.length > 0) {
        const drops = combatRef.current.enemies.flatMap(e => { const r = rosterEntryOfKey(e.roster); return essenceDropsOfFoe(r, r?.stage); });
        elementsDefeatedRef.current(ids, drops);
        setEssenciasRodada(drops);
      }
    }
    if (challengeRef.current) { challengeRef.current.onResult(combatRef.current.outcome === 'win'); return; }
    // BOSS: sem Bits, sem recorde nem ranking; vencer = +1 Fragmento de Boss
    if (bossRef.current) {
      setEarned(0);
      setOver(true);
      if (combatRef.current.outcome === 'win') bossShardRef.current?.();
      return;
    }
    const final = combatScore(combatRef.current);
    // PVP (§473): Bits e Honra da Arena/Torneio (`pvpRewards`), não mais o placar; os Bits seguem pelo funil único (tetos do dia). Sem recorde pessoal.
    if (pvpRef.current) {
      const r = pvpRewards(combatRef.current.outcome === 'win');
      setEarned(r.bits > 0 ? (onEarnPoints(r.bits) ?? r.bits) : 0);
      if (r.honor > 0) { setHonorEarned(r.honor); honorRef.current?.(r.honor); }
      setOver(true);
      return;
    }
    const bits = match3Bits(final);
    // O que a tela mostra é o que entrou (teto diário): o funil devolve o creditado.
    setEarned(bits > 0 ? (onEarnPoints(bits) ?? bits) : 0);
    const prevBest = readNumber(STORAGE_KEYS.MATCH3_BEST, 0);
    setHadBest(prevBest > 0);
    if (final > prevBest) { writeLocal(STORAGE_KEYS.MATCH3_BEST, String(final)); setBest(final); setNewBest(prevBest > 0); }
    setOver(true);
  }, [onEarnPoints]);

  const say = useCallback((pt: string, en: string) => setNote(isPt ? pt : en), [isPt]);

  /** O que cai: as colunas dos que sumiram, de cima até a linha mais baixa que sumiu (peça nova ou que desceu). */
  const dropCells = (st: Step): Set<number> => {
    const out = new Set<number>();
    const low = new Map<number, number>();
    for (const p of st.cleared) low.set(p.c, Math.max(low.get(p.c) ?? -1, p.r));
    low.forEach((r, c) => { for (let i = 0; i <= r; i++) out.add(i * M3_COLS + c); });
    return out;
  };

  /** O aviso do turno: os golpes do jogador (por elemento) e a resposta do inimigo. Descreve; não julga. */
  const turnNote = useCallback((from: number, c: M3Combat): string => {
    const novos = c.log.slice(from);
    const golpes = novos.filter(e => e.by === 'player').map(e => `${elementName(e.element, isPt, !!pvp)} ${e.dmg}`);
    const resp = novos.filter(e => e.by === 'enemy');
    const a = golpes.length > 0 ? (isPt ? `Seu golpe: ${golpes.join(' · ')}.` : `Your strike: ${golpes.join(' · ')}.`) : tx('Sem golpe desta vez.', 'No strike this time.');
    const b = resp.length > 0 ? (isPt ? ` Resposta: ${resp.reduce((t, e) => t + e.dmg, 0)}.` : ` Reply: ${resp.reduce((t, e) => t + e.dmg, 0)}.`) : '';
    return a + b;
  }, [isPt]);

  const clearHint = useCallback(() => {
    if (hintTimer.current) clearTimeout(hintTimer.current);
    setHint(null);
  }, []);

  /** D-102: abre a janela de efeitos de um lado da jogada (jogador ou inimigo): o teto de 2,5 s e as 2 pistas contam daqui. */
  const openFxWindow = useCallback(() => { fxWindow.current = Date.now(); }, []);

  /**
   * D-100/D-102: solta os poderes de um passo — aura no atacante, depois o poder (da célula do combo ao alvo) e o burst no alvo, com o dano
   * que a conta já aplicou. Só mede, agenda e guarda; a animação é da `PowerFx`. A LÓGICA NÃO ESPERA por isto: os passos seguem no ritmo de
   * sempre (limpar 280 ms + cair 240 ms) e o HP já está no valor final quando o poder chega (a animação é decorativa e dura até 2,5 s).
   */
  const launch = useCallback((shots: readonly PowerShot[]) => {
    const field = fieldRef.current;
    if (!field || shots.length === 0) return;
    const fr = field.getBoundingClientRect();
    const mid = (el: Element | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left - fr.left + r.width / 2, y: r.top - fr.top + r.height / 2, w: r.width };
    };
    const now = Date.now();
    const plan = reducedRef.current
      ? { slots: shots.map<FxSlot>(() => ({ mode: 'quick', start: now, end: now + FX_NUM_MS })), lanes: fxLanes.current }
      : planFx(shots.length, fxLanes.current, now, fxWindow.current || now);
    const made: Fx[] = [];
    shots.forEach((shot, i) => {
      const a = mid(btnRefs.current[key(shot.from)] ?? null);
      const b = mid(field.querySelector(shot.target === 'player' ? '[data-m3-player] img' : `[data-m3-enemy="${shot.target + 1}"] img`));
      if (!a || !b) return;
      // quem ataca ganha a aura: o jogador, ou o inimigo ATIVO (o que responde)
      const att = mid(field.querySelector(shot.by === 'player' ? '[data-m3-player] img' : '[data-m3-enemy][data-m3-active="1"] img'));
      made.push({ id: ++fxId.current, shot, x0: a.x, y0: a.y, x1: b.x, y1: b.y, att: att ? { x: att.x, y: att.y, size: att.w } : null, slot: plan.slots[i], delay: Math.max(0, plan.slots[i].start - now) });
    });
    if (made.length === 0) return;
    fxLanes.current = plan.lanes;
    setFx(f => [...f, ...made]);
    const last = Math.max(...made.map(m => m.slot.end)) - now;
    const t = setTimeout(() => { timers.current.delete(t); setFx(f => f.filter(x => !made.some(m => m.id === x.id))); }, last + 60);
    timers.current.add(t);
  }, []);

  /** Espera `ms` MESMO com movimento reduzido (ele tira o movimento da cena do especial, nunca a pausa); some se a tela saiu. */
  const hold = useCallback((ms: number) => new Promise<void>(resolve => {
    const id = setTimeout(() => { timers.current.delete(id); resolve(); }, ms);
    timers.current.add(id);
  }), []);

  /**
   * A cena do especial do Soulmon no golpe final: faixa com o nome, véu e som; a lógica espera `M3_SPECIAL_PAUSE_MS` (o tabuleiro já está
   * travado por `busy`; o toque na cena não faz nada) e segue de onde parou. A faixa termina sozinha, junto com o golpe.
   */
  const playSpecialScene = useCallback(async (element: string) => {
    const id = ++sceneId.current;
    setScene({ id, element });
    setTurnBanner(null);
    playSpecial();
    const end = setTimeout(() => { timers.current.delete(end); setScene(s => (s?.id === id ? null : s)); }, M3_SPECIAL_BANNER_MS);
    timers.current.add(end);
    await hold(M3_SPECIAL_PAUSE_MS);
  }, [hold]);

  /** Anima os passos de uma cascata (do jogador ou do inimigo) e aplica o dano parcial pela função certa. `closers` = as duas casas da troca (onde o combo fechou). */
  const runSteps = useCallback(async (steps: readonly Step[], from: M3Combat, apply: typeof applyPlayerSteps, closers: readonly Pos[], mine = false): Promise<M3Combat | null> => {
    let preview = from;
    for (const st of steps) {
      if (!alive.current) return null;
      const next = apply(preview, [st]);
      // o golpe que derruba um inimigo do jogador vira o especial do Soulmon: a cena vem ANTES do golpe e do HP cair
      const kill = mine ? finalBlow(preview, next) : null;
      if (kill) {
        await playSpecialScene(petElement || kill.element);
        if (!alive.current) return null;
      }
      if (mine) tocarPasso(somDoLimpar(st)); // um som por passo, só nas jogadas do jogador (`match3Sons.ts`)
      launch(powerShots(st, next.log.slice(preview.log.length), st.chain === 1 ? closers : [], preview.elements));
      setClearing(new Set(st.cleared.map(key)));
      setChain(st.chain);
      await wait(T_CLEAR);
      if (!alive.current) return null;
      setClearing(new Set());
      boardRef.current = st.after;
      setBoard(st.after);
      preview = next;
      setCombat(preview);
      if (kill) { playImpactoEspecial(); if (!reducedRef.current) setImpacto(n => n + 1); } // o baque no instante em que o inimigo cai
      setFresh(f => ({ id: f.id + 1, cells: dropCells(st) }));
      const cai = mine ? somDoCair(st) : null;
      if (cai) tocarPasso(cai);
      await wait(T_FALL);
    }
    return preview;
  }, [launch, wait, playSpecialScene, petElement]);

  const flashExtra = useCallback(() => setExtraFlash(n => n + 1), []);

  const enemyNameAt = useCallback((c: M3Combat, idx: number = c.active): string => {
    if (bossRef.current) return 'Boss';
    if (pvpRef.current) return tx('Oponente', 'Opponent'); // nome de pessoa real nunca aparece
    const e = c.enemies[idx];
    const r = rosterOf(e);
    if (r) return wildFoeLabel(e?.roster, isPt);
    return wildFoeLabel(ENEMY_STAGES[idx], isPt); // sem roster (linhas próprias): o slot dá a força
  }, [isPt]);

  const playerLabel = petName?.trim() || tx('Seu Soulmon', 'Your Soulmon');

  const showTurnBanner = useCallback((name: string, by: 'player' | 'enemy') => {
    if (reducedRef.current) return;
    // o banner anterior ainda pendente não pode apagar o novo antes da hora
    if (bannerTimer.current) { clearTimeout(bannerTimer.current); timers.current.delete(bannerTimer.current); }
    setTurnBanner({ text: isPt ? `Vez de ${name}` : `${name} turn`, by });
    const id = setTimeout(() => {
      timers.current.delete(id);
      if (bannerTimer.current === id) bannerTimer.current = null;
      setTurnBanner(null);
    }, T_TURN_BANNER);
    bannerTimer.current = id;
    timers.current.add(id);
  }, [isPt]);

  /** Espera `TURN_BANNER_DELAY_MS` e só então mostra o banner (movimento reduzido: sem banner, sem espera). */
  const showTurnBannerLate = useCallback(async (name: string, by: 'player' | 'enemy') => {
    if (reducedRef.current) return;
    await wait(TURN_BANNER_DELAY_MS);
    if (!alive.current) return;
    showTurnBanner(name, by);
  }, [wait, showTurnBanner]);

  /** A vez do inimigo (ou do boss), animada: depois de uma jogada do jogador, ou quando o relógio do boss zera (regra 11). */
  const runEnemy = useCallback(async (ex: M3Exchange, start: M3Combat, base: M3Combat, quiet: boolean) => {
    let preview = start;
    // 1 segundo entre o turno do jogador e o turno do inimigo, com o banner "<nome do monstro> turn"
    const activeIdx = preview.active;
    const activeEnemy = preview.enemies[activeIdx];
    await showTurnBannerLate(enemyNameAt(preview, activeIdx), 'enemy');
    if (!alive.current) return;
    await wait(T_ENEMY_DELAY);
    if (!alive.current) return;
    // Efeito de aura de magia no inimigo ativo antes que ele use algum ataque
    if (!reducedRef.current && activeEnemy) {
      setEnemyAura({ element: activeEnemy.element, activeIndex: activeIdx });
      await wait(T_ENEMY_PRE_AURA);
      if (!alive.current) return;
      setEnemyAura(null);
    }
    openFxWindow();
    // D-83: a vez do inimigo — ele MEXE as peças (uma troca; 4+ dá outra, até o teto) e os combos tiram HP do jogador
    for (let i = 0; i < ex.enemyMoves.length; i++) {
      const m = ex.enemyMoves[i];
      if (!alive.current) return;
      // Mostra as peças selecionadas pelo inimigo com contorno vermelho antes e durante a troca
      setEnemyPick({ a: m.a, b: m.b });
      await wait(T_ENEMY_SELECT);
      if (!alive.current) return;
      setBoard(m.swapped);
      await wait(T_SWAP);
      setEnemyPick(null);
      const after = await runSteps(m.steps, preview, applyEnemySteps, [m.a, m.b]);
      if (!after || !alive.current) return;
      preview = after;
      boardRef.current = m.board;
      setBoard(m.board);
      setChain(0);
      if (i < ex.enemyMoves.length - 1) {
        // mesma cadência do jogador; a próxima troca do inimigo espera o letreiro sair (nunca dois na tela)
        await wait(M3_EXTRA_DELAY_MS);
        if (!alive.current) return;
        setTurnBanner(null);
        setEnemyExtra(n => n + 1);
        tocarTurnoExtra();
        await hold(M3_EXTRA_TURN_MS); // `hold`: com movimento reduzido o letreiro também dura
      }
    }
    if (!alive.current) return;
    let fim = ex.board;
    // BOSS, regra 10: o boss petrifica 3 peças no fim da vez dele (sem jogada possível = embaralha)
    if (bossRef.current?.rules.includes('corrupted-stones') && ex.state.outcome === 'playing') {
      fim = petrify(fim, enemyRngRef.current);
      if (!hasMoves(fim)) fim = shuffleBoard(fim, enemyRngRef.current);
    }
    boardRef.current = fim;
    setBoard(fim);
    combatRef.current = ex.state;
    setCombat(ex.state);
    if (!quiet) setNote(turnNote(base.log.length, ex.state));
    setClock(BOSS_CLOCK_MS);
    if (ex.state.outcome === 'playing') {
      void showTurnBannerLate(playerLabel, 'player'); // não bloqueia o input
    }
    busyRef.current = false;
    setBusy(false);
    if (ex.state.outcome !== 'playing') finish();
  }, [enemyNameAt, finish, hold, playerLabel, runSteps, showTurnBannerLate, turnNote, wait]);

  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;
  const play = useCallback(async (a: Pos, d: Pos) => {
    if (busyRef.current || overRef.current || bossIntroRef.current || combatRef.current.outcome !== 'playing') return;
    const res = trySwap(boardRef.current, a, d, rngRef.current, boardRulesRef.current);
    if (!res.ok) { playM3TrocaInvalida(); setSel(null); return; }
    onMoveRef.current?.({ scored: res.scored, score: res.score });
    busyRef.current = true;
    setBusy(true);
    setSel(null);
    openFxWindow();
    clearHint();
    setConfirmBuy(false);
    say('', '');
    const base = alvoRef.current != null ? mirarInimigo(combatRef.current, alvoRef.current) : combatRef.current;
    // BOSS: as regras de dano desta jogada (multiplicador por peça) e as de tabuleiro também na vez do boss
    const bs = bossRef.current;
    const bt = bs ? bossTurn(bs.rules, bossTrackRef.current, res.steps, base.turns, bs.seed) : null;
    if (bt) bossTrackRef.current = bt.track;
    const applyMine: typeof applyPlayerSteps = bt ? (st, sts) => applyPlayerSteps(st, sts, bt.mult) : applyPlayerSteps;
    // a jogada VÁLIDA inteira (dano do jogador, rodada extra OU a vez do inimigo) é a conta pura; a tela só a mostra por partes
    const ex = playTurn(base, res.steps, res.board, rngRef.current, streakRef.current, bs && bt ? bossTurnOpts(bs.rules, bt.mult) : {});
    setBoard(res.swapped);
    if (res.steps.length === 0) playM3TrocaInvalida(); else playM3Trocar(); // a troca sem combinação fica no tabuleiro, mas é a "troca inválida" do jogador
    await wait(T_SWAP);
    const preview = await runSteps(res.steps, base, applyMine, [a, d], true);
    if (!preview || !alive.current) return;
    boardRef.current = res.board;
    setBoard(res.board);
    setChain(0);
    if (res.reshuffled) {
      playM3Embaralhar();
      setFresh(f => ({ id: f.id + 1, cells: new Set(Array.from({ length: M3_ROWS * M3_COLS }, (_, i) => i)) }));
      say('Sem jogadas: embaralhei as peças para você.', 'No moves left: I shuffled the tiles for you.');
    }
    if (ex.extra) {
      // D-84: 4+ = rodada extra — o inimigo não joga e o turno não é contado
      streakRef.current += 1;
      await wait(M3_EXTRA_DELAY_MS); // o som da combinação (épico, até 1,8 s) assenta antes do carimbo
      if (!alive.current) return;
      flashExtra();
      tocarTurnoExtra();
      setClock(BOSS_CLOCK_MS);
      combatRef.current = ex.state;
      setCombat(ex.state);
      if (!res.reshuffled) setNote(turnNote(base.log.length, ex.state));
      busyRef.current = false;
      setBusy(false);
      return;
    }
    streakRef.current = 1;
    // Se o jogador já encerrou a partida na sua jogada (venceu os 3 inimigos), fecha sem turno inimigo
    if (ex.enemyMoves.length === 0) {
      boardRef.current = ex.board;
      setBoard(ex.board);
      combatRef.current = ex.state;
      setCombat(ex.state);
      if (!res.reshuffled) setNote(turnNote(base.log.length, ex.state));
      setClock(BOSS_CLOCK_MS);
      busyRef.current = false;
      setBusy(false);
      if (ex.state.outcome !== 'playing') finish();
      return;
    }
    await runEnemy(ex, preview, base, !!res.reshuffled);
  }, [clearHint, finish, flashExtra, openFxWindow, runEnemy, runSteps, say, setSel, turnNote, wait]);

  /** BOSS, regra 11: o relógio zerou — o jogador perde a vez e o boss joga. */
  const onClockOut = useCallback(async () => {
    if (busyRef.current || overRef.current || !bossRef.current || combatRef.current.outcome !== 'playing') return;
    busyRef.current = true;
    setBusy(true);
    setSel(null);
    clearHint();
    streakRef.current = 1;
    say('O tempo acabou: você perdeu a vez.', 'Time ran out: you lost your turn.');
    const base = combatRef.current;
    const ex = passTurn(base, boardRef.current, rngRef.current, boardRulesRef.current);
    if (ex.enemyMoves.length === 0) {
      combatRef.current = ex.state;
      setCombat(ex.state);
      setClock(BOSS_CLOCK_MS);
      busyRef.current = false;
      setBusy(false);
      if (ex.state.outcome !== 'playing') finish();
      return;
    }
    await runEnemy(ex, base, base, true);
  }, [clearHint, finish, runEnemy, say, setSel]);
  const clockOn = !!boss?.rules.includes('short-clock') && !bossIntro && !over && !busy;
  useEffect(() => {
    if (!clockOn) return;
    let last = Date.now();
    // o relógio PARA com a aba escondida (clockTick)
    const id = setInterval(() => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      setClock(c => clockTick(c, dt, typeof document !== 'undefined' && document.visibilityState === 'hidden'));
    }, 250);
    return () => clearInterval(id);
  }, [clockOn]);
  useEffect(() => { if (clockOn && clock <= 0) void onClockOut(); }, [clockOn, clock, onClockOut]);
  // os últimos 5 s do relógio do Boss (o mesmo limiar em que o número muda de tinta): um tique por segundo
  const segundosDoRelogio = Math.ceil(clock / 1000);
  useEffect(() => { if (clockOn && segundosDoRelogio >= 1 && segundosDoRelogio <= 5) playTempoAcabando(); }, [clockOn, segundosDoRelogio]);


  const pick = useCallback((p: Pos) => {
    if (busyRef.current || overRef.current) return;
    setCursor(p);
    const cur = selRef.current;
    if (!cur) { setSel(p); playM3Selecionar(); return; }
    if (same(cur, p)) { setSel(null); return; }
    if (adjacent(cur, p)) { setSel(null); void play(cur, p); return; }
    setSel(p);
    playM3Selecionar();
  }, [play, setSel]);

  const onKey = (e: ReactKeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (d[e.key]) {
      e.preventDefault();
      const n = { r: Math.min(M3_ROWS - 1, Math.max(0, cursor.r + d[e.key][0])), c: Math.min(M3_COLS - 1, Math.max(0, cursor.c + d[e.key][1])) };
      setCursor(n);
      btnRefs.current[key(n)]?.focus();
    } else if (e.key === 'Escape') {
      setSel(null);
    }
  };

  const onPointerDown = (e: ReactPointerEvent, pos: Pos) => { swipe.current = { x: e.clientX, y: e.clientY, pos }; swiped.current = false; };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
    swiped.current = true;
    const to: Pos = Math.abs(dx) > Math.abs(dy)
      ? { r: s.pos.r, c: s.pos.c + (dx > 0 ? 1 : -1) }
      : { r: s.pos.r + (dy > 0 ? 1 : -1), c: s.pos.c };
    setCursor(s.pos);
    void play(s.pos, to);
  };

  /** D-85: o botão de dica. Mostra a melhor jogada (a MESMA que a IA inimiga escolheria no tabuleiro do jogador); acabou o uso, compra com Bits (2 toques: pedir + confirmar). */
  const onHint = () => {
    if (busyRef.current || overRef.current || bossIntroRef.current) return;
    const act = hintAction(hintsLeft, bits);
    if (act === 'blocked') return;
    if (act === 'buy' && !confirmBuy) {
      setConfirmBuy(true);
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
      confirmTimer.current = setTimeout(() => setConfirmBuy(false), CONFIRM_MS);
      return;
    }
    const m = chooseMove(boardRef.current);
    if (!m) return;
    if (act === 'buy') {
      if (!onSpendBits || !onSpendBits(M3_HINT_PRICE_BITS)) { setConfirmBuy(false); return; }
      setConfirmBuy(false);
    } else {
      setHintsLeft(n => n - 1);
    }
    setSel(null);
    setHint({ a: m.a, b: m.b });
    playM3Dica();
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(null), HINT_MS);
  };

  const restart = () => {
    // PVP: 'De novo' sorteia OUTRO oponente (decisão do dono, 26/10/2026) — volta à entrada do PVP em vez de repetir o adversário; lá o boss é decidido de novo (§473).
    if (onNewOpponent) { onNewOpponent(); return; }
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    setEssenciasRodada([]);
    const sd = seed === undefined ? freshSeed() : seed + 1;
    const r = newRound(sd);
    const nb = bossFor(sd, challenge, bossAllowed, bossBonus);
    bossRef.current = nb;
    setBoss(nb);
    bossTrackRef.current = newBossTrack();
    setBossIntro(!!nb);
    setRulesOpen(false);
    setClock(BOSS_CLOCK_MS);
    const c = combatFor(sd, demoCharacterId, playerLevel, pvpProp, petBase ?? petElement, nb, challenge, adventureElement, typeOfStage(evolutionStage));
    setElements(c.elements);
    boardRef.current = r.board;
    rngRef.current = r.rng;
    combatRef.current = c.combat;
    alvoRef.current = null; setAlvo(null);
    enemyRngRef.current = c.rng;
    overRef.current = false;
    busyRef.current = false;
    setBoard(r.board); setCombat(c.combat); setSel(null); setCursor({ r: 0, c: 0 });
    setBusy(false); setScene(null); setFx([]); fxLanes.current = [0, 0]; setClearing(new Set()); setChain(0); setNote(''); setOver(false); setHint(null); setEnemyPick(null); setTurnBanner(null); setEnemyAura(null); setHintsLeft(M3_HINTS_PER_GAME); setConfirmBuy(false); streakRef.current = 1; setEarned(0); setHonorEarned(0); setNewBest(false); setHadBest(false);
  };

  const score = combatScore(combat);
  const nextBitAt = (Math.floor(score / M3_POINTS_PER_BIT) + 1) * M3_POINTS_PER_BIT;
  const bitsNow = match3Bits(score);
  const win = combat.outcome === 'win';

  const cellLabel = (t: Tile, r: number, c: number) => {
    const nome = pvp ? { pt: pvpElementName(elements[t.k], true), en: pvpElementName(elements[t.k], false) } : { pt: tileElementName(elements[t.k], true), en: tileElementName(elements[t.k], false) };
    const extra = t.stone ? tx(', petrificada', ', petrified') : t.wild ? tx(', quartzo coringa', ', wildcard quartz') : '';
    const esp = extra + (t.sp === 'both' ? tx(', limpa a linha e a coluna', ', clears the row and the column') : t.sp === 'row' ? tx(', limpa a linha', ', clears the row') : t.sp === 'col' ? tx(', limpa a coluna', ', clears the column') : '');
    return isPt ? `${nome.pt}${esp}, linha ${r + 1}, coluna ${c + 1}` : `${nome.en}${esp}, row ${r + 1}, column ${c + 1}`;
  };

  // O tabuleiro escala pela LARGURA da tela (alvo ≥ 44 px em 390 de largura: (366 − 12 − 24) / 7 ≈ 47).
  const boardStyle: CSSProperties = {
    display: 'grid', gridTemplateColumns: `repeat(${M3_COLS}, minmax(0, 1fr))`, gap: 4, padding: 6, boxSizing: 'border-box',
    width: '100%', maxWidth: 420, alignSelf: 'center', flex: 'none', touchAction: 'none', userSelect: 'none',
    backgroundColor: 'var(--sm2-surface-2)', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)',
  };

  // Tela baixa (QA L11-15: 320×568, tabuleiro e "Dica" abaixo da dobra): a arena vira UMA linha
  // (você à esquerda, o time inimigo à direita) e os sprites encolhem, sem mexer na regra.
  const [viewportH, setViewportH] = useState(() => (typeof window === 'undefined' ? 800 : window.innerHeight));
  useEffect(() => {
    const onResize = () => setViewportH(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const compact = viewportH < COMPACT_BELOW_H;
  const playerPx = compact ? PLAYER_SPRITE_COMPACT : PLAYER_SPRITE;
  const enemyPx = Math.round((compact ? ENEMY_SPRITE_COMPACT : ENEMY_SPRITE) * (boss ? BOSS_SPRITE_SCALE : 1));

  const playerSprite = getSpriteForStage(evolutionStage, demoCharacterId);
  const petScale = PET_SCALE_MINIGAME;

  const playerElIcon = petElement ? elementIcon(petElement) : undefined;
  // Selo de vantagem elemental (27/10/2026): o MESMO cálculo do dano (`m3BoardAdvantage`: as peças do tabuleiro contra o inimigo ATIVO; neutro = sem selo).
  const vantagemElemental = m3BoardAdvantage(combat);
  const boardNode = over ? null : (
  <div
    role="grid"
    aria-label={tx('Tabuleiro do Elemental Fusion', 'Elemental Fusion board')}
    data-m3-elements={!boss && !challenge ? elements.join(',') : undefined}
    aria-rowcount={M3_ROWS}
    aria-colcount={M3_COLS}
    aria-busy={busy}
    data-m3-board
    onKeyDown={onKey}
    style={boardStyle}
  >
    {board.map((row, r) => row.map((t, c) => {
      const p = { r, c };
      const k = key(p);
      const isSel = same(sel, p);
      const isHint = !!hint && (same(hint.a, p) || same(hint.b, p));
      const isEnemyPick = !!enemyPick && (same(enemyPick.a, p) || same(enemyPick.b, p));
      return (
        <div key={k} role="gridcell" aria-colindex={c + 1} aria-rowindex={r + 1} aria-selected={isSel} style={{ display: 'contents' }}>
          <TileButton
            ref={el => { btnRefs.current[k] = el; }}
            tile={t}
            element={t ? elements[t.k] : ''}
            label={t ? cellLabel(t, r, c) : ''}
            pos={p}
            focusable={same(cursor, p)}
            selected={isSel}
            hint={isHint}
            enemyPick={isEnemyPick}
            clearing={clearing.has(k)}
            fresh={fresh.cells.has(k) ? fresh.id : 0}
            shake={shake.cells.has(k) ? shake.id : 0}
            reduced={reduced}
            disabled={busy}
            onPick={() => { if (swiped.current) { swiped.current = false; return; } pick(p); }}
            onPointerDown={e => onPointerDown(e, p)}
            onPointerUp={onPointerUp}
          />
        </div>
      );
    }))}
  </div>
  );
  const hintNode = over ? null : (
    (() => {
      const act = hintAction(hintsLeft, bits);
      const falta = act === 'buy' && !onSpendBits;
      const bloqueado = busy || act === 'blocked' || falta;
      const nome = act === 'use'
        ? (isPt ? `Dica, ${hintsLeft} restantes` : `Hint, ${hintsLeft} left`)
        : confirmBuy
          ? (isPt ? `Confirmar: comprar uma dica por ${M3_HINT_PRICE_BITS} Bits` : `Confirm: buy a hint for ${M3_HINT_PRICE_BITS} Bits`)
          : (isPt ? `Comprar uma dica por ${M3_HINT_PRICE_BITS} Bits` : `Buy a hint for ${M3_HINT_PRICE_BITS} Bits`);
      return (
        <button type="button" onClick={onHint} disabled={bloqueado} aria-label={nome} data-m3-hint-button data-m3-hint-mode={confirmBuy ? 'confirm' : act} style={{ ...sm2Button('outline', bloqueado), minHeight: 44, minWidth: 72, padding: '0 14px', gap: 6 }}>
          <Icon name={confirmBuy ? 'check' : 'help'} size={24} tone={confirmBuy ? 'primary' : 'ink'} />
          {act === 'use'
            ? <span className="sm2-num" data-m3-hints-left={hintsLeft}>{hintsLeft}</span>
            : <span data-m3-hint-price={M3_HINT_PRICE_BITS}><BitsAmount value={M3_HINT_PRICE_BITS} /></span>}
        </button>
      );
    })()
  );

  // A arena (D-76, 19/10/2026): o SEU Soulmon em CIMA à esquerda; o time inimigo (1→3) EMBAIXO, em fila da DIREITA para a ESQUERDA (o 1º, ativo, na ponta direita). Ativo = borda + ▸ (a cor nunca é a única pista).
  const arena = (
    <div data-m3-arena data-m3-compact={compact ? '' : undefined} className={impacto > 0 ? `sm-bs-shake-${impacto % 2 ? 'a' : 'b'}` : undefined} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'stretch', gap: 8, flex: '1 0 auto', minHeight: 0 }}>
      <div data-m3-player data-m3-pos="top-left" data-m3-hp={combat.player.hp} style={{ width: playerPx + 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 'none', alignSelf: 'flex-start' }}>
        {playerElIcon && (
          <img src={playerElIcon} alt="" draggable={false} width={EL_ICON_PLAYER} height={EL_ICON_PLAYER} data-m3-player-element={petElement} style={{ imageRendering: 'pixelated' }} />
        )}
        <ElementAdvantageBadge advantage={vantagemElemental} isPt={isPt} onScene={false} />
        <HpBars bars={[{ label: playerLabel, cur: combat.player.hp, max: combat.player.max, tone: 'cyan' }]} />
        <img src={playerSprite} alt="" aria-hidden="true" draggable={false} width={playerPx} height={playerPx} style={{ width: playerPx, height: playerPx, imageRendering: 'pixelated', objectFit: 'contain', ...petScaleStyle(petScale) }} />
      </div>
      {boardNode}
      <div role="group" aria-label={boss ? 'Boss' : pvp ? tx('Oponente', 'Opponent') : tx('Time da fenda', 'Rift team')} data-m3-enemies data-m3-pos="bottom-right" style={{ display: 'flex', flexDirection: 'row-reverse', gap: 6, minWidth: 0, justifyContent: 'flex-start', alignItems: 'flex-end', alignSelf: 'stretch' }}>
        {combat.enemies.map((e, i) => {
          const line = e.line && e.line in OWN_LINE_SPRITES ? e.line : LINES[i];
          const ros = rosterOf(e);
          // PVP: arte do adversário (jogador real ou NPC) e o rótulo genérico — o nome do roster/da pessoa nunca aparece
          const wp = wildPlayers[i];
          const src = boss ? (bossMonster?.art || ros?.src || '') : pvp ? (pvp.sprite ?? '') : (wp?.spriteUrl ?? ros?.src ?? OWN_LINE_SPRITES[line as keyof typeof OWN_LINE_SPRITES][ENEMY_STAGES[i]]);
          const enemyName = boss ? 'Boss' : pvp ? `${tx('Jogador', 'Player')} ${tx('nv', 'Lv')} ${pvp.level}` : wp ? wildFoeLabel('rookie', isPt) : wildFoeLabel(ros ? e.roster : ENEMY_STAGES[i], isPt);
          const isActive = combat.outcome === 'playing' && combat.active === i;
          const down = e.hp <= 0;
          const icon = elementIcon(e.element);
          const nome = `${enemyName},${elementName(e.element, isPt, !!pvp)}${combat.tipoSeed !== undefined ? `,${tipoDoInimigo(e.roster) ? ATTR_LABEL[tipoDoInimigo(e.roster)!][isPt ? 'pt' : 'en'] : ''}` : ''}${isActive ? tx(', ativo', ', active') : ''}${down ? tx(', recuou', ', stepped back') : ''}`;
          const preAuraSrc = enemyAura && enemyAura.activeIndex === i ? fxFrame(enemyAura.element, 'aura') : undefined;
          const preAuraPx = Math.round(enemyPx * AURA_SCALE);
          const podeMirar = !pvp && combat.enemies.length > 1 && combat.outcome === 'playing' && !down;
          const mirado = podeMirar && alvo === i;
          const marca = podeMirar && miraFlash === i; // marcador só por 1 s após o toque
          return (
            <div
              key={i}
              data-m3-enemy={i + 1}
              data-m3-active={isActive ? '1' : '0'}
              data-m3-hp={e.hp}
              data-m3-element={e.element}
              data-m3-pvp-level={pvp ? pvp.level : undefined}
              data-m3-foe-kind={boss ? 'boss' : pvp ? pvp.kind : undefined}
              aria-current={isActive ? 'true' : undefined}
              aria-label={nome}
              role="group"
              style={{
                flex: 1, minWidth: 0, maxWidth: pvp || boss ? 140 : ENEMY_CELL_MAX, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '4px 2px', boxSizing: 'border-box',
                border: `2px solid ${isActive ? 'var(--sm2-gold-ink)' : 'transparent'}`, borderRadius: 8,
              }}
            >
              <p aria-hidden="true" style={{ ...sm2Hint, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 2 }}>
                <span>{isActive ? '▸' : ''}</span>
                {icon && <img src={icon} alt="" draggable={false} width={EL_ICON_ENEMY} height={EL_ICON_ENEMY} data-m3-enemy-element-icon style={{ imageRendering: 'pixelated' }} />}
                {combat.tipoSeed !== undefined && tipoDoInimigo(e.roster) && <EstagioIcone forma="rookie" caminho={tipoDoInimigo(e.roster)!} size={EL_ICON_ENEMY} />}
              </p>
              <div style={{ position: 'relative', width: enemyPx, height: enemyPx, maxWidth: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {preAuraSrc && (
                  <span
                    aria-hidden="true"
                    data-m3-enemy-pre-aura
                    data-m3-aura-element={enemyAura!.element}
                    className="sm-bs-pop"
                    style={{
                      position: 'absolute', left: '50%', top: '50%', width: preAuraPx, height: preAuraPx,
                      transform: 'translate(-50%, -50%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 2,
                      background: 'radial-gradient(circle, color-mix(in srgb, var(--sm2-gold-fill) 50%, transparent), transparent 66%)',
                      ['--bs-delay' as string]: '0ms', ['--bs-dur' as string]: `${T_ENEMY_PRE_AURA + 150}ms`,
                    } as CSSProperties}
                  >
                    <img src={preAuraSrc} alt="" draggable={false} style={{ width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' }} />
                  </span>
                )}
                {podeMirar && (
                  <button
                    type="button"
                    data-m3-target={i}
                    data-m3-target-on={mirado ? '1' : '0'}
                    data-m3-target-ring={marca ? '1' : '0'}
                    aria-pressed={mirado}
                    aria-label={isPt ? `Mirar em ${enemyName}` : `Target ${enemyName}`}
                    onClick={() => mirar(i)}
                    style={{
                      position: 'absolute', inset: 0, zIndex: 3, padding: 0, margin: 0, minWidth: 44, minHeight: 44, cursor: 'pointer',
                      background: 'none', borderRadius: '50%', boxSizing: 'border-box',
                      border: marca ? '2px dashed var(--sm2-gold-fill)' : '2px solid transparent',
                      boxShadow: marca ? '0 0 10px var(--sm2-gold-fill)' : 'none',
                    }}
                  />
                )}
                <img src={src} alt="" aria-hidden="true" draggable={false} width={enemyPx} height={enemyPx} style={{ position: 'relative', zIndex: 1, width: enemyPx, height: enemyPx, maxWidth: '100%', imageRendering: 'pixelated', objectFit: 'contain', opacity: down ? 0.3 : 1, filter: down ? 'grayscale(1)' : undefined }} />
              </div>
              {/* A barra ocupa só a casa do inimigo: sem a largura presa, o rótulo longo a alargava por cima da vizinha. */}
              <div style={{ alignSelf: 'stretch', minWidth: 0 }}>
                <HpBars wrapLabel bars={[{ label: enemyName, cur: e.hp, max: e.max, tone: 'gold' }]} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <GameRoot full style={{ background: `linear-gradient(to top, rgba(3, 38, 44, .92) 0%, rgba(4, 52, 58, .6) 28%, transparent 55%), url(${SCENE_BG.fusion}) center/cover var(--sm2-bg)` }}>
      <GameHeader
        title={tx('Elemental Fusion', 'Elemental Fusion')}
        language={language}
        infoLabel={tx('Como se joga', 'How to play')}
        info={(
          <>
            <span style={{ display: 'block' }}>{tx('Troque duas peças vizinhas para formar linhas de 3 ou mais iguais. Cada linha é um golpe do elemento da peça no inimigo da vez; o excesso de um golpe se perde.', 'Swap two neighbouring tiles to line up 3 or more alike. Each line is a strike of the tile’s element on the current enemy; a strike’s excess is lost.')}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{tx('Depois de cada troca, o inimigo da vez também troca duas peças, e os combos dele tiram vida do seu Soulmon. A rodada acaba quando todos os inimigos recuam ou sua vida zera. Perder não custa nada.', 'After every swap the current enemy swaps two tiles too, and its combos take health from your Soulmon. The round ends when all enemies step back or your health hits zero. Losing costs nothing.')}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{tx('Uma linha de 4 deixa uma peça com setas (limpa a linha ou coluna inteira) e dá uma jogada extra. Vale para o inimigo também; no máximo 3 seguidas.', 'A line of 4 leaves a tile with arrows (it clears its whole row or column) and gives an extra move. The enemy gets it too; at most 3 in a row.')}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{tx('Toque numa peça e depois numa vizinha, ou arraste. Teclado: setas e Enter. A dica mostra a melhor troca: 3 por rodada, mais com Bits.', 'Tap a tile, then a neighbour, or swipe. Keyboard: arrows and Enter. The hint shows the best swap: 3 per round, more with Bits.')}</span>
            {pvp && <span style={{ display: 'block', marginTop: 6 }} data-m3-pvp-help>{isPt ? `PVP, 1 contra 1: outro jogador de poder parecido com o seu, os 6 elementos básicos e a mesma vida para os dois. Vitória rende ${pvpRewards(true).bits} Bits e ${pvpRewards(true).honor} de Honra; derrota rende ${pvpRewards(false).honor} de Honra. Tem ranking do mês.` : `PVP, 1 vs 1: another player of similar power, the 6 basic elements and the same health for both. A win earns ${pvpRewards(true).bits} Bits and ${pvpRewards(true).honor} Honor; a loss earns ${pvpRewards(false).honor} Honor. It has a monthly ranking.`}</span>}
            <span style={{ display: 'block', marginTop: 6 }}>{isPt ? `O placar é o dano causado menos o recebido, mais ${M3C_DEFEAT_BONUS} por inimigo que recuou. Cada ${M3_POINTS_PER_BIT} pontos viram 1 Bit.` : `The score is damage dealt minus damage taken, plus ${M3C_DEFEAT_BONUS} per enemy that stepped back. Every ${M3_POINTS_PER_BIT} points becomes 1 Bit.`}</span>
          </>
        )}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        exitConfirm={over ? undefined : gameExitConfirm(isPt, 'da rodada')}
      />

      {/* a arena cresce até o tabuleiro: história, placar, o campo e o aviso vivo moram nela (D-02) */}
      <div ref={fieldRef} data-m3-field style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8, flex: '1 0 auto', minHeight: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          {hintNode}
          <StatTag label={tx('Turno', 'Turn')} value={<span data-m3-turn={combat.turns}>{combat.turns}</span>} />
        </div>
        {/* D-77: nada mais de texto na tela de jogo — placar e Bits só para leitor de tela (visualmente ocultos). */}
        <span className="sm2-sr-only" data-m3-sr>
          {tx('Placar', 'Score')} <span data-m3-score={score}>{score}</span> · Bits <span data-m3-bits={bitsNow}>{bitsNow}</span>
        </span>
        {boss && !over && (
          <div data-m3-boss-bar role="group" aria-label={tx('Boss', 'Boss')} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
            <span data-m3-boss-tag style={{ ...BOSS_CHIP, minHeight: 24, padding: '0 8px', fontWeight: 700, color: 'var(--sm2-danger-ink)', borderColor: 'var(--sm2-danger-ink)' }}>Boss</span>
            <button type="button" data-m3-boss-rules-btn aria-haspopup="dialog" aria-expanded={rulesOpen} onClick={() => setRulesOpen(true)} style={{ ...BOSS_CHIP, cursor: 'pointer' }}>
              <span>{tx('Regras', 'Rules')}</span>
              <Icon name="help" size={20} tone="ink" />
            </button>
            {boss.rules.includes('elemental-tide') && (() => {
              const el = elements[tideKind(boss.seed, combat.turns)];
              const ic = elementIcon(el);
              return (
                <span data-m3-tide={el} style={BOSS_CHIP}>
                  {tx('Maré', 'Tide')}
                  {ic && <img src={ic} alt="" aria-hidden="true" draggable={false} width={20} height={20} style={{ imageRendering: 'pixelated' }} />}
                  <span>{elementName(el, isPt, !!pvp)} ×2</span>
                </span>
              );
            })()}
            {boss.rules.includes('short-clock') && (
              <span role="timer" data-m3-clock={Math.ceil(clock / 1000)} aria-label={isPt ? `${Math.ceil(clock / 1000)} segundos para jogar` : `${Math.ceil(clock / 1000)} seconds to move`} style={{ ...BOSS_CHIP, fontWeight: 700, color: clock <= 5000 ? 'var(--sm2-danger-ink)' : undefined }}>
                <span className="sm2-num">{Math.ceil(clock / 1000)}s</span>
              </span>
            )}
          </div>
        )}
        {arena}
        {/* A vez anunciada ao leitor de tela (QA R6): a região viva fica sempre montada; o banner visual segue aria-hidden. */}
        <span role="status" className="sm2-sr-only" data-m3-turn-sr>{turnBanner?.text ?? ''}</span>
        {turnBanner && !scene && (
          <div
            aria-hidden="true"
            data-m3-turn-banner={turnBanner.by}
            style={{
              position: 'fixed', left: '50%', top: '44%', transform: 'translate(-50%, -50%)',
              width: 'min(92vw, 380px)', zIndex: 30, pointerEvents: 'none',
              padding: '10px 18px', borderRadius: 12,
              backgroundColor: 'color-mix(in srgb, var(--sm2-surface) 88%, transparent)',
              border: `2px solid ${turnBanner.by === 'enemy' ? 'var(--sm2-danger-ink)' : 'var(--sm2-gold-ink)'}`,
              boxShadow: '0 6px 24px rgba(0,0,0,0.45)',
              fontFamily: 'var(--sm2-font-display)', fontWeight: 700,
              fontSize: 'clamp(22px, 7vw, 34px)', lineHeight: 1.15, letterSpacing: '.06em',
              textAlign: 'center',
              color: turnBanner.by === 'enemy' ? 'var(--sm2-danger-ink)' : 'var(--sm2-gold-ink)',
              textShadow: '0 2px 0 var(--sm2-surface)',
            }}
          >
            {turnBanner.text}
          </div>
        )}
        <Match3ExtraTurn n={extraFlash} isPt={isPt} reduced={reduced} />
        <Match3ExtraTurn n={enemyExtra} isPt={isPt} reduced={reduced} enemy />
        {fx.map(f => <PowerFx key={f.id} fx={f} reduced={reduced} />)}
        {impacto > 0 && <div key={`impacto-${impacto}`} aria-hidden="true" data-m3-special-flash className="sm-bs-impact-flash" style={{ position: 'absolute', inset: 0, zIndex: 31, pointerEvents: 'none', backgroundColor: `color-mix(in srgb, ${combatGlowPair(petElement || scene?.element)[1] ?? '#ebfffa'} 25%, #fff)` }} />}
        {/* O ESPECIAL do golpe final (a mesma cena da Arena): sobre o campo e o tabuleiro; capta o toque (nada acontece enquanto ela roda). */}
        <SpecialAnnounce isPt={isPt} label={scene ? specialLabel(isPt) : null} />
        {scene && (
          <div key={`cena-${scene.id}`} data-m3-special-scene={scene.element} aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 40, pointerEvents: 'auto', overflow: 'hidden' }}>
            <SpecialCutscene label={specialLabel(isPt)} foe={false} element={scene.element} />
          </div>
        )}
        {/* o aviso vivo: golpes, resposta, dica, embaralhada. Sem vermelho; fica fora da área do tabuleiro. */}
        <p role="status" aria-live="polite" data-m3-note className="sm2-sr-only">
          {note || (chain > 1 ? (isPt ? `Cascata ×${chain}!` : `Cascade ×${chain}!`) : '')}
        </p>
      </div>

      {over ? (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'salao')} playAgainArt={lotIconArt('jogos', 'salao')} dailyEvent="match3"
          language={language}
          outcome={newBest && !pvp && !boss ? 'record' : win ? 'win' : 'tired'}
          gameName={tx('Combina 3', 'Match 3')}
          title={boss ? (win ? tx('Boss vencido', 'Boss defeated') : tx('O Boss resistiu', 'The Boss held on')) : win ? tx('Rodada vencida', 'Round cleared') : tx('Fim da rodada', 'Round over')}
          line={boss
            ? (win
              ? tx('O Boss recuou. Você ganhou 1 Fragmento de Boss.', 'The Boss stepped back. You earned 1 Boss Shard.')
              : tx('O Boss segurou esta luta. Nada foi cobrado.', 'The Boss held this fight. Nothing was charged.'))
            : pvp
            ? (win
              ? tx('Seu oponente recuou. Boa luta.', 'Your opponent stepped back. Good fight.')
              : tx('Seu oponente segurou esta luta. Nada foi cobrado.', 'Your opponent held this fight. Nothing was charged.'))
            : win
              ? tx('O time da fenda recuou. A passagem está livre.', 'The rift team stepped back. The way is clear.')
              : tx('O time da fenda segurou a passagem desta vez. Nada foi cobrado.', 'The rift team held the way this time. Nothing was charged.')}
          lineAttrs={{ 'data-m3-outcome-line': true }}
          rootAttrs={{ 'data-m3-end': true, 'data-m3-outcome': combat.outcome }}
          againAttrs={{ 'data-m3-again': true }}
          hero={{ label: tx('Pontos', 'Score'), value: score }}
          recordNote={tx('Novo recorde', 'New best')}
          strip={pvp || boss || !hadBest ? undefined : [{ key: 'best', label: tx('Seu recorde', 'Your best'), value: best, hideOnRecord: true }]}
          ledger={boss
            ? [...(win ? [{ key: 'boss-shard', kind: 'item' as const, label: tx('Fragmento de Boss', 'Boss Shard'), amount: 1, icon: BOSS_SHARD_ART }] : []), ...essenceLedgerRows(essenciasRodada)]
            : [{ key: 'bits', kind: 'bits' as const, value: earned }, ...(pvp && honorEarned > 0 ? [{ key: 'honor', kind: 'honor' as const, value: honorEarned }] : []), ...essenceLedgerRows(essenciasRodada)]}
          emptyLedgerLine={boss ? tx('Sem Fragmento de Boss desta vez.', 'No Boss Shard this time.') : tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={playerSprite}
          opponentSrc={resultOpponentSrc({ boss: bossMonster, pvp, stray: wildPlayers[0]?.spriteUrl, roster: rosterOf(combat.enemies[0])?.src })}
          playAgainLabel={tx('De novo', 'Again')}
          onPlayAgain={() => { if (onReplayRound && !onReplayRound()) return; restart(); }}
          homeLabel={tx('Sair', 'Exit')}
          onHome={onExit}
          below={boss
            ? <p data-m3-boss-no-rank style={{ ...sm2Hint, textAlign: 'center', margin: 0 }}>{tx('Partida de Boss não conta para o ranking nem para os Bits.', 'Boss matches do not count for the ranking or Bits.')}</p>
            : <RankingPanel game={pvp ? 'match3-pvp' : 'match3'} period="monthly" saveId={rankSaveId} language={language} score={score} />}
        />
      ) : (
        <>
          <p className="sm2-sr-only" data-m3-next>
            {bitsNow >= M3_MAX_BITS
              ? tx('Você chegou ao máximo de Bits desta rodada.', 'You reached the Bits maximum for this round.')
              : (isPt ? `Próximo Bit com ${nextBitAt} pontos.` : `Next Bit at ${nextBitAt} points.`)}
          </p>
        </>
      )}
      {boss && (
        <ModalSheet open={rulesOpen && !over && !bossIntro} title={tx('Regras do Boss', 'Boss rules')} onClose={() => setRulesOpen(false)} language={language} placement="center" titulo="inline">
          <ol data-m3-boss-rules-modal style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {boss.rules.map(id => {
              const l = isPt ? bossRuleInfo(id).pt : bossRuleInfo(id).en;
              return (
                <li key={id} data-m3-boss-rule={id} style={{ ...sm2Text, fontSize: 'var(--sm2-text-sm)' }}>
                  <strong style={{ display: 'block' }}>{l.name}</strong>
                  <span>{l.line}</span>
                </li>
              );
            })}
          </ol>
        </ModalSheet>
      )}
      {boss && bossIntro && !over && bossMonster && (
        <BossSplash
          monster={bossMonster.name}
          art={bossMonster.art}
          portrait={bossMonster.portrait}
          kicker="Boss"
          title={tx('Batalha de Boss', 'Boss Battle')}
          titleArt={bossBattleTitleArt(isPt)}
          intro={tx('Esta luta tem 3 regras especiais. Não vale ranking nem Bits; vencer dá 1 Fragmento de Boss.', 'This fight has 3 special rules. No ranking or Bits; winning gives 1 Boss Shard.')}
          cards={boss.rules.map(id => ({ id, ...(isPt ? bossRuleInfo(id).pt : bossRuleInfo(id).en) }))}
          okLabel="OK"
          tapHint={tx('Toque em qualquer lugar para começar', 'Tap anywhere to start')}
          onDone={() => { setBossIntro(false); setClock(BOSS_CLOCK_MS); }}
        />
      )}
    </GameRoot>
  );
}

/** Um chip das regras do BOSS (barra acima da arena). */
const BOSS_CHIP: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 4, minHeight: 32, padding: '2px 10px', boxSizing: 'border-box',
  borderRadius: 999, border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)', color: 'inherit',
  fontFamily: 'inherit', fontSize: 'var(--sm2-text-xs)', lineHeight: 1.2,
};

// ── o poder que sai do combo (D-100, D-102) ────────────────────────────────────────────────────────────────────────────

/** Um poder agendado: onde nasceu (célula do combo), o alvo, onde está quem ataca (aura) e o horário (`slot`; `delay` = ms até começar). Posições relativas ao campo. */
interface Fx { id: number; shot: PowerShot; x0: number; y0: number; x1: number; y1: number; att: { x: number; y: number; size: number } | null; slot: FxSlot; delay: number }

/** Os quadros de um arco suave (curva quadrática) até `(dx, dy)`, `lift` px acima do meio — a viagem não é uma reta seca. Entra e sai com fade. */
function arcFrames(dx: number, dy: number, lift: number, peak: number): Keyframe[] {
  return [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1].map(t => {
    const x = 2 * (1 - t) * t * (dx / 2) + t * t * dx;
    const y = 2 * (1 - t) * t * (dy / 2 - lift) + t * t * dy;
    const sc = t < 0.1 ? 0.6 : t > 0.9 ? 1.4 : 1.1;
    return { transform: `translate(${x}px, ${y}px) scale(${sc})`, opacity: t === 0 || t === 1 ? 0 : peak, offset: t };
  });
}

/**
 * O efeito do combo, em 4 tempos: (1) a AURA do especial (a mesma arte `aura` do `BattleStage`, na cor do elemento, com a classe `sm-bs-pop` e o
 * brilho dourado de `sm-bs-charge`) acende no Soulmon que ataca por ~0,45 s; (2) o poder (arte `orb` do elemento, 70 px; 105 px nos combos 4+; UM só por combo) sai
 * da célula do combo e viaja ~0,95 s em arco, com 2 brilhos de rastro (sem repetir o ícone); (3) no alvo: BURST (arte `impact` + anel; mais uma onda nos 4+) e uma tremida curta
 * do alvo; (4) o número do dano, maior, sobe do alvo. Só `transform`/`opacity`, Web Animations (1 por figura), sem JS por quadro, ≤ 7 elementos por
 * poder. `quick` (cascata longa): só burst + número. Movimento reduzido: sem aura nem viagem — o número já no alvo e um flash estático curto. Mudo.
 */
function PowerFx({ fx, reduced }: { fx: Fx; reduced: boolean }) {
  const orb = useRef<HTMLSpanElement | null>(null);
  const trail1 = useRef<HTMLSpanElement | null>(null);
  const trail2 = useRef<HTMLSpanElement | null>(null);
  const burst = useRef<HTMLSpanElement | null>(null);
  const wave = useRef<HTMLSpanElement | null>(null);
  const num = useRef<HTMLSpanElement | null>(null);
  const { shot, x0, y0, x1, y1, att, slot, delay } = fx;
  const full = slot.mode === 'full' && !reduced;
  const impactAt = delay + (full ? FX_AURA_MS + FX_TRAVEL_MS : 0);
  const orbPx = shot.big ? FX_ORB_PX_BIG : FX_ORB_PX;
  useEffect(() => {
    if (reduced) return;
    const go = (el: HTMLElement | null, frames: Keyframe[], opts: KeyframeAnimationOptions) => { if (el && typeof el.animate === 'function') el.animate(frames, { fill: 'both', ...opts }); };
    if (full) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const lift = Math.min(70, Math.hypot(dx, dy) * 0.28);
      const fly = { duration: FX_TRAVEL_MS, easing: 'cubic-bezier(.45,0,.35,1)' };
      const t0 = delay + FX_AURA_MS;
      go(orb.current, arcFrames(dx, dy, lift, 1), { ...fly, delay: t0 });
      go(trail1.current, arcFrames(dx, dy, lift, 0.55), { ...fly, delay: t0 + 70 });
      go(trail2.current, arcFrames(dx, dy, lift, 0.3), { ...fly, delay: t0 + 140 });
      // o alvo treme um instante quando o poder bate
      const tgt = num.current?.parentElement?.querySelector(shot.target === 'player' ? '[data-m3-player] img' : `[data-m3-enemy="${shot.target + 1}"] img`);
      if (tgt instanceof HTMLElement && typeof tgt.animate === 'function') {
        tgt.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 240, delay: impactAt });
      }
    }
    go(burst.current, [{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'scale(0.9)', opacity: 1, offset: 0.3 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: FX_BURST_MS, delay: impactAt, easing: 'ease-out' });
    go(wave.current, [{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.9, offset: 0.25 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: FX_BURST_MS + 160, delay: impactAt + 110, easing: 'ease-out' });
    go(num.current, [
      { transform: 'translate(-50%, 6px) scale(0.5)', opacity: 0 },
      { transform: 'translate(-50%, -6px) scale(1.3)', opacity: 1, offset: 0.18 },
      { transform: 'translate(-50%, -12px) scale(1)', opacity: 1, offset: 0.7 },
      { transform: 'translate(-50%, -34px) scale(1)', opacity: 0 },
    ], { duration: FX_NUM_MS, delay: impactAt, easing: 'ease-out' });
  }, [reduced, full, x0, y0, x1, y1, delay, impactAt, shot.target]);
  const orbSrc = fxFrame(shot.element, 'orb') ?? elementIcon(shot.element);
  // o projétil aponta para o alvo (a arte tem lado: `utils/fxFacing.ts`)
  const orbMirror = fxFrame(shot.element, 'orb') ? fxMirror(shot.element, 'orb', x1 >= x0 ? 'right' : 'left') : false;
  const impactSrc = fxFrame(shot.element, 'impact') ?? elementIcon(shot.element);
  const auraSrc = fxFrame(shot.element, 'aura');
  const base: CSSProperties = { position: 'absolute', pointerEvents: 'none', zIndex: 3 };
  const glow = `drop-shadow(0 0 ${shot.big ? 10 : 6}px var(--sm2-gold-fill))`;
  // D-103: UM único ícone do poder por combo. O rastro NÃO repete o ícone (eram 3 foguinhos): é só um brilho (sem imagem) que segue o poder.
  const flyer = (ref: React.Ref<HTMLSpanElement>, extra: Record<string, string>) => (
    <span ref={ref} aria-hidden="true" {...extra} style={{ ...base, left: x0 - orbPx / 2, top: y0 - orbPx / 2, width: orbPx, height: orbPx, opacity: 0, filter: glow }}>
      {orbSrc && <img src={orbSrc} alt="" draggable={false} width={orbPx} height={orbPx} style={{ width: orbPx, height: orbPx, imageRendering: 'pixelated', display: 'block', ...(orbMirror ? { transform: 'scaleX(-1)' } : null) }} />}
    </span>
  );
  const glowTrail = (ref: React.Ref<HTMLSpanElement>, k: number) => {
    const px = Math.round(orbPx * k);
    return (
      <span ref={ref} aria-hidden="true" data-m3-trail="" style={{ ...base, left: x0 - px / 2, top: y0 - px / 2, width: px, height: px, borderRadius: '50%', opacity: 0, background: 'radial-gradient(circle, color-mix(in srgb, var(--sm2-gold-fill) 70%, transparent), transparent 70%)' }} />
    );
  };
  const auraPx = att ? att.size * AURA_SCALE * (shot.big ? 1.4 : 1) : 0;
  const ringPx = shot.big ? 96 : 72;
  const ring: CSSProperties = { ...base, left: x1 - ringPx / 2, top: y1 - ringPx / 2, width: ringPx, height: ringPx, boxSizing: 'border-box', borderRadius: '50%', opacity: 0 };
  return (
    <>
      {full && att && (
        // Fusão elemental (F1, 02/11/2026): as peças se juntam, fundem e estouram no Soulmon que ataca; 6 quadros por steps(), uma vez.
        <SpriteFx
          sheet="fusao" size={Math.round(auraPx * 1.15)} ms={FX_AURA_MS} delayMs={Math.round(delay)} still="hide"
          data-m3-fusion-fx=""
          style={{ position: 'absolute', zIndex: 3, left: att.x - (auraPx * 1.15) / 2, top: att.y - (auraPx * 1.15) / 2 }}
        />
      )}
      {full && att && auraSrc && (
        <span
          aria-hidden="true"
          data-m3-aura
          data-m3-aura-element={shot.element}
          data-m3-aura-by={shot.by}
          data-m3-aura-px={Math.round(auraPx)}
          data-m3-fx-start={Math.round(delay)}
          data-m3-fx-dur={FX_AURA_MS + 150}
          className="sm-bs-pop"
          style={{
            ...base, zIndex: 2, left: att.x - auraPx / 2, top: att.y - auraPx / 2, width: auraPx, height: auraPx, borderRadius: '50%',
            background: 'radial-gradient(circle, color-mix(in srgb, var(--sm2-gold-fill) 50%, transparent), transparent 66%)',
            ['--bs-delay' as string]: `${delay}ms`, ['--bs-dur' as string]: `${FX_AURA_MS + 150}ms`,
          } as CSSProperties}
        >
          <img src={auraSrc} alt="" draggable={false} style={{ width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' }} />
        </span>
      )}
      {full && flyer(orb, { 'data-m3-shot': '', 'data-m3-shot-element': shot.element, 'data-m3-shot-by': shot.by, 'data-m3-shot-from': `${Math.round(x0)},${Math.round(y0)}`, 'data-m3-shot-px': String(orbPx), 'data-m3-shot-big': shot.big ? '1' : '0', 'data-m3-fx-start': String(Math.round(delay + FX_AURA_MS)), 'data-m3-fx-dur': String(FX_TRAVEL_MS) })}
      {full && glowTrail(trail1, 0.7)}
      {full && glowTrail(trail2, 0.45)}
      {!reduced && (
        <span ref={burst} aria-hidden="true" data-m3-burst data-m3-fx-start={Math.round(impactAt)} data-m3-fx-dur={FX_BURST_MS} style={{ ...ring, border: '3px solid var(--sm2-gold-ink)', boxShadow: '0 0 12px var(--sm2-gold-fill), inset 0 0 8px var(--sm2-gold-fill)' }}>
          {impactSrc && <img src={impactSrc} alt="" draggable={false} style={{ position: 'absolute', inset: '8%', width: '84%', height: '84%', imageRendering: 'pixelated' }} />}
        </span>
      )}
      {!reduced && shot.big && <span ref={wave} aria-hidden="true" data-m3-wave style={{ ...ring, border: '2px solid var(--sm2-gold-ink)' }} />}
      {reduced && impactSrc && (
        <img src={impactSrc} alt="" aria-hidden="true" draggable={false} data-m3-flash className="sm-bs-pop" style={{ ...base, left: x1 - 24, top: y1 - 24, width: 48, height: 48, imageRendering: 'pixelated', ['--bs-delay' as string]: '0ms', ['--bs-dur' as string]: '350ms' } as CSSProperties} />
      )}
      <span ref={num} aria-hidden="true" className="sm2-num" data-m3-dmg={shot.dmg} data-m3-dmg-target={shot.target} data-m3-dmg-by={shot.by} data-m3-dmg-big={shot.big ? '1' : '0'} style={{ ...base, zIndex: 4, left: x1, top: y1 - 22, transform: 'translate(-50%, 0)', fontWeight: 800, fontSize: shot.big ? 36 : 30, lineHeight: 1, color: shot.by === 'player' ? 'var(--sm2-gold-ink)' : 'var(--sm2-primary-ink)', textShadow: '0 2px 0 var(--sm2-surface), 0 0 2px var(--sm2-surface), 0 0 6px var(--sm2-surface), 0 0 10px var(--sm2-surface)', whiteSpace: 'nowrap', opacity: reduced || !CAN_ANIMATE ? 1 : 0 }}>
        {shot.dmg}
      </span>
    </>
  );
}

// ── uma peça ───────────────────────────────────────────────────────────────────────────────────────────────────────────


interface TileButtonProps {
  tile: Tile | null; element: string; label: string; pos: Pos; focusable: boolean; selected: boolean; hint: boolean; enemyPick?: boolean; clearing: boolean;
  fresh: number; shake: number; reduced: boolean; disabled: boolean;
  onPick: () => void; onPointerDown: (e: ReactPointerEvent) => void; onPointerUp: (e: ReactPointerEvent) => void;
}

const TileButton = forwardRef<HTMLButtonElement, TileButtonProps>(function TileButton(
  { tile, element, label, pos, focusable, selected, hint, enemyPick = false, clearing, fresh, shake, reduced, disabled, onPick, onPointerDown, onPointerUp }, ref,
) {
  const inner = useRef<HTMLButtonElement | null>(null);
  const setRefs = (el: HTMLButtonElement | null) => {
    inner.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as { current: HTMLButtonElement | null }).current = el;
  };
  // queda das peças novas e tremida da troca inválida: Web Animations (sem CSS novo); movimento reduzido ou jsdom: nada.
  useEffect(() => {
    const el = inner.current;
    if (!fresh || reduced || !el || typeof el.animate !== 'function') return;
    el.animate([{ transform: 'translateY(-26px)', opacity: 0.25 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }, [fresh, reduced]);
  useEffect(() => {
    const el = inner.current;
    if (!shake || reduced || !el || typeof el.animate !== 'function') return;
    el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 200 });
  }, [shake, reduced]);

  if (!tile) return <span aria-hidden="true" style={{ aspectRatio: '1 / 1' }} />;
  const art = elementIcon(element);
  const st: CSSProperties = {
    ...sm2Text, position: 'relative', aspectRatio: '1 / 1', minWidth: 0, minHeight: 0, padding: 2, boxSizing: 'border-box', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: selected ? 'var(--sm2-primary-fill)' : enemyPick ? 'color-mix(in srgb, var(--sm2-danger-fill) 18%, var(--sm2-surface))' : tile.stone ? 'var(--sm2-surface-2)' : tile.wild ? 'color-mix(in srgb, var(--sm2-primary-fill) 30%, var(--sm2-surface))' : 'var(--sm2-surface)',
    filter: tile.stone ? 'grayscale(1) brightness(0.7)' : undefined,
    border: `2px solid ${selected ? 'var(--sm2-primary-ink)' : enemyPick ? 'var(--sm2-danger-ink)' : hint ? 'var(--sm2-gold-ink)' : tile.sp ? 'var(--sm2-gold-ink)' : tile.wild ? 'var(--sm2-primary-ink)' : 'var(--sm2-line)'}`,
    borderRadius: 8,
    boxShadow: enemyPick ? '0 0 0 3px var(--sm2-danger-ink)' : hint ? '0 0 0 3px var(--sm2-gold-fill)' : undefined,
    opacity: clearing ? 0 : 1,
    transform: clearing && !reduced ? 'scale(0.55)' : 'none',
    transition: reduced ? 'none' : 'opacity 240ms var(--sm2-ease), transform 240ms var(--sm2-ease)',
    touchAction: 'none',
  };
  return (
    <button
      ref={setRefs}
      type="button"
      tabIndex={focusable ? 0 : -1}
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      data-m3-cell={`${pos.r},${pos.c}`}
      data-m3-kind={tile.k}
      data-m3-special={tile.sp ?? ''}
      data-m3-stone={tile.stone ? '1' : undefined}
      data-m3-wild={tile.wild ? '1' : undefined}
      data-m3-selected={selected ? '1' : '0'}
      data-m3-hint={hint ? '1' : '0'}
      data-m3-enemy-pick={enemyPick ? '1' : '0'}
      onClick={onPick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      style={st}
    >
      {art && <img src={art} alt="" aria-hidden="true" draggable={false} style={{ width: '82%', height: '82%', objectFit: 'contain', imageRendering: 'pixelated', pointerEvents: 'none' }} />}
      {tile.sp && (
        // a especial: setas na direção que limpa (a forma, não só a cor, diz o que ela faz)
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="55%" height="55%" style={{ position: 'absolute', pointerEvents: 'none', color: 'var(--sm2-gold-ink)', opacity: 0.95 }}>
          {tile.sp === 'both'
            ? <path d="M12 1 L16 6 H13.5 V10.5 H18 V8 L23 12 L18 16 V13.5 H13.5 V18 H16 L12 23 L8 18 H10.5 V13.5 H6 V16 L1 12 L6 8 V10.5 H10.5 V6 H8 Z" fill="currentColor" stroke="var(--sm2-surface)" strokeWidth="1" />
            : tile.sp === 'row'
            ? <path d="M2 12 L8 7 V10 H16 V7 L22 12 L16 17 V14 H8 V17 Z" fill="currentColor" stroke="var(--sm2-surface)" strokeWidth="1" />
            : <path d="M12 2 L17 8 H14 V16 H17 L12 22 L7 16 H10 V8 H7 Z" fill="currentColor" stroke="var(--sm2-surface)" strokeWidth="1" />}
        </svg>
      )}
    </button>
  );
});

// ── as DUAS opções ao entrar: Aventura ou PVP (pedido do dono, 26/10/2026; renomeado e invertido em 17/11/2026, REGISTRO §473) ───────────────

/** Quanto esperar a rota `opponents` antes de cair no jogador simulado de reserva (a tela nunca fica presa esperando a rede). */
const PVP_SEARCH_TIMEOUT_MS = 6000;

/**
 * Entrada do jogo. Com `rankSaveId` (a conta do jogador) e sem `challenge`, o jogador escolhe: AVENTURA (o time de 4 com elementos misturados) ou
 * PVP (1 contra 1, elementos básicos fixos). Sem `rankSaveId` ou em modo desafio a Aventura abre direto (o Calabouço não muda).
 * O PVP reaproveita a rota `opponents` do Torneio (`getOpponents`: o SERVIDOR sorteia perto da faixa, simulados inclusos); o cliente escolhe
 * o de level mais parecido (`pickPvpOpponent`) e, sem ninguém, cai num jogador simulado local. Nome e ranking alheios nunca chegam aqui.
 */
export function Match3Game(props: Match3Props) {
  const { language, rankSaveId, challenge, onExit, initialMode } = props;
  const isPt = language === 'pt-BR';
  const [mode, setMode] = useState<'pick' | 'adventure' | 'pvp'>(initialMode ? (initialMode === 'pvp' && !challenge ? 'pvp' : 'adventure') : rankSaveId && !challenge ? 'pick' : 'adventure');
  // BOSS: só depois da escolha Aventura/PVP; a geração da partida é o sorteio (no PVP, antes da busca do oponente)
  const bossAllowed = !!rankSaveId && !challenge;
  if (props.initialChoice && !challenge) return <Match3ChoiceEntry {...props} initialChoice={props.initialChoice} />;
  if (mode === 'adventure') return <Match3Round {...props} bossAllowed={bossAllowed} />;
  if (mode === 'pvp') return <Match3PvpEntry {...props} onBack={() => (initialMode ? onExit() : setMode('pick'))} />;
  return (
    <GameRoot full>
      <GameHeader title="Elemental Fusion" language={language} closeLabel={tx('Sair', 'Exit')} onClose={onExit} />
      <div role="group" aria-label={tx('Escolha o modo', 'Choose a mode')} data-m3-modes style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
        <BotaoEspecial variant="pve" onClick={() => setMode('adventure')} data-m3-mode="adventure">{tx('Aventura', 'Adventure')}</BotaoEspecial>
        <span style={phaseLine}>{tx('Enfrente o time da fenda (4 Soulmon) com elementos misturados.', 'Face the rift team (4 Soulmon) with mixed elements.')}</span>
        <BotaoEspecial variant="pvp" onClick={() => setMode('pvp')} data-m3-mode="pvp">PVP</BotaoEspecial>
        <span style={phaseLine}>{tx('1 contra 1 com outro jogador, poder parecido, 6 elementos básicos.', '1 vs 1 against another player, similar power, 6 basic elements.')}</span>
      </div>
    </GameRoot>
  );
}

/**
 * Entrada do PVP: decide o BOSS primeiro (pela semente da partida, `bossFor`) e só então procura o adversário. Boss no PVP = partida SÓ contra o
 * boss: não busca oponente, não mostra jogador, e segue a regra do boss (Fragmento na vitória; sem Bits, Honra nem ranking; §473).
 * Falha, timeout ou lista vazia = jogador simulado de reserva (nunca trava, nunca cobra).
 */
function Match3PvpEntry(props: Match3Props & { onBack: () => void }) {
  const { language, rankSaveId, playerLevel, onExit, onBack, seed, challenge } = props;
  const isPt = language === 'pt-BR';
  const bossBonus = useTalent('bossChance');
  const [foe, setFoe] = useState<PvpFoe | null>(null);
  const [run, setRun] = useState(0);
  const sd = useMemo(() => (seed === undefined ? freshSeed() : seed + run), [seed, run]);
  const boss = useMemo(() => bossFor(sd, challenge, true, bossBonus) !== null, [sd, challenge, bossBonus]);
  useEffect(() => {
    if (boss) return undefined;
    let dead = false;
    const level = playerLevel ?? 1;
    // Reserva = jogador SIMULADO (kind 'player'): arte de Soulmon de jogador (stand-in estável), sem chave de roster (nada de bestiário nem monstro selvagem).
    const reserva = (): PvpFoe => {
      const rng = mulberry32(freshSeed());
      const { foe: f } = simulatedFoe(level, rng);
      const { roster: _roster, ...jogador } = f;
      return { ...jogador, sprite: opponentSprite({ stage: level >= 40 ? 'champion' : 'rookie', id: `sim-${Math.floor(rng() * 1e9)}` }) };
    };
    const t = setTimeout(() => { if (!dead) { dead = true; setFoe(reserva()); } }, PVP_SEARCH_TIMEOUT_MS);
    const done = (f: PvpFoe) => { if (dead) return; dead = true; clearTimeout(t); setFoe(f); };
    if (!rankSaveId) { done(reserva()); return () => { dead = true; clearTimeout(t); }; }
    getOpponents(rankSaveId)
      .then(r => {
        const o = pickPvpOpponent(r.opponents ?? [], level);
        done(o ? { kind: 'player', level: o.duel?.level ?? level, sprite: opponentSprite(o), ...(typeof o.element === 'string' ? { element: o.element } : {}) } : reserva());
      })
      .catch(() => done(reserva()));
    return () => { dead = true; clearTimeout(t); };
  }, [rankSaveId, playerLevel, sd, boss]);
  const again = () => { setFoe(null); setRun(r => r + 1); };
  if (boss) return <Match3Round key={sd} {...props} seed={sd} bossAllowed onNewOpponent={again} />;
  if (foe) return <Match3Round key={sd} {...props} seed={sd} bossAllowed pvp={foe} onNewOpponent={again} />;
  return (
    <GameRoot full>
      <GameHeader title="Elemental Fusion" language={language} closeLabel={tx('Sair', 'Exit')} onClose={onExit} onBack={onBack} backLabel={tx('Voltar', 'Back')} />
      <p role="status" data-m3-pvp-searching style={phaseLine}>{tx('Procurando um oponente…', 'Finding an opponent…')}</p>
    </GameRoot>
  );
}

/**
 * §488: a partida que veio da LISTA DE 3 (Aventura = elemento, PvP = jogador da rota `opponents`). O "De novo" (`onNewOpponent`) volta para a
 * mesma lista dentro do jogo, com 3 opções novas — nunca inventa adversário (sem jogador simulado local, demo ou monstro no PvP).
 */
function Match3ChoiceEntry(props: Match3Props & { initialChoice: M3Choice }) {
  const { language, rankSaveId, playerLevel, onExit, initialChoice } = props;
  const isPt = language === 'pt-BR';
  const [choice, setChoice] = useState<M3Choice | null>(initialChoice);
  const [run, setRun] = useState(0);
  const mode = initialChoice.mode;
  if (choice) {
    return (
      <Match3Round
        key={`${choice.seed}:${run}`} {...props} seed={choice.seed} bossAllowed
        pvp={choice.mode === 'pvp' && !choice.boss ? choice.foe : undefined}
        adventureElement={choice.mode === 'adventure' ? choice.element : undefined}
        onNewOpponent={() => setChoice(null)}
      />
    );
  }
  return (
    <GameRoot full>
      <GameHeader title="Elemental Fusion" language={language} closeLabel={tx('Sair', 'Exit')} onClose={onExit} />
      <Match3Escolha language={language} mode={mode} saveId={rankSaveId} playerLevel={playerLevel} onFight={c => { setChoice(c); setRun(r => r + 1); }} />
    </GameRoot>
  );
}

export default Match3Game;
