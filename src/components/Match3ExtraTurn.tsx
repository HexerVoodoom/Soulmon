import { useEffect, useState } from 'react';
import extraTurnArt from '../assets/soulmon/match3/extra-turn.webp';
import extraTurnArtInimigo from '../assets/soulmon/match3/extra-turn-enemy.webp';
import extraTurnArtPt from '../assets/soulmon/match3/extra-turn-pt.webp';
import extraTurnArtInimigoPt from '../assets/soulmon/match3/extra-turn-enemy-pt.webp';

/** Quanto o aviso fica na tela. O baque da arte cai em 200 ms, o mesmo instante do impacto de `m3-turno-extra.webm`. */
export const M3_EXTRA_TURN_MS = 1100;

/**
 * O aviso de RODADA EXTRA do Match 3 (dono, 23/12/2026): a arte "Extra Turn" (em português, "Turno Extra") grande no centro, entra com
 * baque, brilha e sai. Não capta toque.
 * `enemy` = a rodada extra do INIMIGO: a mesma faixa, letras com contorno vermelho e "ENEMY"/"INIMIGO" pequeno em cima.
 * `n` muda a cada rodada extra (remonta e reinicia). Movimento reduzido: só aparece e some, sem baque.
 */
export function Match3ExtraTurn({ n, isPt, reduced, enemy = false }: { n: number; isPt: boolean; reduced: boolean; enemy?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (n <= 0) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), M3_EXTRA_TURN_MS);
    return () => clearTimeout(t);
  }, [n]);
  if (!on) return null;
  const label = isPt ? (enemy ? 'Rodada extra do inimigo' : 'Rodada extra') : (enemy ? 'Enemy extra turn' : 'Extra turn');
  const art = isPt ? (enemy ? extraTurnArtInimigoPt : extraTurnArtPt) : (enemy ? extraTurnArtInimigo : extraTurnArt);
  return (
    <div
      key={n}
      {...(enemy ? { 'data-m3-enemy-extra': n } : { 'data-m3-extra': n })}
      role="img"
      aria-label={label}
      className={`sm-m3-extra-turn${reduced ? ' sm-m3-extra-turn--calmo' : ''}`}
    >
      {enemy && <span className="sm-m3-extra-turn-inimigo" aria-hidden="true">{isPt ? 'Inimigo' : 'Enemy'}</span>}
      <img src={art} alt="" draggable={false} width={300} height={113} />
    </div>
  );
}
