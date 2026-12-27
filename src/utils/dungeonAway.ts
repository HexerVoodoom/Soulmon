// 🏠 A DESCIDA QUE CONTINUA SOZINHA — a conta de quem ficou fora (pedido do dono, 11/10/2026 — REGISTRO §36).
//
// "Se ele sair, não cancela: depois ele volta e teve o avanço ali." Este arquivo é o DONO ÚNICO dessa conta e é PURO:
// `(estado do save, agora) → (estado novo, relatório)`. Nada de hook, tela, `Math.random` nem relógio escondido — o `now`
// vem por parâmetro e a semente da descida vem do save.
//
// COMO FUNCIONA
//  · O registro `dungeonAway` (tipo e higienização em `utils/dungeonIdle.ts`) guarda onde a descida está: camada, lugar na
//    escada, HP, energia do especial, semente e um instantâneo do jogador. A `DungeonGame` o regrava a cada luta vencida
//    e o apaga quando a descida acaba; sair da tela NÃO o apaga.
//  · Ao voltar, `applyDungeonAway` REJOGA a descida pelo MESMO motor da tela (`dungeonFight` + `groupFightSteps`), luta por
//    luta, com o especial AUTOMÁTICO (`autoRingGrade/autoDodgeGrade`, a mesma nota que a cena sorteia) — logo o resultado de
//    uma luta é o que a tela mostraria, em qualquer velocidade. Cada luta gasta o TEMPO que a cena gastaria (duração do
//    núcleo + a pausa de cada especial + o respiro do fim + `DUNGEON_AUTO_FIGHT_MS`); quando o tempo acaba, a descida fica
//    parada no ponto em que estava e `since` avança até o fim da última luta que coube (nada se perde nem se conta 2×).
//  · O TETO: no máximo `DUNGEON_AWAY_MAX_MS` (8 h) por vez — e o que limita de verdade é a ENERGIA (1 por camada, a da Home).
//    A descida acaba sozinha por HP zerado, energia, portão do Vínculo ou teto do Lv, e o Soulmon volta para casa.
//  · RECOMPENSA: só sai desta conta, pelos MESMOS funis da tela — Bits por `creditMinigameBits` (teto diário de 150), coração
//    pelo teto de 2/dia, o item do 1º marco da descida, fragmentos nos marcos de profundidade, Vínculo e missões pelas
//    mesmas funções puras. O cliente não escolhe valor nenhum: o que ele grava é a posição, e a posição só avança por esta conta.
//
// LIMITES DECLARADOS (não há relógio de servidor no app): `now` é o relógio do aparelho — o mesmo que já manda no HP da
// masmorra (`hpAgora`) e nos tetos diários. Adiantar o relógio rende, no máximo, `DUNGEON_AWAY_MAX_MS` de descida por registro
// e custa a energia correspondente; `now < since` não rende nada. Os Bits ainda passam pelo teto diário.
import { tipoDoInimigo } from './enemyRoster';
import { typeOfStage } from './typeAdvantage';
import type { GameState } from '../contexts/GameStateContext';
import {
  DUNGEON_AUTO_FIGHT_MS, DUNGEON_AWAY_MAX_MS, DUNGEON_ENERGY_PER_LAYER, DUNGEON_FIGHTS_PER_FLOOR, DUNGEON_MAX_LAYER,
  effectiveFloor, gravarHpOuMorte, isMilestoneLayer, layerRefusal, recordLayerCleared, sanitizeDungeonAway, spendLayer,
  type DungeonAway, type DungeonAwayPlayer,
  passPortalLayer,
} from './dungeonIdle';
import { isRiftPortalLayer, riftCombatLayer } from './riftMap';
import { elementoDaCamada } from './dungeonElementos';
import { riftWavePlan } from './riftSets';
import { devolverPocoes, gastarUmaDoEstoque, type PotionStock } from './dungeonPotions';
import { reviveStart, reviveSeed } from './dungeonRevive';
import { buildDungeonWave, clearBonus, dungeonHeartsLeftToday, noteDungeonHeartDrops, type DungeonEnemy } from './dungeon';
import { heartDropChance } from './dungeonBase';
import { autoDodgeGrade, autoRingGrade, dungeonFight, dungeonFightSeed, type DungeonPlayerCfg } from './dungeonFight';
import { groupFightSteps, type GroupEvent, type GroupResult } from './combate/group';
import { mulberry32 } from './combate/rng';
import { glitchtamaDraw, glitchtamaDropFor, aplicarDropDoMarco } from './glitchtamaDrop';
import { applyRiftLayer, riftTierTotals, type RiftMonthState } from './endlessRift';
import { isSpecialFamily, type SpecialFamily } from './combate/specials';
import { jeitoDaProfissao, jeitoParaPve } from './profissaoMasmorra';
import { creditMinigameBits } from './currencies';
import { addFragments } from './equipment';
import { applyEnemyDefeated } from './dungeonKill';
import { applyFloorCleared, applyMilestoneItem, countWeeklyMission } from './dungeonRewards';
import { HEART_ITEM_EMOJI } from './shop';
import { playerDayKey } from './playerDay';
import { heartDropBonus } from './passives';
import { talentOf } from './talents';

