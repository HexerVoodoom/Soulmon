import { useEffect } from 'react';

/** Diz ao pai se este ponto da árvore está montado. */
export function AoMontar({ avisar }: { avisar: (montado: boolean) => void }) {
  useEffect(() => { avisar(true); return () => avisar(false); }, [avisar]);
  return null;
}
