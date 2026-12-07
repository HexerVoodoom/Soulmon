/** Espelho de `sanitizeValores` (`src/utils/habitRhythm.ts`, SPEC-v5 §3b; teste `habitValores.parity.test.js`). Só a forma; nunca recusa o save. */
export const VALORES_MAX = 60;
export const VALOR_MAX = 99999;

export function sanitizeValores(raw, nowMs) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  /** @type {[string, number, number][]} */
  const ok = [];
  for (const [k, v] of Object.entries(raw)) {
    const t = Date.parse(k);
    if (!/^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{4}$/.test(k) || Number.isNaN(t) || new Date(t).toDateString() !== k || t > nowMs + 86400000) continue;
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    ok.push([k, Math.min(VALOR_MAX, Math.max(0, Math.floor(v))), t]);
  }
  ok.sort((a, b) => a[2] - b[2]);
  return Object.fromEntries(ok.slice(-VALORES_MAX).map(([k, v]) => [k, v]));
}

/** `habitRhythms[id].valores` só na forma; o resto do ritmo segue intocado (como hoje). */
export function clampHabitValores(rhythms, nowMs) {
  if (!rhythms || typeof rhythms !== 'object' || Array.isArray(rhythms)) return rhythms;
  for (const r of Object.values(rhythms)) {
    if (r && typeof r === 'object' && 'valores' in r) r.valores = sanitizeValores(r.valores, nowMs);
  }
  return rhythms;
}
