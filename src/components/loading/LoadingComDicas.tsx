import { pick, tx } from '../../utils/i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { arteDoMes } from '../../utils/loadingSazonal';
import { proximaDica, type Dica } from '../../utils/dicasDeLoading';
import { LoadingBar } from '../ui/LoadingBar';
import { Continuar } from './Continuar';
import type { Language } from '../../utils/i18n';
import { esperarContinuar, restaDoMinimo } from '../../utils/loadingMinimo';

/** Abaixo disto o carregamento é rápido: só o fallback de sempre. */
export const LIMIAR_DICAS_MS = 600;
/** Janela para emendar dois carregamentos seguidos (chunk e depois dados) na MESMA tela e dica. */
const EMENDA_MS = 250;

let espera: { inicio: number; fim: number | null; dica: Dica | null; visto?: number; continuou?: boolean } | null = null;
let segurando: Promise<void> | null = null;
/* O "continuar" da espera atual: nasce em `segurar` (carga pronta e mínimo cumprido) e a tela à vista o desenha. */
let continuarAtual: (() => void) | null = null;
const ouvintes = new Set<() => void>();
const publicar = (c: (() => void) | null) => { continuarAtual = c; ouvintes.forEach(avisa => avisa()); };
export const resetarLoadingComDicas = () => { espera = null; segurando = null; continuarAtual = null; };

function esperaAtual() {
  const agora = Date.now();
  if (!espera || (espera.fim !== null && agora - espera.fim > EMENDA_MS)) {
    // espera nova: o "continuar" de uma tela fechada no meio não vale mais
    espera = { inicio: agora, fim: null, dica: null };
    segurando = null;
    continuarAtual = null;
  }
  return espera;
}

/**
 * A SAÍDA DA TELA (dono, 01/12/2026): vai DENTRO do `Suspense`, ao lado do conteúdo. Com a tela de dicas à vista,
 * suspende a fronteira até o "continuar" (mínimo cumprido, depois botão ou contagem): o conteúdo não monta (nem roda)
 * por baixo. Sem tela à vista (carga rápida), não segura nada.
 */
const segura = () => espera?.visto !== undefined && espera.fim === null && !espera.continuou;
function segurar() {
  const atual = espera!;
  return (segurando ??= esperarContinuar(Promise.resolve(), restaDoMinimo(atual.visto!, Date.now()), c => {
    if (atual !== espera) return;
    publicar(() => { atual.continuou = true; publicar(null); c(); });
  }).then(() => { segurando = null; }));
}
/** A mesma saída para esperas que não são `Suspense` (dados carregados por promessa). */
export const esperarLoadingNaTela = () => (segura() ? segurar() : Promise.resolve());
export function SeguraMinimo() {
  const passou = useRef(false);
  if (!passou.current && segura()) throw segurar();
  useEffect(() => { passou.current = true; }, []);
  return null;
}

/**
 * TELA DE DICAS dos carregamentos longos de combate (dono, 29/11/2026). Vai no lugar do fallback: até
 * `LIMIAR_DICAS_MS` desenha `children` (o de sempre); passou, cobre a tela com a arte do mês e uma dica, que fica ao
 * menos `MINIMO_LOADING_MS` e sai pelo `Continuar` (via `SeguraMinimo`). Uma dica por espera, sem troca automática nem animação.
 */
export function LoadingComDicas({ language, children }: { language: Language; children?: ReactNode }) {
  const [atual] = useState(esperaAtual);
  const [longo, setLongo] = useState(() => Date.now() - atual.inicio >= LIMIAR_DICAS_MS);
  const [semArte, setSemArte] = useState(false);
  const [continuar, setContinuar] = useState(() => continuarAtual);
  useEffect(() => {
    const avisa = () => setContinuar(() => continuarAtual);
    ouvintes.add(avisa);
    avisa();
    return () => { ouvintes.delete(avisa); };
  }, []);

  useEffect(() => {
    atual.fim = null;
    if (longo) atual.visto ??= Date.now();
    const t = longo ? undefined : setTimeout(() => setLongo(true), Math.max(0, LIMIAR_DICAS_MS - (Date.now() - atual.inicio)));
    return () => { clearTimeout(t); atual.fim = Date.now(); };
  }, [atual, longo]);

  if (!longo) return <>{children}</>;
  const dica = (atual.dica ??= proximaDica());
  const pt = language === 'pt-BR';
  const arte = arteDoMes().dicas;
  return createPortal(
    <div className="sm2-visor sm2-loading-sazonal" data-loading-dicas role="status">
      {arte && !semArte && <img className="sm2-fundo-estendido" src={arte} alt="" aria-hidden="true" draggable={false} />}
      <div className="sm2-loading-quadro sm2-quadro-seguro">
        {arte && !semArte && <img src={arte} alt="" draggable={false} onError={() => setSemArte(true)} />}
        <div className="sm2-loading-texto">
          <p className="sm2-loading-rotulo">{pt ? 'Dica' : tx('Dica', 'Tip')}</p>
          <p className="sm2-loading-dica">{pt ? dica.pt : pick({ dica }, 'dica')}</p>
          <LoadingBar language={language} progress={continuar ? 1 : undefined} />
        </div>
      </div>
      {continuar && <Continuar language={language} onContinuar={continuar} />}
    </div>,
    document.body,
  );
}
