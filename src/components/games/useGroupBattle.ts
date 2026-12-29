/**
 * A LUTA EM GRUPO EM CENA — o relógio da Arena no núcleo v3 (PR3b, `contexto.md` §2.15 P2/P4 e §2.17).
 *
 * O NÚCLEO (`utils/combate/group.ts`, `groupFightSteps`) decide TUDO: quando cada um ataca, quanto
 * dano dá, quando a energia enche, quem cai. Este hook só decide COMO a cena mostra, no relógio do
 * núcleo (segundos de luta, 1:1 com o relógio de parede):
 *
 *  · cada evento `attack` / `tick` / `ko` chega no instante `t` dele; a animação do golpe começa
 *    `impactMs` antes, e o número e a barra só mudam NO IMPACTO. Se o evento seguinte chega com a
 *    animação ainda rodando, ela é cortada no impacto (a ação nova troca a antiga);
 *  · o `cast` do PET PAUSA o relógio: o anel encolhe sobre o alvo e a nota (`ruim`/`bom`/`ótimo`)
 *    volta ao núcleo como o multiplicador do especial; o cast do INIMIGO pausa e abre a esquiva;
 *  · o especial em ÁREA devolve um evento por alvo no mesmo instante: todos os hits aparecem juntos;
 *  · a energia do pet vem do evento ("uma barra, um uso"); a dos inimigos com especial é derivada
 *    das mesmas taxas do núcleo (`ENERGY`) só para a barrinha da cena;
 *  · a TORCIDA: os toques enchem a barra de cheer (`cheerTap`, no máximo `CHEER.tapsCapPerBucket` por
 *    janela de `CHEER.bucketSeconds` do relógio da luta); ao encher, ela despeja uma descarga que o
 *    núcleo recolhe por `cheerDrain`;
 *  · pausa (a confirmação de sair) congela o relógio, e o relógio é fatiado em 100 ms.
 *
 * Determinismo: o sorteio do anel e da esquiva sai da SEMENTE (`ringSpec`/`dodgeSpec`), a defesa
 * automática é a `hitScale` da rodada (também da semente) — nunca `Math.random` (um teste de grep trava).
 * Movimento reduzido: sem investida/projétil (a cena cuida) e o anel segue desenhado por JS.
 * ESPECIAIS EM SÉRIE (11/10/2026): o `cast` já pausa o relógio da luta; depois da batida o hook espera a CAUDA do efeito
 * (`specialTailMs`) antes do próximo golpe de QUALQUER lado — dois especiais próximos nunca se atropelam, e nada do núcleo muda.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

/** Modo rápido (speed > 1): a nota fixa do especial do pet, o meio da faixa do anel (`ruim` < `bom` < `otimo`). */
export const RAPIDO_RING_GRADE: RingGrade = 'bom';

/** §202: a pausa entre o anúncio do especial (a carga) e o anel de tempo aparecer (ms). */
export const RING_LEAD_MS = 1000;
/** Pausa de apresentação depois do 2º golpe do companheiro no Pesadelo (só visual: o relógio da luta segue parado). */
export const COMP_STRIKE_TAIL_MS = 250;
import type { StageAction, StageHit } from './BattleStage';
import {
  impactMs, introMs, specialTailMs, isSelfOnlySpecial, castStatus, clearHolders, emptyStatusBoard, isCurseSpecial, stageStatusOf, tickStatus, withRealFx,
  type StageActionKind, type StageStatus, type StatusBoard, type StrikeForm,
} from '../../utils/combatFx';
import { efeitoVisivel } from '../../utils/combate/elementEffects';
import { cheerTap, dodgeGrade, dodgeSpec, ringSpec, type DodgeGrade, type DodgeSpec, type RingGrade, type RingSpec } from '../../utils/energia';
import { groupFightSteps, type GroupEvent, type GroupOptions, type GroupResult } from '../../utils/combate/group';
import { escolherAlvo, tocarAlvo } from '../../utils/combate/alvo';
import type { FightSide } from '../../utils/combate/fight';
import { CHEER, ENERGY, ENERGY_TRIGGER } from '../../utils/combate/specials';
import type { ImpactoMelee } from '../../utils/combate/golpeImpacto';

/** Pausa entre o último golpe de uma luta e o aviso de fim (o inimigo cai, o pet respira). */
const END_BEAT_MS = 900;
/** O relógio é fatiado para a pausa e o cancelamento valerem na hora. */
const SLICE_MS = 100;
/** Quando o golpe chega com a animação anterior ainda rodando: o mínimo que a nova ainda tem de ser vista. */
const CUT_MIN_S = 0.15;
const EPS = 1e-9;

