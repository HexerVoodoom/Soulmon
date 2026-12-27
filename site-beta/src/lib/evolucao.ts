// Regra do acompanhante da Versão B: cada seção vale uma evolução, só na descida, uma vez só e em ordem.
/** Quantas seções já foram alcançadas. Nunca volta: `feitas` é o piso. `topos` = topo de cada seção na tela; `linha` = altura que conta como "chegou". */
export function alcancadas(topos: readonly number[], linha: number, feitas: number): number {
  let n = 0;
  topos.forEach((t, i) => { if (t < linha) n = i + 1; });
  return Math.max(n, feitas);
}
