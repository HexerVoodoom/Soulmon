import { marcoDaFrasco, marcosAlcancados } from './achievements';
import { FLASK_KEY } from './potionCosts';

/**
 * Frascos por PONTOS DE CONQUISTA e pela ASSINATURA (20/12/2026), o lado do app. Quem concede é o servidor (`functions/api/_flaskShop.js`):
 * ele devolve as marcas; aqui cada marca vira 1 frasco UMA vez, no mesmo updater que a grava em `grants`.
 */
export const chaveFrascoPontos = (n: number): string => `frasco_pts_${n}`;
export const chaveFrascoMes = (agora: number): string => `frasco_mes_${new Date(agora).toISOString().slice(0, 7)}`;

/** Quantos frascos a tela pode oferecer agora. É só a previsão: o servidor confirma. */
export function frascosAReceber(pontos: number, assinante: boolean, grants: Record<string, true> | undefined, agora: number): number {
  let n = 0;
  for (let i = 1; i <= marcosAlcancados(pontos); i++) if (marcoDaFrasco(i) && !grants?.[chaveFrascoPontos(i)]) n++;
  return n + (assinante && !grants?.[chaveFrascoMes(agora)] ? 1 : 0);
}

/** Soma 1 frasco por marca nova e grava todas as marcas. Mesmo objeto quando não há nada a mudar. */
export function aplicarFrascos<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, novos: readonly string[], entregues: readonly string[] = []): T {
  const entram = novos.filter(k => !s.grants?.[k]);
  const marcas = [...entram, ...entregues.filter(k => !s.grants?.[k])];
  if (marcas.length === 0) return s;
  return {
    ...s,
    grants: { ...(s.grants ?? {}), ...Object.fromEntries(marcas.map(k => [k, true as const])) },
    foodInventory: { ...s.foodInventory, [FLASK_KEY]: (s.foodInventory[FLASK_KEY] ?? 0) + entram.length },
  };
}
