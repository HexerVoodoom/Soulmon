/**
 * 🧬 GAUGE DE EVOLUÇÃO — dono único da regra (decisão do dono, 11/10/2026).
 *
 * Substitui o "dia completo" (`perfectDays`) como CRITÉRIO de evolução. Uma
 * barra por estágio que enche com o PESO DE ESFORÇO do que foi concluído
 * (hábito = `HABIT_WEIGHT`, tarefa = `effort` 1–3) — nunca contagem de itens
 * (linha vermelha: recompensa por contagem de tarefas é proibida).
 *
 * As três travas que fazem dela uma barra de CUIDADO e não de cobrança:
 *  1. **Teto diário** = `FORM_REQUIREMENTS[estágio].required` — a meta diária
 *     do estágio. Vinte tarefas triviais num dia rendem o mesmo que a meta
 *     cumprida: não dá para farmar. E não há número novo: o teto É a meta.
 *  2. **Nunca decresce** por dia ruim — dia fraco credita pouco, nunca tira.
 *     Só zera ao evoluir (o progresso foi GASTO) e, na queda por HP, cai para
 *     um piso (`degeneratedEvolutionPoints`, em `dailyReset.ts`).
 *  3. **Creditado na VIRADA** (`computeDailyReset`), sobre o peso feito no dia
 *     que terminou — o mesmo `dailyDone` que julga o coração. Um ponto só de
 *     escrita: marcar/desmarcar não credita nada, e nenhum caminho (desktop,
 *     widget, check-in) precisa saber do gauge. A tela mostra o de HOJE como
 *     prévia (`gaugeView.today`), que entra na próxima virada.
 *
 * Funções PURAS: sem React, sem localStorage.
 */
import { BUFF_GAUGE_MULT, clanBuffActive } from './guildBuffs';
import { isBBStage, bbEvolveReady } from './bbStage';
import {
  FORM_REQUIREMENTS,
  getStageLevel,
  hasMegaCollection,
  ULTRA_PATIENCE_POINTS,
  ULTRA_MEGA_IDS,
  megasLiberadas,
} from '../types/progression';

/** Número finito ≥ 0 ou 0. O save vem do cliente e da nuvem. */
function safe(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0;
}

/** Teto diário de contribuição ao gauge = a meta diária do estágio. */
export function dailyGaugeCap(stage: string): number {
  return FORM_REQUIREMENTS[getStageLevel(stage)].required;
}

/**
 * Pontos para encher o gauge do estágio. No mega a meta é SEMPRE a do Ultra
 * (`ULTRA_PATIENCE_POINTS`, 45 dias de teto) — o `unlockedEvolutions` ficou na
 * assinatura só para os chamadores não mudarem. No ultra não há próxima forma: 0.
 */
export function gaugeGoalFor(stage: string, _unlockedEvolutions?: readonly string[]): number {
  const level = getStageLevel(stage);
  if (level === 'mega') return ULTRA_PATIENCE_POINTS;
  return FORM_REQUIREMENTS[level].gauge;
}

/**
 * O destravar do Ultra está PENDENTE? (30/11/2026) No mega, enquanto faltam megas: a barra ACUMULA desde a
 * primeira mega (vale qualquer uma), mas não conta como cheia até as três estarem liberadas.
 */
export function gaugeTravadaPelasMegas(stage: string, unlockedEvolutions?: readonly string[]): boolean {
  return getStageLevel(stage) === 'mega' && !hasMegaCollection(unlockedEvolutions);
}

/** Pontos ao trocar de estágio: guarda os dias de Mega (banco) ao descer e os devolve ao voltar a uma Mega. */
export function pontosAoMudarDeEstagio(
  prev: { evolutionStage: string; evolutionPoints?: number; megaPoints?: number },
  novoEstagio: string,
  pontosPadrao: number,
): { evolutionPoints: number; megaPoints: number } {
  const banco = safe(prev.megaPoints);
  const nivelPrev = getStageLevel(prev.evolutionStage);
  const nivelNovo = getStageLevel(novoEstagio);
  if (nivelPrev === 'mega' && nivelNovo !== 'mega' && nivelNovo !== 'ultra') {
    return { evolutionPoints: pontosPadrao, megaPoints: Math.max(banco, safe(prev.evolutionPoints)) };
  }
  if (nivelNovo === 'mega' && nivelPrev !== 'mega' && nivelPrev !== 'ultra' && banco > 0) {
    return { evolutionPoints: banco, megaPoints: 0 };
  }
  if (nivelNovo === 'ultra') return { evolutionPoints: pontosPadrao, megaPoints: 0 };
  return { evolutionPoints: pontosPadrao, megaPoints: banco };
}

/** Quanto o peso feito num dia rende ao gauge: 0..teto diário. */
export function gaugeContribution(doneWeight: number, stage: string): number {
  return Math.min(dailyGaugeCap(stage), Math.floor(safe(doneWeight)));
}

