/**
 * A ARENA — cinco rodadas contra criaturas do bestiário, em GRUPO (N × 1), com o anel de 17
 * elementos e a habilidade especial da ficha do jogador.
 *
 * ## Combate v3 (PR3b, `docs/squad-alpha-runs/combate-v3-01`, contexto §2.15–§2.17)
 *
 * O MOTOR é o núcleo v3 (`utils/combate/`): o pet é `soulCombatant(estado)` (level e ramo → ATK/DEF/SPD/HP,
 * bônus 0), o especial é `specialOf(família)` com a área da skill (`StageSkill.area`) e os inimigos são
 * RELATIVOS ao level dele (`arenaFoe`) — as 5 rodadas de `ARENA_ROUND_COMP`, todos lutando ao mesmo
 * tempo (`groupFightSteps`). O bestiário só dá o sabor (nome, elemento, sprite), sorteado com a SEMENTE
 * da run — nunca `Math.random`. O jogo decide as regras em `utils/arena.ts`; o relógio da cena é
 * `games/useGroupBattle.ts`, que consome os eventos do gerador no relógio do núcleo.
 *
 * O dono TORCE tocando na tela (a barra de cheer despeja energia no pet); com a energia cheia o
 * núcleo pede o ANEL (o relógio pausa) e a nota volta como multiplicador do especial; quando o
 * inimigo solta o dele, o jogador pode ESQUIVAR deslizando o dedo. A defesa dos golpes normais é
 * AUTOMÁTICA (`utils/autoDefesa.ts`): é o `hitScale` do lado do inimigo.
 *
 * ## O que a Arena NÃO faz
 *
 * Não cobra corações, não toca na barra de cuidado do pet e não tem porta de entrada paga — a mesma
 * regra da Masmorra (`DungeonGame`). Perder (ou empatar) custa a run e mais nada, e não mexe em `hp`
 * nem em corações do save (REGISTRO §20.1). Isto é decisão de produto do `CLAUDE.md` ("encoraja —
 * NUNCA um cobrador"), não detalhe de implementação.
 *
 * ## A superfície (canvas Jogos, DECISÕES §25)
 *
 * A luta é a `BattleStage` em tela cheia; as outras fases (carregando, intro, rodada limpa, fim) são o
 * VISOR 348×160 (`games/GameKit.tsx`). O erro `sem-motor` é `cloud_off` num `role=status` (é rede,
 * não medalha).
 */
import { efeitoElementoPve } from '../utils/combate/elementEffects';
import { useHexOverrides } from '../hooks/useHexOverrides';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import { hexArenaElements, hexFamily, hexIdentity } from '../utils/hexsmith';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TorcidaLayer } from './games/TorcidaKit';
import { useBattleSpeed, BattleSpeedButton } from './games/BattleSpeed';
import { playDefeat, playVictory } from '../utils/sounds';
import { useGroupBattle, type GroupRound, type GroupScene } from './games/useGroupBattle';
import { dexIdsOfFoe } from '../utils/elementDex';
import { useStrayPlayerEncounters } from '../utils/strayPlayerEncounter';
import { wildFoeLabel } from '../utils/wildFoeLabel';
import { essenceDropsOfFoe, type EssenceDrop } from '../utils/essences';
import { isStraySeed } from '../utils/strayFoes';
import { RING_TAG, DODGE_TAG, PERSONAL_TAG, ELEMENT_ADVANTAGE_TAG } from './games/pveTags';
import { CHEER_TAPS_FULL } from '../utils/energia';
import { BattleStage, BATTLE_LAYER_STYLE } from './games/BattleStage';
import { LoadingComDicas, esperarLoadingNaTela } from './loading/LoadingComDicas';
import { entrarNaSuperficie } from '../utils/musica';
import { fxElementId, prefersReducedMotion, elementStrikeForm, foeStrikeForm, specialLabel, foeSpecialLabel, familiaDoNomeInimigo } from '../utils/combatFx';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { fighterIdentity } from '../utils/fighterIdentity';
import { elementoNomeDe } from '../utils/soulProfile/ficha/elementoNome';
import { autoDefense, defenseRoll, newDefenseSeed } from '../utils/autoDefesa';
import { Icon } from './ui/Icon';
import { InfoTip } from './ui/InfoTip';
import { sm2Button, sm2Text, SM2_SHADOW_CARD } from './form/FormKit';
import { ResultScreen } from './games/ResultScreen';
import { RiftResultExtras } from './games/RiftResultExtras';
import { essenceLedgerRows } from '../utils/resultEssences';
import { arenaRoundDrops } from '../utils/arenaUltimoAdversario';
import { ArenaCuraModal } from './games/ArenaCuraModal';
import { GameRoot, GameHeader, GameVisor, VisorSprite, VisorSparks, StatTag, phaseTitle, phaseLine } from './games/GameKit';
import { arenaFoesOfSeed, arenaSceneOfSeed } from '../utils/arenaSorteio';
import { preloadImages } from '../utils/preloadImage';
import { getDungeonEnemySprite, getSpriteForStage } from '../utils/sprites';
import { usePetScale } from '../hooks/usePetScale';
import { petScaleStyle } from '../utils/spriteScale';
import { novoSoulmonById, rosterSpriteOf, rosterSpriteOfUltra } from '../utils/novosSoulmon';
import { combineAdvantage, typeAdvantage, typeOfStage } from '../utils/typeAdvantage';
import { RAVEN_ENTRY, rosterEntryOfKey, tipoDoInimigo } from '../utils/enemyRoster';
import { COMBINADOS_ART, INIMIGOS_API_ART } from '../utils/enemyRosterArt';
import {
  ARENA_ROUNDS,
  DEFAULT_ARENA_ATTRIBUTES,
  PERFECT_ACC,
  ROUND_CLEAR_HEAL,
  arenaFoeCastScale,
  arenaFoeSides,
  arenaPlayerCastScale,
  arenaPlayerHitScale,
  arenaElementsFor,
  arenaPlayerSide,
  arenaRoundSeed,
  arenaSpecialElementScale,
  autoDefenseHitScale,
  buildArenaRound,
  elementAdvantage,
  familyOfSkill,
  loadBestiaryPool,
  arenaFoeKey,
  arenaFoeFormKey,
  type ArenaEnemy,
  type ArenaPlayerCfg,
  type BestiaryCreature,
} from '../utils/arena';
import { mulberry32 } from '../utils/combate/rng';
import { CHEER, ENERGY_TRIGGER } from '../utils/combate/specials';
import { hpPoints, statExibido } from '../utils/combate/fight';
import type { GroupResult } from '../utils/combate/group';
import { useGameStateOptional } from '../contexts/GameStateContext';
import { companheiroDoEstado } from '../utils/companheiroInvocado';
import { summonsDoGrupo } from './games/SummonLayer';
import { soulCombatant, type SoulXPState } from '../utils/soulXP';
import { RewardPreview } from './ui/RewardPreview';
import { useTalentBonus, useRiftTalents } from '../contexts/useTalentBonus';
import type { StageSkills } from '../utils/soulProfile/ficha/skills';
import { fichaStageOf } from '../utils/soulProfile/ficha/stageSkillsFor';
import type { FichaStage } from '../utils/soulProfile/ficha/types';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

