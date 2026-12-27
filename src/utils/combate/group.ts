/**
 * Combat v3 — N-versus-1 fight (story PR3a; contexto §2.15 P2). Pure and
 * deterministic, an extension of `fight.ts` that is EQUIVALENT to it when N = 1
 * (same first KO, same winner), ported from the measured `groupfight.ts`.
 *
 * - the player (who 0) aims at the first living foe; each foe (who 1..N) aims
 *   at the player and has its own AR(1) stream and phase:
 *   foe 0 uses `sideSeed(seed, 2)` (so N = 1 is the 1v1 stream) and foe i uses
 *   `sideSeed(seed ^ i·φ, 2)`; phases come from the same `phaseRng`: player,
 *   foe 0, then the next ones;
 * - AREA × SINGLE with the SAME total budget E: area gives each living foe
 *   E/k at the cast; single gives the target the whole E. Only the families
 *   that aim at the enemy (`AREA_FAMILIES`) respond; heal, shield and buffs are
 *   personal. A single DoT whose target falls passes the remaining ticks to the
 *   next living foe (nothing is lost);
 * - the fight ends at the first KO of the player (`foes`), when every foe has
 *   fallen (`player`), or both at the same instant (`draw`).
 */

import { attacksPerWindow, hitsToKnockOut, type Combatant } from './curve';
import { planoInvocacao, COMPANHEIRO_TURNOS } from './companheiro';
import { compFx, damagePoints, DOT_TICKS, EPS, HIT_UNIT_H0, hitUnit, hpPoints, startPoints, windowSeconds, type FighterFx, type FightSide } from './fight';
import { PHASE_SALT, VARIANCE, ar1Multiplier, mulberry32, sideSeed, type VarianceConfig } from './rng';
import { escolherAlvo } from './alvo';
import { aplicarEspecialPessoal } from './alvoAliado';
import {
  AREA_DOT_EFFICIENCY, AREA_EFFICIENCY, AREA_FAMILIES, CHEER, cleanStartShield, ENERGY, EFFECT_TUNE, ENERGY_TRIGGER, FAMILY_TUNE, shieldAbsorbPoints, SPECIAL_BUDGET_HITS, type ShieldSource, type Special,
} from './specials';

const MAX_EVENTS = 400_000;
/** §195: folga mínima (fração do intervalo) entre o 1º golpe do jogador e o do inimigo que sorteou abrir antes dele. */
export const FAIR_START_GAP = 0.1;

