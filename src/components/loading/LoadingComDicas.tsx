import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { arteDoMes } from '../../utils/loadingSazonal';
import { proximaDica, type Dica } from '../../utils/dicasDeLoading';
import { LoadingBar } from '../ui/LoadingBar';
import { BotaoPular } from './BotaoPular';
import type { Language } from '../../utils/i18n';
import { esperarMinimo, restaDoMinimo } from '../../utils/loadingMinimo';

/** Abaixo disto o carregamento é rápido: só o fallback de sempre. */
export const LIMIAR_DICAS_MS = 600;
/** Janela para emendar dois carregamentos seguidos (chunk e depois dados) na MESMA tela e dica. */
const EMENDA_MS = 250;

let espera: { inicio: number; fim: number | null; dica: Dica | null; visto?: number; pulou?: boolean } | null = null;
let segurando: Promise<void> | null = null;
/* O "Pular" da espera atual: nasce em `segurar` (a carga já chegou) e a tela à vista o desenha. */
let pular: (() => void) | null = null;
const ouvintes = new Set<() => void>();
const publicar = (p: (() => void) | null) => { pular = p; ouvintes.forEach(avisa => avisa()); };
export const resetarLoadingComDicas = () => { espera = null; segurando = null; pular = null; };

function esperaAtual() {
  const agora = Date.now();
  if (!espera || (espera.fim !== null && agora - espera.fim > EMENDA_MS)) espera = { inicio: agora, fim: null, dica: null };
  return espera;
}

/**
 * O MÍNIMO NA TELA (dono, 30/11/2026): vai DENTRO do `Suspense`, ao lado do conteúdo. Se a tela de dicas está à vista
 * há menos que o mínimo, suspende a fronteira até completar: o conteúdo não monta (nem roda) por baixo. Sem tela à
 * vista (carga rápida), não segura nada.
 */
const resta = () => (espera?.visto !== undefined && espera.fim === null && !espera.pulou ? restaDoMinimo(espera.visto, Date.now()) : 0);
function segurar(ms: number) {
  const atual = espera;
  return (segurando ??= esperarMinimo(Promise.resolve(), ms, p => {
    // fora do render: `SeguraMinimo` chega aqui desenhando
    queueMicrotask(() => publicar(() => { if (atual) atual.pulou = true; publicar(null); p(); }));
  }).then(() => { segurando = null; publicar(null); }));
}
/** O mesmo mínimo para esperas que não são `Suspense` (dados carregados por promessa). */
export const esperarLoadingNaTela = () => { const ms = resta(); return ms > 0 ? segurar(ms) : Promise.resolve(); };
export function SeguraMinimo() {
  const passou = useRef(false);
  if (!passou.current) {
    const ms = resta();
    if (ms > 0) throw segurar(ms);
  }
  useEffect(() => { passou.current = true; }, []);
  return null;
}

/**
 * TELA DE DICAS dos carregamentos longos de combate (dono, 29/11/2026). Vai no lugar do fallback: até
 * `LIMIAR_DICAS_MS` desenha `children` (o de sempre); passou, cobre a tela com a arte do mês e uma dica, que fica ao
 * menos `MINIMO_LOADING_MS` (via `SeguraMinimo`). Uma dica por espera, sem troca automática nem animação.
 */
export function LoadingComDicas({ language, children }: { language: Language; children?: ReactNode }) {
  const [atual] = useState(esperaAtual);
  const [longo, setLongo] = useState(() => Date.now() - atual.inicio >= LIMIAR_DICAS_MS);
  const [semArte, setSemArte] = useState(false);
  const [skip, setSkip] = useState(() => pular);
  useEffect(() => {
    const avisa = () => setSkip(() => pular);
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
          <p className="sm2-loading-rotulo">{pt ? 'Dica' : 'Tip'}</p>
          <p className="sm2-loading-dica">{pt ? dica.pt : dica.en}</p>
          <LoadingBar language={language} />
        </div>
      </div>
      {skip && <BotaoPular language={language} onClick={skip} />}
    </div>,
    document.body,
  );
}
