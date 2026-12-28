/** Filtro de tela anos 90 (CRT) no FUNDO da Home (dono, 27/12/2026): só a arte do cenário, nunca o Soulmon nem a UI. Desligado por padrão, só do aparelho. */
import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

export const FUNDO_CRT_FILTRO = 'contrast(1.1) saturate(1.2)';
/** Linhas de varredura, máscara RGB e cantos escurecidos. Só gradientes parados: barato em celular fraco. */
export const FUNDO_CRT_TRAMA = [
  'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.45) 100%)',
  'repeating-linear-gradient(to bottom, rgba(0,0,0,.3) 0 1px, transparent 1px 3px)',
  'repeating-linear-gradient(to right, rgba(255,0,0,.07) 0 1px, rgba(0,255,0,.04) 1px 2px, rgba(0,0,255,.07) 2px 3px)',
].join(', ');

const ouvintes = new Set<() => void>();
export const fundoCrtLigado = (): boolean => readLocal(STORAGE_KEYS.FUNDO_CRT) === 'true';
export function ligarFundoCrt(on: boolean): void {
  writeLocal(STORAGE_KEYS.FUNDO_CRT, on ? 'true' : 'false', { silent: true });
  ouvintes.forEach(f => f());
}
const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
export const useFundoCrt = (): boolean => useSyncExternalStore(assinar, fundoCrtLigado);