export interface GroupOptions {
  readonly seed: number;
  readonly hpScale?: number;
  /** Damage variance; `null` turns it off. Default: VARIANCE. */
  readonly variance?: VarianceConfig | null;
  /** Level whose window is used. Default: the highest level of the fight. */
  readonly windowLevel?: number;
  /** Normalised-hit constant. Default HIT_UNIT_H0; `null` = raw curve hits. */
  readonly unitH0?: number | null;
  /** Player starting HP fraction (default 1) and energy (default 0). */
  readonly startHp?: number;
  readonly startEnergy?: number;
  /** Multiplier of the n-th basic attack of `who` (0 = player, 1+i = foe i). */
  readonly hitScale?: (who: number, n: number) => number;
  /** Cheer discharges of the player (`side` 0); other sides are ignored. */
  readonly cheer?: readonly { readonly t: number; readonly side: 0 | 1 }[];
  /**
   * LIVE cheer (PR3b): called once per step of the clock; returns how many discharges the
   * player accumulated since the last call (each = CHEER.energyPerDischarge). The scene uses it
   * because the taps happen DURING the fight; the offline `cheer` list is fixed up front.
   */
  readonly cheerDrain?: () => number;
  /** Fração de HP inicial de cada inimigo (padrão 1). A CONTINUAÇÃO após o Coraçãozinho segue de onde o inimigo estava. */
  readonly startFoesHp?: readonly number[];
  /** Efficiency of the area. Default AREA_EFFICIENCY (1); a knob for the ruler to price the alternatives (0.9, or full E per foe). */
  readonly areaEfficiency?: number;
  /**
   * PESADELO (decisão do dono, 16/11/2026, pedido 22/11; spec §26, 29/11): todo ataque do companheiro invocado vira UM ataque extra,
   * disparado logo após o especial de quem invocou, jogador ou inimigo (mesmo orçamento total, sem DoT residual). `compDano` soma só o do jogador. O evento sai marcado `comp` e o dano é somado à parte
   * em `GroupResult.compDano`. Ausente/`false` = o comportamento de sempre (todos os outros modos).
   */
  readonly ataqueExtra?: boolean;
  /**
   * PR16 (read-only, opt-in): when `true` every event carries `fx` — the REAL status counters of each fighter
   * (index = `who`). Nothing else changes: same draws, same events, same result. Off by default (the ruler runs this
   * loop hundreds of thousands of times and pays nothing).
   */
  readonly withFx?: boolean;
  /**
   * LARGADA JUSTA (dono, 30/10/2026, REGISTRO §195): com `true` nenhum inimigo abre ANTES do jogador — a fase de cada inimigo
   * vira max(a dele, a do jogador). Com N inimigos de fase própria, o 1º golpe do grupo caía em ~1/(N+1) do intervalo e o do
   * jogador em ~1/2, então ele "demorava para começar". (Adiantar o jogador para a menor fase encurtava a luta e furava a
   * régua de duração da Arena; atrasar só quem chegaria antes mantém a duração.) Opt-in (a Arena liga); sem ele N = 1 ≡ fight().
   */
  readonly fairStart?: boolean;
  /**
   * JANELA DE ABERTURA (dono, 16/11/2026, REGISTRO §413): segundos de luta em que NENHUM inimigo golpeia ainda — o 1º golpe de cada um
   * sai no máximo no instante `foeOpeningDelay` (se a fase sorteada já o põe depois, nada muda). Só atrasa; o jogador (e a torcida) agem
   * desde o 0. Opt-in (só o Pesadelo liga); sem ele nada muda.
   */
  readonly foeOpeningDelay?: number;
  /**
   * ALVO POR TOQUE (03/11/2026, dono): lido a cada golpe/especial do jogador; devolve o índice do inimigo que ele escolheu
   * (`null` = sem escolha). Escolhido morto ou inválido cai no 1º vivo (`combate/alvo.ts`). Sem a opção, nada muda.
   */
  readonly target?: () => number | null;
  /**
   * LUTA DE DEMONSTRAÇÃO (simulação do Drive): ninguém perde HP e a luta não termina sozinha (quem joga é que encerra). O golpe
   * segue valendo para a ENERGIA (como se tivesse doído) e o evento leva em `potencial` a fração que teria saído. Ausente = nada muda.
   */
  readonly semDano?: boolean;
  /** Fator sobre TODO ganho de energia (tempo, dano dado/levado, torcida). Padrão 1. */
  readonly energiaX?: number;
}

export type GroupWinner = 'player' | 'foes' | 'draw';

export interface GroupResult {
  readonly winner: GroupWinner;
  /** Time of the end of the fight, in seconds. */
  readonly t: number;
  /** Player HP fraction and energy when it ended. */
  readonly hpLeft: number;
  readonly energyLeft: number;
  readonly casts: number;
  /** Só com `GroupOptions.ataqueExtra`: dano (fração da barra dos inimigos) do ataque extra do companheiro, contabilizado à parte. */
  readonly compDano?: number;
}