type Fase =
  | 'carregando' | 'sem-motor' | 'intro'
  | 'luta' | 'rodada-limpa' | 'venceu' | 'perdeu' | 'empatou';

export interface ArenaGameProps {
  evolutionStage: string;
  demoCharacterId?: string;
  language: Language;
  /** As skills da ficha, quando o save as tem. Sem elas a Arena abre com o par
   *  genérico de `buildDefaultArenaSkills` — o perfil do oráculo vive só no
   *  localStorage e não sobe para a nuvem, então um aparelho novo chega aqui
   *  sem ficha e não pode encontrar uma porta fechada. */
  skills?: Partial<Record<FichaStage, StageSkills>>;
  /** Elemento dominante do oráculo: só o FALLBACK da identidade quando o save não tem ficha (igual nas outras telas). */
  petElement?: string;
  /** §232: a base nº 1 do Soulmon combinado; é ela que mede a vantagem. */
  petBase?: string;
  /** Atributos de arena (`getArenaAttributes(ficha)`), quando conhecidos. */
  attrs?: { principal: string; secundario: string };
  /** A SEMENTE da primeira run, escolhida na folha da Arena (`DueloSheet`): o jogador SELECIONA os adversários
   *  (Arena) — o Torneio é o que sorteia. Sem ela (ou na revanche) a semente é nova. */
  seed?: number;
  onEarnPoints?: (points: number, extraCap?: number) => number | void;
  /** Dex de elementos (27/10/2026): ao vencer uma RODADA, os elementos dos inimigos dela. */
  onElementsDefeated?: (ids: readonly string[], drops?: readonly EssenceDrop[]) => void;
  /** Bestiário (31/10/2026): todo inimigo VISTO numa rodada entra na Biblioteca (abas Selvagem/Desgarrado). */
  onEnemySeen?: (enemyKey: string) => void;
  /** A run TERMINOU (vitória, derrota ou empate): o chamador re-sorteia os `ARENA_CHOICES` cards de graça (`applyArenaRunEnd`). Uma vez por run. */
  onRunEnd?: (outcome: 'win' | 'loss' | 'draw') => void;
  /** §222: o valor da escada no save (`arenaLadder`). Congelado no começo de cada run: o card é a luta, mesmo que a vitória grave o novo valor. */
  ladder?: number;
  /** ⚔️ §458: pede 1 convite de Duelo ao começar a run (inclusive "Lutar de novo"). `false` = sem convite: a Arena volta para a folha, onde está a troca por energia. Ausente = sem convite (testes, Torneio). */
  onBeginRun?: () => boolean;
  onExit: () => void;
}

/** Tipo CANÔNICO de cada inimigo da rodada (por espécie, nunca sorteado); sem dado = neutro. */
const tiposDos = (es: readonly ArenaEnemy[]) => es.map(e => tipoDoInimigo(arenaFoeFormKey(e)));

