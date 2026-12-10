/** Espelho de `src/utils/markKitchen.ts › sanitizeMarkKitchen` (D-115). Paridade em `markKitchen.parity.test.js`. */
const CAP = 99;
const MAX_PAID = 3;
const BUFF_MS = 12 * 3_600_000;

const count = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(CAP, Math.max(0, Math.floor(v))) : 0);

function win(w) {
  if (!w || !Number.isFinite(w.from) || !Number.isFinite(w.until) || !(w.until > w.from)) return undefined;
  return { from: Math.floor(w.from), until: Math.min(Math.floor(w.until), Math.floor(w.from) + BUFF_MS) };
}

export function sanitizeMarkKitchen(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = /** @type {Record<string, any>} */ (raw);
  /** @type {Record<string, any>} */
  const out = { frog: count(r.frog), cricket: count(r.cricket) };
  if (typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day) && Array.isArray(r.paid)) {
    out.day = r.day;
    out.paid = [...new Set(r.paid.filter((x) => typeof x === 'string' && /^(frog|cricket):[\w:.-]{1,120}$/.test(x)))].slice(0, MAX_PAID);
  }
  const xp = win(r.xp), regen = win(r.regen);
  if (xp) out.xp = xp;
  if (regen) out.regen = regen;
  const carry = count(r.xpCarry);
  if (carry) out.xpCarry = carry;
  return out;
}