/**
 * Buff do CLÃ (10/11/2026, `utils/guildBuffs.ts`): +5% no ganho do dia com o buff ativo em `nowMs`, ARREDONDADO e NUNCA acima do
 * teto diário do estágio (o teto É a meta: o buff acelera os dias de esforço parcial, não fura a trava anti-farm). Sem buff,
 * devolve o próprio ganho. O ÚNICO ponto onde o buff do clã toca o gauge.
 */
export function aplicarBuffClaGauge(contribution: number, stage: string, nowMs: number): number {
  const c = Math.floor(safe(contribution));
  if (c <= 0 || !clanBuffActive('gauge', nowMs)) return c;
  return Math.min(dailyGaugeCap(stage), Math.max(c, Math.round(c * BUFF_GAUGE_MULT)));
}

/** Credita um dia. Nunca devolve menos do que recebeu. */
export function creditGauge(points: number, doneWeight: number, stage: string): number {
  return Math.floor(safe(points)) + gaugeContribution(doneWeight, stage);
}

/** O gauge está cheio (o gesto de evoluir pode acender)? */
export function gaugeFull(points: number | undefined, stage: string, unlockedEvolutions?: readonly string[], totalXP?: number): boolean {
  // Forma BB (D4): não há gauge — a porta da cerimônia abre pelo Vínculo ≥ 2 (utils/bbStage.ts).
  if (isBBStage(stage)) return bbEvolveReady(totalXP);
  if (gaugeTravadaPelasMegas(stage, unlockedEvolutions)) return false;
  const goal = gaugeGoalFor(stage, unlockedEvolutions);
  return goal > 0 && safe(points) >= goal;
}

/** Quanto falta para encher (0 no topo ou cheio). */
export function gaugePointsLeft(points: number | undefined, stage: string, unlockedEvolutions?: readonly string[]): number {
  const goal = gaugeGoalFor(stage, unlockedEvolutions);
  return Math.max(0, goal - safe(points));
}

/**
 * MIGRAÇÃO de save antigo: `perfectDays` (desde a última evolução) vira pontos
 * na MESMA fração da barra — quem estava a meio caminho continua a meio
 * caminho. Arredonda para CIMA (nunca perde) e não corta o que passa do
 * requisito (o banco de dias do mega para o Ultra vem junto).
 */
export function migrateEvolutionPoints(perfectDays: unknown, stage: string): number {
  const { required, gauge } = FORM_REQUIREMENTS[getStageLevel(stage)];
  if (gauge <= 0) return 0;
  return Math.ceil(safe(perfectDays) * gauge / required);
}

/**
 * Hidratação: campo presente e válido vence (IDEMPOTENTE — a 2ª carga não
 * migra de novo); ausente ou corrompido → migra de `perfectDays`.
 */
export function hydrateEvolutionPoints(loaded: { evolutionPoints?: unknown; perfectDays?: unknown; evolutionStage?: unknown }): number {
  const v = loaded.evolutionPoints;
  if (typeof v === 'number' && Number.isFinite(v) && v >= 0) return Math.min(Math.floor(v), 1e6);
  return migrateEvolutionPoints(loaded.perfectDays, typeof loaded.evolutionStage === 'string' ? loaded.evolutionStage : 'rookie');
}

export interface GaugeView {
  /** Pontos já creditados. */
  points: number;
  /** Prévia de hoje (entra na próxima virada), já limitada ao teto diário. */
  today: number;
  /** Pontos para encher (0 no ultra). */
  goal: number;
  /** Teto diário. */
  dailyCap: number;
  /** Fração creditada 0..1 e fração com a prévia de hoje 0..1. */
  pct: number;
  pctWithToday: number;
  /** Quanto falta (creditado). Nunca negativo. */
  left: number;
  full: boolean;
  /** Mega com menos de 3 megas liberadas: a barra acumula, mas não enche (o Ultra não abre). */
  locked: boolean;
  /** Megas liberadas (0..3) e o total exigido — só faz sentido com `locked`. */
  megasLiberadas: number;
  megasTotal: number;
  /** Estágio final: não há barra. */
  top: boolean;
}

export function gaugeView(input: {
  evolutionPoints?: number;
  evolutionStage: string;
  unlockedEvolutions?: readonly string[];
  todayWeight?: number;
}): GaugeView {
  const points = Math.floor(safe(input.evolutionPoints));
  const goal = gaugeGoalFor(input.evolutionStage, input.unlockedEvolutions);
  const dailyCap = dailyGaugeCap(input.evolutionStage);
  const today = gaugeContribution(input.todayWeight ?? 0, input.evolutionStage);
  const top = goal <= 0;
  const locked = gaugeTravadaPelasMegas(input.evolutionStage, input.unlockedEvolutions);
  return {
    points,
    today,
    goal,
    dailyCap,
    pct: top ? 1 : Math.min(1, points / goal),
    pctWithToday: top ? 1 : Math.min(1, (points + today) / goal),
    left: top ? 0 : Math.max(0, goal - points),
    full: !top && !locked && points >= goal,
    locked,
    megasLiberadas: megasLiberadas(input.unlockedEvolutions),
    megasTotal: ULTRA_MEGA_IDS.length,
    top,
  };
}
