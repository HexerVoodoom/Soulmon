import { addMark, MAX_CRICKETS } from './dayMarks';
import { habitCountsOn } from './habitRhythm';
import { taskIsForToday, activityBucket } from './atividadesLista';
import { isActive } from './taskTriage';
import { dayKeyToIso, playerDayIso, type PlayerDayAnchor } from './playerDay';
import { parseDayKeyLocal } from './dayKeyParse';

/**
 * REAFIRMAR O DIA (15/10/2026, pedido do dono; REGISTRO §66). Pura: sem React, sem storage, sem `Date` implícito.
 *
 * Todo dia a pessoa diz o que quer fazer HOJE entre o que já cadastrou (hábitos, tarefas, agendadas que caem hoje).
 * Só o que ela marca aparece no Hoje; o que não marcou NÃO aparece e NÃO conta como falta (a virada não o julga).
 * A meta do dia (`dailyGoalFor`) e o `Missão N/G` seguem a regra de sempre — só muda o que a LISTA mostra.
 *
 * O estado é UM objeto no save (`dayPlan`), por dia do jogador (ISO `YYYY-MM-DD`):
 *  · `offered`   — os ids que o modal ofereceu (o instantâneo). Quem NASCE depois (criado no meio do dia) não está aqui e
 *                  aparece sozinho: criar é um ato do próprio dia. Vale também ANTES da reafirmação (plano de outro dia, §371):
 *                  o nascido hoje (`bornTodayIds`) escapa do `hideAll` e entra no instantâneo já marcado (`showDayPlan`).
 *  · `picked`    — os ids marcados.
 *  · `confirmed` — `false` = o modal abriu e foi fechado sem confirmar (a lista fica vazia, com um convite discreto).
 *
 * Esconde-se `offered − picked` no dia do plano. Plano de OUTRO dia (virou o dia e ainda não houve a reafirmação) esconde
 * tudo o que é de hoje: o dia só começa depois da confirmação. Save sem `dayPlan` (anterior a esta decisão) não esconde
 * nada: a primeira abertura grava o plano de hoje como "já reafirmado" (`migrateDayPlan`), pois a lista do dia já estava montada.
 */
export interface DayPlan {
  day: string;
  offered: string[];
  picked: string[];
  confirmed: boolean;
  /** SAPO ou GRILOS (D-115): 1 sapo OU até 3 grilos por dia, em item já marcado. Valem só no dia do plano. */
  frogId?: string;
  cricketIds?: string[];
}

/** Teto de ids por lista (anti-save-forjado). O servidor (`functions/api/_dayPlan.js`) espelha. */
export const DAY_PLAN_MAX_IDS = 200;
const ID_RE = /^[\w:.-]{1,120}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanIds(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x): x is string => typeof x === 'string' && ID_RE.test(x)))].slice(0, DAY_PLAN_MAX_IDS);
}

/** Higieniza o que veio do save (dado NÃO confiável). Sem forma = ausente (nunca recusa o save). */
export function sanitizeDayPlan(raw: unknown): DayPlan | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.day !== 'string' || !DAY_RE.test(r.day)) return undefined;
  const offered = cleanIds(r.offered);
  const picked = cleanIds(r.picked).filter(id => offered.includes(id));
  // `cricketId` (1 só, até 10/12) é lido como lista de 1.
  return withMarks({ day: r.day, offered, picked, confirmed: r.confirmed === true }, r.frogId, r.cricketIds ?? [r.cricketId]);
}

/** Clamp dos marcadores (espelho: `functions/api/_dayPlan.js`): ids em `picked`; sapo OU até 3 grilos (o sapo ganha de um save antigo com os dois). */
function withMarks(plan: DayPlan, frog: unknown, crickets: unknown): DayPlan {
  const ok = (v: unknown): v is string => typeof v === 'string' && ID_RE.test(v) && plan.picked.includes(v);
  const { frogId: _f, cricketIds: _c, ...base } = plan;
  if (ok(frog)) return { ...base, frogId: frog };
  const ids = [...new Set((Array.isArray(crickets) ? crickets : []).filter(ok))].slice(0, MAX_CRICKETS);
  return ids.length ? { ...base, cricketIds: ids } : base;
}

