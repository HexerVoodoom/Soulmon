/** Forma segura de `coachSeen` (espelho de src/utils/coachSeen.ts › sanitizeCoachSeen). */
export const COACH_SEEN_MAX = 50;
const KEY_RE = /^[a-z0-9:_-]{1,60}$/;

export function sanitizeCoachSeen(raw) {
  if (!Array.isArray(raw)) return [];
  const ok = raw.filter((x) => typeof x === 'string' && KEY_RE.test(x));
  return [...new Set(ok)].slice(-COACH_SEEN_MAX);
}
