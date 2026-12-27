/**
 * DUELO FANTASMA — a tela do PvP do Torneio (benchmark `docs/BENCHMARK-COMBATE.md`, ideia C).
 *
 * Os dois pets lutam SOZINHOS; o dono não comanda golpe nenhum. Ele TORCE: toca em QUALQUER LUGAR da tela
 * (ou no mascote da torcida) e cada toque enche a barra de CHEER, que enche DEVAGAR (24 toques) e, cheia,
 * DESPEJA energia no pet. Cada lutador tem a sua barra de ENERGIA (EM CIMA dele, abaixo da de HP): ataque
 * dado, ataque sofrido, o tempo e o cheer a enchem; cheia, o lutador solta o ESPECIAL com a arte do elemento
 * dele. **No PvP não há mecânica de uso nem de defesa: o especial sai DIRETO** (REGISTRO §20.10). Não torcer
 * não tira nada (a torcida só soma).
 *
 * COMBATE v3 (PR5, contexto §2.19). A regra é do SERVIDOR (`functions/api/_duel.js`, que decide) e esta tela
 * só ANIMA a mesma luta no núcleo (`utils/combate/duel.ts` › `simulatePvp`, travado em paridade com o
 * servidor) com a SEMENTE e a FICHA que o `duelStart` mandou: o cliente nunca deriva o oponente.
 *  · A luta corre em TEMPO REAL (a ~38 s): cada golpe do núcleo tem um instante, a ação COMEÇA antes dele
 *    (investida, projétil) e o dano/a barra de HP só chegam no IMPACTO.
 *  · A torcida é por BALDE DE TEMPO (3 s, `CHEER.bucketSeconds`): a tela conta os toques de cada balde (até
 *    `CHEER.tapsCapPerBucket`); quando o balde FECHA, a descarga que ele pagou entra na luta (no fim do balde,
 *    igual ao servidor) e a luta é simulada de novo. Como a torcida só mexe na energia do próprio pet DEPOIS
 *    do fecho, os golpes já mostrados não mudam.
 *  · Ao fim, os toques de cada balde vão para o `match`, que higieniza (teto por balde), recalcula e DECIDE:
 *    quem manda no resultado é o servidor (vitória, derrota ou EMPATE).
 *
 * ── Torcida por TIMING (anel que fecha sobre o alvo) ───────────────────────
 * Decisão do dono (02/10/2026): trocada por toques livres + gauge. O anel, a janela de ±400 ms
 * (`cheerQuality`) e as constantes `CHEER_*` abaixo FICAM no arquivo, sem nenhum caminho de UI: reaproveitar
 * em outro lugar depois.
 *
 * Som (PR18): o golpe/especial soam na cena (`BattleStage`); aqui só a vitória (`playVictory`, `docs/SOM.md` §3.1).
 */
import { stageSkillsFor, type FichaSkills } from '../utils/soulProfile/ficha/stageSkillsFor';
import { usePetScale } from '../hooks/usePetScale';
import { petScaleStyle } from '../utils/spriteScale';
import { fighterIdentity, comLuvas, comGolpeEspecial, fighterIdentityFromFx, fighterIdentitySemItensFromFx, tipoDoBasicoPvp } from '../utils/fighterIdentity';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TorcidaLayer } from './games/TorcidaKit';
import { playDefeat, playVictory } from '../utils/sounds';
import { entrarNaSuperficie } from '../utils/musica';
import { BattleStage, BATTLE_LAYER_STYLE, type StageAction, type StageHit } from './games/BattleStage';
import { summonsDoGrupo } from './games/SummonLayer';
import { ResultBanner } from './ui/SpriteFx';
import { DUEL_SCENE } from '../utils/dungeonScenes';
import {
  fxElementId, impactMs, introMs, prefersReducedMotion, FX_FALLBACK_ELEMENT, specialLabel, foeSpecialLabel, duelStatusBoard, stageStatusOf,
  specialLeadMs, specialTailMs, type StageActionKind, type StageStatus,
  isSelfOnlySpecial, sceneTimeOf,
} from '../utils/combatFx';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { avancar as avancarPortao, bloqueiaAplicar, bloqueiaComecar, fechar as fecharPortao, serializarEspeciais, type ConfigDoPortao, type Portao } from '../utils/specialGate';
import { hpExibidoPvp, type FightEvent } from '../utils/combate/fight';
import { CHEER, ENERGY_TRIGGER } from '../utils/combate/specials';
import { DUEL_CHEER_BUCKETS, simulatePvp, type DuelResult, type DuelSide } from '../utils/combate/duel';
import { tx } from '../utils/i18n';

