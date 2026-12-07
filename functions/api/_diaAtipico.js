/** Espelho de `src/utils/diaAtipico.ts` (SPEC-v5 §4.4; teste `diaAtipico.parity.test.js`). Só a forma; nunca recusa o save. */
export const DIA_ATIPICO_MAX = 16;
export const DIA_ATIPICO_POR_SEMANA = 2;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86400000;
const diaReal = (d) => { const t = Date.parse(`${d}T00:00:00Z`); return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d; };

export function semanaDe(day) {
  const t = Date.parse(`${day}T00:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  return new Date(t - dow * DAY_MS).toISOString().slice(0, 10);
}

export function clampDiaAtipico(raw, nowMs) {
  if (!Array.isArray(raw)) return [];
  const limite = new Date(nowMs + DAY_MS).toISOString().slice(0, 10);
  const ok = raw.filter(e => !!e && typeof e === 'object'
    && typeof e.day === 'string' && DAY_RE.test(e.day) && diaReal(e.day) && e.day <= limite
    && typeof e.sim === 'boolean' && (e.esc === 0 || e.esc === 1 || e.esc === 2))
    .sort((a, b) => a.day.localeCompare(b.day));
  const out = [];
  const dias = new Set(), semanas = new Map(), meses = new Set();
  for (const e of ok) {
    const day = e.day, sem = semanaDe(day);
    if (dias.has(day) || (semanas.get(sem) ?? 0) >= DIA_ATIPICO_POR_SEMANA) continue;
    dias.add(day); semanas.set(sem, (semanas.get(sem) ?? 0) + 1);
    const poupou = e.poupou === true && !meses.has(day.slice(0, 7));
    if (poupou) meses.add(day.slice(0, 7));
    out.push({ day, sim: e.sim, esc: e.esc, ...(poupou ? { poupou: true } : {}), pts: e.sim ? 2 : 1 });
  }
  return out.slice(-DIA_ATIPICO_MAX);
}