/** A cadeia de arte de um inimigo: a mesma para pintar a rodada e para pré-carregar a próxima. */
const spriteDoInimigo = (e: ArenaEnemy): string =>
  (arenaFoeKey(e) === RAVEN_ENTRY.key ? rosterSpriteOf(RAVEN_ENTRY) : undefined) ?? (e.ramoKey || e.paraleloKey || e.formaKey ? rosterSpriteOf(rosterEntryOfKey((e.ramoKey || e.paraleloKey || e.formaKey)!)!) : undefined) ?? (e.chefeUltra ? (INIMIGOS_API_ART[`${e.chefeUltra}-ultra`] ?? novoSoulmonById(e.chefeUltra)?.sprite('ultra') ?? rosterSpriteOfUltra(e.chefeUltra)) : undefined) ?? (e.artFile ? COMBINADOS_ART[e.artFile] : undefined) ?? novoSoulmonById(e.creature)?.sprite(e.form ?? 'champion') ?? getDungeonEnemySprite(e.tier).sprite;

/** A arte da rodada `n` (cenário da run + inimigos), com o MESMO sorteio de `montarRodada`: entrada e pré-carga do round N+1. */
export const artesDaRodada = (seed: number, n: number, ladder: number, level: number): string[] =>
  [arenaSceneOfSeed(seed).bg, ...arenaFoesOfSeed(seed, n, ladder, level).map(spriteDoInimigo)];