/** O que a Home precisa para filtrar a lista. */
export interface DayPlanView {
  /** Plano de outro dia: nada do que é de hoje aparece até a reafirmação. */
  hideAll: boolean;
  hidden: ReadonlySet<string>;
  /**
   * Quem NASCEU hoje (dia do jogador). Só vale contra o `hideAll`: criar é um ato do próprio dia (§66), então o hábito/tarefa
   * criado antes da reafirmação aparece na hora (§371). Não desfaz um "não marcado" explícito (`hidden`) — isso foi escolha.
   */
  bornToday?: ReadonlySet<string>;
}
const EMPTY: ReadonlySet<string> = new Set();
export const DAY_PLAN_VIEW_OPEN: DayPlanView = { hideAll: false, hidden: EMPTY };

/**
 * `active` = o jogador já passou do onboarding/tutorial (antes disso nada é escondido).
 * `bornToday` = ids criados no dia `todayIso` (`bornTodayIds`); sem ele, a regra é a de antes.
 */
export function dayPlanView(plan: DayPlan | undefined, todayIso: string, active: boolean, bornToday?: ReadonlySet<string>): DayPlanView {
  if (!active || !plan) return DAY_PLAN_VIEW_OPEN;
  if (plan.day !== todayIso) return { hideAll: true, hidden: EMPTY, bornToday: bornToday ?? EMPTY };
  const hidden = new Set(plan.offered.filter(id => !plan.picked.includes(id)));
  return hidden.size === 0 ? DAY_PLAN_VIEW_OPEN : { hideAll: false, hidden };
}

export function isHiddenByPlan(view: DayPlanView, id: string): boolean {
  if (view.hideAll) return !(view.bornToday?.has(id) ?? false);
  return view.hidden.has(id);
}

/**
 * Ids dos itens criados no dia do jogador `todayIso` (§371). Lê `createdAt` (ISO): a tarefa sempre o teve; a atividade passa a
 * tê-lo ao nascer pelo portão (`commitHabitCreate`). Sem `createdAt` (save antigo) ou ilegível = não nasceu hoje (regra de antes).
 */
export function bornTodayIds(
  items: ReadonlyArray<{ id: string | number; createdAt?: unknown }>,
  todayIso: string,
  anchor?: PlayerDayAnchor,
): ReadonlySet<string> {
  const out = new Set<string>();
  for (const it of items) {
    if (typeof it?.createdAt !== 'string') continue;
    const t = Date.parse(it.createdAt);
    if (!Number.isFinite(t)) continue;
    if (playerDayIso(new Date(t), anchor) === todayIso) out.add(String(it.id));
  }
  return out.size === 0 ? EMPTY : out;
}

/** Ids escondidos num dia ISO específico (a virada julga o dia que ACABOU: plano de outro dia não esconde nada ali). */
export function hiddenOnDay(plan: DayPlan | undefined, dayIso: string | null): ReadonlySet<string> {
  if (!plan || !dayIso || plan.day !== dayIso) return EMPTY;
  return new Set(plan.offered.filter(id => !plan.picked.includes(id)));
}

/**
 * Ids escondidos no dia `dayKey` (qualquer formato de chave do app), pelo DIA DO JOGADOR: o plano é gravado com `playerDayIso`,
 * então a chave local (`toDateString`) é lida ao meio-dia e convertida pela mesma âncora (`playerDayTz`) — o dia do jogador e o do
 * aparelho podem divergir perto da meia-noite e a virada não pode errar de plano (REGISTRO §66).
 */
export function hiddenForDayKey(plan: DayPlan | undefined, dayKey: string | undefined, anchor?: PlayerDayAnchor): ReadonlySet<string> {
  if (!plan || !dayKey) return EMPTY;
  const local = dayKeyToIso(dayKey);
  if (local === plan.day) return hiddenOnDay(plan, local);
  const d = parseDayKeyLocal(dayKey);
  if (!d || Number.isNaN(d.getTime())) return EMPTY;
  d.setHours(12, 0, 0, 0);
  return hiddenOnDay(plan, playerDayIso(d, anchor));
}

/** Precisa pedir a reafirmação? (há plano antigo; sem plano o `migrateDayPlan` cuida.) */
export function needsDayPlan(plan: DayPlan | undefined, todayIso: string): boolean {
  return !!plan && plan.day !== todayIso;
}

