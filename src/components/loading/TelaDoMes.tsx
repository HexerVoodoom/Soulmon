import { useEffect, useRef, useState } from 'react';
import poster from '../../assets/brand/intro-poster.webp';
import { arteDoMes } from '../../utils/loadingSazonal';
import { LoadingBar } from '../ui/LoadingBar';
import type { Language } from '../../utils/i18n';
import { MINIMO_LOADING_MS } from '../../utils/loadingMinimo';

/** Tempo mínimo na tela (leitura), e o teto: rede ruim ou arte que não chega nunca prende o app. */
export const MINIMO_TELA_DO_MES_MS = MINIMO_LOADING_MS;
export const TETO_TELA_DO_MES_MS = 4000;

/**
 * TELA TEMÁTICA DO MÊS, depois do vídeo de abertura (dono, 29/11/2026). Sai quando passou o mínimo E a arte e as
 * fontes carregaram, ou no teto. Mês sem arte (ou arte que falha, offline) = o quadro da marca (pôster da intro).
 */
export function TelaDoMes({ language, onDone }: { language: Language; onDone: () => void }) {
  const [src, setSrc] = useState(() => arteDoMes().abertura ?? poster);
  const [arteOk, setArteOk] = useState(false);
  const [fontesOk, setFontesOk] = useState(false);
  const [minimoOk, setMinimoOk] = useState(false);
  // `onDone` costuma ser uma arrow inline do pai: fora das deps, para um re-render não reiniciar os relógios.
  const fim = useRef(onDone);
  fim.current = onDone;
  const saiu = useRef(false);
  const sair = useRef(() => { if (!saiu.current) { saiu.current = true; fim.current(); } }).current;

  useEffect(() => {
    let vivo = true;
    const pronto = () => { if (vivo) setFontesOk(true); };
    const fontes = document.fonts?.ready;
    if (fontes) fontes.then(pronto, pronto); else pronto();
    const min = setTimeout(() => setMinimoOk(true), MINIMO_TELA_DO_MES_MS);
    const teto = setTimeout(sair, TETO_TELA_DO_MES_MS);
    return () => { vivo = false; clearTimeout(min); clearTimeout(teto); };
  }, [sair]);

  useEffect(() => { if (minimoOk && arteOk && fontesOk) sair(); }, [minimoOk, arteOk, fontesOk, sair]);

  return (
    <div className="sm2-visor sm2-loading-sazonal" data-tela-do-mes>
      <img className="sm2-fundo-estendido" src={src} alt="" aria-hidden="true" draggable={false} />
      <div className="sm2-loading-quadro sm2-quadro-seguro">
        <img
          src={src}
          alt="Soulmon"
          draggable={false}
          onLoad={() => setArteOk(true)}
          onError={() => { if (src === poster) setArteOk(true); else setSrc(poster); }}
        />
        <div className="sm2-loading-barra"><LoadingBar language={language} /></div>
      </div>
    </div>
  );
}
