/**
 * Pré-download no BOOT (REGISTRO §510 e §P-PREFETCH): baixa em segundo plano o que a pessoa só pediria ao abrir cada tela
 * (chunks lazy, artes e sons), pelo `fetch` normal — o service worker (`public/sw.js`) guarda `/assets/*` com hash no
 * `ASSET_CACHE` e `/sounds/*?h=` no `SOUND_CACHE`, então este módulo NÃO escreve cache nenhum, só provoca os pedidos.
 * A lista vem de `/prefetch-index.json` (gerado no build por `scripts/gerar-prefetch-index.mjs`), nunca de nomes à mão.
 *
 * Rede: Wi-Fi/ethernet = 'tudo'; qualquer outra (4G/5G, economia de dados, 2G, API ausente) = 'essencial' (código + artes de
 * prédio/NPC/moldura/UI/fundo), salvo a preferência de `definirPrefetchTudo`. Troca de rede reavalia: saiu do Wi-Fi no modo
 * 'tudo' → o resto da fila é cortado. Baixa prioridade: 1–2 pedidos por vez, cada um só quando o navegador está ocioso.
 * Falha = silêncio (sem SW, sem storage, sem índice: não faz nada). Idempotente por build; cancela no `pagehide`.
 */
import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

export type ModoPrefetch = 'tudo' | 'essencial';
export interface IndicePrefetch { v: number; built: string; essencial: [string, number][]; resto: [string, number][] }
export interface ConexaoLike {
  type?: string; effectiveType?: string; saveData?: boolean;
  addEventListener?: (t: string, f: () => void) => void;
  removeEventListener?: (t: string, f: () => void) => void;
}

/** Fração da quota estimada do armazenamento que o pré-download pode ocupar. */
export const FRACAO_QUOTA = 0.5;
/** Sem `navigator.storage.estimate()`: teto fixo em bytes. */
export const TETO_SEM_ESTIMATIVA = 250 * 1024 * 1024;
export const PARALELO = 2;

/** Preferência salva "baixar tudo em qualquer rede" (a UI em Ajustes vem em outro PR). */
export function definirPrefetchTudo(ligado: boolean): void {
  writeLocal(STORAGE_KEYS.PREFETCH_MODO, ligado ? 'tudo' : 'auto');
}

export function escolherModo(c: ConexaoLike | undefined | null, preferencia?: string | null): ModoPrefetch {
  if (preferencia === 'tudo') return 'tudo';
  if (!c) return 'essencial';
  if (c.saveData) return 'essencial';
  if (c.effectiveType && c.effectiveType !== '4g') return 'essencial';
  if (c.type === 'wifi' || c.type === 'ethernet') return 'tudo';
  return 'essencial';
}

/** A fila (na ordem) que cabe no orçamento de bytes: essenciais primeiro, o resto só no modo 'tudo'. */
export function montarFila(indice: IndicePrefetch, modo: ModoPrefetch, orcamento: number): { url: string; ess: boolean }[] {
  const fila: { url: string; ess: boolean }[] = [];
  let gasto = 0;
  const lista: [string, number, boolean][] = [
    ...indice.essencial.map(([u, t]): [string, number, boolean] => [u, t, true]),
    ...(modo === 'tudo' ? indice.resto.map(([u, t]): [string, number, boolean] => [u, t, false]) : []),
  ];
  for (const [url, tam, ess] of lista) {
    if (gasto + tam > orcamento) continue;
    gasto += tam;
    fila.push({ url, ess });
  }
  return fila;
}

/** Orçamento = FRACAO_QUOTA da quota. Não desconta o uso: a fila inclui o que já está guardado e seria contado duas vezes. */
export function orcamentoDe(est: { quota?: number } | null | undefined): number {
  if (!est || !est.quota) return TETO_SEM_ESTIMATIVA;
  return est.quota * FRACAO_QUOTA;
}

const cobre = (feito: string | undefined, modo: ModoPrefetch) => feito === 'tudo' || feito === modo;

export interface DepsPrefetch {
  fetchFn: (url: string, init?: RequestInit) => Promise<Response>;
  temCache: (url: string) => Promise<boolean>;
  conexao: () => ConexaoLike | undefined;
  estimar: () => Promise<{ quota?: number; usage?: number } | null>;
  persistir: () => Promise<unknown>;
  preferencia: () => string | null;
  ocioso: (fn: () => void) => void;
  swPronto: () => Promise<boolean>;
  ler: () => string | null;
  gravar: (v: string) => void;
}

