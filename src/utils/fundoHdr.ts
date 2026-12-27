/** Filtro HDR do FUNDO da Home (dono, 27/12/2026): só a arte do cenário, nunca o Soulmon nem a UI. Desligado por padrão, só do aparelho. */
import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

/** CSS puro numa camada parada: sem canvas nem cópia da imagem, barato em celular fraco. */
export const FUNDO_HDR_FILTRO = 'contrast(1.15) saturate(1.3) brightness(1.06)';

const ouvintes = new Set<() => void>();
export const fundoHdrLigado = (): boolean => readLocal(STORAGE_KEYS.FUNDO_HDR) === 'true';
export function ligarFundoHdr(on: boolean): void {
  writeLocal(STORAGE_KEYS.FUNDO_HDR, on ? 'true' : 'false', { silent: true });
  ouvintes.forEach(f => f());
}
const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
export const useFundoHdr = (): boolean => useSyncExternalStore(assinar, fundoHdrLigado);
