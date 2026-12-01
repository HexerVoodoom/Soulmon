import { useEffect, useRef, useState } from 'react';
import ravenMascot from '../assets/soulmon/mascot-raven.png';
import introVideo from '../assets/brand/intro.mp4';
import introPoster from '../assets/brand/intro-poster.webp';
import { resolveLanguage } from '../utils/i18n';
import { readLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { iniciarTemaNoGesto } from '../utils/tema';
import { MINIMO_LOADING_MS } from '../utils/loadingMinimo';
import { Continuar } from './loading/Continuar';
import { Loader } from './ui/Loader';
import { aquecerArtesDoMes } from '../utils/loadingSazonal';
import { aberturaDaTemporada } from '../utils/aberturaTemporada';

/**
 * A INTRO é a continuação do boot (canvas Onboarding-funil ONB-03/04,
 * DECISÕES §23, D-O3 revista na rodada 2 / X4): o MESMO `.sm2-splash` da
 * splash do `index.html` — full-bleed, paleta do visor (`.sm2-visor`, D-O16)
 * — com o vídeo de marca em `cover` dentro. Sem anel, sem janela: a splash
 * liga o visor, a intro continua nele, o portão é o aparelho.
 *
 * Saída (dono, 01/12/2026), a mesma das telas de loading: após `MINIMO_LOADING_MS` aparece o `Continuar` (botão +
 * contagem 5→1, que segue sozinha). Se o vídeo falhar (WebView antigo), o quadro vira o corvo-mascote a 128 direto
 * sobre o vidro (ilustração 512² a 0,25×, `image-rendering: auto`) + "SOULMON" em Silkscreen 20. Os literais `#0b0d16` e o gradiente Tailwind saíram: tudo é token.
 */
/**
 * SEM TELA DE "TAP TO START" (11/11/2026, pedido do dono, REGISTRO §292): ela existia só
 * para dar um gesto ao áudio (o WebView/navegador só libera a música-tema depois de um
 * toque, S17). Agora a intro (vídeo + "Carregando dados...") abre DIRETO e o áudio é
 * desbloqueado pelo ouvinte passivo único de `armarTemaNoPrimeiroGesto` (main.tsx):
 * o primeiro toque/tecla em QUALQUER lugar (intro, login, Home) liga o tema. O toque que
 * libera o vídeo recusado também chama `iniciarTemaNoGesto` (idempotente) por garantia.
 */
export function IntroScreen({ onFinish }: { onFinish: () => void }) {
  // Pede o fundo das dicas do mês enquanto há rede.
  useEffect(() => { aquecerArtesDoMes(); }, []);
  const isPt = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR';
  const [leaving, setLeaving] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  /* O navegador recusou o autoplay (ou o WebView o adiou): em vez do botão de
     play CINZA nativo, a tela mostra o PÔSTER da marca e o convite é nosso. */
  const [blocked, setBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  /* Até 31/12/2026 a arte do Prelúdio substitui o vídeo, o texto de carga e o vidro. */
  const abertura = aberturaDaTemporada();
  const [pronta, setPronta] = useState(false);
  const saidaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // O pai passa uma arrow nova a cada render: por ref.
  const fim = useRef(onFinish);
  fim.current = onFinish;

  useEffect(() => {
    const t = setTimeout(() => setPronta(true), MINIMO_LOADING_MS);
    return () => { clearTimeout(t); if (saidaRef.current) clearTimeout(saidaRef.current); };
  }, []);

  const continuar = () => {
    setLeaving(true); // fade de saída (400ms)
    saidaRef.current = setTimeout(() => fim.current(), 400);
  };
  // Autoplay recusado: o toque no quadro é o gesto que libera o vídeo.
  const tocar = () => {
    const v = videoRef.current;
    if (!blocked || !v) return;
    iniciarTemaNoGesto();
    setBlocked(false);
    v.play().catch(() => undefined);
  };

  // Autoplay mudo costuma passar; se não passar, o `play()` rejeita e é aqui que sabemos.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || typeof v.play !== 'function') return; // com a abertura da temporada não há vídeo
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => setBlocked(true));
  }, []);

  return (
    <div
      onClick={tocar}
      className="sm2-visor sm2-splash sm2-intro-tela"
      data-testid="intro-screen"
      style={{
        zIndex: 500,
        /* O único `opacity` aqui é o FADE DE SAÍDA da tela inteira (movimento
           de transição), não um estado visual — nada dentro esmaece. */
        opacity: leaving ? 0 : 1,
        transition: 'opacity 0.4s ease',
        pointerEvents: leaving ? 'none' : 'auto',
      }}
    >
      {abertura && <img className="sm2-abertura-arte" data-abertura src={abertura.src} alt={abertura.alt} draggable={false} />}
      {!abertura && !videoFailed && <img className="sm2-fundo-estendido" src={introPoster} alt="" aria-hidden="true" draggable={false} />}
      {abertura ? null : !videoFailed ? (
        <video
          ref={videoRef}
          src={introVideo}
          /* PÔSTER = o 1º quadro do próprio vídeo (a marca). Sem ele o WebView do
             Android desenha o pôster PADRÃO dele — o triângulo de play cinza que
             aparecia entre o ícone e a intro enquanto o vídeo baixava. */
          poster={introPoster}
          autoPlay
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload nofullscreen noremoteplayback"
          className="sm2-splash-video sm2-quadro-seguro"
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <>
          <img src={ravenMascot} alt="" width={128} height={128} className="sm2-splash-raven" draggable={false} />
          <p className="sm2-splash-wordmark">Soulmon</p>
        </>
      )}
      <Loader language={isPt ? 'pt-BR' : 'en-US'} progress={pronta ? 1 : undefined} />
      {!abertura && <span className="sm2-viewport-glass" aria-hidden="true" />}
      {blocked && !abertura && !videoFailed && <span className="sm2-splash-tap" aria-hidden="true"><span className="sm2-splash-pix">{isPt ? 'Toque para começar' : 'Tap to start'}</span></span>}
      {pronta && !leaving && <Continuar language={isPt ? 'pt-BR' : 'en-US'} onContinuar={continuar} />}
    </div>
  );
}