function depsReais(): DepsPrefetch {
  return {
    fetchFn: (u, i) => fetch(u, i),
    temCache: async (u) => (typeof caches === 'undefined' ? false : !!(await caches.match(u))),
    conexao: () => (navigator as unknown as { connection?: ConexaoLike }).connection,
    estimar: async () => (navigator.storage?.estimate ? navigator.storage.estimate() : null),
    persistir: async () => navigator.storage?.persist?.(),
    preferencia: () => readLocal(STORAGE_KEYS.PREFETCH_MODO),
    ocioso: (fn) => {
      const w = window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 3000 });
      else setTimeout(fn, 250);
    },
    swPronto: async () => {
      if (!('serviceWorker' in navigator)) return false;
      await navigator.serviceWorker.ready;
      // 1ª visita: `ready` resolve antes do `clients.claim()`; sem controlador o download não seria guardado.
      if (!navigator.serviceWorker.controller) {
        await new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
      }
      return true;
    },
    ler: () => readLocal(STORAGE_KEYS.PREFETCH_ONBOARDING),
    gravar: (v) => { writeLocal(STORAGE_KEYS.PREFETCH_ONBOARDING, v); },
  };
}

/** Inicia o pré-download. Devolve `cancelar()` (com `.pronto`, promessa que resolve quando a fila acaba). Nunca lança. */
export function iniciarPrefetchOnboarding(over: Partial<DepsPrefetch> = {}): (() => void) & { pronto: Promise<void> } {
  const d = { ...depsReais(), ...over };
  let cancelado = false;
  const cancelar = () => { cancelado = true; };
  const conn = d.conexao();
  const escolher = () => escolherModo(d.conexao(), d.preferencia());
  let modo: ModoPrefetch = escolher();
  const aoTrocar = () => { modo = escolher(); };
  conn?.addEventListener?.('change', aoTrocar);
  const fim = () => { conn?.removeEventListener?.('change', aoTrocar); };

  const pronto = (async () => {
    try {
      if (!(await d.swPronto()) || cancelado) return;
      const res = await d.fetchFn('/prefetch-index.json', { cache: 'no-store' });
      if (!res.ok || (res.headers.get('content-type') ?? '').includes('text/html')) return;
      const indice = (await res.json()) as IndicePrefetch;
      if (!indice || indice.v !== 1 || !Array.isArray(indice.essencial)) return;
      let feito: { b?: string; m?: string } = {};
      try { feito = JSON.parse(d.ler() ?? '{}') ?? {}; } catch { feito = {}; }
      if (feito.b === indice.built && cobre(feito.m, modo)) return;
      await d.persistir()?.catch(() => undefined);
      const fila = montarFila(indice, 'tudo', orcamentoDe(await d.estimar()));
      const modoInicial = modo;
      let i = 0;
      let falhou = false;
      const um = async (): Promise<void> => {
        while (!cancelado) {
          const item = fila[i++];
          if (!item) return;
          if (!item.ess && modo !== 'tudo') return; // saiu do Wi-Fi: o resto da fila fica para outra vez
          if (!item.ess && modoInicial !== 'tudo') return;
          await new Promise<void>((ok) => d.ocioso(ok));
          if (cancelado) return;
          try {
            if (await d.temCache(item.url)) continue;
            const r = await d.fetchFn(item.url, { priority: 'low' } as RequestInit);
            if (r.ok) await r.blob(); else falhou = true;
            // Som só é guardado pelo SW novo: não confirmou no cache → sem carimbo, o próximo boot confere de novo.
            if (item.url.startsWith('/sounds/') && !(await d.temCache(item.url))) falhou = true;
          } catch { falhou = true; }
        }
      };
      await Promise.all(Array.from({ length: PARALELO }, um));
      if (!cancelado && !falhou) d.gravar(JSON.stringify({ b: indice.built, m: modoInicial === 'tudo' && modo === 'tudo' ? 'tudo' : 'essencial' }));
    } catch { /* melhor-esforço: o app não depende disto */ } finally { fim(); }
  })();

  if (typeof window !== 'undefined') window.addEventListener('pagehide', cancelar, { once: true });
  return Object.assign(() => { cancelar(); fim(); }, { pronto });
}
