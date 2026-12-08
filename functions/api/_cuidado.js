// 🫂 TAREFAS SPECIAL (D-101): espelho da forma de `src/utils/cuidado.ts` no save. Sem moeda: o servidor não guarda nada de cuidado.

export const CUIDADO_KINDS = ['amigo', 'familia', 'profissional', 'bemhoje'];

/** Espelho de `sanitizeCuidado` (cliente; teste `cuidado.parity.test.js`). Só a forma; nunca recusa o save. */
export function sanitizeCuidado(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const tasks = [];
  for (const t of Array.isArray(v.tasks) ? v.tasks : []) {
    const k = t?.k, at = t?.at;
    if (CUIDADO_KINDS.includes(k) && Number.isFinite(at) && at > 0 && !tasks.some(x => x.k === k)) tasks.push({ k, at: Math.floor(at) });
  }
  const int = (x, max) => (Number.isFinite(x) ? Math.min(max, Math.max(0, Math.floor(x))) : 0);
  const out = {};
  if (tasks.length) out.tasks = tasks;
  if (int(v.pend, 64)) out.pend = int(v.pend, 64);
  if (typeof v.dia === 'string' && v.dia && v.dia.length <= 40) out.dia = v.dia;
  if (int(v.vezes, 9999)) out.vezes = int(v.vezes, 9999);
  if (Number.isFinite(v.mudoAte) && v.mudoAte > 0) out.mudoAte = Math.floor(v.mudoAte);
  return Object.keys(out).length ? out : undefined;
}