/** `cast` PAUSES: the driver answers with the cast multiplier of `who` (ring, dodge...). */
export interface GroupEvent {
  readonly kind: 'attack' | 'cast' | 'tick' | 'ko';
  /** Ataque extra do companheiro invocado no Pesadelo (`GroupOptions.ataqueExtra`); ausente nos demais eventos. */
  readonly comp?: true;
  /** O ESCUDO do alvo engoliu o golpe inteiro. `frac` 0 sem isto = o golpe ERROU. */
  readonly absorbed?: true;
  /** Só com `GroupOptions.semDano`: a fração que o golpe teria tirado (`frac` vai 0). */
  readonly potencial?: number;
  readonly t: number;
  /** 0 = player, 1+i = foe i. */
  readonly who: number;
  /** Index of this cast for `who` (0-based); 0 for other kinds. */
  readonly n: number;
  readonly frac: number;
  readonly hp: number;
  readonly foesHp: readonly number[];
  readonly energy: number;
  /**
   * Only with `GroupOptions.withFx` (PR16): the real counters of each fighter right after this event (for a `cast`,
   * after it takes effect — the field is filled when the driver answers the pause). Index = `who`.
   */
  readonly fx?: readonly FighterFx[];
}

interface G {
  readonly who: number;
  readonly c: Combatant;
  readonly sp: Special | null;
  readonly area: 'single' | 'area';
  readonly mult: () => number;
  /** Whole HP points (INTEGER HP, see `fight.ts`); `hp` and `shield` are multiples of 1/pts. */
  readonly pts: number;
  hp: number;
  en: number;
  shield: number;
  next: number;
  casts: number;
  dead: number;
  nAtk: number;
  nVuln: number;
  nSpd: number;
  nHit: number;
  /** §228: golpes próprios que faltam de silêncio e de lentidão; pulsos de cura contínua. */
  nSil: number;
  nSlow: number;
  /** `spdDebuff` (família só de Coroa): golpes de arrasto que faltam (à parte do `nSlow` do efeito de lentidão). */
  nDrag: number;
  nHot: number;
  /** Hexsmith H2: golpes que ainda doem menos neste lutador (`defBuff`) e golpes dele que ainda saem mais fracos (`atkDebuff`). */
  nGuard: number;
  nWeak: number;
  /** §334: DoTs e curas contínuas que este lutador CARREGA; tudo tica no começo de cada golpe DELE (`tickOwnTurn`). */
  dots: GDot[];
  hots: { readonly pulse: number; left: number }[];
  /** Companheiro invocado (PR 2): o especial deste lutador invoca (`FightSide.invoca`). */
  readonly invoca: boolean;
}

/** §334: um DoT em quem o carrega. `single` = o DoT de alvo único do jogador: se o carregador cai, o que falta passa ao próximo vivo. */
interface GDot {
  readonly src: G;
  readonly share: number;
  readonly single: boolean;
  left: number;
  /** Ataque do companheiro invocado (PR 2): DoT comum marcado para a cena e para a regra de 1 por combatente. */
  readonly comp?: true;
}

/** Seed of the stream of foe i (foe 0 is the 1v1 stream, so N = 1 ≡ fight()). */
export function foeSeed(seed: number, i: number): number {
  return i === 0 ? sideSeed(seed, 2) : sideSeed(seed ^ Math.imul(i, 0x9e3779b1), 2);
}