/** A rodada que o jogo entrega ao relógio (o hook não conhece a Arena). */
export interface GroupRound {
  player: FightSide;
  foes: readonly FightSide[];
  /** Semente do núcleo desta rodada. */
  seed: number;
  startHp: number;
  startEnergy: number;
  /** Multiplicador do n-ésimo golpe básico de `who` (0 = pet, 1+i = inimigo i): defesa automática e forma da escola. */
  hitScale(who: number, n: number): number;
  /** O multiplicador do cast: no do pet recebe a nota do anel; no do inimigo, a da esquiva. */
  castScale(i: { who: number; ring: RingGrade | null; dodge: DodgeGrade | null; foesHp: readonly number[] }): number;
  /** Opcional: ajusta as opções do núcleo (ex.: `areaEfficiency` nos ensaios). */
  options?: Partial<GroupOptions>;
}

export interface GroupScene {
  /** HP máximo (absoluto) do pet e de cada inimigo, só para os números da cena. */
  playerMaxHp: number;
  foeMaxHp: readonly number[];
  playerElement(special: boolean): string;
  foeElement(foe: number): string;
  /** A FORMA do golpe do pet — da SKILL dele (básica ou especial). Nunca de índice/sorteio. */
  playerKind(special: boolean): StrikeForm;
  foeKind(foe: number, special: boolean): StrikeForm;
  /** Corte × concussão do golpe CORPO A CORPO (05/11/2026; `utils/combate/golpeImpacto.ts`). Só visual; ausente = corte. */
  playerImpact?(special: boolean): ImpactoMelee;
  foeImpact?(foe: number, special: boolean): ImpactoMelee;
  /** PR16: a ESCOLA do especial do pet (só decide o SELO: `maldicao` + família `defDebuff` mostra MALDIÇÃO, mecânica e balanço iguais). Inimigos não têm escola. */
  playerSpecialEscola?: string | null;
  /** §228: o ELEMENTO do especial do pet (o original, derivado incluso): decide o selo do efeito. */
  playerSpecialElemento?: string | null;
  /** Selos curtos (já traduzidos). */
  labels: { blocked: string; ring: Record<RingGrade, string>; dodge: Partial<Record<DodgeGrade, string>> };
  /** Selo no pet quando o especial dele é pessoal (cura, escudo, buff): sem dano para mostrar. */
  personalTag?: string;
  /** VANTAGEM ELEMENTAL (30/10/2026, dono): texto que vai JUNTO DO DANO no inimigo quando o golpe do pet é ±1 (`elementAdvantage`).
   *  Quando existe, toma o lugar da nota do anel no número; neutro (`undefined`) mantém a nota do anel. */
  advantageTag?(foe: number, special: boolean): string | undefined;
}

export interface GroupBattleOptions {
  running: boolean;
  paused: boolean;
  reduced: boolean;
  /** Muda a cada rodada: reinicia o relógio com a rodada nova. */
  runKey: number;
  /** Semente da run: o anel e a esquiva. */
  seed: number;
  round: () => GroupRound;
  scene: () => GroupScene;
  onEnd: (r: GroupResult) => void;
  /** `false` = sem torcida (Masmorra e Pesadelo, contexto §2.19): `cheer()` não faz nada e nenhuma descarga entra no núcleo. Padrão: `true`. */
  torcida?: boolean;
  /** AVANÇO RÁPIDO (11/10/2026, REGISTRO §36): fator do relógio da cena (1 = tempo real). Só encurta a ESPERA entre eventos; o núcleo
   *  decide a luta pela semente, então o resultado é o mesmo em qualquer fator. Acima de 1 o golpe básico fica no modo reduzido
   *  (flash no alvo; o especial roda em tempo real) para a arte acompanhar o relógio. Pode mudar no meio da luta sem reiniciá-la. */
  speed?: number;
  /** No avanço rápido cada toque de torcida vale `speed` toques: o relógio da luta corre mais, o dedo não (Pesadelo, 29/12/2026). */
  torcidaAcompanhaVelocidade?: boolean;
  /** ESPECIAL AUTOMÁTICO (11/10/2026, REGISTRO §36): com ele o anel e a esquiva NÃO abrem — a nota de cada especial vem daqui
   *  (sorteio com semente, `dungeonFight.autoRingGrade/autoDodgeGrade`). Sem ele (Arena, Duelo, Pesadelo) o jogador toca e desliza como antes. */
  autoSpecial?: { ring(n: number): RingGrade; dodge(n: number): DodgeGrade };
}

/** Sem companheiro em cena: a MESMA referência vazia sempre (não re-renderiza a cena à toa). */
const SEM_COMPANHEIRO: readonly number[] = [];

