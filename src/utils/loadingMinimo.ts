/** Toda TELA de loading que apareceu fica ao menos isto (dono, 30/11/2026). Não soma: carga mais longa sai quando termina. */
export const MINIMO_LOADING_MS = 3000;

/** Quanto falta para completar o mínimo desde `desde` (ms do mesmo relógio de `agora`). */
export const restaDoMinimo = (desde: number, agora: number) => Math.max(0, MINIMO_LOADING_MS - (agora - desde));

export const esperar = (ms: number) => new Promise<void>(r => { setTimeout(r, ms); });

/** Teto de uma tela de loading esperando assets: rede ruim ou offline nunca prende a pessoa. */
export const TETO_LOADING_MS = 10000;

/**
 * O mínimo na tela: resolve quando `carga` terminou E passaram `ms`. Se a carga termina antes, `ofereceSkip` recebe o
 * "Pular" (libera na hora). Nunca é oferecido com carga em curso. `carga` não pode rejeitar (use `comPrazo`).
 */
export const esperarMinimo = (carga: Promise<unknown>, ms: number, ofereceSkip: (pular: () => void) => void) =>
  new Promise<void>(resolve => {
    if (ms <= 0) { void carga.then(() => resolve()); return; }
    let carregou = false;
    let venceu = false;
    const t = setTimeout(() => { venceu = true; if (carregou) resolve(); }, ms);
    void carga.then(() => {
      carregou = true;
      if (venceu) resolve();
      else ofereceSkip(() => { clearTimeout(t); resolve(); });
    });
  });

/** Resolve quando `p` terminar (bem ou mal) ou no teto. Nunca rejeita. */
export const comPrazo = (p: Promise<unknown>, ms = TETO_LOADING_MS) =>
  new Promise<void>(r => {
    const t = setTimeout(r, ms);
    const fim = () => { clearTimeout(t); r(); };
    p.then(fim, fim);
  });