/** Convite discreto na lista vazia: o modal abriu e foi fechado sem confirmar (ou o dia virou e ainda não foi pedido). */
export function dayPlanInvite(plan: DayPlan | undefined, todayIso: string, active: boolean): boolean {
  if (!active || !plan) return false;
  return plan.day !== todayIso || (!plan.confirmed && plan.offered.length > 0);
}

/** Save anterior: a lista do dia já estava montada → hoje já está reafirmado (nada escondido). */
export function migrateDayPlan(plan: DayPlan | undefined, todayIso: string): DayPlan {
  return plan ?? { day: todayIso, offered: [], picked: [], confirmed: true };
}

export interface DayPlanCandidate {
  id: string;
  name: string;
  kind: 'habit' | 'task';
}

interface CandActivity { id: string | number; name?: string; schedule?: unknown; weekDays?: number[]; completedToday?: boolean; lastCompletedDate?: string; steps?: Array<{ completed: boolean }> }
interface CandTask { id: string | number; name?: string; completed?: boolean; startDate?: string; status?: string }

/**
 * O que cabe perguntar: o que está no Hoje e ainda não foi feito — hábitos devidos hoje, agendadas que caem hoje (ambos
 * pela mesma régua da lista, `habitCountsOn`), e as tarefas abertas de hoje. Atividade de dias específicos que NÃO cai
 * hoje não entra; o já concluído hoje também não (já está feito, aparece sempre). Sem duplicar: um id, uma linha.
 */
export function dayPlanCandidates(
  state: { activities: readonly CandActivity[]; tasks: readonly CandTask[]; habitRhythms?: Record<string, never> | Record<string, unknown> },
  now: Date,
  /** QA r4: a âncora do dia do jogador (a mesma de `bornTodayIds`), para o nascimento do "a cada N dias" (`habitCountsOn`). */
  anchor?: PlayerDayAnchor,
): DayPlanCandidate[] {
  const today = now.toDateString();
  const rhythms = (state.habitRhythms ?? {}) as Record<string, Parameters<typeof habitCountsOn>[1]>;
  const seen = new Set<string>();
  const out: DayPlanCandidate[] = [];
  const push = (c: DayPlanCandidate) => { if (!seen.has(c.id)) { seen.add(c.id); out.push(c); } };
  for (const a of state.activities) {
    const id = String(a.id);
    const done = (a.steps?.length ?? 0) > 0 ? a.steps!.every(s => s.completed) : !!a.completedToday && a.lastCompletedDate === today;
    if (done) continue;
    if (!habitCountsOn(a as Parameters<typeof habitCountsOn>[0], rhythms[id], now, anchor)) continue;
    push({ id, name: a.name ?? '', kind: activityBucket(a as { schedule?: unknown; weekDays?: number[] }) === 'habit' ? 'habit' : 'task' });
  }
  for (const t of state.tasks) {
    if (t.completed || !isActive(t as Parameters<typeof isActive>[0]) || !taskIsForToday(t, now)) continue;
    push({ id: String(t.id), name: t.name ?? '', kind: 'task' });
  }
  return out;
}

/** O plano de hoje gravado AO MOSTRAR o modal ("visto" ao mostrar, REGISTRO §42): une o que já havia no dia com o que há agora. */
export function showDayPlan(
  prev: DayPlan | undefined,
  todayIso: string,
  candidates: readonly DayPlanCandidate[],
  bornToday?: ReadonlySet<string>,
): DayPlan {
  const same = prev && prev.day === todayIso ? prev : undefined;
  const before = new Set(same?.offered ?? []);
  const offered = [...new Set([...before, ...candidates.map(c => c.id)])].slice(0, DAY_PLAN_MAX_IDS);
  // §371: quem nasceu hoje e entra AGORA no instantâneo já vem marcado (a pessoa acabou de criá-lo; desmarcar segue possível).
  const novos = bornToday ? offered.filter(id => !before.has(id) && bornToday.has(id)) : [];
  const picked = [...new Set([...(same?.picked ?? []), ...novos])];
  return withMarks({ day: todayIso, offered, picked, confirmed: same?.confirmed ?? false }, same?.frogId, same?.cricketIds);
}

