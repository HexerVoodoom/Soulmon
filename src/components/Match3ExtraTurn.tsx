import { useEffect, useState } from 'react';
import extraTurnArt from '../assets/soulmon/match3/extra-turn.webp';

/** Quanto o aviso fica na tela. O baque da arte cai em 200 ms, o mesmo instante do impacto de `m3-turno-extra.webm`. */
export const M3_EXTRA_TURN_MS = 1100;

/**
 * O aviso de RODADA EXTRA do Match 3 (dono, 23/12/2026): a arte "Extra Turn" grande no centro, entra com baque, brilha e sai.
 * Inglês = a arte aprovada; português = o mesmo título em texto (Kanit, dourado) no mesmo lugar e tempo. Não capta toque.
 * `n` muda a cada rodada extra (remonta e reinicia). Movimento reduzido: só aparece e some, sem baque.
 */
export function Match3ExtraTurn({ n, isPt, reduced }: { n: number; isPt: boolean; reduced: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (n <= 0) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), M3_EXTRA_TURN_MS);
    return () => clearTimeout(t);
  }, [n]);
  if (!on) return null;
  const label = isPt ? 'Rodada extra' : 'Extra turn';
  return (
    <div
      key={n}
      data-m3-extra={n}
      role="img"
      aria-label={label}
      className={`sm-m3-extra-turn${reduced ? ' sm-m3-extra-turn--calmo' : ''}`}
    >
      {isPt
        ? <span className="sm-m3-extra-turn-texto" aria-hidden="true">Turno extra</span>
        : <img src={extraTurnArt} alt="" draggable={false} width={340} height={128} />}
    </div>
  );
}