/** O respiro entre o último golpe e o aviso de fim de luta na cena (`END_BEAT_MS` do `useGroupBattle`). */
export const AWAY_END_BEAT_MS = 900;
/** A pausa de apresentação de cada especial na cena (intro + trajeto + cauda de `combatFx`), em ms — só tempo, não muda a luta. */
export const AWAY_CAST_PAUSE_MS = 2200;
/** Segurança contra laço: nunca simula mais lutas que isto numa só chamada (8 h de energia cheia cabem folgado). */
const MAX_FIGHTS_PER_CALL = 4000;

/** Por que a descida terminou (o Soulmon voltou para casa). `null` = segue lá. */
export type AwayEnd = 'hp' | 'energy' | 'deep' | 'retired' | null;

/** O que a ausência rendeu — o relatório que a tela mostra. */
export interface AwayReport {
  /** Tempo de descida contado (ms), já limitado pelo teto. */
  elapsedMs: number;
  /** O tempo fora passou do teto (o que sobrou não rende). */
  capped: boolean;
  layers: number;
  enemies: number;
  /** Bits que de fato entraram (depois do teto diário). */
  bits: number;
  hearts: number;
  glitchtama: number;
  fragments: number;
  energy: number;
  /** Camada onde estava e onde está agora. */
  fromLayer: number;
  toLayer: number;
  /** O recorde de profundidade antes/depois. */
  recordFrom: number;
  recordTo: number;
  ended: AwayEnd;
  /** Poções deixadas que o Soulmon usou sozinho nas quedas (campo opcional: relatório antigo não o tem). */
  potions?: number;
}

export const emptyAwayReport = (fromLayer: number, record: number): AwayReport => ({
  elapsedMs: 0, capped: false, layers: 0, enemies: 0, bits: 0, hearts: 0, glitchtama: 0, fragments: 0, energy: 0,
  fromLayer, toLayer: fromLayer, recordFrom: record, recordTo: record, ended: null,
});

/** A onda de uma CAMADA — a MESMA da tela (`DungeonGame`): força do andar efetivo, sabor da semente da descida. */
export function dungeonWaveOf(seed: number, layer: number, level: number, stage: string, tematica = true): DungeonEnemy[] {
  // 08/11/2026: cada camada é de UM elemento (`dungeonElementos.ts`) e só tem criaturas dele. `tematica = false` = o sorteio comum (RogueFight).
  return buildDungeonWave(effectiveFloor(layer, level), stage, mulberry32((seed ^ Math.imul(layer, 0x9e3779b1)) | 0), level, tematica ? elementoDaCamada(layer) : undefined, tematica ? riftWavePlan(layer) : undefined)
    .map(e => ({ ...e, floor: layer }));
}