// ── Torcida por TIMING (DESATIVADA, guardada para reaproveitar) ───────────────
/** Duração do anel da torcida; o encontro com o alvo é em `CHEER_TARGET`. */
export const CHEER_MS = 1400;
const RING_FROM = 2;
const RING_TO = 0.6;
/** Momento (ms) em que o anel encosta no alvo (escala 1). */
export const CHEER_TARGET = (CHEER_MS * (RING_FROM - 1)) / (RING_FROM - RING_TO);
/** Janela: a 400 ms do alvo a torcida vale 0. */
const CHEER_WINDOW = 400;

/** Qualidade da torcida pelo erro de tempo (ms): 1 no alvo, 0 fora da janela. (Sem UI.) */
export function cheerQuality(deltaMs: number): number {
  return Math.max(0, 1 - Math.abs(deltaMs) / CHEER_WINDOW);
}

/** O relógio da cena anda de `TICK_MS` em `TICK_MS` (o passo máximo por tick cobre aba em segundo plano). */
const TICK_MS = 50;
const MAX_STEP_S = 0.25;
/** Pausa entre o último golpe e o envio do resultado (o nocaute assenta na tela). */
const END_BEAT_MS = 1100;

type Phase = 'fight' | 'done';

export interface DuelScreenProps {
  /** CSS `background` da arena (o Torneio passa o coliseu da faixa, `utils/coliseuScenes.ts`). Ausente = a clareira do Duelo. */
  scene?: string;
  /** A ficha do SEU lado e a do oponente, como o servidor mandou em `duelStart` (no treino, a local). */
  me: DuelSide;
  opp: DuelSide;
  seed: number;
  petSprite: string;
  oppSprite: string;
  /** Estágio do oponente (rookie a 50% no render, REGISTRO §181); ausente = 100%. */
  oppStage?: string;
  petName: string;
  oppName: string;
  isPt: boolean;
  /** Elemento do SEU Soulmon (a arte dos golpes); sem ele, o neutro. */
  petElement?: string;
  /** Estágio do SEU pet (para achar o par da ficha em `skills`). */
  petStage?: string;
  /** As skills da ficha (o mesmo `skills` da Arena). Com elas, a escola decide o golpe e o selo leva o nome do especial (PR1b B2/N1); sem elas, a escola do `me.fx` ou o elemento. */
  skills?: FichaSkills;
  /** Elemento do oponente (o servidor não o publica: o chamador dá um visual determinístico). */
  oppElement?: string;
  /** Nome do especial que o OPONENTE escolheu (público, já filtrado no servidor); sem ele, o nome por regra. */
  oppEspecialNome?: string;
  /** Fim da luta animada: os toques de cada BALDE vão para o servidor decidir. */
  /** Só ASSISTE (replay da guerra de clã): a torcida não conta toque nenhum. */
  observar?: boolean;
  onDone: (taps: number[]) => void;
  onClose: () => void;
}

/** Sem companheiro em cena no duelo: a MESMA referência vazia sempre. */
const SEM_COMPANHEIRO_DUELO: readonly number[] = [];

/** Especiais soltos no MESMO instante (o espelho) saem um de cada vez na exibição: ver `serializarEspeciais`. Só apresentação. */
const emSerie = (r: DuelResult): DuelResult => {
  const v = serializarEspeciais(r.events, r.fx);
  return { ...r, events: v.events, fx: v.fx };
};

