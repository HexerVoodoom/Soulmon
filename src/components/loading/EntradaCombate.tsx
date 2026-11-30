import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { proximaDica } from '../../utils/dicasDeLoading';
import { MINIMO_LOADING_MS, TETO_LOADING_MS, comPrazo, esperar } from '../../utils/loadingMinimo';
import { preloadDaTela } from '../../utils/preloadImage';
import { useBackLayer } from '../../utils/backStack';
import { LoadingBar } from '../ui/LoadingBar';
import type { Language } from '../../utils/i18n';
import arenaArt from '../../assets/brand/combate/loading-arena.webp';
import masmorraArt from '../../assets/brand/combate/loading-masmorra.webp';

const ARTE = { arena: arenaArt, masmorra: masmorraArt };

function Montou({ avisa }: { avisa: () => void }) {
  useEffect(avisa, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/**
 * ENTRADA da Arena e do Calabouço (dono, 30/11/2026; a Fenda Sem Fim terá arte própria): tela cheia com arte própria, SEMPRE, por no mínimo 2 s.
 * O conteúdo só monta depois disso E de `carregar` (chunk, dados e arte do 1º round, pedidos já na entrada para o mínimo
 * não somar); a tela sai com as imagens que o conteúdo desenhou decodificadas. No teto (`TETO_LOADING_MS`) segue sem
 * esperar. Vive o tempo da visita: remontagens e esperas de dentro do jogo não a trazem de volta.
 */
export function EntradaCombate({ tela, language, carregar, onBack, children }: {
  tela: keyof typeof ARTE;
  language: Language;
  carregar?: () => Promise<unknown>;
  /** Voltar do aparelho durante a tela, onde ninguém mais registra essa camada. */
  onBack?: () => void;
  children: ReactNode;
}) {
  const [passou, setPassou] = useState(false);
  const [montou, setMontou] = useState(false);
  const [decodificou, setDecodificou] = useState(false);
  const [semArte, setSemArte] = useState(false);
  const [desde] = useState(() => Date.now());
  const [dica] = useState(() => proximaDica());
  useBackLayer(!montou && !!onBack, () => onBack?.());
  useEffect(() => {
    let vivo = true;
    // a falha de `carregar` aparece no próprio conteúdo, que pede de novo
    const carga = comPrazo(carregar?.() ?? Promise.resolve());
    void Promise.all([carga, esperar(MINIMO_LOADING_MS)]).then(() => { if (vivo) setPassou(true); });
    return () => { vivo = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!montou) return;
    let vivo = true;
    void comPrazo(preloadDaTela(document.body), Math.max(0, TETO_LOADING_MS - (Date.now() - desde)))
      .then(() => { if (vivo) setDecodificou(true); });
    return () => { vivo = false; };
  }, [montou, desde]);
  const pt = language === 'pt-BR';
  return (
    <>
      {passou && (
        <Suspense fallback={null}>
          {children}
          <Montou avisa={() => setMontou(true)} />
        </Suspense>
      )}
      {!(montou && decodificou) && createPortal(
        <div className="sm2-visor sm2-loading-combate" data-loading-combate={tela} role="status">
          {!semArte && <img src={ARTE[tela]} alt="" draggable={false} onError={() => setSemArte(true)} />}
          <div className="sm2-loading-combate-texto">
            <p className="sm2-loading-rotulo">{pt ? 'Dica' : 'Tip'}</p>
            <p className="sm2-loading-dica">{pt ? dica.pt : dica.en}</p>
            <LoadingBar language={language} />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