/** O jogador do instantâneo como o motor o lê. */
export function awayPlayerCfg(p: DungeonAwayPlayer): DungeonPlayerCfg {
  const fam: SpecialFamily = isSpecialFamily(p.fam) ? p.fam : 'direct';
  return {
    combatant: { level: p.level, atk: p.atk, def: p.def, spd: p.spd, hp: p.hp, bonus: p.bonus },
    family: fam,
    jeito: jeitoDaProfissao(p.prof),
    startShield: p.sh,
    tipo: typeOfStage(p.stage), // D-110: a mesma conta da tela
  };
}

/** Uma luta da descida com o especial automático: devolve o resultado do núcleo e quantos especiais houve. */
export function playAutoFight(
  cfg: DungeonPlayerCfg, enemy: DungeonEnemy, runSeed: number, hp: number, en: number,
  /** Continuação depois de uma poção (a MESMA da tela: `reviveSeed` e o inimigo com o HP da queda). */
  cont?: { n: number; foeFrac: number },
): { res: GroupResult; casts: number; foeFrac: number } {
  const f = dungeonFight(cfg, enemy.foe, dungeonFightSeed(runSeed, enemy.floor, enemy.slot), enemy.slot === 0, tipoDoInimigo(enemy.stage));
  const g = groupFightSteps(f.player, f.foes, {
    seed: cont ? reviveSeed(f.seed, cont.n) : f.seed, startHp: hp, startEnergy: en, hitScale: f.hitScale,
    ...(cont ? { options: { startFoesHp: reviveStart(cont.foeFrac).foesHp } } : {}),
  });
  let foeFrac = 1;
  let nRing = 0;
  let nDodge = 0;
  let casts = 0;
  let step = g.next();
  while (!step.done) {
    const e: GroupEvent = step.value;
    foeFrac = e.foesHp[0] ?? foeFrac;
    let ans: number | undefined;
    if (e.kind === 'cast') {
      casts++;
      ans = f.castScale(e.who === 0
        ? { who: 0, ring: autoRingGrade(f.seed, nRing++), dodge: null }
        : { who: e.who, ring: null, dodge: autoDodgeGrade(f.seed, nDodge++) });
    }
    step = g.next(ans);
  }
  return { res: step.value, casts, foeFrac };
}

/** Duração (ms) que a cena gasta numa luta: núcleo + a pausa de cada especial + o respiro do fim. */
export const fightWallMs = (res: GroupResult, casts: number): number => Math.round(res.t * 1000) + casts * AWAY_CAST_PAUSE_MS + AWAY_END_BEAT_MS;

/**
 * Endless Rift: registra a camada limpa E paga as faixas do mês DENTRO do estado (puro, idempotente: a faixa só paga se o `prev` ainda
 * não a tinha — 1× por mês). É o ÚNICO caminho de pagamento das faixas, usado pela tela (dentro do updater do `setGameState`) e pela
 * conta de quem ficou fora. Fragmentos entram direto; Bits pelo funil `creditMinigameBits` (teto diário) — sem bônus de talento, igual nos dois.
 * `bits` devolve o que de fato entrou (depois do teto), para o resumo.
 */
export function applyRiftLayerPaid<T extends GameState & RiftMonthState>(prev: T, layer: number, nowMs: number, dayKey: string): { next: T; bits: number; fragments: number } {
  const rift = applyRiftLayer(prev, layer, nowMs);
  if (!rift.newTiers.length) return { next: rift.next, bits: 0, fragments: 0 };
  const tot = riftTierTotals(rift.newTiers);
  let s: T = rift.next;
  if (tot.fragments > 0) s = addFragments(s, tot.fragments);
  const antes = s.gamePoints ?? 0;
  if (tot.bits > 0) s = creditMinigameBits(s, tot.bits, dayKey, 0, 'explorar');
  return { next: s, bits: Math.max(0, (s.gamePoints ?? 0) - antes), fragments: tot.fragments };
}

/**
 * Atravessa o PORTAL da camada `layer` (puro): conta no contador do dia, sobe o recorde, paga os marcos de profundidade e as faixas do mês.
 * Sem luta: nada de energia, Bits de abate/andar, Vínculo nem sorteio de marco.
 */