export function* groupFightSteps(
  player: FightSide,
  foes: readonly FightSide[],
  opts: GroupOptions,
): Generator<GroupEvent, GroupResult, number | undefined> {
  const seed = opts.seed | 0;
  const hpS = opts.hpScale ?? 1;
  const ex = opts.energiaX ?? 1;
  const porSegundo = ENERGY.perSecond * ex;
  const variance = opts.variance === undefined ? VARIANCE : opts.variance;
  const wl = opts.windowLevel ?? Math.max(player.combatant.level, ...foes.map((f) => f.combatant.level));
  const win = windowSeconds(wl);
  const u = opts.unitH0 === null ? 1 : hitUnit(wl, opts.unitH0 ?? HIT_UNIT_H0);
  const interval = (spd: number) => (win / attacksPerWindow(spd)) * u;
  const ph = mulberry32(seed ^ PHASE_SALT);
  const phases = [ph(), ph()];
  for (let i = 1; i < foes.length; i++) phases.push(ph());
  // §195 + correção de 30/10 (v223): `max(fase, a do jogador)` deixava o inimigo que sorteou ANTES no MESMO instante do jogador — o golpe
  // dos dois saía junto ("parece simultâneo"). Agora quem viria antes entra ESCALONADO depois do jogador: p0 + G·(1 + p) (folga ≥ G do
  // intervalo; dois desses não colidem porque mantêm a ordem do sorteio).
  if (opts.fairStart) for (let i = 1; i < phases.length; i++) if (phases[i] <= phases[0]) phases[i] = phases[0] + FAIR_START_GAP * (1 + phases[i]);

  const mk = (s: FightSide, who: number, stream: number, hp0: number, en0: number): G => {
    const c = { ...s.combatant, hp: s.combatant.hp * hpS };
    const r = mulberry32(stream);
    const pts = hpPoints(c.hp);
    return {
      who, c, sp: s.special, area: s.area ?? 'single', mult: variance ? ar1Multiplier(r, variance) : () => 1,
      pts, hp: startPoints(hp0, pts) / pts, en: en0, shield: Math.round(cleanStartShield(s.startShield) * pts) / pts, next: interval(c.spd) * phases[who], casts: 0, dead: Infinity,
      nAtk: 0, nVuln: 0, nSpd: 0, nHit: 0, nSil: 0, nSlow: 0, nDrag: 0, nHot: 0, nGuard: 0, nWeak: 0, dots: [], hots: [], invoca: s.invoca === true,
    };
  };
  const pl = mk(player, 0, sideSeed(seed, 1), opts.startHp ?? 1, opts.startEnergy ?? 0);
  const E = foes.map((f, i) => mk(f, i + 1, foeSeed(seed, i), Math.min(1, Math.max(1e-6, opts.startFoesHp?.[i] ?? 1)), 0));
  if (opts.foeOpeningDelay) for (const f of E) f.next = Math.max(f.next, opts.foeOpeningDelay);
  const all = [pl, ...E];
  const timed: { t: number; fn: () => void }[] = [];
  for (const ch of opts.cheer ?? []) {
    if (ch.side !== 0) continue;
    timed.push({ t: ch.t, fn: () => { if (pl.sp && pl.dead === Infinity) pl.en += CHEER.energyPerDischarge * ex; } });
  }
  let t = 0;
  let tPrev = 0;
  const pending: GroupEvent[] = [];
  const alive = () => E.filter((f) => f.dead === Infinity);
  // ALVO POR TOQUE (03/11/2026): o jogador mira o inimigo escolhido enquanto vive; sem escolha, o 1º vivo (como sempre).
  const target = (): G | undefined => {
    if (!opts.target) return alive()[0];
    const f = E[escolherAlvo(E.map((x) => (x.dead === Infinity ? 1 : 0)), opts.target())];
    return f && f.dead === Infinity ? f : alive()[0];
  };
  const hitsOn = (a: G, d: G) => hitsToKnockOut(a.c, d.c) / u;
  const snapFx = (): FighterFx[] => {
    return all.map((f) => {
      const atk = f === pl ? target() : pl;
      return {
        nAtk: f.nAtk, nVuln: f.nVuln, nSpd: f.nSpd, shield: f.shield,
        shieldHits: atk ? f.shield * hitsOn(atk, f) : 0, dot: f.dots.reduce((n, d) => (d.comp ? n : n + d.left), 0),
        ...(f.nSil > EPS ? { nSil: f.nSil } : {}), ...(f.nSlow + f.nDrag > EPS ? { nSlow: f.nSlow + f.nDrag } : {}), ...(f.nHot > 0 ? { hot: f.nHot } : {}),
        ...(f.nGuard > EPS ? { nGuard: f.nGuard } : {}), ...(f.nWeak > EPS ? { nWeak: f.nWeak } : {}),
        ...(f.invoca ? compFx(all.reduce((n, x) => n + x.dots.reduce((m, d) => (d.src === f && d.comp ? m + d.left : m), 0), 0)) : {}),
      };
    });
  };
  const ev = (kind: GroupEvent['kind'], who: number, frac: number, n = 0): GroupEvent => (
    opts.withFx
      ? { kind, t, who, n, frac, hp: pl.hp, foesHp: E.map((f) => f.hp), energy: pl.en, fx: snapFx() }
      : { kind, t, who, n, frac, hp: pl.hp, foesHp: E.map((f) => f.hp), energy: pl.en }
  );
  const gain = (f: G, x: number, per: number) => {
    if (f.sp && f.dead === Infinity) f.en += per * ex * x;
  };
  let compDano = 0;
  const hit = (src: G, v: G, frac: number, kind: 'attack' | 'tick', from: ShieldSource, comp = false) => {
    if (v.dead < Infinity) return;
    // INTEGER HP: the hit is worth whole points (min 1); the event carries the points that left the BAR
    const d = damagePoints(frac, v.pts);
    let lose = d;
    // §327: o escudo absorve o básico inteiro, METADE do especial direto e METADE de cada tick de DoT (`SHIELD_ABSORB`)
    const sh = Math.round(v.shield * v.pts);
    const ab = shieldAbsorbPoints(sh, lose, from);
    if (ab > 0) {
      v.shield = (sh - ab) / v.pts;
      lose -= ab;
    }
    const hp0 = Math.round(v.hp * v.pts);
    lose = Math.min(lose, hp0);
    if (!opts.semDano) v.hp = (hp0 - lose) / v.pts;
    gain(src, d / v.pts, ENERGY.perDealt);
    gain(v, d / v.pts, ENERGY.perReceived);
    const e = ev(kind, src.who, opts.semDano ? 0 : lose / v.pts);
    if (ab > 0 && lose === 0) (e as { absorbed?: true }).absorbed = true;
    if (opts.semDano) (e as { potencial?: number }).potencial = lose / v.pts;
    if (comp) { if (src === pl) compDano += lose / v.pts; (e as { comp?: true }).comp = true; }
    pending.push(e);
  };
  /**
   * §334 (dono, 13/11/2026): o começo do golpe de `me`. Cada DoT que ele carrega tica (o escudo absorve metade, §327) e depois cada
   * cura contínua pulsa; cada um gasta 1 turno. Devolve `true` quando o tick o derrubou: aí ele NÃO golpeia neste turno.
   */
  /** D-139: um golpe do companheiro invocado, dado pelo evocador no turno dele (mesmo dano de um tick de DoT). */
  const strikeComp = (me: G, v: G, d: GDot) => {
    d.left--;
    if (v.hp > EPS) hit(me, v, (d.share / DOT_TICKS) * me.mult() / hitsOn(me, v), 'tick', 'tick');
  };
  const tickOwnTurn = (me: G): boolean => {
    const compsMeus = (): Array<{ v: G; d: GDot }> => all.flatMap((v) => (v === me ? [] : v.dots.filter((d) => d.comp && d.src === me).map((d) => ({ v, d }))));
    if (me.hp <= EPS || (!me.dots.length && !me.hots.length && !compsMeus().length)) return false;
    for (const d of me.dots) {
      if (d.comp) continue; // D-139: o golpe do companheiro é do turno de QUEM INVOCOU (abaixo), não do de quem apanha
      d.left--; // antes do golpe: o evento do tick já mostra os ticks que FALTAM (o contador real do selo)
      if (me.hp > EPS) hit(d.src, me, (d.share / DOT_TICKS) * d.src.mult() / hitsOn(d.src, me), 'tick', 'tick');
    }
    me.dots = me.dots.filter((d) => d.left > 0);
    for (const { v, d } of compsMeus()) strikeComp(me, v, d);
    for (const v of all) v.dots = v.dots.filter((d) => d.left > 0);
    for (const h of me.hots) {
      h.left--;
      me.nHot--;
      if (me.hp > EPS) me.hp = Math.min(me.pts, Math.round(me.hp * me.pts) + h.pulse) / me.pts;
    }
    me.hots = me.hots.filter((h) => h.left > 0);
    return me.hp <= EPS;
  };
  const cast = (me: G, t0: number, scale: number, invocado = false) => {
    const sp = me.sp as Special;
    const plano = me.invoca && !invocado ? planoInvocacao(sp, scale) : null;
    const Eb = SPECIAL_BUDGET_HITS * sp.power * scale;
    const enemies = me === pl ? alive() : [pl];
    // ALVO POR TOQUE: o especial single do jogador vai no inimigo escolhido (antes ignorava: sempre o 1º vivo)
    const tgt = me === pl ? target() : enemies[0];
    if (!tgt) return;
    const isArea = me.area === 'area' && AREA_FAMILIES.includes(sp.family);
    // §327 (`alvoAliado.ts`): quem RECEBE o especial pessoal. O núcleo de grupo ainda não tem aliados (o lado do jogador é só ele),
    // então é sempre o próprio lançador; o efeito já é o de `aplicarEspecialPessoal`, que aceita qualquer receptor.
    const rx: G = me;
    const spread = isArea ? enemies : [tgt];
    // same total budget: the area divides it (times the area efficiency, 1), the single concentrates it
    // §334: o DoT em área sobre 2+ inimigos tem a eficiência própria (`AREA_DOT_EFFICIENCY`; com 1 só, área = único, nada se
    // perde); a régua pode trocar as duas por `opts.areaEfficiency`
    const areaEff = sp.family === 'dot' && spread.length > 1 ? AREA_DOT_EFFICIENCY : AREA_EFFICIENCY;
    const share = isArea ? (Eb * (opts.areaEfficiency ?? areaEff)) / spread.length : Eb;
    if (plano) {
      // COMPANHEIRO INVOCADO (PR 2, `companheiro.ts`): 1 por combatente (invocar de novo troca o que estava em cena); o efeito
      // (função mista) é o do especial normal em escala menor, e o ataque do companheiro é um DoT marcado `comp`
      for (const f of all) f.dots = f.dots.filter((d) => !(d.src === me && d.comp));
      if (plano.escalaEfeito > 0) cast(me, t0, plano.escalaEfeito, true);
      if (opts.ataqueExtra) {
        // PESADELO (spec §26): o ataque do pet é SEMPRE um golpe extra logo após o especial, nunca dano contínuo. O total é o mesmo
        // dos ticks que ele substitui (`ataqueE · turnos / COMPANHEIRO_TURNOS`; vale também para pets `direct` e `misto`)
        const totalE = (plano.ataqueE * plano.turnosAtaque) / COMPANHEIRO_TURNOS;
        const shareExtra = isArea ? (totalE * (opts.areaEfficiency ?? areaEff)) / spread.length : totalE;
        for (const v of spread) hit(me, v, (shareExtra * me.mult()) / hitsOn(me, v), 'attack', 'direct', true);
        return;
      }
      const shareAtaque = isArea ? (plano.ataqueE * (opts.areaEfficiency ?? areaEff)) / spread.length : plano.ataqueE;
      const single = spread.length === 1 && me === pl;
      for (const v of spread) {
        const golpe: GDot = { src: me, share: shareAtaque, single, left: plano.turnosAtaque, comp: true };
        v.dots.push(golpe);
        // D-139: no especial de ataque o companheiro já golpeia NO TURNO DA INVOCAÇÃO; no misto o 1º turno é o do efeito
        if (plano.papel === 'ataque') strikeComp(me, v, golpe);
      }
      return;
    }
    switch (sp.family) {
      case 'direct':
        for (const v of spread) hit(me, v, (share * me.mult()) / hitsOn(me, v), 'attack', 'direct');
        break;
      case 'dot': {
        // §334: o DoT fica em quem o recebe e tica nos PRÓXIMOS golpes dele. Área: em cada um que estava no raio no cast;
        // alvo único do jogador: se o carregador cair, o que falta passa ao próximo vivo (`markDead`).
        const single = spread.length === 1 && me === pl;
        for (const v of spread) v.dots.push({ src: me, share, single, left: DOT_TICKS });
        break;
      }
      case 'defDebuff':
        const tune = sp.tune ?? EFFECT_TUNE;
        for (const v of spread) {
          if (sp.effect === 'slow') { v.nSlow += share * tune.slowScale; v.nVuln += share * tune.slowKeep; }
          else if (sp.effect === 'silence' && v.sp) { v.nSil = Math.max(v.nSil, tune.silenceHits); v.nVuln += share * tune.silenceKeep; } // alvo sem especial: `defDebuff` inteiro
          else v.nVuln += share;
        }
        break;
      case 'atkDebuff':
        for (const v of spread) v.nWeak += share / FAMILY_TUNE.weakCut;
        break;
      case 'spdDebuff':
        for (const v of spread) v.nDrag += share * FAMILY_TUNE.spdDebuffScale;
        break;
      case 'defBuff':
        rx.nGuard += Eb / FAMILY_TUNE.guardCut; // pessoal (como o escudo): vai em quem solta
        break;
      case 'shield':
        if (sp.effect === 'hot') {
          // §228: 3 pulsos de E/3 em pontos inteiros; param na morte de quem RECEBE.
          const pulse = Math.round((Eb * (sp.tune ?? EFFECT_TUNE).hotScale / 3 / hitsOn(tgt, rx)) * rx.pts);
          // §334: os pulsos saem no começo dos 3 próximos golpes de quem RECEBE (`tickOwnTurn`), não num relógio
          rx.nHot += DOT_TICKS;
          rx.hots.push({ pulse, left: DOT_TICKS });
          break;
        }
        aplicarEspecialPessoal(rx, sp, scale, hitsOn(tgt, rx), t0, interval(rx.c.spd));
        break;
      case 'heal':
      case 'atkBuff':
      case 'spdBuff':
        aplicarEspecialPessoal(rx, sp, scale, hitsOn(tgt, rx), t0, interval(rx.c.spd));
        break;
    }
  };
  function* flush(): Generator<GroupEvent, void, number | undefined> {
    while (pending.length) yield pending.shift() as GroupEvent;
  }
  function* markDead(): Generator<GroupEvent, void, number | undefined> {
    for (const f of all) {
      if (f.hp <= EPS && f.dead === Infinity) {
        f.dead = t;
        // §334: o DoT de alvo único do jogador não se perde: o que falta passa ao próximo vivo (tica nos golpes dele)
        const rest = f.dots.filter((d) => d.single && d.left > 0);
        const nx = rest.length ? target() : undefined;
        if (nx && nx !== f) for (const d of rest) nx.dots.push({ ...d });
        f.dots = [];
        f.hots = [];
        f.nHot = 0;
        yield ev('ko', f.who, 0);
      }
    }
  }
  function* tryCast(me: G, tt: number): Generator<GroupEvent, void, number | undefined> {
    if (me.sp && me.dead === Infinity && me.nSil <= EPS && me.en >= ENERGY_TRIGGER - 1e-6) {
      // §334 (dono, 13/11/2026: "Sim, o especial também"): lançar o especial também é turno do afetado. DoT primeiro, depois a
      // cura contínua, no começo da ação e antes de o especial sair; quem cai no tick não lança.
      const caiu = tickOwnTurn(me);
      yield* flush();
      if (caiu) return;
      me.en = Math.max(0, me.en - ENERGY_TRIGGER);
      me.casts++;
      const e = ev('cast', me.who, 0, me.casts - 1);
      const m = yield e;
      cast(me, tt, m ?? 1);
      if (opts.withFx) (e as { fx?: readonly FighterFx[] }).fx = snapFx(); // the cast reports the state AFTER it takes effect
    }
  }

  for (let g = 0; g < MAX_EVENTS; g++) {
    let tt = Infinity;
    for (const e of timed) if (e.t < tt) tt = e.t;
    if (opts.cheerDrain && pl.sp && pl.dead === Infinity) {
      const n = Math.max(0, Math.floor(opts.cheerDrain()));
      if (n > 0) pl.en += CHEER.energyPerDischarge * ex * n;
    }
    let tEn = Infinity;
    for (const f of all) {
      // §228: silenciado não acorda o relógio (com a barra cheia o tempo pararia); a energia segue guardada e sai no primeiro instante livre
      if (f.sp && f.dead === Infinity && f.nSil <= EPS) tEn = Math.min(tEn, t + Math.max(0, ENERGY_TRIGGER - f.en) / porSegundo);
    }
    let tN = Infinity;
    for (const f of all) if (f.dead === Infinity) tN = Math.min(tN, f.next);
    t = Math.min(tN, tt, tEn);
    for (const f of all) if (f.sp && f.dead === Infinity) f.en += porSegundo * (t - tPrev);
    tPrev = t;
    for (let i = timed.length - 1; i >= 0; i--) if (timed[i].t - t < EPS) timed.splice(i, 1)[0].fn();
    for (const me of all) {
      if (me.dead < Infinity || me.next - t >= EPS) continue;
      // §334: DoT e cura contínua tocam no COMEÇO do turno do afetado; quem cai no tick não golpeia
      if (tickOwnTurn(me)) { me.next = t + interval(me.c.spd); continue; }
      const v = me === pl ? target() : pl;
      if (!v) continue;
      let mulN = 1;
      if (me.nAtk > EPS) { const x = Math.min(1, me.nAtk); mulN += x; me.nAtk -= x; }
      if (v.nVuln > EPS) { const x = Math.min(1, v.nVuln); mulN += x; v.nVuln -= x; }
      if (v.nGuard > EPS) { const x = Math.min(1, v.nGuard); mulN *= 1 - FAMILY_TUNE.guardCut * x; v.nGuard -= x; }
      if (me.nWeak > EPS) { const x = Math.min(1, me.nWeak); mulN *= 1 - FAMILY_TUNE.weakCut * x; me.nWeak -= x; }
      const hs = opts.hitScale ? opts.hitScale(me.who, me.nHit) : 1;
      me.nHit++;
      hit(me, v, (mulN * me.mult() * hs) / hitsOn(me, v), 'attack', 'basic');
      if (me.nSpd > EPS) {
        const x = Math.min(1, me.nSpd);
        me.nSpd -= x;
        me.next = t + interval(me.c.spd) / (1 + x);
      } else {
        me.next = t + interval(me.c.spd);
      }
      if (me.nSlow > EPS) { const x = Math.min(1, me.nSlow); me.nSlow -= x; me.next += interval(me.c.spd) * x; }
      if (me.nDrag > EPS) { const x = Math.min(1, me.nDrag); me.nDrag -= x; me.next += interval(me.c.spd) * x * FAMILY_TUNE.dragStretch; }
      if (me.nSil > EPS) me.nSil = Math.max(0, me.nSil - 1);
    }
    yield* flush();
    yield* markDead();
    for (const f of all) { yield* tryCast(f, t); yield* flush(); }
    yield* markDead(); // §196: os golpes de cada cast saem ANTES do próximo cast do mesmo instante, (só a ORDEM dos eventos muda, o resultado não)
    const pDead = pl.dead < Infinity;
    const fDead = alive().length === 0;
    if (pDead || fDead) {
      const winner: GroupWinner = pDead && fDead ? 'draw' : pDead ? 'foes' : 'player';
      return { winner, t, hpLeft: Math.max(0, pl.hp), energyLeft: pl.en, casts: pl.casts, ...(opts.ataqueExtra ? { compDano } : {}) };
    }
  }
  throw new Error(`combate: groupFight did not end within ${MAX_EVENTS} events (seed ${seed})`);
}

/** Plays a group fight; `castMult(who, n)` answers each cast (default 1). */
export function groupFight(
  player: FightSide,
  foes: readonly FightSide[],
  opts: GroupOptions,
  castMult: (who: number, n: number) => number = () => 1,
): GroupResult {
  const g = groupFightSteps(player, foes, opts);
  let r = g.next();
  while (!r.done) r = g.next(r.value.kind === 'cast' ? castMult(r.value.who, r.value.n) : undefined);
  return r.value;
}