export function ArenaGame({
  evolutionStage, demoCharacterId, language, skills, petElement, petBase, attrs, seed: chosenSeed, onEarnPoints, onElementsDefeated, onEnemySeen, onRunEnd, ladder = 0, onBeginRun, onExit,
}: ArenaGameProps) {
  const elementsDefeatedRef = useRef(onElementsDefeated);
  const enemySeenRef = useRef(onEnemySeen);
  enemySeenRef.current = onEnemySeen;
  elementsDefeatedRef.current = onElementsDefeated;
  // Música (11/10/2026): na Arena toca o "Stone Hall Combat" (se o interruptor "Música" está ligado).
  useEffect(() => entrarNaSuperficie('arena'), []);
  const isPt = language === 'pt-BR';
  const lang = isPt ? 'pt' : 'en';
  const stage = fichaStageOf(evolutionStage);

  const [pool, setPool] = useState<BestiaryCreature[] | null>(null);
  const [fase, setFase] = useState<Fase>('carregando');
  const [bitsGanhos, setBitsGanhos] = useState(0);
  /** Essências que a run rendeu (as mesmas creditadas por `onElementsDefeated`): entram no livro "Ganhou". */
  const [essenciasRun, setEssenciasRun] = useState<EssenceDrop[]>([]);
  const [rodada, setRodada] = useState(1);
  const [inimigos, setInimigos] = useState<ArenaEnemy[]>([]);
  const [pontos, setPontos] = useState(0);
  /** Quanto de HP (fração) o fôlego entre rodadas devolveu: o número do modal "+X HP". */
  const [curaFrac, setCuraFrac] = useState(0);
  /** A confirmação de sair está aberta: a luta espera. */
  const [pausado, setPausado] = useState(false);
  const reduzido = useRef(prefersReducedMotion());

  /** A SEMENTE da run: o sabor das rodadas, o sorteio da defesa, do anel e da esquiva. Nunca `Math.random`. */
  const runSeedRef = useRef(chosenSeed ?? newDefenseSeed());
  /** A semente escolhida vale para a PRIMEIRA luta; a revanche sorteia outra. */
  const chosenSeedRef = useRef(chosenSeed);
  const [seedLuta, setSeedLuta] = useState(() => runSeedRef.current);
  /** Muda a cada rodada: reinicia o relógio da cena. */
  const [fightKey, setFightKey] = useState(0);
  /** O que passa de uma rodada para a outra: HP (fração) e energia do pet. */
  const hpCarryRef = useRef(1);
  const energyCarryRef = useRef(0);
  const rodadaRef = useRef(1);
  const ladderPropRef = useRef(ladder);
  ladderPropRef.current = ladder;
  /** A escada DESTA run: lida em `comecar`, nunca muda durante a luta. */
  const runLadderRef = useRef(ladder);
  const inimigosRef = useRef<ArenaEnemy[]>([]);

  const par = skills?.[stage];
  const basica = par?.basica;
  const especial = par?.especial;
  // A identidade de combate (dono único): o MESMO golpe básico/especial da Masmorra, do Pesadelo, do Torneio e do PvP.
  const hx = useHexOverrides(); // 🔣 Hexsmith: o que os itens equipados reescrevem
  const ident = useMemo(() => hexIdentity(fighterIdentity(par, petElement), hx), [par, petElement, hx]);
  const atributos = attrs ?? DEFAULT_ARENA_ATTRIBUTES;
  // CENÁRIO (28/10/2026): sempre uma das duas arenas do Torneio, fixa durante a run (escolhida pela semente).
  const cenaDaRun = useMemo(() => arenaSceneOfSeed(seedLuta), [seedLuta]);

  // O level e o ramo vêm do estado do save (`soulCombatant`); sem provider (demo, testes) cai no estágio.
  const ctx = useGameStateOptional();
  const gs = ctx?.gameState;
  const estado = useMemo<SoulXPState>(
    () => (gs
      ? { evolutionStage: gs.evolutionStage, perfectDays: gs.perfectDays, powerPoints: gs.powerPoints, harmonyPoints: gs.harmonyPoints, benevolencePoints: gs.benevolencePoints, degeneratedByHP: gs.degeneratedByHP, evoStatFloor: gs.evoStatFloor }
      : { evolutionStage }),
    [gs, evolutionStage],
  );
  const bonusTalento = useTalentBonus(); // canal único de bônus (teto 5%), PR7
  const rift = useRiftTalents(); // Tarefa B: escudo de largada e Bits (fora do canal de 5%)
  const riftRef = useRef(rift);
  riftRef.current = rift;
  const jogador = useMemo<ArenaPlayerCfg>(() => ({
    combatant: soulCombatant(estado, bonusTalento),
    family: hexFamily(familyOfSkill(especial), hx),
    efeitoElemento: efeitoElementoPve(hexFamily(familyOfSkill(especial), hx), ident.especial.elemento, hx),
    companheiro: companheiroDoEstado(gs), // PR 2: sempre `null` com a flag desligada
    area: especial?.area?.tipo === 'circulo' ? 'area' : 'single',
    escolaBasica: basica?.escolaId ?? 'combate_fisico',
    // MECÂNICA da vantagem elemental (arena.ts, tabela só das 17 bases): o elemento do SPRITE manda (a identidade, que já é o `petElement`); só sem ele a base da ficha decide.
    tipo: typeOfStage(evolutionStage), // D-110
    elements: hexArenaElements(arenaElementsFor(petElement && petElement !== 'neutro' ? (petBase ? { basica: petBase, especial: petBase } : {}) : { basica: basica?.elementoId, especial: especial?.elementoId }, ident, atributos), hx),
  }), [hx, petElement, petBase, estado, gs, bonusTalento, especial?.familia, especial?.escolaId, especial?.area?.tipo, basica?.escolaId, basica?.elementoId, especial?.elementoId, ident, atributos]);
  const jogadorRef = useRef(jogador);
  jogadorRef.current = jogador;
  const lado = useMemo(() => arenaPlayerSide(jogador), [jogador]);
  const hpMax = hpPoints(lado.combatant.hp);

  /* Fim de run (04/11/2026, dono): avisa UMA vez por run, para os cards da Arena (`ARENA_CHOICES`, §370) serem sorteados de novo sem gastar reroll.
     A chave é a semente da luta: a revanche (semente nova) é outra run. */
  const runEndRef = useRef(onRunEnd);
  runEndRef.current = onRunEnd;
  const fimAvisadoRef = useRef<number | null>(null);
  useEffect(() => {
    if (fase !== 'venceu' && fase !== 'perdeu' && fase !== 'empatou') return;
    if (fimAvisadoRef.current === seedLuta) return;
    fimAvisadoRef.current = seedLuta;
    runEndRef.current?.(fase === 'venceu' ? 'win' : fase === 'perdeu' ? 'loss' : 'draw');
  }, [fase, seedLuta]);

  /** Sprite por inimigo, sorteado UMA vez por rodada — sortear na pintura trocaria o bicho a cada re-render. */
  const [sprites, setSprites] = useState<string[]>([]);

  useEffect(() => {
    let vivo = true;
    loadBestiaryPool()
      .then(async p => { await esperarLoadingNaTela(); if (vivo) { setPool(p); setFase('intro'); } })
      // O pool é um import dinâmico de ~104 KB. Falhar nele (rede, cache
      // frio, bloqueio) não pode virar tela branca: a Arena diz o que houve e
      // oferece a saída, em vez de ficar girando para sempre.
      .catch(() => { if (vivo) setFase('sem-motor'); });
    return () => { vivo = false; };
  }, []);

  const montarRodada = useCallback((n: number, poolAtual: BestiaryCreature[]) => {
    // O sabor da rodada vem da semente da run (determinístico: a mesma run, os mesmos bichos).
    const novos = arenaFoesOfSeed(runSeedRef.current, n, runLadderRef.current, jogadorRef.current.combatant.level); // a MESMA função do card da DueloSheet
    inimigosRef.current = novos;
    rodadaRef.current = n;
    setInimigos(novos);
    for (const e of novos) { const k = arenaFoeKey(e); if (k) enemySeenRef.current?.(k); }
    setSprites(novos.map(spriteDoInimigo));
    setFightKey(k => k + 1);
    setFase('luta');
  }, []);

  const beginRunRef = useRef(onBeginRun);
  beginRunRef.current = onBeginRun;
  const exitRef = useRef(onExit);
  exitRef.current = onExit;
  const comecar = useCallback(() => {
    if (!pool) return;
    if (beginRunRef.current && !beginRunRef.current()) { exitRef.current(); return; } // sem convite: volta à folha (troca por energia)
    runSeedRef.current = chosenSeedRef.current ?? newDefenseSeed();
    chosenSeedRef.current = undefined;
    runLadderRef.current = ladderPropRef.current;
    setSeedLuta(runSeedRef.current);
    hpCarryRef.current = 1;
    energyCarryRef.current = 0;
    setEssenciasRun([]);
    setPontos(0);
    setRodada(1);
    setBitsGanhos(0);
    montarRodada(1, pool);
  }, [pool, montarRodada]);

  /** Entrada direta: pool carregado = a run começa (uma vez; a semente/escada congelam em `comecar`, convite recusado volta à folha). */
  const autoIniciouRef = useRef(false);
  useEffect(() => {
    if (fase !== 'intro' || !pool || autoIniciouRef.current) return;
    autoIniciouRef.current = true;
    comecar();
  }, [fase, pool, comecar]);

  /** A rodada que o núcleo vai lutar: lê as refs no começo da luta (sempre o estado mais novo). */
  const rodadaDoNucleo = useCallback((): GroupRound => {
    const p = jogadorRef.current;
    const r = rodadaRef.current - 1;
    const seed = runSeedRef.current;
    const els = inimigosRef.current.map(e => e.elements);
    return {
      player: { ...arenaPlayerSide(p), startShield: r === 0 ? riftRef.current.startShield : 0 }, // só na 1ª rodada
      foes: arenaFoeSides(p, r, els, runLadderRef.current, inimigosRef.current.some(e => e.chefeUltra), runSeedRef.current, tiposDos(inimigosRef.current)),
      seed: arenaRoundSeed(seed, r),
      startHp: hpCarryRef.current,
      startEnergy: energyCarryRef.current,
      options: { fairStart: true }, // §195: o pet não começa atrás do grupo
      hitScale: (who, n) => (who === 0
        ? arenaPlayerHitScale(p)
        // a defesa AUTOMÁTICA: o sorteio sai da semente da run e do nº do golpe sofrido (nunca de Math.random)
        : autoDefenseHitScale(autoDefense(defenseRoll(seed, 100000 + who * 1000 + n), { perfect: PERFECT_ACC }).acc)),
      castScale: ({ who, ring, dodge, foesHp }) => (who === 0
        ? arenaPlayerCastScale(p, ring ?? 'ruim', arenaSpecialElementScale(p, els, foesHp))
        : arenaFoeCastScale(dodge ?? 'nada')),
    };
  }, []);

  const cena = useCallback((): GroupScene => {
    const p = jogadorRef.current;
    const foes = arenaFoeSides(p, rodadaRef.current - 1, inimigosRef.current.map(e => e.elements), runLadderRef.current, inimigosRef.current.some(e => e.chefeUltra), runSeedRef.current, tiposDos(inimigosRef.current));
    return {
      playerMaxHp: hpPoints(arenaPlayerSide(p).combatant.hp),
      foeMaxHp: foes.map(f => hpPoints(f.combatant.hp)),
      playerElement: (sp: boolean) => fxElementId(sp ? ident.especial.elemento : ident.basico.elemento),
      foeElement: (i: number) => fxElementId(inimigosRef.current[i]?.element ?? inimigosRef.current[i]?.elements[0]),
      // A FORMA do golpe vem da skill da FICHA (escola; sem ficha, do elemento) — nunca de índice ou sorteio.
      playerKind: (sp: boolean) => (sp ? ident.especial.forma : ident.basico.forma),
      playerImpact: sp => (sp ? ident.especial : ident.basico).impacto || meleeImpactOf({ element: sp ? ident.especial.elemento : ident.basico.elemento, key: chaveDaIdentidade(ident) }),
      foeImpact: (foe: number, sp: boolean) => { const e = inimigosRef.current[foe]; const el = e?.element ?? e?.elements[0]; const fk = e ? arenaFoeFormKey(e) : undefined; return meleeImpactOf({ element: el, key: e?.nameEn ?? String(foe), name: e ? `${e.namePt} ${e.nameEn}` : null, forma: foeStrikeForm(el, sp ? 'especial' : 'basica', fk), ...(sp ? {} : { formKey: fk }) }); },
      foeKind: (foe: number, sp: boolean) => { const e = inimigosRef.current[foe]; return foeStrikeForm(e?.element ?? e?.elements[0], sp ? 'especial' : 'basica', e ? arenaFoeFormKey(e) : undefined); },
      labels: { blocked: tx('Defendeu!', 'Blocked!'), ring: RING_TAG[lang], dodge: DODGE_TAG[lang] },
      personalTag: PERSONAL_TAG[lang][p.family],
      playerSpecialEscola: ident.especial.escola,
      playerSpecialElemento: ident.especial.elemento,
      // Vantagem elemental (30/10/2026, dono): sai JUNTO DO DANO no inimigo atingido — a mesma conta do combate (`elementAdvantage`).
      advantageTag: (foe: number, sp: boolean) => {
        const alvo = inimigosRef.current[foe];
        const el = alvo ? elementAdvantage((sp ? p.elements?.especial : p.elements?.basica) ?? '', alvo.elements) : 0;
        const adv = Math.sign(combineAdvantage(el, alvo ? typeAdvantage(p.tipo, tipoDoInimigo(arenaFoeFormKey(alvo))) : 0)); // D-110: o selo reflete o adv somado
        return adv === 1 ? ELEMENT_ADVANTAGE_TAG[lang].up : adv === -1 ? ELEMENT_ADVANTAGE_TAG[lang].down : undefined;
      },
    };
  }, [ident, isPt, lang]);

  const aoFimDaRodada = useCallback((res: GroupResult) => {
    if (res.winner === 'player') {
      // Fôlego entre rodadas — a regra da simulação (`ROUND_CLEAR_HEAL`), e é ela que faz a run inteira ser possível.
      const depois = Math.min(1, res.hpLeft + ROUND_CLEAR_HEAL);
      setCuraFrac(Math.max(0, depois - Math.max(0, res.hpLeft)));
      hpCarryRef.current = depois;
      energyCarryRef.current = res.energyLeft;
      // C-1 (run `som-01`): a rodada limpa NÃO toca `playTaskComplete`. PR18 (pedido do dono, 06/10/2026): ganhou o som
      // PRÓPRIO de vitória de combate (`playVictory`, categoria `arcade`) — o corte C-1 continua valendo para o resto.
      playVictory();
      const ids = inimigosRef.current.flatMap(e => dexIdsOfFoe(e));
      if (ids.length > 0) {
        // §384: na última rodada, o último adversário dropa em dobro.
        // D-91 (dono, 08/12): o dobro é creditado, mas a tela mostra o valor normal, sem aviso.
        const porInimigo = inimigosRef.current.map(e => essenceDropsOfFoe(e, e.dropTier));
        const { drops } = arenaRoundDrops(porInimigo, rodadaRef.current >= ARENA_ROUNDS);
        elementsDefeatedRef.current?.(ids, drops);
        const visiveis = porInimigo.flat();
        if (elementsDefeatedRef.current && visiveis.length > 0) setEssenciasRun(prev => [...prev, ...visiveis]);
      }
      setPontos(p => p + inimigosRef.current.reduce((s, e) => s + e.points, 0));
      setFase('rodada-limpa');
    } else {
      // Derrota ou empate: encerra a run, sem custo (não mexe em `hp` nem em corações do save — REGISTRO §20.1).
      // D-92 (19/10/2026): a derrota tem o som NEUTRO próprio (`playDefeat`, `arcade`); o empate fica mudo.
      if (res.winner !== 'draw') playDefeat();
      setFase(res.winner === 'draw' ? 'empatou' : 'perdeu');
    }
  }, []);

  const { speed, cycle: cycleSpeed } = useBattleSpeed();
  const batalha = useGroupBattle({
    // A luta só para quando `aoFimDaRodada` leva a fase embora: o último golpe zera os inimigos e o relógio
    // ainda precisa do `END_BEAT` para o fim aparecer (A3, rodada 7: não desligar por `vivos.length`).
    running: fase === 'luta',
    paused: pausado, reduced: reduzido.current, runKey: fightKey, seed: seedLuta,
    round: rodadaDoNucleo, scene: cena, onEnd: aoFimDaRodada, speed,
  });

  // Durante a rodada N, baixa e decodifica a arte da N+1 (e o cenário da run), com o MESMO sorteio de `montarRodada`.
  useEffect(() => {
    if (fase !== 'luta') return;
    void preloadImages(rodada < ARENA_ROUNDS
      ? artesDaRodada(runSeedRef.current, rodada + 1, runLadderRef.current, jogadorRef.current.combatant.level)
      : [cenaDaRun.bg]);
  }, [fase, rodada, cenaDaRun]);

  const proximaRodada = useCallback(() => {
    if (!pool) return;
    if (rodada >= ARENA_ROUNDS) {
      setBitsGanhos(onEarnPoints?.(pontos, rift.riftBitsCap) ?? pontos); // o creditado (teto diário, com o extra da Agulha de bússola §393), não o pedido
      setFase('venceu');
      return;
    }
    const n = rodada + 1;
    setRodada(n);
    montarRodada(n, pool);
  }, [pool, rodada, pontos, onEarnPoints, montarRodada, rift.riftBitsCap]);

  // Última rodada vencida: sem modal nem tela intermediária, fecha a run direto.
  useEffect(() => {
    if (fase === 'rodada-limpa' && rodada >= ARENA_ROUNDS) proximaRodada();
  }, [fase, rodada, proximaRodada]);

  // §213: desgarrado de JOGADOR por cima de um inimigo da rodada (só arte/rótulo). Raro, determinístico por run+rodada+posição.
  const wildPlayers = useStrayPlayerEncounters(inimigos.map((_, i) => `arena|${runSeedRef.current}|${rodadaRef.current}|${i}`));
  const nomeDe = (e: ArenaEnemy, i?: number) => (i !== undefined && wildPlayers[i] ? wildFoeLabel('rookie', isPt) : isPt ? e.namePt : e.nameEn);
  const sair = tx('Sair', 'Leave');
  const petSprite = getSpriteForStage(evolutionStage, demoCharacterId, 256);
  const petScale = usePetScale(evolutionStage, petSprite);

  /* A LUTA: tela cheia, profundidade de Game Boy, barra de HP e de energia nos pés, golpes com a arte do
     elemento. Enquanto o estado do relógio ainda é o da rodada anterior (`stateKey`), a cena pinta a rodada
     nova cheia — sem piscar os inimigos caídos da anterior. */
  /* Entre rodadas (04/11/2026, dono): a luta fica CONGELADA na tela (o cenário da Arena não some) e o modal padrão
     mostra a vida recuperada. A última rodada vencida não abre modal: vai direto ao fim da run (efeito acima). */
  const entreRodadas = fase === 'rodada-limpa' && rodada < ARENA_ROUNDS;
  if (fase === 'luta' || entreRodadas) {
    const pronto = batalha.stateKey === fightKey;
    const foesLado = arenaFoeSides(jogador, rodada - 1, inimigos.map(e => e.elements), runLadderRef.current, inimigos.some(e => e.chefeUltra), runSeedRef.current, tiposDos(inimigos));
    const hpFrac = pronto ? batalha.hp : hpCarryRef.current;
    const foesHp = (i: number) => (pronto ? (batalha.foesHp[i] ?? 1) : 1);
    const alvoIdx = pronto ? batalha.target : Math.max(0, inimigos.findIndex((_, i) => foesHp(i) > 1e-9));
    return (
      <TorcidaLayer
        onTap={batalha.cheer}
        active={!entreRodadas && !pausado && batalha.phase === 'idle'}
        isPt={isPt}
        style={BATTLE_LAYER_STYLE}
        mascot
        cheerRatio={pronto ? batalha.meter / CHEER_TAPS_FULL : 0}
        swipeActive={batalha.phase === 'dodge'}
        onSwipe={batalha.swipe}
      >
        <BattleStage
          summon={summonsDoGrupo(batalha.summon, jogador.companheiro)}
          scene={cenaDaRun.bg}
          specialLabel={specialLabel(isPt, especial, hexFamily(familyOfSkill(especial), hx))}
          foeSpecialLabel={(f, i) => foeSpecialLabel(isPt, f.element, f.name, familiaDoNomeInimigo(foesLado[i ?? 0]?.special))}
          isPt={isPt}
          me={{
            key: 'me', sprite: petSprite, scale: petScale, stageIcon: evolutionStage, name: tx('Você', 'You'), hp: Math.round(Math.max(0, hpFrac) * hpMax), maxHp: hpMax,
            // o que se VÊ = a identidade (par incluso), SEMPRE — com ou sem ficha (o fallback é o elemento do oráculo, `petElement`). Antes, sem ficha
            // no estágio, caía em `atributos.principal` (o `vigor` padrão: o "marronzinho"). A vantagem segue em `elements` (base).
            element: fxElementId(ident.basico.elemento),
            energy: (pronto ? batalha.petEnergy : energyCarryRef.current) / ENERGY_TRIGGER,
            status: pronto ? batalha.status.me : undefined,
            // PR18: o trecho da barra de especial que a torcida em andamento já encheu (só UI; o motor soma na descarga).
            cheerPending: pronto ? (batalha.meter / CHEER_TAPS_FULL) * (CHEER.energyPerDischarge / ENERGY_TRIGGER) : 0,
          }}
          foes={inimigos.map((e, i) => {
            const max = hpPoints(foesLado[i].combatant.hp);
            return {
              key: i, sprite: wildPlayers[i]?.spriteUrl ?? sprites[i], stage: e.tier, caminho: tipoDoInimigo(arenaFoeFormKey(e)) ?? undefined, name: nomeDe(e, i), hp: Math.round(Math.max(0, foesHp(i)) * max), maxHp: max,
              element: fxElementId(e.element ?? e.elements[0]), down: foesHp(i) <= 1e-9,
              // só quem tem especial (o chefe e, §222, toda forma acima de Rookie) mostra a barra de energia
              energy: foesLado[i].special && pronto ? (batalha.foeEnergy[i] ?? 0) / ENERGY_TRIGGER : undefined,
              status: pronto ? batalha.status.foes[i] : undefined,
            };
          })}
          target={alvoIdx}
          picked={pronto ? batalha.picked : null}
          onPickFoe={batalha.pickTarget}
          action={pronto ? batalha.action : null}
          hit={pronto ? batalha.hits : []}
          charging={pronto && batalha.charging}
          ring={pronto ? batalha.ring : null}
          onRingGrade={batalha.resolveRing}
          dodge={pronto ? batalha.dodge : null}
          onDodge={batalha.swipe}
          petDodge={pronto ? batalha.petDodge : null}
          fast={speed > 1}
          mechLabels={{
            strike: tx('Golpear', 'Strike'),
            dodgeLeft: tx('Esquivar para a esquerda', 'Dodge left'),
            dodgeRight: tx('Esquivar para a direita', 'Dodge right'),
          }}
          title={`${tx('Arena', 'Arena')} · ${rodada}/${ARENA_ROUNDS}`}
          closeLabel={sair}
          onClose={onExit}
          exitConfirm={{
            title: tx('Sair da Arena? Esta corrida se perde.', 'Leave the Arena? This run will be lost.'),
            stay: tx('Continuar', 'Keep going'),
            leave: sair,
          }}
          onPauseChange={setPausado}
        >
          {/* Gancho de estado (sem texto): em que passo a luta está. */}
          <span hidden data-arena-fase={fase} />
          {fase === 'luta' && <BattleSpeedButton speed={speed} onCycle={cycleSpeed} isPt={isPt} corner />}
        </BattleStage>
        {entreRodadas && (
          <ArenaCuraModal language={isPt ? 'pt-BR' : 'en-US'} antes={Math.max(0, hpCarryRef.current - curaFrac)} depois={hpCarryRef.current}
            pontos={Math.round(curaFrac * hpMax)} rodada={rodada} totalRodadas={ARENA_ROUNDS} onNext={proximaRodada} />
        )}
      </TorcidaLayer>
    );
  }

  return (
    <GameRoot moldura={{ tela: 'arena-livre', title: tx('Arena livre', 'Free Arena') }}>
      <TorcidaLayer onTap={batalha.cheer} active={false} isPt={isPt} style={{ flex: '1 0 auto' }}>
      <GameHeader
        run={false}
        title={tx('Arena', 'Arena')}
        closeLabel={sair}
        onClose={onExit}
        onPauseChange={setPausado}
      />

      {fase === 'carregando' && (
        <>
          <LoadingComDicas language={language} />
          <GameVisor height={80} scene={cenaDaRun.bg}>
            <VisorSprite src={petSprite} alt="" style={{ left: '50%', marginLeft: -64, bottom: 8, ...petScaleStyle(petScale) }} data-visor-pet />
          </GameVisor>
          <p style={{ ...phaseLine, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px 0' }}>
            <Icon name="sync" size={24} tone="primary" className="animate-spin" />
            {tx('Chamando os desafiantes…', 'Calling the challengers…')}
          </p>
        </>
      )}

      {/* ESTADO DE ERRO, e não tela branca. O pool do bestiário é um import
          dinâmico; falhar nele é plausível (rede, cache frio) e o jogador
          precisa saber que não foi ele — é rede, não medalha: `cloud_off` 48
          `muted` num card `role=status` + "Go back" `outline` (D-J11). */}
      {fase === 'sem-motor' && (
        <div
          role="status"
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8,
            padding: 12, backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)',
            borderRadius: 'var(--sm2-radius-md)', boxShadow: SM2_SHADOW_CARD,
          }}
        >
          <Icon name="cloud_off" size={48} tone="muted" />
          <p style={{ ...sm2Text, margin: 0 }}>
            {tx('Não consegui carregar os desafiantes agora. Isso costuma ser conexão — tente de novo daqui a pouco.', "I could not load the challengers right now. This is usually the connection — try again in a bit.")}
          </p>
        </div>
      )}

      {/* Sem tela de entrada (dono, 17/11/2026): o "Lutar" do card já inicia a run. Enquanto `comecar` roda (1 quadro), o visor segue como no "carregando". */}
      {fase === 'intro' && (
        <GameVisor height={80} scene={cenaDaRun.bg}>
          <VisorSprite src={petSprite} alt="" style={{ left: '50%', marginLeft: -64, bottom: 8, ...petScaleStyle(petScale) }} data-visor-pet />
        </GameVisor>
      )}

      {/* Fim da run: tela padrão (Proposta D). A "rodada limpa" acima é intermediária (a run segue) e fica COMPACTA, inline: não é resultado. */}
      {(fase === 'venceu' || fase === 'perdeu' || fase === 'empatou') && (
        <RiftResultExtras extraCap={rift.riftBitsCap}>
        <ResultScreen
          playAgainIcon={lotIconName('arena', 'duelo')} playAgainArt={lotIconArt('arena', 'duelo')} dailyEvent="arena"
          language={language}
          outcome={fase === 'venceu' ? 'win' : fase === 'empatou' ? 'calm' : 'tired'}
          gameName="Arena"
          title={fase === 'venceu'
            ? tx('Arena vencida', 'Arena cleared')
            : fase === 'empatou'
              ? tx('Empate', 'Draw')
              : tx('Arena encerrada', 'Arena over')}
          line={fase === 'venceu'
            ? (isPt ? `As ${ARENA_ROUNDS} rodadas, na sequência.` : `All ${ARENA_ROUNDS} rounds, back to back.`)
            : fase === 'empatou'
              ? tx('Vocês caíram juntos. Não custou nenhum coração, só a run.', 'You both held your ground. It cost no hearts, only the run.')
              : tx('Não custou nenhum coração, só a run. Ele está recuperando o fôlego.', 'It cost no hearts, only the run. He is catching his breath.')}
          hero={{ label: tx('Rodadas vencidas', 'Rounds cleared'), value: fase === 'venceu' ? ARENA_ROUNDS : Math.max(0, rodada - 1) }}
          ledger={[{ key: 'bits', kind: 'bits', value: fase === 'venceu' ? bitsGanhos : 0 }, ...essenceLedgerRows(essenciasRun)]}
          emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={petSprite}
          opponentSrc={sprites[sprites.length - 1]}
          scene={cenaDaRun.bg}
          /* Vitória não pode soar como derrota (dono, 04/11/2026): venceu = "Lutar de novo"; derrota/empate = "Tentar de novo". */
          playAgainLabel={fase === 'venceu' ? tx('Lutar de novo', 'Battle again') : tx('Tentar de novo', 'Try again')}
          onPlayAgain={comecar}
          homeLabel={sair}
          onHome={onExit}
        />
        </RiftResultExtras>
      )}
      </TorcidaLayer>
    </GameRoot>
  );
}
