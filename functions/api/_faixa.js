// Faixa de PONTOS do Torneio (D-126): o servidor devolve só o ID da faixa do oponente (nunca os pontos). Espelha
// `TOURNAMENT_TIERS` de `src/utils/tournamentTiers.ts` (teste de paridade em `_faixa.test.js`). Mestre/Grão-Mestre são lugares da season, fora daqui.
/** @type {[string, number][]} */
const FAIXAS = [['madeira', 0], ['bronze', 100], ['prata', 300], ['ouro', 700], ['platina', 1100], ['diamante', 1500]];
export function faixaDeLifetime(lifetime) {
  const p = Number.isFinite(lifetime) ? Math.max(0, lifetime) : 0;
  let id = FAIXAS[0][0];
  for (const [fid, min] of FAIXAS) if (p >= min) id = fid;
  return id;
}