const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export interface GroupBattle {
  action: StageAction | null;
  hits: StageHit[];
  /** Fração de HP do pet e de cada inimigo (0..1). */
  hp: number;
  foesHp: number[];
  /** Energia do pet (0..ENERGY_TRIGGER) e dos inimigos (0 nos sem especial). */
  petEnergy: number;
  foeEnergy: number[];
  /** A barra de CHEER (toques acumulados). */
  meter: number;
  phase: 'idle' | 'ring' | 'dodge';
  ring: { spec: RingSpec; foe: number; key: number } | null;
  dodge: { spec: DodgeSpec; key: number } | null;
  petDodge: { id: number; dir: -1 | 1 } | null;
  charging: boolean;
  /** Efeitos de status do pet e de cada inimigo (PR11): derivados dos eventos do núcleo, só para a cena desenhar. */
  status: { me: StageStatus[]; foes: StageStatus[][] };
  /** COMPANHEIRO INVOCADO (PR 2): turnos de ataque que o companheiro de cada lutador ainda tem (índice = `who`: 0 pet, 1+i inimigo); o contador REAL do núcleo (`FighterFx.comp`). Vazio sem companheiro. */
  summon: readonly number[];
  cheer(): void;
  swipe(dir: -1 | 1): void;
  resolveRing(grade: RingGrade): void;
  /** O `runKey` a que o estado acima pertence (muda no começo da rodada; antes disso o estado é o da rodada anterior). */
  stateKey: number;
  /** Segundos da luta já vividos. */
  clock(): number;
  /** Quantas descargas de torcida o núcleo já recolheu nesta luta (o Pesadelo lê para a regra de vitória). */
  cheersUsed(): number;
  /** ALVO POR TOQUE (03/11/2026): o inimigo que o jogador escolheu (`null` = regra automática) e o mirado de fato agora. */
  picked: number | null;
  target: number;
  /** Toque num inimigo: vira o alvo a partir do PRÓXIMO golpe do pet (só com 2+ inimigos e ele vivo; `combate/alvo.ts`). */
  pickTarget(foe: number): void;
}

