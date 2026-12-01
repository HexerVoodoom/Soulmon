/** Toda TELA de loading que apareceu fica ao menos isto (dono, 30/11/2026). Não soma: carga mais longa sai quando termina. */
export const MINIMO_LOADING_MS = 2000;

/** Segundos que a tela pronta ainda espera pelo "Toque para continuar" antes de seguir sozinha (dono, 01/12/2026). */
export const SEGUNDOS_PARA_CONTINUAR = 5;

/** Quanto falta para completar o mínimo desde `desde` (ms do mesmo relógio de `agora`). */
export const restaDoMinimo = (desde: number, agora: number) => Math.max(0, MINIMO_LOADING_MS - (agora - desde));

export const esperar = (ms: number) => new Promise<void>(r => { setTimeout(r, ms); });

/** Teto de uma tela de loading esperando assets: rede ruim ou offline nunca prende a pessoa. */
export const TETO_LOADING_MS = 10000;

/**
 * A saída de uma tela de loading: com `carga` pronta E `ms` passados, entrega `continuar` a `ofereceContinuar` e só
 * resolve quando ele for chamado (pelo botão ou pela contagem do `Continuar`). `carga` não pode rejeitar (`comPrazo`).
 */
export const esperarContinuar = (carga: Promise<unknown>, ms: number, ofereceContinuar: (continuar: () => void) => void) =>
  new Promise<void>(resolve => {
    void Promise.all([carga, esperar(ms)]).then(() => ofereceContinuar(() => resolve()));
  });

/** Resolve quando `p` terminar (bem ou mal) ou no teto. Nunca rejeita. */
export const comPrazo = (p: Promise<unknown>, ms = TETO_LOADING_MS) =>
  new Promise<void>(r => {
    const t = setTimeout(r, ms);
    const fim = () => { clearTimeout(t); r(); };
    p.then(fim, fim);
  });
