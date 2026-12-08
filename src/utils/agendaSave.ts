/**
 * AGENDA DO DIA (06/12/2026, `docs/discovery/planejar-dia/`): a grade "o que fazer em cada horário". PURA: tipo, tetos,
 * sanitização e operações. O servidor (`functions/api/_agenda.js`) espelha a sanitização (há teste de paridade).
 *
 * As atividades da grade são SEPARADAS de hábitos e tarefas (dono, 06/12/2026): não têm check, não pontuam, não viram nem se
 * ligam a task/hábito. O plano de hoje é CALCULADO (`agendaDoDia`), nunca salvo por dia. A única coisa que pontua é o hábito
 * "Planejar o dia" (catálogo), uma vez por dia, ao abrir e confirmar/ajustar.
 *
 * ⚠️ DADO SENSÍVEL (como o Caderno): nomes de compromisso vivem em `GameState.agenda`, no save do titular, e NUNCA entram em
 * payload de IA/chat, telemetria, métricas, perfil público ou guilda (`agendaSensivel.contract.test.ts`).
 * Não confundir com `GameState.dayPlan` ("Reafirmar o dia", `dayPlan.ts`): outra coisa.
 */
import { LIFE_AREAS, type ActivityCategory } from '../types/categories';
import { formatHHMM, parseHHMM } from '../../functions/api/_mealRhythm.js';

export const AGENDA_MAX_ITEMS = 100;
export const AGENDA_MAX_SKIPS = 200;
export const AGENDA_MAX_NAME = 80;
export const AGENDA_MAX_DONE = 200;
export const DAY_END = 1440;
/** Geometria da grade (a tela e `agendaLanes` concordam nela): 1 h = `AGENDA_ROW_H` px; bloco nunca menor que `AGENDA_MIN_BLOCK_PX`. */
export const AGENDA_ROW_H = 48;
export const AGENDA_MIN_BLOCK_PX = 44;
const MIN_BLOCK_MIN = Math.ceil((AGENDA_MIN_BLOCK_PX * 60) / AGENDA_ROW_H);

/** `once` = vale só em `day`; lista = dias da semana (0 = domingo). */
export type AgendaRepeat = 'once' | number[];
export interface AgendaItem {
  id: string; name: string; category: ActivityCategory;
  /** Minutos desde 00:00 (início < fim <= 1440); não cruza a meia-noite. */
  start: number; end: number;
  repeat: AgendaRepeat; day?: string;
}
export interface AgendaSkip { id: string; day: string }
/** `done`: check do compromisso POR DIA (dono, 08/12/2026): recorrente volta desmarcado no dia seguinte; não pontua. O widget lê este campo. */
export interface AgendaState { items: AgendaItem[]; skips: AgendaSkip[]; done: AgendaSkip[] }

export const EMPTY_AGENDA: AgendaState = { items: [], skips: [], done: [] };

const ID_RE = /^[a-z0-9-]{1,40}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (v: unknown): v is string => typeof v === 'string' && DAY_RE.test(v);
const isMin = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= DAY_END;

