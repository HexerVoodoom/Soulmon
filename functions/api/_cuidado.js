// 🫂 TAREFAS SPECIAL (D-101, spec do DONO 08/12/2026). Espelho da forma de `src/utils/cuidado.ts` + a regra dos DIAMANTES, que é só do
// servidor: 3 por Special concluída, mas só UM ciclo a cada 30 dias. Ciclo = o instante `at` em que o modal criou as Special; as do
// mesmo `at` pagam (uma vez por tipo), um `at` novo só abre ciclo se passou 30 dias do último ciclo pago. O save é forjável: o teto
// por ciclo (4 × 3 = 12 a cada 30 dias) é o que limita o dano.
import { comTravaDoEnt, readEntitlement, writeEntitlement } from './_entitlements.js';
import { readTombstone } from './_accountTombstone.js';

export const CUIDADO_KINDS = ['amigo', 'familia', 'profissional', 'bemhoje'];
export const CUIDADO_DIAMANTES = 3;
export const CUIDADO_CICLO_MS = 30 * 86_400_000;
const SKEW_MS = 10 * 60_000;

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

/**
 * Decide o pagamento (PURA). `reg` = `ent.cuidado` ({ at, ks }).
 * @returns {{ pay: boolean, reason?: 'invalid'|'duplicate'|'cycle', next?: { at: number, ks: string[] } }}
 */
export function decidirCuidado(reg, k, at, now) {
  if (!CUIDADO_KINDS.includes(k) || !Number.isInteger(at) || at <= 0 || at > now + SKEW_MS) return { pay: false, reason: 'invalid' };
  const r = reg && Number.isInteger(reg.at) && Array.isArray(reg.ks) ? reg : null;
  if (r && r.at === at) return r.ks.includes(k) ? { pay: false, reason: 'duplicate' } : { pay: true, next: { at, ks: [...r.ks, k] } };
  if (!r || at >= r.at + CUIDADO_CICLO_MS) return { pay: true, next: { at, ks: [k] } };
  return { pay: false, reason: 'cycle' };
}

/** Credita os diamantes da Special `k` do ciclo `at`, sob a trava do `ent`. Conta apagada não recebe. */
export async function claimCuidado(env, saveId, k, at) {
  const tomb = await readTombstone(env, saveId).catch(() => null);
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (tomb || Number(ent.accountDeletedAt) > 0) return { ok: false, reason: 'deleted' };
    const d = decidirCuidado(ent.cuidado, k, at, Date.now());
    if (!d.pay) return { ok: true, granted: false, reason: d.reason, ent };
    ent.credits += CUIDADO_DIAMANTES;
    ent.cuidado = d.next;
    await writeEntitlement(env, saveId, ent);
    return { ok: true, granted: true, amount: CUIDADO_DIAMANTES, ent };
  });
}
