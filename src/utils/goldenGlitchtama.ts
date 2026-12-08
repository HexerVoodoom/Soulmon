/**
 * 🌟 GOLDEN GLITCHTAMA (dono; portado de `feat/membership-mensal` em 01/12/2026, só o item).
 *  - +5% nos pontos de progressão de evolução por 30 DIAS;
 *  - **acumula** com o Glitchtama comum (campos próprios: `goldenGlitchtamaUsadoEm` e `goldenGlitchtamaCarry`), cada um sobre o ganho-base;
 *  - origem hoje: compensação de quem aceitou o bebê genérico (`utils/inicioBB.ts` › `aplicarBBGenerico`; 1 por conta, pelo servidor).
 *
 * Usar o item liga a janela [usadoEm, usadoEm + 30d). Com a janela ativa o próximo Golden espera na pastinha (recusa
 * `'golden-active'`). Quem credita o +5% é a virada (`dailyReset`). O instante é espelhado no servidor (`save.js`). Funções PURAS.
 */
export const GOLDEN_GLITCHTAMA_EMOJI = '🌟';
export const GOLDEN_GLITCHTAMA_JANELA_MS = 30 * 24 * 60 * 60 * 1000;
export const GOLDEN_GLITCHTAMA_BUFF_PCT = 5;
const FOLGA_FUTURO_MS = 24 * 60 * 60 * 1000;

export function sanitizeGoldenUsadoEm(v: unknown, nowMs: number = Date.now()): number | undefined {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) return undefined;
  return v > nowMs + FOLGA_FUTURO_MS ? nowMs : Math.floor(v);
}

export function sanitizeGoldenCarry(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(v, 0.999) : 0;
}

export function goldenExpiraEm(usadoEm: number | undefined): number | undefined {
  return typeof usadoEm === 'number' && usadoEm > 0 ? usadoEm + GOLDEN_GLITCHTAMA_JANELA_MS : undefined;
}

/** Dentro da janela de 30 dias. `now < usadoEm` (relógio voltou) conta como dentro. */
export function goldenBuffAtivo(usadoEm: number | undefined, nowMs: number): boolean {
  const fim = goldenExpiraEm(usadoEm);
  return fim !== undefined && nowMs < fim;
}

export function goldenDiasRestantes(usadoEm: number | undefined, nowMs: number): number {
  const fim = goldenExpiraEm(usadoEm);
  if (fim === undefined || nowMs >= fim) return 0;
  return Math.max(1, Math.ceil((fim - nowMs) / 86_400_000));
}

/**
 * Devolve só o BÔNUS (+5% do ganho, com carry) — o chamador soma ao ganho já buffado pelo Glitchtama comum.
 * Sem buff ou ganho ≤ 0: bônus 0 e carry intacto.
 */
export function aplicarBuffGolden(ganho: number, carry: number, ativo: boolean): { bonus: number; carry: number } {
  if (!ativo || !(ganho > 0)) return { bonus: 0, carry: sanitizeGoldenCarry(carry) };
  const total = ganho * GOLDEN_GLITCHTAMA_BUFF_PCT / 100 + sanitizeGoldenCarry(carry);
  const bonus = Math.floor(total + 1e-9);
  return { bonus, carry: Math.max(0, total - bonus) };
}

/**
 * D-72 (dono, 07/12/2026): com um 🌟 ativo, o pop-up oferece CONVERTER um 🌟 da pastinha em 🌀 (nunca o contrário).
 * Sem 🌟 no estoque devolve o MESMO objeto. Puro.
 */
export function converterDouradoEmComum(inv: Record<string, number>): Record<string, number> {
  const n = Math.floor(inv[GOLDEN_GLITCHTAMA_EMOJI] ?? 0);
  if (n <= 0) return inv;
  const { [GOLDEN_GLITCHTAMA_EMOJI]: _g, ...resto } = inv;
  return { ...resto, ...(n > 1 ? { [GOLDEN_GLITCHTAMA_EMOJI]: n - 1 } : {}), '🌀': (inv['🌀'] ?? 0) + 1 };
}
