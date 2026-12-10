/**
 * D-35: DELTA DE CRÉDITO de `evolutionPoints` e `foodInventory` num POST /api/save. CLAMP (dono, 09/12): o save grava no máximo
 * gravado+teto nesses dois campos; o resto é aceito. Passam inteiros: conta nova, gravado sem `evolutionPoints` (migração) e restore de backup.
 */
/** shortcut: tetos chutados com folga e válidos por POST, não por dia; recalibrar com os warns de corte. */
export const DELTA_OBS_EVOLUCAO = 30;
export const DELTA_OBS_COMIDA = 40;

const n = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
const totalComida = (inv) => (inv && typeof inv === 'object' && !Array.isArray(inv) ? Object.values(inv).reduce((a, v) => a + n(v), 0) : 0);

/** Crescimento (>= 0) de cada campo e se passou do teto. Sem gravado = conta nova, nada a medir. */
export function deltaCredito(gravado, state) {
  if (!gravado || typeof gravado !== 'object') return { evolucao: 0, comida: 0, acima: false };
  const evolucao = Math.max(0, n(state?.evolutionPoints) - n(gravado.evolutionPoints));
  const comida = Math.max(0, totalComida(state?.foodInventory) - totalComida(gravado.foodInventory));
  return { evolucao, comida, acima: evolucao > DELTA_OBS_EVOLUCAO || comida > DELTA_OBS_COMIDA };
}

/** D-35 (dono, 09/12): CLAMP. Muta `state`: evolutionPoints grava só até gravado+teto; comida cresce no máx. `teto` unidades (por item, na ordem das chaves). Retorna se cortou. */
export function aplicarTeto(gravado, state) {
  if (!gravado || typeof gravado !== 'object' || gravado.evolutionPoints === undefined || !state || typeof state !== 'object') return false;
  let cortou = false;
  const d = deltaCredito(gravado, state);
  if (d.evolucao > DELTA_OBS_EVOLUCAO) { state.evolutionPoints = n(gravado.evolutionPoints) + DELTA_OBS_EVOLUCAO; cortou = true; }
  if (d.comida > DELTA_OBS_COMIDA) {
    let sobra = DELTA_OBS_COMIDA;
    const ant = gravado.foodInventory && typeof gravado.foodInventory === 'object' ? gravado.foodInventory : {};
    for (const k of Object.keys(state.foodInventory)) {
      const antes = n(ant[k]);
      const cresce = Math.max(0, n(state.foodInventory[k]) - antes);
      const ok = Math.min(cresce, sobra);
      sobra -= ok;
      if (ok < cresce) { if (antes + ok > 0) state.foodInventory[k] = antes + ok; else delete state.foodInventory[k]; }
    }
    cortou = true;
  }
  return cortou;
}