export function useGroupBattle(opts: GroupBattleOptions): GroupBattle {
  const { running, paused, seed } = opts;
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [action, setAction] = useState<StageAction | null>(null);
  const [hits, setHits] = useState<StageHit[]>([]);
  const [hp, setHp] = useState(1);
  const [foesHp, setFoesHp] = useState<number[]>([1]);
  const [petEnergy, setPetEnergy] = useState(0);
  const [foeEnergy, setFoeEnergy] = useState<number[]>([0]);
  const [meter, setMeterS] = useState(0);
  const [phase, setPhase] = useState<GroupBattle['phase']>('idle');
  const [ring, setRing] = useState<GroupBattle['ring']>(null);
  const [dodge, setDodge] = useState<GroupBattle['dodge']>(null);
  const [petDodge, setPetDodge] = useState<GroupBattle['petDodge']>(null);
  const [charging, setCharging] = useState(false);
  const [status, setStatus] = useState<GroupBattle['status']>({ me: [], foes: [[]] });
  const [summon, setSummon] = useState<readonly number[]>(SEM_COMPANHEIRO);
  const [stateKey, setStateKey] = useState(-1);
  const [picked, setPicked] = useState<number | null>(null);
  const pickedRef = useRef<number | null>(null);
  const foesHpRef = useRef<number[]>([1]);
  foesHpRef.current = foesHp;

  const mtr = useRef(0);
  const seq = useRef(0);
  const phaseRef = useRef<GroupBattle['phase']>('idle');
  const ringResolver = useRef<((g: RingGrade) => void) | null>(null);
  const dodgeStart = useRef(0);
  const dodgeAt = useRef<number | null>(null);
  const runId = useRef(0);
  /** Descargas de cheer ainda não recolhidas pelo núcleo. */
  const discharges = useRef(0);
  /** Descargas já RECOLHIDAS pelo núcleo na luta em curso. */
  const drained = useRef(0);
  /** Relógio da LUTA (s) do último evento e toques aceitos por janela. */
  const clockS = useRef(0);
  /** Âncora do relógio ao vivo: o relógio da luta no instante `wall` (hora de parede sem a pausa). */
  const anchor = useRef({ base: 0, wall: 0 });
  const buckets = useRef(new Map<number, number>());
  /** Relógio de parede da esquiva: a hora menos o tempo pausado (a janela não corre com o "Sair?" aberto). */
  const pausedAcc = useRef(0);
  const pausedSince = useRef<number | null>(null);
  useEffect(() => {
    if (paused) { if (pausedSince.current === null) pausedSince.current = now(); }
    else if (pausedSince.current !== null) { pausedAcc.current += now() - pausedSince.current; pausedSince.current = null; }
  }, [paused]);
  const wallClock = useCallback(() => now() - pausedAcc.current - (pausedSince.current !== null ? now() - pausedSince.current : 0), []);

  const setPhaseBoth = (p: GroupBattle['phase']) => { phaseRef.current = p; setPhase(p); };

  const cheer = useCallback(() => {
    if (phaseRef.current !== 'idle' || optsRef.current.torcida === false) return;
    const live = anchor.current.base + Math.max(0, wallClock() - anchor.current.wall) / 1000;
    const b = Math.floor(live / CHEER.bucketSeconds);
    const peso = optsRef.current.torcidaAcompanhaVelocidade ? Math.max(1, Math.floor(optsRef.current.speed ?? 1)) : 1;
    for (let i = 0; i < peso; i++) {
      const used = buckets.current.get(b) ?? 0;
      if (used >= CHEER.tapsCapPerBucket) break; // o teto anti-auto-clique: toque a mais não rende
      buckets.current.set(b, used + 1);
      const t = cheerTap(mtr.current);
      mtr.current = t.meter;
      if (t.discharged) discharges.current++;
    }
    setMeterS(mtr.current);
  }, [wallClock]);

  const swipe = useCallback((dir: -1 | 1) => {
    if (phaseRef.current !== 'dodge' || dodgeAt.current !== null) return;
    dodgeAt.current = wallClock() - dodgeStart.current;
    setPetDodge({ id: ++seq.current, dir });
  }, [wallClock]);

  const pickTarget = useCallback((foe: number) => {
    const next = tocarAlvo(foesHpRef.current, pickedRef.current, foe);
    if (next === pickedRef.current) return;
    pickedRef.current = next;
    setPicked(next);
  }, []);

  const resolveRing = useCallback((grade: RingGrade) => {
    const r = ringResolver.current;
    ringResolver.current = null;
    r?.(grade);
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const my = ++runId.current;
    const alive = () => runId.current === my;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const factor = (): number => Math.max(1, Math.min(8, optsRef.current.speed ?? 1));
    /** Movimento reduzido de verdade OU avanço rápido: sem investida/projétil, a arte acompanha o relógio. */
    const reduced = (): boolean => optsRef.current.reduced || factor() > 1;
    /** O ESPECIAL não acelera (dono, 22/12/2026): tempo real e encenação inteira; só a preferência do sistema o reduz. */
    const sceneWait = (ms: number) => wait(ms, true);

    /** Espera `ms` de relógio de luta (a pausa congela). `real` = o especial, sempre em tempo real. Devolve false se a luta foi cancelada. */
    const wait = (ms: number, real = false) => new Promise<boolean>((resolve) => {
      let left = ms;
      const tick = () => {
        if (!alive()) { resolve(false); return; }
        if (left <= 1e-6) { resolve(true); return; }
        // `left` é tempo de LUTA; a fatia de parede é `fatia/fator`. O fator é lido a cada fatia (o botão muda no meio da luta).
        const f = real ? 1 : factor();
        const slice = Math.min(SLICE_MS, left / f);
        const id = setTimeout(() => {
          timers.delete(id);
          if (!pausedRef.current) left -= slice * f;
          tick();
        }, slice);
        timers.add(id);
      };
      tick();
    });
    /** Avança o relógio da luta até `t` (s). */
    const waitTo = async (t: number): Promise<boolean> => {
      anchor.current = { base: clockS.current, wall: wallClock() };
      const dt = t - clockS.current;
      if (dt > EPS) { if (!(await wait(dt * 1000))) return false; }
      clockS.current = Math.max(clockS.current, t);
      return true;
    };

    const run = async () => {
      const round = optsRef.current.round();
      const scene = optsRef.current.scene();
      const { player, foes } = round;
      const nFoes = foes.length;
      const hasSp = foes.map(f => f.special !== null);

      // estado inicial limpo
      clockS.current = 0;
      anchor.current = { base: 0, wall: wallClock() };
      buckets.current = new Map();
      discharges.current = 0;
      drained.current = 0;
      pickedRef.current = null; setPicked(null); // rodada nova, inimigos novos: volta à regra automática
      let nRing = 0;
      let nDodge = 0;
      let hpNow = round.startHp;
      let foesNow: number[] = foes.map(() => 1);
      let fEn: number[] = foes.map(() => 0);
      let tEn = 0;
      setHp(hpNow); setFoesHp(foesNow); setPetEnergy(round.startEnergy); setFoeEnergy(fEn); setStateKey(optsRef.current.runKey);
      setAction(null); setHits([]); setRing(null); setDodge(null); setPetDodge(null); setCharging(false);
      setPhaseBoth('idle');
      // PR11: o quadro de efeitos (0 = pet, 1+i = inimigo i). Vem SÓ dos eventos do núcleo; a tela não inventa status.
      let board: StatusBoard = emptyStatusBoard(nFoes);
      let summonNow: readonly number[] = SEM_COMPANHEIRO;
      const publish = () => {
        setStatus({ me: stageStatusOf(board[0]), foes: foes.map((_, i) => stageStatusOf(board[i + 1])) });
        setSummon((prev) => (prev.length === summonNow.length && prev.every((v, i) => v === summonNow[i]) ? prev : summonNow));
      };
      publish();
      /** Gasta os efeitos que os golpes/ticks deste grupo de eventos gastam; quem caiu leva os seus embora. */
      // PR16: o debuff de DEFESA que o pet deixa nos inimigos mostra o selo de MALDIÇÃO quando o especial dele é da escola maldicao
      const curseOn = (holder: number) => holder > 0 && isCurseSpecial(player.special?.family, scene.playerSpecialEscola);
      // §228: o sabor vem do elemento do especial do pet; no DoT que o pet RECEBE, do elemento do último inimigo que o lançou.
      const efeitoDoPet = efeitoVisivel(player.special?.family, scene.playerSpecialElemento, true);
      let dotNoPet: ReturnType<typeof efeitoVisivel> = null;
      const efeitoOn = (holder: number, origem: 'self' | 'foe') => ((origem === 'self') === (holder === 0) ? efeitoDoPet : holder === 0 ? dotNoPet : null);
      /** Os turnos REAIS: os contadores que o núcleo expôs no evento (PR16); cura (instantânea) segue na aproximação. */
      const realFx = (fx: GroupEvent['fx']) => {
        const down = [...(hpNow <= EPS ? [0] : []), ...foesNow.flatMap((h, i) => (h <= EPS ? [i + 1] : []))];
        board = withRealFx(board, fx, down, curseOn, efeitoOn);
        if (fx) summonNow = fx.some((f) => (f.comp ?? 0) > 0) ? fx.map((f) => f.comp ?? 0) : SEM_COMPANHEIRO;
      };
      const spendStatus = (batch: GroupEvent[], hpPet: number, foesHpNow: readonly number[]) => {
        for (const e of batch) if (e.kind === 'attack' || e.kind === 'tick') board = tickStatus(board, { kind: e.kind, who: e.who });
        const down = [...(hpPet <= EPS ? [0] : []), ...foesHpNow.flatMap((h, i) => (h <= EPS ? [i + 1] : []))];
        board = clearHolders(board, down);
        realFx(batch[batch.length - 1]?.fx);
        publish();
      };
      /** O especial de `who` entrou em cena: a família dele deixa o efeito (o núcleo é quem diz qual família). */
      const startStatus = (who: number, targets: readonly number[], fx?: GroupEvent['fx']) => {
        const side = who === 0 ? player : foes[who - 1];
        const sp = side?.special;
        if (!sp) return;
        if (who > 0 && sp.family === 'dot') dotNoPet = efeitoVisivel('dot', scene.foeElement(who - 1));
        board = castStatus(board, { caster: who, family: sp.family, power: sp.power, area: side.area === 'area', targets, escola: who === 0 ? scene.playerSpecialEscola : null });
        realFx(fx);
        publish();
      };

      const energiaX = round.options?.energiaX ?? 1;
      const g = groupFightSteps(player, foes, {
        ...round.options,
        seed: round.seed, startHp: round.startHp, startEnergy: round.startEnergy,
        hitScale: round.hitScale,
        cheerDrain: () => { const n = discharges.current; discharges.current = 0; drained.current += n; return n; },
        target: () => pickedRef.current, // ALVO POR TOQUE: lido a cada golpe do pet
        withFx: true, // PR16: os turnos do selo vêm dos contadores reais do núcleo (não mudam a luta)
      });
      const queue: GroupEvent[] = [];
      let result: GroupResult | null = null;
      /** Próximo evento (ou null no fim da luta); `answer` só vale para o evento `cast` que o pediu. */
      const pull = (answer?: number): GroupEvent | null => {
        if (queue.length) return queue.shift() as GroupEvent;
        if (result) return null;
        const r = g.next(answer);
        if (r.done) { result = r.value; return null; }
        return r.value;
      };
      /** O inimigo que o golpe do pet acertou de fato (o que perdeu vida); sem diferença, o alvo da regra. */
      const hitFoe = (e: GroupEvent, before: readonly number[]) => { const i = e.foesHp.findIndex((h, k) => h < (before[k] ?? h) - EPS); return i >= 0 ? i : alivePos(before); };
      const showHits = (list: StageHit[]) => { if (list.length) setHits(list); };
      const alivePos = (a: readonly number[]) => escolherAlvo(a, pickedRef.current);

      /** Aplica um grupo de eventos do mesmo instante: HP, energia, números. */
      const apply = (batch: GroupEvent[], special: boolean, dodgeG: DodgeGrade | null, keep: readonly StageHit[] = []): StageHit[] => {
        const last = batch[batch.length - 1];
        const out: StageHit[] = [];
        const dt = Math.max(0, last.t - tEn);
        tEn = last.t;
        fEn = fEn.map((e, i) => (hasSp[i] ? Math.min(ENERGY_TRIGGER, e + ENERGY.perSecond * energiaX * dt) : 0));
        // o que o pet deu: diferença de HP de cada inimigo
        const dealt = foesNow.map((h, i) => Math.max(0, h - (last.foesHp[i] ?? h)));
        dealt.forEach((d, i) => {
          if (d <= EPS) return;
          out.push({ id: ++seq.current, side: 'foe', foe: i, value: Math.max(1, Math.round(d * (scene.foeMaxHp[i] ?? 1))), big: special, tag: scene.advantageTag?.(i, special) ?? (i === dealt.findIndex(x => x > EPS) ? (special ? scene.labels.ring[ringTagRef.current] : undefined) : undefined) });
          if (hasSp[i]) fEn[i] = Math.min(ENERGY_TRIGGER, fEn[i] + ENERGY.perReceived * d);
        });
        // sem dano (simulação): o HP não mexe, mas o golpe do pet ainda enche a barra de quem levou
        for (const e of batch) {
          if (e.who !== 0 || !e.potencial) continue;
          const i = alivePos(foesNow);
          if (hasSp[i]) fEn[i] = Math.min(ENERGY_TRIGGER, fEn[i] + ENERGY.perReceived * energiaX * e.potencial);
        }
        // o que o pet levou: cada golpe de inimigo do grupo
        for (const e of batch) {
          if (e.who === 0 || (e.kind !== 'attack' && e.kind !== 'tick')) continue;
          const f = e.who - 1;
          if (e.frac <= EPS && e.potencial) {
            // sem dano: o golpe bate (não é erro), sem número
          } else if (e.frac <= EPS) {
            // BLOCO é só do escudo (especial de defesa); sem ele, dano zero é erro
            out.push({ id: ++seq.current, side: 'me', foe: f, value: 0, ...(e.absorbed ? { tag: scene.labels.blocked } : { tag: 'Miss', miss: true }) });
          } else {
            const tag = special ? scene.labels.dodge[dodgeG ?? 'nada'] : undefined;
            out.push({ id: ++seq.current, side: 'me', foe: f, value: Math.max(1, Math.round(e.frac * scene.playerMaxHp)), big: special, tag });
          }
          if (hasSp[f]) fEn[f] = Math.min(ENERGY_TRIGGER, fEn[f] + ENERGY.perDealt * energiaX * (e.potencial ?? e.frac));
        }
        hpNow = last.hp; foesNow = last.foesHp.slice();
        setHp(Math.max(0, hpNow)); setFoesHp(foesNow); setPetEnergy(last.energy); setFoeEnergy(fEn.slice());
        spendStatus(batch, hpNow, foesNow);
        // §334: `keep` = os números dos ticks que abriram este turno; seguem na tela junto com o do golpe
        showHits([...keep, ...out]);
        return out;
      };
      const ringTagRef = { current: 'bom' as RingGrade };

      let ev = pull();
      while (ev && alive()) {
        // ── o cast: o relógio PAUSA ─────────────────────────────────────────
        if (ev.kind === 'cast') {
          if (!(await waitTo(ev.t))) return;
          const casterFoe = ev.who - 1;
          let ringG: RingGrade | null = null;
          let dodgeG: DodgeGrade | null = null;
          if (ev.who === 0) {
            const target = alivePos(foesNow);
            const auto = optsRef.current.autoSpecial;
            if (auto) {
              // ESPECIAL AUTOMÁTICO (§36): sem anel — o Soulmon carrega sozinho; a nota é o sorteio com semente do número do cast.
              ringG = auto.ring(nRing++);
            } else if ((optsRef.current.speed ?? 1) > 1) {
              // MODO RÁPIDO (dono, 04/11/2026): sem anel de carga — ao encher a energia o Soulmon solta o especial sozinho
              // com a intensidade do MEIO da faixa (`bom`, multiplicador 1). Em 1× nada muda: o anel abre como sempre.
              nRing++;
              ringG = RAPIDO_RING_GRADE;
            } else {
              const spec = ringSpec(seed, nRing++);
              setCharging(true);
              // §202 (dono, 30/10/2026): ~1 s entre o especial ser anunciado (a carga) e o anel aparecer, para dar tempo de reagir.
              // Pausa de apresentação: o relógio da luta segue parado (`wait` não o avança), então motor e resultado não mudam.
              if (!(await wait(RING_LEAD_MS))) return;
              setRing({ spec, foe: target, key: ++seq.current });
              setPhaseBoth('ring');
              ringG = await new Promise<RingGrade>((resolve) => { ringResolver.current = resolve; });
              ringResolver.current = null;
              setRing(null); setPhaseBoth('idle'); setCharging(false);
              if (!alive()) return;
            }
            ringTagRef.current = ringG;
            const pForm = scene.playerKind(true);
            setAction({ id: ++seq.current, actor: 'me', foe: target, kind: 'special', strike: pForm, impacto: scene.playerImpact?.(true), element: scene.playerElement(true), selfOnly: isSelfOnlySpecial(player.special?.family) });
            const scale = round.castScale({ who: 0, ring: ringG, dodge: null, foesHp: ev.foesHp });
            const first = pull(scale); // o núcleo devolve os eventos do especial no mesmo instante
            const batch: GroupEvent[] = [];
            let nx = first;
            while (nx && nx.kind !== 'cast' && Math.abs(nx.t - ev.t) < EPS) { batch.push(nx); nx = pull(); }
            if (nx) queue.unshift(nx);
            // PR18: a cena do especial (nome + fundo escuro) vem antes do golpe; é só pausa de apresentação (nenhum `pull`
            // acontece nela, então a ordem e o resultado do motor não mudam).
            if (!(await sceneWait(introMs('special') + impactMs('special', optsRef.current.reduced)))) return;
            // PESADELO (22/11/2026): o ataque extra do companheiro (`comp`) é o 2º golpe: sai DEPOIS do especial, em cena própria
            const extra = batch.filter((e) => e.comp);
            const main = batch.filter((e) => !e.comp);
            if (main.length) apply(main, true, null);
            else if (extra.length) { /* só o companheiro bate: o número dele sai na cena do 2º golpe */ }
            else if (scene.personalTag) showHits([{ id: ++seq.current, side: 'me', foe: 0, value: 0, tag: scene.personalTag }]);
            else setPetEnergy(ev.energy);
            // PR11: o efeito que a família do especial deixa — no foco único, ou em todos os vivos se a escola dele é em área
            startStatus(0, player.area === 'area' ? foesNow.flatMap((h, i) => (h > EPS ? [i + 1] : [])) : [target + 1], (batch.length ? batch[batch.length - 1] : ev).fx);
            // 11/10/2026: UM especial de cada vez — o efeito termina de aparecer ANTES de qualquer golpe (de qualquer lado)
            // começar; o relógio da luta segue parado (`wait` não o avança), então nada é pulado: só retomado depois.
            if (!(await sceneWait(specialTailMs(optsRef.current.reduced)))) return;
            if (extra.length) {
              const kindX: StageActionKind = scene.playerKind(false);
              setAction({ id: ++seq.current, actor: 'me', foe: hitFoe(extra[extra.length - 1], foesNow), kind: kindX, impacto: scene.playerImpact?.(false), element: scene.playerElement(false) });
              if (!(await wait(impactMs(kindX, reduced())))) return;
              apply(extra, false, null);
              if (!(await wait(COMP_STRIKE_TAIL_MS))) return;
            }
            ev = pull();
            continue;
          }
          // o cast do INIMIGO: a esquiva
          const spec = dodgeSpec(seed, nDodge++);
          // PR18: a cena do especial (nome grande + fundo escuro) abre ANTES de a janela da esquiva: a ação entra agora,
          // o relógio da esquiva só começa quando a cena acaba (e a arte do golpe sai depois dela, no `BattleStage`).
          setAction({
            id: ++seq.current, actor: 'foe', foe: casterFoe, kind: 'special', strike: scene.foeKind(casterFoe, true), impacto: scene.foeImpact?.(casterFoe, true), element: scene.foeElement(casterFoe),
            castMs: spec.castMs, impactMs: spec.impactMs, totalMs: spec.impactMs + 500,
            selfOnly: isSelfOnlySpecial(foes[casterFoe]?.special?.family), // §198
          });
          if (hasSp[casterFoe]) { fEn[casterFoe] = Math.max(0, fEn[casterFoe] - ENERGY_TRIGGER); setFoeEnergy(fEn.slice()); }
          if (!(await sceneWait(introMs('special')))) return;
          const scaleFor = (d: DodgeGrade) => round.castScale({ who: ev!.who, ring: null, dodge: d, foesHp: ev!.foesHp });
          const autoD = optsRef.current.autoSpecial;
          if (autoD) {
            // ESPECIAL AUTOMÁTICO (§36): sem janela de esquiva — o projétil voa o tempo dele e a nota é o sorteio com semente.
            if (!(await sceneWait(spec.impactMs))) return;
            dodgeG = autoD.dodge(nDodge - 1);
          } else {
            dodgeAt.current = null;
            dodgeStart.current = wallClock();
            setDodge({ spec, key: ++seq.current });
            setPhaseBoth('dodge');
            // a esquiva é decidida no fim da janela: o núcleo só recebe a nota depois
            if (!(await sceneWait(spec.impactMs))) return;
            dodgeG = dodgeGrade(dodgeAt.current, spec);
            setDodge(null); setPhaseBoth('idle');
          }
          const first = pull(scaleFor(dodgeG));
          const batch: GroupEvent[] = [];
          let nx = first;
          while (nx && nx.kind !== 'cast' && Math.abs(nx.t - ev.t) < EPS) { batch.push(nx); nx = pull(); }
          if (nx) queue.unshift(nx);
          if (batch.length) apply(batch, true, dodgeG);
          const golpes = batch.filter((e) => e.kind === 'attack');
          if (golpes.length && golpes.every((e) => e.frac <= EPS && !e.absorbed && !e.potencial)) setAction((a) => a && { ...a, miss: true });
          startStatus(ev.who, [0], (batch.length ? batch[batch.length - 1] : ev).fx); // o inimigo mira o pet; cura/escudo/buff ficam nele mesmo
          if (!(await sceneWait(specialTailMs(optsRef.current.reduced)))) return; // UM especial de cada vez (ver o do pet, acima)
          ev = pull();
          continue;
        }

        // ── um grupo de eventos do mesmo instante (o especial em área devolve um por alvo) ──
        const batch: GroupEvent[] = [ev];
        let nx = pull();
        while (nx && nx.kind !== 'cast' && Math.abs(nx.t - ev.t) < EPS) { batch.push(nx); nx = pull(); }
        if (nx) queue.unshift(nx);

        // §334: DoT/HoT tocam no COMEÇO do turno de quem os carrega, no mesmo instante do golpe dele. Os ticks que abrem o
        // grupo saem quando a ação desse lutador começa (antes do golpe chegar); a ação desenhada é a do golpe que vem depois.
        const nTicks = batch.findIndex((e) => e.kind !== 'tick');
        const ticks = nTicks > 0 ? batch.slice(0, nTicks) : [];
        const rest = ticks.length ? batch.slice(nTicks) : batch;
        const first = rest[0];
        const isAttack = first.kind === 'attack';
        let tickHits: StageHit[] | null = null;
        if (isAttack && first.who >= 0) {
          const foeIdx = first.who - 1;
          const blocked = first.who !== 0 && !!first.absorbed;
          const kind: StageActionKind = first.who === 0 ? scene.playerKind(false) : scene.foeKind(foeIdx, false);
          const lead = impactMs(kind, reduced()) / 1000;
          const room = first.t - clockS.current;
          // sem espaço para a animação inteira: ela é CORTADA no impacto (a nova troca a antiga)
          const start = room >= lead ? first.t - lead : clockS.current;
          const land = room >= lead ? first.t : Math.max(first.t, clockS.current + Math.min(lead, CUT_MIN_S));
          if (!(await waitTo(start))) return;
          if (ticks.length) tickHits = apply(ticks, false, null);
          setAction({
            id: ++seq.current, actor: first.who === 0 ? 'me' : 'foe',
            foe: first.who === 0 ? hitFoe(first, foesNow) : foeIdx, kind,
            impacto: first.who === 0 ? scene.playerImpact?.(false) : scene.foeImpact?.(foeIdx, false),
            element: first.who === 0 ? scene.playerElement(false) : scene.foeElement(foeIdx),
            shield: blocked ? scene.playerElement(false) : null,
            miss: first.who !== 0 && first.frac <= EPS && !blocked && !first.potencial,
          });
          if (!(await waitTo(land))) return;
        } else if (!(await waitTo(first.t))) return;
        if (tickHits) apply(rest, false, null, tickHits);
        else apply(batch, false, null);
        ev = pull();
      }

      if (!alive()) return;
      const res = result as GroupResult | null;
      if (!res) return;
      if (!(await wait(END_BEAT_MS))) return;
      optsRef.current.onEnd(res);
    };
    void run();
    return () => {
      runId.current++;
      timers.forEach(clearTimeout);
      ringResolver.current = null;
      setPhaseBoth('idle');
      setRing(null); setDodge(null); setCharging(false);
    };
    // O relógio reinicia só quando a luta liga/desliga, a rodada muda ou a semente muda — o resto vem por ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seed, opts.runKey]);

  return {
    action, hits, hp, foesHp, petEnergy, foeEnergy, meter, phase, ring, dodge, petDodge, charging, status, summon,
    picked, target: escolherAlvo(foesHp, picked), pickTarget,
    cheer, swipe, resolveRing, stateKey, clock: () => clockS.current, cheersUsed: () => drained.current,
  };
}