export function passRiftPortal<T extends GameState & RiftMonthState>(prev: T, layer: number, nowMs: number, dayKey: string): { next: T; fragments: number } {
  const rec = recordLayerCleared(passPortalLayer(prev, nowMs), layer);
  const frag = rec.marks.reduce((a, m) => a + m.fragments, 0);
  const rift = applyRiftLayerPaid(frag > 0 ? addFragments(rec.next, frag) : rec.next, layer, nowMs, dayKey);
  return { next: rift.next, fragments: frag + rift.fragments };
}

// ── a conta ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const clampInt = (n: unknown): number => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);

export interface ApplyAwayOptions {
  /** Corações que o teto de 2/dia ainda deixa cair (`dungeonHeartsLeftToday()`). Padrão 0. */
  heartsLeft?: number;
  /** O jogador pediu para retirar da masmorra: acerta o que rendeu até agora e o Soulmon volta para casa. */
  retire?: boolean;
}

/**
 * Aplica a descida que ficou rodando: rejoga até `now` (com o teto de tempo), credita o que rendeu e devolve o estado novo.
 * IDEMPOTENTE: chamar de novo com o mesmo `now` sobre o estado novo não muda nada. Sem `dungeonAway` devolve o MESMO objeto.
 */
export function applyDungeonAway<T extends GameState>(prev: T, nowMs: number, opts: ApplyAwayOptions = {}): { next: T; report: AwayReport | null } {
  const away = sanitizeDungeonAway(prev.dungeonAway);
  if (!away) return { next: prev, report: null };
  const now = new Date(nowMs);
  const dayKey = playerDayKey(now, prev.playerDayTz);
  const p = away.player;
  const cfg = awayPlayerCfg(p);
  const cura = jeitoParaPve(cfg.jeito ?? jeitoDaProfissao(undefined)).cura + p.hb;
  const record0 = clampInt(prev.dungeonDepthRecord);
  const report = emptyAwayReport(away.layer, record0);

  // beta3: descida de foco PAUSADA (`pausedAt`): o relógio da descida congela ali — nada rende depois, e o fim do foco ainda não chegou.
  const pausado = away.pausedAt !== undefined;
  const nowEff = pausado ? Math.min(nowMs, away.pausedAt as number) : nowMs;
  const elapsedReal = Math.max(0, nowEff - away.since);
  report.capped = elapsedReal > DUNGEON_AWAY_MAX_MS;
  const focusOver = !pausado && away.until !== undefined && nowMs >= away.until;
  const limit = Math.min(away.since + Math.min(elapsedReal, DUNGEON_AWAY_MAX_MS), away.until ?? Infinity);

  let s: T = prev;
  let t = away.since;
  let { layer, slot, hp, en, ms } = away;
  const bits0 = s.gamePoints ?? 0;
  let heartsLeft = Math.max(0, Math.floor(opts.heartsLeft ?? 0));
  const heartBonus = heartDropBonus(prev.petPassive) + talentOf(prev, 'heartChance');
  const waves = new Map<number, DungeonEnemy[]>();
  const waveOf = (l: number): DungeonEnemy[] => {
    let w = waves.get(l);
    if (!w) { w = dungeonWaveOf(away.seed, l, p.level, p.stage); waves.set(l, w); }
    return w;
  };
  const credit = (pts: number) => {
    s = creditMinigameBits(s, pts, dayKey, p.rc, 'explorar'); // §393: a Agulha de bússola eleva o teto diário, não o ganho
  };
  let ended: AwayEnd = null;
  let stock: PotionStock | undefined = prev.dungeonPotions;

  const atravessar = (portal: number, at: number) => {
    const r = passRiftPortal(s, portal, at, dayKey);
    s = r.next;
    report.fragments += r.fragments;
  };
  // registro parado NUMA camada de portal (save anterior a 29/11/2026, ou largada ali): atravessa sem lutar
  if (isRiftPortalLayer(layer)) { atravessar(layer, t); layer += 1; slot = 0; }

  for (let guard = 0; guard < MAX_FIGHTS_PER_CALL && !ended; guard++) {
    if (slot >= DUNGEON_FIGHTS_PER_FLOOR) {
      // A camada foi limpa: descer para a de baixo (portão do Vínculo, teto do Lv, energia) — como o `avancar` da tela.
      if (t + DUNGEON_AUTO_FIGHT_MS > limit) break;
      const next = layer + 1;
      if (next > DUNGEON_MAX_LAYER) { ended = 'deep'; break; } // sem teto por Lv/Vínculo (16/11/2026): só o fim da escada (999)
      // A MESMA porta da tela (`spendLayer`): energia com a regeneração acertada até o instante DA LINHA DO TEMPO da descida (`t`). Sem limite por dia (§451): só a energia freia.
      t += DUNGEON_AUTO_FIGHT_MS;
      const refusal = layerRefusal(s, t);
      if (refusal) { ended = 'energy'; t -= DUNGEON_AUTO_FIGHT_MS; break; }
      if (isRiftPortalLayer(next)) atravessar(next, t); // portal: etapa sem combate e sem energia
      s = spendLayer(s, t);
      report.energy += DUNGEON_ENERGY_PER_LAYER;
      layer = riftCombatLayer(next); slot = 0;
      continue;
    }
    const enemy = waveOf(layer)[slot];
    let { res, casts, foeFrac } = playAutoFight(cfg, enemy, away.seed, hp, en);
    let dur = fightWallMs(res, casts);
    // 🧪 Caiu e há poção deixada: o Soulmon usa uma sozinho (volta com 50% do HP, o inimigo mantém o HP da queda) — a MESMA continuação
    // da tela. O estoque só é gasto se a luta inteira CABE no tempo (senão fica parado aqui e nada se perde).
    let estoque: PotionStock | undefined = stock;
    let usadas = 0;
    while (res.winner !== 'player') {
      const g = gastarUmaDoEstoque(estoque);
      if (!g) break;
      estoque = g.stock;
      usadas += 1;
      const st = reviveStart(foeFrac);
      const c = playAutoFight(cfg, enemy, away.seed, st.hp, st.energy, { n: usadas, foeFrac: st.foesHp[0] });
      res = c.res; foeFrac = c.foeFrac; dur += fightWallMs(c.res, c.casts);
    }
    if (t + DUNGEON_AUTO_FIGHT_MS + dur > limit) break; // não coube: fica parado aqui
    t += DUNGEON_AUTO_FIGHT_MS + dur;
    stock = estoque;
    report.potions = (report.potions ?? 0) + usadas;
    if (res.winner !== 'player') { hp = 0; en = 0; ended = 'hp'; break; }
    hp = res.hpLeft; en = res.energyLeft;
    // o inimigo parou de insistir: abate, bestiário, Bits e (raro, com teto) o coraçãozinho
    s = applyEnemyDefeated(s, enemy.stage, { dayKey });
    credit(enemy.points);
    report.enemies += 1;
    if (heartsLeft > 0 && mulberry32((away.seed * 31 + layer * 7 + slot * 3 + 1) | 0)() <= heartDropChance(heartBonus, t)) {
      heartsLeft -= 1;
      report.hearts += 1;
      s = { ...s, foodInventory: { ...s.foodInventory, [HEART_ITEM_EMOJI]: (s.foodInventory[HEART_ITEM_EMOJI] ?? 0) + 1 } };
    }
    slot += 1;
    if (slot < DUNGEON_FIGHTS_PER_FLOOR) continue;
    // a camada inteira: bônus, Vínculo, recorde e marcos de profundidade, o marco do andar 5 (1× por descida), a cura do ofício
    credit(clearBonus(layer));
    s = applyFloorCleared(s, now);
    report.layers += 1;
    const rec = recordLayerCleared({ dungeonDepthRecord: s.dungeonDepthRecord }, layer);
    s = { ...s, dungeonDepthRecord: Math.max(clampInt(s.dungeonDepthRecord), layer) };
    const frag = rec.marks.reduce((a, m) => a + m.fragments, 0);
    if (frag > 0) { s = addFragments(s, frag); report.fragments += frag; }
    // Endless Rift (M6): o score mensal e as faixas do mês — o MESMO caminho da tela (`applyRiftLayerPaid`).
    const rift = applyRiftLayerPaid(s, layer, t, dayKey);
    s = rift.next;
    report.fragments += rift.fragments;
    if (isMilestoneLayer(layer)) {
      // 05/11/2026: o 🌀 é RARO (1%/marco, 1/semana) e vale em TODO marco; a recompensa da run (Vínculo, fragmentos) segue 1× por descida.
      // O sorteio é semeado por (seed, camada): reprocessar o mesmo marco dá a mesma resposta — reabrir o app não re-sorteia.
      if (!ms) { ms = true; s = applyMilestoneItem(s, now); }
      if (glitchtamaDropFor(s, layer, new Date(t), glitchtamaDraw(away.seed, layer))) {
        report.glitchtama += 1;
        s = aplicarDropDoMarco(s, new Date(t));
      }
    }
    hp = Math.min(1, hp + cura);
  }

  if (focusOver && !ended) ended = 'retired'; // o timer de foco acabou: a descida acaba junto
  if (opts.retire && !ended) ended = 'retired'; // retirar acerta o que rendeu até agora e o Soulmon volta para casa
  // beta3 A4: a descida que ACABOU (energia/HP/teto/retirada/fim do foco) com ≥1 camada limpa fora da tela é UMA run da missão semanal.
  // 1 camada já vale a run; acertos parciais com 0 camadas não contam (R3). A contagem vem DEPOIS de fechar o `ended` (o fim pelo timer entra).
  if (ended && report.layers > 0) s = countWeeklyMission(s, 'dungeon-runs', now);
  report.ended = ended;
  report.toLayer = layer;
  report.recordTo = Math.max(record0, clampInt(s.dungeonDepthRecord));
  report.elapsedMs = Math.max(0, t - away.since);
  report.bits = Math.max(0, (s.gamePoints ?? 0) - bits0);
  const emHp = ended === 'retired' ? Math.max(focusOver && away.until !== undefined ? away.until : nowMs, t) : t;
  const proximo: DungeonAway | undefined = ended ? undefined : { ...away, since: t, layer, slot, hp, en, ms };
  // O estoque deixado: o que sobrou fica com a descida que segue; descida que acabou devolve tudo ao inventário.
  return { next: devolverPocoes({ ...s, dungeonAway: proximo, dungeonPotions: stock, dungeonHp: gravarHpOuMorte(hp, emHp) }), report };
}

