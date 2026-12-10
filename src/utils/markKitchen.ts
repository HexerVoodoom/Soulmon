/**
 * D-115: os ingredientes do sapo e do grilo e os dois reforços dos pratos deles (`GameState.markKitchen`). Funções PURAS.
 * Concluir a tarefa/hábito MARCADO rende 1 ingrediente (no dia: 1 sapo OU até 3 grilos). Espelho: `functions/api/_markKitchen.js`.
 */
import { isDemoMode, type DemoCarrier } from './demoMode';
import { marksOfToday, type DayPlan } from './dayPlan';
import { FROG_XP_PCT, MARK_BUFF_HOURS, MAX_CRICKETS, type MarkKind } from './dayMarks';
import { playerDayIso, type PlayerDayAnchor } from './playerDay';

export const MARK_STOCK_CAP = 99;
const BUFF_MS = MARK_BUFF_HOURS * 3_600_000;

export interface MarkWindow { from: number; until: number }
export interface MarkKitchen {
  frog: number;
  cricket: number;
  /** Dia do jogador do recibo abaixo. */
  day?: string;
  /** `frog:<id>` / `cricket:<id>` já pagos no dia: desmarcar e remarcar não paga de novo. */
  paid?: string[];
  /** Prato do sapo (+XP de Vínculo) e do grilo (+recuperação de energia). Coexistem; o mesmo renova. */
  xp?: MarkWindow;
  regen?: MarkWindow;
  /** Resto em centésimos de XP: 5% de 10 não some nem vira 10%. */
  xpCarry?: number;
}

export interface MarkState extends DemoCarrier { markKitchen?: MarkKitchen; dayPlan?: DayPlan; playerDayTz?: PlayerDayAnchor }

const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(MARK_STOCK_CAP, Math.max(0, Math.floor(v))) : 0);

function win(v: unknown): MarkWindow | undefined {
  const w = v as Partial<MarkWindow> | undefined;
  if (!w || !Number.isFinite(w.from) || !Number.isFinite(w.until) || !(w.until! > w.from!)) return undefined;
  return { from: Math.floor(w.from!), until: Math.min(Math.floor(w.until!), Math.floor(w.from!) + BUFF_MS) };
}

export function sanitizeMarkKitchen(raw: unknown): MarkKitchen | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const out: MarkKitchen = { frog: count(r.frog), cricket: count(r.cricket) };
  if (typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day) && Array.isArray(r.paid)) {
    out.day = r.day;
    out.paid = [...new Set(r.paid.filter((x): x is string => typeof x === 'string' && /^(frog|cricket):[\w:.-]{1,120}$/.test(x)))].slice(0, MAX_CRICKETS);
  }
  const xp = win(r.xp), regen = win(r.regen);
  if (xp) out.xp = xp;
  if (regen) out.regen = regen;
  const carry = count(r.xpCarry);
  if (carry) out.xpCarry = carry;
  return out;
}

const today = (s: MarkState, now: Date) => playerDayIso(now, s.playerDayTz);

function kindOf(s: MarkState, id: string, now: Date): MarkKind | undefined {
  const m = marksOfToday(s.dayPlan, today(s, now));
  return m.frogId === id ? 'frog' : m.cricketIds?.includes(id) ? 'cricket' : undefined;
}

/** A conclusão de um item marcado rende 1 ingrediente. Nada a pagar = a MESMA referência. */
export function payMarkIngredient<T extends MarkState>(prev: T, id: string, now: Date): T {
  const kind = kindOf(prev, id, now);
  if (!kind) return prev;
  const day = today(prev, now);
  const k = prev.markKitchen ?? { frog: 0, cricket: 0 };
  const paid = k.day === day ? (k.paid ?? []) : [];
  const receipt = `${kind}:${id}`;
  const frogPaid = paid.some(p => p.startsWith('frog:'));
  if (paid.includes(receipt) || frogPaid || paid.length >= (kind === 'frog' ? 1 : MAX_CRICKETS)) return prev;
  return { ...prev, markKitchen: { ...k, [kind]: count(k[kind] + 1), day, paid: [...paid, receipt] } };
}

/** "Desmarcar": devolve o ingrediente. Já gasto (estoque 0) = fica o recibo, para não pagar duas vezes. */
export function refundMarkIngredient<T extends MarkState>(prev: T, id: string, now: Date): T {
  const k = prev.markKitchen;
  if (!k || k.day !== today(prev, now)) return prev;
  const receipt = (k.paid ?? []).find(p => p.slice(p.indexOf(':') + 1) === id);
  if (!receipt) return prev;
  const kind = receipt.slice(0, receipt.indexOf(':')) as MarkKind;
  if (!(k[kind] > 0)) return prev;
  return { ...prev, markKitchen: { ...k, [kind]: k[kind] - 1, paid: k.paid!.filter(p => p !== receipt) } };
}

/** Prato do sapo: +5% do XP de Vínculo ganho entre `before` e `after`, só em item NÃO marcado hoje. */
export function withFrogXpBonus<T extends MarkState & { totalXP: number }>(before: { totalXP: number }, after: T, id: string, now: Date): T {
  const k = after.markKitchen;
  const gain = after.totalXP - before.totalXP;
  const t = now.getTime();
  if (isDemoMode(after) || !k?.xp || !(gain > 0) || t < k.xp.from || t >= k.xp.until || kindOf(after, id, now)) return after;
  const cents = (k.xpCarry ?? 0) + Math.round(gain * FROG_XP_PCT);
  return { ...after, totalXP: after.totalXP + Math.floor(cents / 100), markKitchen: { ...k, xpCarry: cents % 100 } };
}

/** Usar o prato: abre (ou renova) as 12 h daquele reforço. */
export function grantMarkBuff<T extends { markKitchen?: MarkKitchen }>(prev: T, which: 'xp' | 'regen', now: number): T {
  return { ...prev, markKitchen: { ...(prev.markKitchen ?? { frog: 0, cricket: 0 }), [which]: { from: now, until: now + BUFF_MS } } };
}