/** A confirmação: grava o que foi marcado (só entre os oferecidos). */
export function confirmDayPlan(prev: DayPlan | undefined, todayIso: string, picked: readonly string[], marks?: DayMarks): DayPlan {
  const base = prev && prev.day === todayIso ? prev : { day: todayIso, offered: [] as string[], picked: [] as string[], confirmed: false };
  const offered = [...new Set([...base.offered, ...picked])].slice(0, DAY_PLAN_MAX_IDS);
  const keep = marks ?? (prev && prev.day === todayIso ? prev : {});
  return withMarks({ day: todayIso, offered, picked: [...new Set(picked)].filter(id => offered.includes(id)), confirmed: true }, keep.frogId, keep.cricketIds);
}

/** Os marcadores do dia (sapo = a mais difícil; grilo = leva 2 minutos). */
export interface DayMarks { frogId?: string; cricketIds?: string[] }

/** Marcadores valendo HOJE (plano de outro dia não herda nada). */
export function marksOfToday(plan: DayPlan | undefined, todayIso: string): DayMarks {
  return plan && plan.day === todayIso ? { frogId: plan.frogId, cricketIds: plan.cricketIds } : {};
}

/** Ids já comprometidos HOJE (plano do dia de hoje, marcados). Plano de outro dia = ninguém comprometido. */
export function committedIds(plan: DayPlan | undefined, todayIso: string): ReadonlySet<string> {
  return plan && plan.day === todayIso ? new Set(plan.picked) : EMPTY;
}

/** "Comprometer-me com uma tarefa": só o que ainda NÃO foi comprometido hoje. Quem já está no plano não volta à lista. */
export function uncommittedCandidates(plan: DayPlan | undefined, todayIso: string, candidates: readonly DayPlanCandidate[]): DayPlanCandidate[] {
  const done = committedIds(plan, todayIso);
  return candidates.filter(c => !done.has(c.id));
}

/** D-84: o sapo/grilo escolhido na Oficina vai para o item (que entra no plano de hoje se faltava). Não confirma o dia: o check-in segue igual. */
export function markInDayPlan(prev: DayPlan | undefined, todayIso: string, kind: 'frog' | 'cricket', id: string): DayPlan {
  const base = prev && prev.day === todayIso ? prev : { day: todayIso, offered: [] as string[], picked: [] as string[], confirmed: false };
  const offered = [...new Set([id, ...base.offered])].slice(0, DAY_PLAN_MAX_IDS);
  const plan = { ...base, offered, picked: [...new Set([...base.picked, id])].filter(x => offered.includes(x)) };
  // A Oficina não troca a escolha do dia: com o outro tipo já marcado, só compromete o item.
  const cur = marksOfToday(base as DayPlan, todayIso);
  const other = kind === 'frog' ? !!cur.cricketIds?.length : !!cur.frogId;
  const next = other ? cur : addMark(cur, kind, id);
  return withMarks(plan, next.frogId, next.cricketIds);
}

/** ACRESCENTA compromissos ao plano de hoje — nunca remove um já comprometido (une `picked`; `confirmDayPlan` substituiria). */
export function addToDayPlan(prev: DayPlan | undefined, todayIso: string, ids: readonly string[]): DayPlan {
  return confirmDayPlan(prev, todayIso, [...committedIds(prev, todayIso), ...ids]);
}

/** O que o motor do check-in (`checkInPlan`) sabe e interessa à ordem do foco: ids, nada mais. */
export interface DayPlanFocusSource {
  carryOver?: readonly { id: string }[];
  suggestedFocus?: readonly { id: string }[];
}

/**
 * O FOCO do "Hoje" (REGISTRO §111): das metas marcadas, as TAREFAS do save (`taskIds`; atividade agendada não tem foco), as
 * pendências de ontem primeiro, depois a sugestão do motor, depois o resto na ordem marcada; no máximo `max`. Pura. O corte e a
 * gravação são de `setFocus` (via `completeCheckIn`) — aqui só se escolhe QUEM entra, sem regra de foco nova.
 */
export function dayPlanFocusIds(
  pickedIds: readonly string[],
  taskIds: ReadonlySet<string>,
  plan: DayPlanFocusSource,
  max: number,
): string[] {
  const pickedTasks = new Set(pickedIds.filter(id => taskIds.has(id)));
  const order = [
    ...(plan.carryOver ?? []).map(t => String(t.id)),
    ...(plan.suggestedFocus ?? []).map(t => String(t.id)),
    ...pickedIds,
  ];
  const out: string[] = [];
  for (const id of order) {
    if (out.length >= max) break;
    if (pickedTasks.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}