/**
 * A ponte com o estado do app: acerta a descida de `base` até `nowMs`, grava o resultado pelo `setGameState` e devolve o relatório
 * e a posição nova (`null` = o Soulmon voltou para casa). Os efeitos de fora do save (o teto de 2 corações/dia no aparelho) ficam
 * AQUI, nunca dentro do updater (ele roda 2× no StrictMode). Quem chama garante UMA chamada por volta.
 */
export function settleDungeonAwayNow(
  base: GameState, setGameState: (f: (prev: GameState) => GameState) => void, nowMs: number, retire: boolean,
): { report: AwayReport; away: DungeonAway | null; hp: number } | null {
  const heartsLeft = dungeonHeartsLeftToday(talentOf(base, 'heartCap'));
  try {
    const { next, report } = applyDungeonAway(base, nowMs, { heartsLeft, retire });
    if (!report) return null;
    setGameState(prev => (prev === base ? next : applyDungeonAway(prev, nowMs, { heartsLeft, retire }).next));
    noteDungeonHeartDrops(report.hearts);
    return { report, away: next.dungeonAway ?? null, hp: next.dungeonHp?.frac ?? 1 };
  } catch {
    // Um registro que passou na higienização mas o motor não consegue jogar (estágio/família que não existem mais): a descida é
    // dada por encerrada e o Soulmon volta para casa — nunca uma tela branca permanente por causa de um campo do save.
    setGameState(prev => (prev.dungeonAway ? devolverPocoes({ ...prev, dungeonAway: undefined }) : prev));
    return null;
  }
}
