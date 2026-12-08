/**
 * D-35: DELTA DE CRÉDITO de `evolutionPoints` e `foodInventory` num POST /api/save, MODO OBSERVAÇÃO (mesma régua do
 * `_bitsOrcamento.js`, REGISTRO §387): mede quanto o save cresceu sobre o GRAVADO e nunca altera o save. Cortar é decisão do dono.
 */
/** shortcut: tetos de observação chutados com folga (pontos ~1–2/dia; comida por dia baixa); calibrar com os registros antes de cortar. */
export const DELTA_OBS_EVOLUCAO = 30;
export const DELTA_OBS_COMIDA = 40;

const n = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
const totalComida = (inv) => (inv && typeof inv === 'object' && !Array.isArray(inv) ? Object.values(inv).reduce((a, v) => a + n(v), 0) : 0);

/** Crescimento (>= 0) de cada campo e se passou do teto de observação. Sem gravado = conta nova, nada a medir. */
export function deltaCredito(gravado, state) {
  if (!gravado || typeof gravado !== 'object') return { evolucao: 0, comida: 0, acima: false };
  const evolucao = Math.max(0, n(state?.evolutionPoints) - n(gravado.evolutionPoints));
  const comida = Math.max(0, totalComida(state?.foodInventory) - totalComida(gravado.foodInventory));
  return { evolucao, comida, acima: evolucao > DELTA_OBS_EVOLUCAO || comida > DELTA_OBS_COMIDA };
}
