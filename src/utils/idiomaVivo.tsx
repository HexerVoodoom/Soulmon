import { Fragment, useSyncExternalStore, type ReactNode } from 'react';

/** Versão do idioma extra ativo: sobe a cada troca já instalada. Quem lê `useVersaoIdioma` rerenderiza. */
let versao = 0;
const ouvintes = new Set<() => void>();
export const avisarTrocaDeIdioma = (): void => { versao++; ouvintes.forEach(f => f()); };
const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
export const useVersaoIdioma = (): number => useSyncExternalStore(assinar, () => versao, () => versao);

/** Remonta só as telas (filhos) a cada troca; providers e estado acima dela (save/jogo) ficam intactos. */
export function TelasPorIdioma({ children }: { children: ReactNode }) {
  return <Fragment key={useVersaoIdioma()}>{children}</Fragment>;
}