/** Tolera lixo: descarta o que não tem a forma; nunca lança; ausente = agenda vazia. */
export function normalizeAgenda(raw: unknown): AgendaState {
  const r = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const items: AgendaItem[] = [];
  const vistos = new Set<string>();
  for (const e of Array.isArray(r.items) ? r.items : []) {
    if (items.length >= AGENDA_MAX_ITEMS) break;
    const o = (e ?? {}) as Record<string, unknown>;
    if (typeof o.id !== 'string' || !ID_RE.test(o.id) || vistos.has(o.id)) continue;
    const name = typeof o.name === 'string' ? o.name.trim().slice(0, AGENDA_MAX_NAME) : '';
    if (!name || !isMin(o.start) || !isMin(o.end) || o.end <= o.start) continue;
    const category = (LIFE_AREAS as readonly string[]).includes(o.category as string) ? (o.category as ActivityCategory) : 'proposito';
    if (o.repeat === 'once') {
      if (!isDay(o.day)) continue;
      vistos.add(o.id);
      items.push({ id: o.id, name, category, start: o.start, end: o.end, repeat: 'once', day: o.day });
    } else if (Array.isArray(o.repeat)) {
      const days = [...new Set(o.repeat.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
      if (!days.length) continue;
      vistos.add(o.id);
      items.push({ id: o.id, name, category, start: o.start, end: o.end, repeat: days });
    }
  }
  return { items, skips: diasDeItem(r.skips, vistos).slice(-AGENDA_MAX_SKIPS), done: diasDeItem(r.done, vistos).slice(-AGENDA_MAX_DONE) };
}

/** Lista `{id, day}` sem lixo, sem repetição e só de itens que existem (pulos e checks). */
function diasDeItem(raw: unknown, vistos: Set<string>): AgendaSkip[] {
  const out: AgendaSkip[] = [];
  const chaves = new Set<string>();
  for (const s of Array.isArray(raw) ? raw : []) {
    const o = (s ?? {}) as Record<string, unknown>;
    if (typeof o.id !== 'string' || !vistos.has(o.id) || !isDay(o.day) || chaves.has(`${o.id}|${o.day}`)) continue;
    chaves.add(`${o.id}|${o.day}`);
    out.push({ id: o.id, day: o.day });
  }
  return out;
}

/** Dia da semana (0 = domingo) de um `YYYY-MM-DD`, sem fuso. */
export const weekdayOfDay = (day: string): number => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
};

/** O plano de um dia, CALCULADO: recorrentes do dia da semana + só-hoje do dia − pulos; por horário. */
export function agendaDoDia(agenda: AgendaState | undefined, day: string): AgendaItem[] {
  if (!agenda || !isDay(day)) return [];
  const dow = weekdayOfDay(day);
  const pulados = new Set(agenda.skips.filter(s => s.day === day).map(s => s.id));
  return agenda.items
    .filter(i => !pulados.has(i.id) && (i.repeat === 'once' ? i.day === day : i.repeat.includes(dow)))
    .sort((a, b) => a.start - b.start || a.end - b.end || a.id.localeCompare(b.id));
}

/** Coluna de cada bloco: blocos que se sobrepõem ficam lado a lado (sem bloqueio). `lanes` = nº de colunas do grupo.
 *  A sobreposição é a VISUAL: o fim efetivo é o maior entre o fim e início + altura mínima do bloco. */
export function agendaLanes(items: readonly AgendaItem[]): Map<string, { lane: number; lanes: number }> {
  const out = new Map<string, { lane: number; lanes: number }>();
  const sorted = [...items].sort((a, b) => a.start - b.start || a.end - b.end);
  let grupo: { id: string; lane: number }[] = [];
  let fimGrupo = 0;
  const fecha = () => { const n = Math.max(0, ...grupo.map(g => g.lane + 1)); for (const g of grupo) out.set(g.id, { lane: g.lane, lanes: n }); grupo = []; };
  const fimDaColuna: number[] = [];
  for (const raw of sorted) {
    const it = { ...raw, end: Math.max(raw.end, raw.start + MIN_BLOCK_MIN) };
    if (grupo.length && it.start >= fimGrupo) { fecha(); fimDaColuna.length = 0; fimGrupo = 0; }
    let lane = fimDaColuna.findIndex(f => f <= it.start);
    if (lane < 0) lane = fimDaColuna.length;
    fimDaColuna[lane] = it.end;
    grupo.push({ id: it.id, lane });
    fimGrupo = Math.max(fimGrupo, it.end);
  }
  fecha();
  return out;
}

/** Cria ou troca um item (mesmo id = substitui); re-normaliza, então o teto e a forma valem sempre. */
export function upsertItem(agenda: AgendaState, item: AgendaItem): AgendaState {
  const rest = agenda.items.filter(i => i.id !== item.id);
  return normalizeAgenda({ ...agenda, items: [...rest, item] });
}
/** "Só hoje": pula UMA ocorrência (a recorrência segue). */
export const skipOn = (agenda: AgendaState, id: string, day: string): AgendaState =>
  normalizeAgenda({ ...agenda, skips: [...agenda.skips, { id, day }] });
/** "Sempre": apaga o item e os pulos dele. */
export const removeItem = (agenda: AgendaState, id: string): AgendaState =>
  ({ items: agenda.items.filter(i => i.id !== id), skips: agenda.skips.filter(s => s.id !== id), done: (agenda.done ?? []).filter(s => s.id !== id) });
/** Marca/desmarca o compromisso NESSE dia (passado inclusive). */
export const isDone = (agenda: AgendaState, id: string, day: string): boolean => (agenda.done ?? []).some(d => d.id === id && d.day === day);
export const toggleDone = (agenda: AgendaState, id: string, day: string): AgendaState =>
  normalizeAgenda({ ...agenda, done: isDone(agenda, id, day) ? (agenda.done ?? []).filter(d => !(d.id === id && d.day === day)) : [...(agenda.done ?? []), { id, day }] });

export const newAgendaId = (now: number, n: number): string => `${now.toString(36)}-${(n % 1000).toString(36)}`;

/** Salvar com fim antes do início = bloco que cruza a meia-noite: vira 2 (início–23:59 e 00:00–fim, a 2ª no dia seguinte).
 *  Fim 00:00 = "até o fim do dia" (1440), sem divisão. `once`: `day` é o dia da 1ª parte. */
export function splitCrossMidnight(item: AgendaItem): AgendaItem[] {
  if (item.end === 0) return [{ ...item, end: DAY_END }];
  if (item.end >= item.start) return [item];
  const repeat = item.repeat === 'once' ? 'once' : [...new Set(item.repeat.map(d => (d + 1) % 7))].sort((a, b) => a - b);
  const [y, m, d] = (item.day ?? '').split('-').map(Number);
  const seguinte = item.repeat === 'once' && item.day ? formatDay(new Date(y, m - 1, d + 1)) : undefined;
  return [
    { ...item, end: DAY_END - 1 },
    { ...item, id: `${item.id}-b`.slice(0, 40), start: 0, repeat, ...(seguinte ? { day: seguinte } : {}) },
  ];
}
const formatDay = (dt: Date): string => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

/** Marca de "já semeei o hábito" (nunca re-adiciona, nem se removido): devolve se precisa inserir o hábito agora. */
export const AGENDA_HABIT_CATALOG_ID = 'proposito-planejar-dia';
export function agendaSeedAction(state: { agendaSeeded?: boolean; activities: ReadonlyArray<{ catalogId?: string | null }> }): 'none' | 'mark' | 'add' {
  if (state.agendaSeeded) return 'none';
  return state.activities.some(a => a.catalogId === AGENDA_HABIT_CATALOG_ID) ? 'mark' : 'add';
}

/** O efeito de adoção do hábito, testável: carrega o catálogo (falha = não marca nada, tenta de novo depois), tenta inserir e SEMPRE
 *  marca depois (cota cheia inclusive), para não insistir. Devolve quantos entraram (o chamador avisa). */
export async function adotarHabitoAgenda<T>(d: {
  carregar: () => Promise<Record<string, T | undefined>>; commit: (item: T) => number; marcar: () => void; vivo: () => boolean;
}): Promise<number> {
  let catalogo: Record<string, T | undefined>;
  try { catalogo = await d.carregar(); } catch { return 0; }
  const item = catalogo[AGENDA_HABIT_CATALOG_ID];
  if (!d.vivo() || !item) return 0;
  const entrou = d.commit(item);
  d.marcar();
  return entrou;
}
