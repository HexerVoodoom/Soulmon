import apontar from '../../assets/soulmon/coach/luva-apontar.png';
import arrastar from '../../assets/soulmon/coach/luva-arrastar.png';

/** Mãozinha de luva branca, dedo para CIMA. `arrastando` = pose de pegar e arrastar. */
export function LuvaApontando({ arrastando = false }: { arrastando?: boolean }) {
  return <img src={arrastando ? arrastar : apontar} alt="" aria-hidden="true" width={56} height={56} draggable={false} />;
}