/** O HP base (o da Arena), não o inflado do PvP: ver `hpExibidoPvp`. O dano mostrado é fração × este máximo. */
const maxHpOf = (s: DuelSide) => hpExibidoPvp(s.combatant.hp);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function DuelScreen({
  me, opp, seed, petSprite, oppSprite, petName, oppName, isPt, petElement, petStage = 'rookie', oppStage, skills, oppElement, oppEspecialNome, onDone, onClose, scene, observar = false,
}: DuelScreenProps) {
  // Música (19/10/2026): a luta (ranqueada ou treino) toca o "Stone Hall Combat" em combate; empilha sobre o torneio e, ao sair, volta a ele.
  useEffect(() => entrarNaSuperficie('duelo'), []);
  const par = stageSkillsFor(skills, petStage);
  const petScale = usePetScale(petStage, petSprite);
  // A identidade de combate (dono único): a SUA vem da ficha (sem ela, do `fx` que o servidor publicou do seu save); a do
  // oponente, do `fx` do save dele. O MESMO golpe básico/especial da Arena, Masmorra e Pesadelo, e o que o outro lado vê.
  const meId = useMemo(() => (par ? comGolpeEspecial(comLuvas(fighterIdentity(par, petElement), me.fx?.golpe), me.fx?.golpeEsp) : fighterIdentityFromFx(me.fx, petElement)), [par, petElement, me.fx]);
  const oppId = useMemo(() => fighterIdentityFromFx(opp.fx, oppElement ?? FX_FALLBACK_ELEMENT), [opp.fx, oppElement]);
  // REGISTRO §332: o TIPO do básico sai da identidade SEM Coroa/Amuleto/Garra (o `fx.orig` do servidor); só as Luvas trocam.
  const meSemItens = useMemo(() => (par ? meId : fighterIdentitySemItensFromFx(me.fx, petElement)), [par, meId, me.fx, petElement]);
  const oppSemItens = useMemo(() => fighterIdentitySemItensFromFx(opp.fx, oppElement ?? FX_FALLBACK_ELEMENT), [opp.fx, oppElement]);
  const meEl = fxElementId(meId.basico.elemento);
  const oppEl = fxElementId(oppId.basico.elemento);
  /** O elemento do golpe do lado no papel dado (o básico é o principal; o especial, o dele). */
  const elementoDe = (side: 0 | 1, role: 'basica' | 'especial') => fxElementId((side === 0 ? meId : oppId)[role === 'especial' ? 'especial' : 'basico'].elemento);
  const maxMe = maxHpOf(me);
  const maxOpp = maxHpOf(opp);

  const [phase, setPhase] = useState<Phase>('fight');
  const [hpFrac, setHpFrac] = useState({ me: 1, opp: 1 });
  /** A energia mostrada (0..ENERGY_TRIGGER) de cada lutador. */
  const [energia, setEnergia] = useState({ me: 0, opp: 0 });
  const [acao, setAcao] = useState<StageAction | null>(null);
  const [golpes, setGolpes] = useState<StageHit[]>([]);
  /** Os efeitos de status de cada lado (PR11): dobra dos eventos já chegados, então o replay e a luta ressimulada dão o mesmo selo. */
  const [status, setStatus] = useState<{ me: StageStatus[]; opp: StageStatus[] }>({ me: [], opp: [] });
  /** COMPANHEIRO INVOCADO (PR 2): turnos de ataque que o companheiro de cada lado ainda tem (o contador REAL do núcleo, `FighterFx.comp`); [0, 0] sem companheiro. */
  const [companheiroTurnos, setCompanheiroTurnos] = useState<readonly number[]>(SEM_COMPANHEIRO_DUELO);
  /** A barra de cheer mostrada: os toques aceitos até agora, módulo `CHEER.tapsFull`. */
  const [barra, setBarra] = useState(0);
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(false);
  pausadoRef.current = pausado;
  const reduzido = useRef(prefersReducedMotion());

  // ── o estado da luta ao vivo (refs: o relógio lê e escreve sem render) ────────
  const clock = useRef(0);
  /** Toques dos baldes JÁ FECHADOS (um número por balde, na ordem). */
  const closed = useRef<number[]>([]);
  /** Toques do balde ABERTO (o que o relógio está vivendo agora). */
  const live = useRef(0);
  const sim = useRef<DuelResult>(emSerie(simulatePvp({ me, opp, seed, taps: [] })));
  /** Quantos eventos já COMEÇARAM a ação e quantos já CHEGARAM (HP, energia e número). */
  const started = useRef(0);
  const applied = useRef(0);
  const seq = useRef(0);
  const ended = useRef(false);
  const endTimer = useRef<number | null>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  /** Eventos que são o GOLPE do especial (o `attack` no mesmo instante do `cast` do mesmo lado). */
  const specialHit = useMemo(() => new WeakMap<FightEvent, boolean>(), []);
  const markSpecials = (events: FightEvent[]) => {
    const castAt = new Map<number, number>(); // lado -> t do último cast
    for (const e of events) {
      if (e.kind === 'cast') castAt.set(e.side, e.t);
      else if (e.kind === 'attack' && castAt.get(e.side) === e.t) specialHit.set(e, true);
    }
  };
  useMemo(() => markSpecials(sim.current.events), []); // eslint-disable-line react-hooks/exhaustive-deps

  const accepted = () => closed.current.reduce((a, b) => a + b, 0) + live.current;
  const cheer = () => {
    if (ended.current || pausadoRef.current) return;
    if (live.current >= CHEER.tapsCapPerBucket) return; // o teto por balde: toque a mais não rende
    live.current += 1;
    setBarra(accepted() % CHEER.tapsFull);
  };

  /** A forma do golpe (investida × projétil) do lado `side` no papel dado: a ficha manda; sem ela, o elemento. */
  const forma = (side: 0 | 1, role: 'basica' | 'especial') => (side === 0 ? meId : oppId)[role === 'especial' ? 'especial' : 'basico'].forma;

  useEffect(() => {
    const reduced = reduzido.current;
    // PR18: o especial abre com a cena (nome + fundo escuro) ANTES do golpe: a ação começa `introMs` mais cedo, e o
    // golpe (relógio dos eventos, intocado) chega no mesmo instante de sempre.
    const leadS = (k: StageActionKind) => (impactMs(k, reduced) + introMs(k)) / 1000;
    /** O tipo da ação de um evento: o `cast` é o ESPECIAL; o `attack` do golpe do especial não abre ação própria. */
    const actionOf = (e: FightEvent): { kind: StageActionKind; strike?: ReturnType<typeof forma> } | null => {
      if (e.kind === 'cast') return { kind: 'special', strike: forma(e.side, 'especial') };
      if (e.kind === 'attack' && !specialHit.get(e)) return { kind: forma(e.side, 'basica') };
      return null;
    };

    /* A cena tem UM `action`: dois golpes que se sobrepõem se atropelam. Regras: o golpe básico novo CORTA um básico em
       curso; e o ESPECIAL é uma BARREIRA de tempo de cena (`utils/specialGate.ts`, 11/10/2026, pedido do dono): ao chegar
       ao `cast` o relógio PARA — nenhum golpe, de nenhum dos dois lados, começa nem chega — durante a cena + o trajeto,
       o golpe do especial é aplicado, e o relógio segue parado pela cauda do efeito antes de RETOMAR. Dois especiais
       próximos viram dois em sequência (o 2º espera o seu instante no relógio recuado): nunca um atrapalhando o outro.
       É só encenação: os eventos do núcleo e o resultado são os mesmos. */
    const cfgPortao: ConfigDoPortao = { leadMs: specialLeadMs(reduced), tailMs: specialTailMs(reduced), respiroS: impactMs('ranged', reduced) / 1000 };
    let portao: Portao | null = null;
    const fire = (e: FightEvent, a: { kind: StageActionKind; strike?: ReturnType<typeof forma> }) => {
      const meu = e.side === 0;
      setAcao({ id: ++seq.current, actor: meu ? 'me' : 'foe', foe: 0, kind: a.kind, strike: a.strike, impacto: a.kind === 'special'
        ? (meu ? meId : oppId).especial.impacto || meleeImpactOf({ element: elementoDe(meu ? 0 : 1, 'especial'), key: chaveDaIdentidade(meu ? meId : oppId) })
        : tipoDoBasicoPvp(meu ? meId : oppId, meu ? meSemItens : oppSemItens, fxElementId), element: elementoDe(meu ? 0 : 1, a.kind === 'special' ? 'especial' : 'basica'), selfOnly: a.kind === 'special' && isSelfOnlySpecial((meu ? me : opp).special?.family) });
    };
    const start = (e: FightEvent) => {
      const a = actionOf(e);
      if (a) fire(e, a);
    };

    /** §334: os números dos ticks que abriram o turno de um lutador; o golpe dele no mesmo instante não os apaga. */
    let ticksDoTurno: { t: number; hits: StageHit[] } = { t: -1, hits: [] };
    const apply = (e: FightEvent) => {
      setHpFrac({ me: clamp01(e.hp[0]), opp: clamp01(e.hp[1]) });
      setEnergia({ me: Math.max(0, e.energy[0]), opp: Math.max(0, e.energy[1]) });
      const quadro = duelStatusBoard(
        sim.current.events, applied.current,
        [{ ...me.special, escola: meId.especial.escola, elemento: meId.especial.elemento }, { ...opp.special, escola: oppId.especial.escola, elemento: oppId.especial.elemento }],
        sim.current.fx,
      );
      setStatus({ me: stageStatusOf(quadro[0]), opp: stageStatusOf(quadro[1]) });
      const fxAgora = sim.current.fx[Math.min(applied.current, sim.current.fx.length) - 1];
      const turnos = fxAgora && ((fxAgora[0].comp ?? 0) > 0 || (fxAgora[1].comp ?? 0) > 0) ? [fxAgora[0].comp ?? 0, fxAgora[1].comp ?? 0] : SEM_COMPANHEIRO_DUELO;
      setCompanheiroTurnos((prev) => (prev.length === turnos.length && prev.every((v, i) => v === turnos[i]) ? prev : turnos));
      if ((e.kind === 'attack' || e.kind === 'tick') && e.frac > 1e-9) {
        const alvoMe = e.side === 1; // o lado 1 bate no MEU pet
        const value = Math.max(1, Math.round(e.frac * (alvoMe ? maxMe : maxOpp)));
        const golpe: StageHit = { id: ++seq.current, side: alvoMe ? 'me' : 'foe', foe: 0, value, big: !!specialHit.get(e) };
        const junto = ticksDoTurno.t === e.t ? ticksDoTurno.hits : [];
        if (e.kind === 'tick') ticksDoTurno = { t: e.t, hits: [...junto, golpe] };
        else ticksDoTurno = { t: -1, hits: [] };
        setGolpes([...junto, golpe]);
      }
    };
    /** §334: quando o evento `i` entra em cena — o tick, no começo da ação do golpe que vem logo depois dele. */
    const leadDe = (g: FightEvent) => { const a = actionOf(g); return a ? leadS(a.kind) : 0; };
    const naCena = (i: number) => sceneTimeOf(sim.current.events, i, leadDe);

    /** Fecha o balde que acabou: a descarga que ele pagou entra na luta, e a luta é simulada de novo. */
    const fecharBalde = () => {
      closed.current = [...closed.current, live.current].slice(0, DUEL_CHEER_BUCKETS);
      const tinha = live.current > 0;
      live.current = 0;
      if (!tinha) return;
      const nova = emSerie(simulatePvp({ me, opp, seed, taps: closed.current }));
      const velha = sim.current.events;
      // As ações JÁ COMEÇADAS (olhar um pouco à frente) têm de continuar valendo; se a descarga mudou algo
      // que já começou, recomeça a partir do que já chegou (raro: o cast adiantado pela energia nova).
      let igual = true;
      for (let i = 0; i < started.current; i++) {
        if (JSON.stringify(nova.events[i]) !== JSON.stringify(velha[i])) { igual = false; break; }
      }
      if (!igual) started.current = applied.current;
      sim.current = nova;
      markSpecials(nova.events);
    };

    const fim = () => {
      if (ended.current) return;
      ended.current = true;
      setPhase('done');
      // PR18: o som de vitória só quando a LUTA terminou a meu favor; o resultado oficial (vitória/derrota/empate) é do servidor.
      if (sim.current.winner === 'me') playVictory();
      else if (sim.current.winner === 'opp') playDefeat(); // D-92: tom neutro; o empate fica mudo
      endTimer.current = window.setTimeout(() => {
        endTimer.current = null;
        const taps = [...closed.current, live.current].slice(0, DUEL_CHEER_BUCKETS);
        doneRef.current(taps);
      }, reduced ? 300 : END_BEAT_MS);
    };

    let last = performance.now();
    const id = window.setInterval(() => {
      const t0 = performance.now();
      const dt = Math.min(MAX_STEP_S, Math.max(0, (t0 - last) / 1000));
      last = t0;
      if (ended.current || pausadoRef.current) return;
      if (portao) {
        // O portão do especial: o relógio da luta NÃO anda (nenhum golpe de ninguém começa nem chega).
        const passo = avancarPortao(portao, dt * 1000, clock.current, cfgPortao);
        portao = passo.portao;
        clock.current = passo.relogioS;
      } else {
        clock.current += dt;
      }
      while (clock.current >= (closed.current.length + 1) * CHEER.bucketSeconds && closed.current.length < DUEL_CHEER_BUCKETS) fecharBalde();
      const evs = sim.current.events;
      // a ação de um golpe COMEÇA `lead` antes do instante dele; o ESPECIAL não tem antecedência: é a barreira
      while (!bloqueiaComecar(portao) && started.current < evs.length) {
        const e = evs[started.current];
        const a = actionOf(e);
        if (a?.kind === 'special') {
          if (e.t > clock.current) break;
          fire(e, a);
          const f = fecharPortao(started.current, e.t, clock.current, cfgPortao);
          portao = f.portao;
          clock.current = f.relogioS;
          started.current++;
          break;
        }
        const lead = a ? leadS(a.kind) : 0;
        if ((e.kind === 'tick' ? naCena(started.current) : e.t - lead) > clock.current) break;
        start(e);
        started.current++;
      }
      // Um `cast` que ainda não passou pela barreira (o 2º especial do espelho) não se aplica: a cena dele vem antes.
      while (
        applied.current < evs.length && naCena(applied.current) <= clock.current && !bloqueiaAplicar(portao, applied.current)
        && !(evs[applied.current].kind === 'cast' && applied.current >= started.current)
      ) {
        const e = evs[applied.current];
        applied.current++;
        if (started.current < applied.current) started.current = applied.current;
        apply(e);
        if (e.kind === 'ko') { fim(); return; }
      }
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
      // Sair da tela antes do fim NÃO envia o resultado: quem sai fecha o duelo como derrota (`onClose`).
      if (endTimer.current !== null) { window.clearTimeout(endTimer.current); endTimer.current = null; }
    };
    // A luta nasce uma vez por (ficha, semente): o resto vem por ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fimDaLuta = phase === 'done';
  const cheering = phase === 'fight';

  return (
    <TorcidaLayer onTap={cheer} active={cheering && !pausado && !observar} isPt={isPt} style={BATTLE_LAYER_STYLE} mascot cheerRatio={barra / CHEER.tapsFull}>
      <BattleStage
        scene={scene ?? DUEL_SCENE.bg}
        sceneElement={scene ? null : oppEl}
        specialLabel={par?.especial ? specialLabel(isPt, par.especial) : (me.fx?.lex ? foeSpecialLabel(isPt, meEl, 'me', me.fx.familia, me.fx.lex, me.fx.efeito) : specialLabel(isPt))}
        foeSpecialLabel={(f) => oppEspecialNome?.trim() || foeSpecialLabel(isPt, f.element, f.name, opp.fx?.familia, opp.fx?.lex, opp.fx?.efeito)}
        isPt={isPt}
        me={{ key: 'me', sprite: petSprite, scale: petScale, stageIcon: petStage, name: petName || tx('Você', 'You'), hp: Math.round(hpFrac.me * maxMe), maxHp: maxMe, element: meEl, down: fimDaLuta && hpFrac.me <= 0, energy: energia.me / ENERGY_TRIGGER, status: status.me, cheerPending: (barra / CHEER.tapsFull) * (CHEER.pvpEnergyPerDischarge / ENERGY_TRIGGER) }}
        foes={[{ key: 'opp', sprite: oppSprite, stage: oppStage, name: oppName, hp: Math.round(hpFrac.opp * maxOpp), maxHp: maxOpp, element: oppEl, down: fimDaLuta && hpFrac.opp <= 0, energy: energia.opp / ENERGY_TRIGGER, status: status.opp }]}
        action={acao}
        hit={golpes}
        summon={summonsDoGrupo(companheiroTurnos, me.companheiro, [opp.companheiro])}
        title={tx('Duelo', 'Duel')}
        closeLabel={tx('Sair do duelo', 'Leave the duel')}
        onClose={() => { if (phase !== 'done') onClose(); }}
        exitConfirm={fimDaLuta ? undefined : {
          title: tx('Sair do duelo? Conta como derrota.', 'Leave the duel? It counts as a loss.'),
          stay: tx('Continuar', 'Keep going'),
          leave: tx('Sair', 'Leave'),
        }}
        onPauseChange={setPausado}
        status={fimDaLuta ? tx('Conferindo o resultado…', 'Checking the result…') : undefined}
      />
      {/* Título do fim da luta (P1/P2/P3, 02/11/2026): lettering na arte; a palavra oficial do resultado segue sendo a do servidor (`status`). */}
      {fimDaLuta && (
        <div data-duel-banner style={{ position: 'fixed', left: 0, right: 0, top: '18%', zIndex: 130, pointerEvents: 'none' }}>
          <ResultBanner kind={sim.current.winner === 'me' ? 'victory' : sim.current.winner === 'opp' ? 'defeat' : 'draw'} isPt={isPt} width={260} />
        </div>
      )}
    </TorcidaLayer>
  );
}
