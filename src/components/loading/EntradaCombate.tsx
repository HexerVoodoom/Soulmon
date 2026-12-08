import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { proximaDica } from '../../utils/dicasDeLoading';
import { MINIMO_LOADING_MS, TETO_LOADING_MS, comPrazo, esperarContinuar } from '../../utils/loadingMinimo';
import { preloadDaTela } from '../../utils/preloadImage';
import { useBackLayer } from '../../utils/backStack';
import { LoadingBar } from '../ui/LoadingBar';
import { Continuar } from './Continuar';
import type { Language } from '../../utils/i18n';
import arenaArt from '../../assets/brand/combate/loading-arena.webp';
import masmorraArt from '../../assets/brand/combate/loading-masmorra.webp';
import fendaArt from '../../assets/brand/combate/loading-fenda.webp';
import barrageArt from '../../assets/brand/combate/loading-barrage.webp';
import fusionArt from '../../assets/brand/combate/loading-fusion.webp';
import guerraArt from '../../assets/brand/combate/loading-guerra.webp';
import bosqueArt from '../../assets/brand/combate/loading-bosque.webp';
import pesadeloArt from '../../assets/brand/combate/loading-pesadelo.webp';
import '../../styles/lazy/EntradaCombate.css';
import { useArteNoMinigame } from '../../contexts/UiSkinContext';

const ARTE = { arena: arenaArt, masmorra: masmorraArt, fenda: fendaArt, barrage: barrageArt, fusion: fusionArt, guerra: guerraArt, bosque: bosqueArt, pesadelo: pesadeloArt };

function Montou({ avisa }: { avisa: () => void }) {
  useEffect(avisa, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/**
 * ENTRADA dos combates (dono, 30/11/2026), uma arte por situação: tela cheia com arte própria, SEMPRE, por no mínimo `MINIMO_LOADING_MS`; pronta, mostra o `Continuar`.
 * O conteúdo só monta depois do "continuar", que exige o mínimo E `carregar` (chunk, dados e arte do 1º round, pedidos já na entrada para o mínimo
 * não somar); a tela sai com as imagens que o conteúdo desenhou decodificadas. No teto (`TETO_LOADING_MS`) segue sem
 * esperar. Vive o tempo da visita: remontagens e esperas de dentro do jogo não a trazem de volta.
 */
export function EntradaCombate({ tela, language, carregar, onBack, children }: {
  tela: keyof typeof ARTE;
  language: Language;
  carregar: () => Promise<unknown>;
  /** Voltar do aparelho durante a tela, onde ninguém mais registra essa camada. */
  onBack?: () => void;
  children: ReactNode;
}) {
  useArteNoMinigame();
  const [passou, setPassou] = useState(false);
  const [continuar, setContinuar] = useState<(() => void) | null>(null);
  const [montou, setMontou] = useState(false);
  const [decodificou, setDecodificou] = useState(false);
  const [semArte, setSemArte] = useState(false);
  const [desde] = useState(() => Date.now());
  const [dica] = useState(() => proximaDica());
  useBackLayer(!montou && !!onBack, () => onBack?.());
  useEffect(() => {
    let vivo = true;
    // a falha de `carregar` aparece no próprio conteúdo, que pede de novo
    void esperarContinuar(comPrazo(carregar()), MINIMO_LOADING_MS, c => { if (vivo) setContinuar(() => c); })
      .then(() => { if (vivo) { setPassou(true); setContinuar(null); } });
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
  const imagem = !semArte && <img src={ARTE[tela]} alt="" draggable={false} onError={() => setSemArte(true)} />;
  const texto = (
    <div className="sm2-loading-combate-texto">
      <p className="sm2-loading-rotulo">{pt ? 'Dica' : 'Tip'}</p>
      <p className="sm2-loading-dica">{pt ? dica.pt : dica.en}</p>
      <LoadingBar language={language} progress={continuar || passou ? 1 : undefined} />
    </div>
  );
  return (
    // Minigame é sempre no tema escuro (dono, 08/12/2026): o atributo redefine os tokens `[data-theme]` só aqui dentro.
    <div data-theme="dark" style={{ display: 'contents' }}>
      {passou && (
        <Suspense fallback={null}>
          {children}
          <Montou avisa={() => setMontou(true)} />
        </Suspense>
      )}
      {!(montou && decodificou) && createPortal(
        <div className="sm2-visor sm2-loading-combate" data-loading-combate={tela} role="status">
          {imagem}{texto}
          {continuar && <Continuar language={language} onContinuar={continuar} />}
        </div>,
        document.body,
      )}
    </div>
  );
}
