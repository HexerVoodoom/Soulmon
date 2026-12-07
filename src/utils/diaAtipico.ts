/**
 * DIA ATÍPICO (SPEC-v5 §4): a lista `diaAtipico` do save e a forma que ela pode ter. Espelho no servidor: `functions/api/_diaAtipico.js`
 * (teste `diaAtipico.parity.test.js`). Contadores (2 por semana seg-dom, 1 `poupou` por mês civil) são DERIVADOS da lista, nunca guardados.
 * Função PURA: o relógio entra por parâmetro.
 */
export interface DiaAtipico { day: string; sim: boolean; esc: 0 | 1 | 2; poupou?: true; pts: 1 | 2 }

export const DIA_ATIPICO_MAX = 16;
export const DIA_ATIPICO_POR_SEMANA = 2;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86400000;
const diaReal = (d: string) => { const t = Date.parse(`${d}T00:00:00Z`); return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d; };

/** Segunda-feira (YYYY-MM-DD) da semana do dia. */
export function semanaDe(day: string): string {
  const t = Date.parse(`${day}T00:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  return new Date(t - dow * DAY_MS).toISOString().slice(0, 10);
}

/** Só a forma: dia válido e não futuro (1 dia de folga de fuso), sem repetir, até 2 por semana (descarta as mais recentes),
 *  1 `poupou` por mês, `pts` coerente com `sim` (Sim 2, Não 1), as últimas 16. Nunca lança. */
export function sanitizeDiaAtipico(raw: unknown, nowMs: number): DiaAtipico[] {
  if (!Array.isArray(raw)) return [];
  const limite = new Date(nowMs + DAY_MS).toISOString().slice(0, 10);
  const ok = raw.filter((e): e is Record<string, unknown> => !!e && typeof e === 'object'
    && typeof e.day === 'string' && DAY_RE.test(e.day) && diaReal(e.day) && e.day <= limite
    && typeof e.sim === 'boolean' && (e.esc === 0 || e.esc === 1 || e.esc === 2))
    .sort((a, b) => (a.day as string).localeCompare(b.day as string));
  const out: DiaAtipico[] = [];
  const dias = new Set<string>(), semanas = new Map<string, number>(), meses = new Set<string>();
  for (const e of ok) {
    const day = e.day as string, sem = semanaDe(day);
    if (dias.has(day) || (semanas.get(sem) ?? 0) >= DIA_ATIPICO_POR_SEMANA) continue;
    dias.add(day); semanas.set(sem, (semanas.get(sem) ?? 0) + 1);
    const poupou = e.poupou === true && !meses.has(day.slice(0, 7));
    if (poupou) meses.add(day.slice(0, 7));
    out.push({ day, sim: e.sim as boolean, esc: e.esc as 0 | 1 | 2, ...(poupou ? { poupou: true as const } : {}), pts: e.sim ? 2 : 1 });
  }
  return out.slice(-DIA_ATIPICO_MAX);
}

/** dayKey do app (`toDateString`, ex. "Mon Dec 07 2026") -> YYYY-MM-DD pelos campos LOCAIS (mesma leitura do `new Date(key)` da virada). */
export function isoDeDayKey(key: string): string {
  const d = new Date(key);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Usos da semana (seg-dom) do dia. */
export const usosNaSemana = (lista: readonly DiaAtipico[], day: string) => lista.filter(e => semanaDe(e.day) === semanaDe(day)).length;

/** O pop-up abre? Só no dia sem nada marcado, sem resposta ainda, com uso na semana, a partir do lembrete de dormir
 *  (30 min antes da janela) ou com o Soulmon já dormindo. Janela que começa de madrugada (lembrete antes do meio-dia) só vale dormindo. */
export function deveOferecerDiaAtipico(p: {
  lista: readonly DiaAtipico[]; day: string; nadaMarcado: boolean; dormindo: boolean; inicioJanela: string | null; minutosAgora: number;
}): boolean {
  if (!p.nadaMarcado || p.lista.some(e => e.day === p.day) || usosNaSemana(p.lista, p.day) >= DIA_ATIPICO_POR_SEMANA) return false;
  if (p.dormindo) return true;
  const m = /^(\d{2}):(\d{2})$/.exec(p.inicioJanela ?? '');
  if (!m) return false;
  const lembrete = Number(m[1]) * 60 + Number(m[2]) - 30;
  return lembrete >= 12 * 60 && p.minutosAgora >= lembrete;
}

/** Grava a resposta (o uso conta aqui). `poupou` = "Mais ou menos" com algum escudo e o mês livre. Já respondido ou sem uso: devolve a lista igual. */
export function registrarDiaAtipico(lista: readonly DiaAtipico[], r: { day: string; sim: boolean; esc: 0 | 1 | 2; temEscudo: boolean }, nowMs: number): DiaAtipico[] {
  if (lista.some(e => e.day === r.day) || usosNaSemana(lista, r.day) >= DIA_ATIPICO_POR_SEMANA) return [...lista];
  const poupou = r.esc === 1 && r.temEscudo && !lista.some(e => e.poupou && e.day.slice(0, 7) === r.day.slice(0, 7));
  return sanitizeDiaAtipico([...lista, { day: r.day, sim: r.sim, esc: r.esc, ...(poupou ? { poupou: true } : {}), pts: r.sim ? 2 : 1 }], nowMs);
}

/** O que a virada faz com o dia: 'ileso' (Muito satisfeito) protege todo hábito devido sem gastar escudo; 'poupou' protege sem gastar
 *  só quem TEM escudo; null = consequência normal. */
export function protecaoDoDia(lista: readonly DiaAtipico[] | undefined, day: string): 'ileso' | 'poupou' | null {
  const e = (lista ?? []).find(x => x.day === day);
  return !e ? null : e.esc === 2 ? 'ileso' : e.poupou ? 'poupou' : null;
}
