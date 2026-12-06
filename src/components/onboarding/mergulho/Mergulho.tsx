// O MERGULHO (oferta do Soul Link): fim das perguntas → vídeo pelo tubo digital → flash suave → a cena do cristal, que já
// está montada por baixo desta camada. Nada aqui pode travar o onboarding: sem arquivo, sem rede, autoplay recusado,
// vídeo parado ou movimento reduzido caem direto no flash.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Language } from '../../../utils/i18n';
import { isMuted } from '../../../utils/sounds';
import { LUZ_COR } from '../../OnboardingOvo';
import { tx } from '../../../utils/i18n';

/** PONTO ÚNICO do arquivo (origem: `E:\Soulmon-assets\onboarding-mergulho\`; recodificado a 540x960 para caber em 800 KB). */
export const MERGULHO_ARQUIVO = {
  video: '/video/onboarding-mergulho.mp4',
  poster: '/video/onboarding-mergulho.webp',
};
/** Sem começar a tocar neste prazo, segue. */
export const MERGULHO_ESPERA_MS = 4000;
/** Teto absoluto (vídeo engasgado no meio). */
export const MERGULHO_TETO_MS = 20000;
/** Um clarão só: sobe e desce uma vez, sem estrobo. */
export const FLASH_SOBE_MS = 600;
export const FLASH_DESCE_MS = 1200;

type Fase = 'video' | 'sobe' | 'desce';

export function Mergulho({ language, onFim }: { language: Language; onFim: () => void }) {
  // Lido já no 1º render (o hook da casa começa em `false`, o que montaria o vídeo por um quadro).
  const [reduzido] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true);
  const [fase, setFase] = useState<Fase>(() => (reduzido || navigator.onLine === false ? 'sobe' : 'video'));
  const [tocando, setTocando] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const fim = useRef(onFim);
  fim.current = onFim;
  const flash = () => setFase(f => (f === 'video' ? 'sobe' : f));

  useEffect(() => {
    if (fase === 'video') return;
    const t = window.setTimeout(() => (fase === 'sobe' ? setFase('desce') : fim.current()), fase === 'sobe' ? FLASH_SOBE_MS : FLASH_DESCE_MS);
    return () => window.clearTimeout(t);
  }, [fase]);

  useEffect(() => {
    if (fase !== 'video') return;
    const t = window.setTimeout(flash, tocando ? MERGULHO_TETO_MS : MERGULHO_ESPERA_MS);
    return () => window.clearTimeout(t);
  }, [fase, tocando]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Com som só se o app não está mudo E o navegador aceitar; recusou = toca mudo; recusou de novo = flash.
    const mudo = () => { v.muted = true; v.play()?.catch(flash); };
    if (isMuted()) { mudo(); return; }
    v.muted = false;
    v.play()?.catch(mudo);
  }, []);

  return (
    <div data-mergulho={fase} role="dialog" aria-modal="true"
      aria-label={tx('Mergulho no universo do seu Soulmon', "Diving into your Soulmon's universe")}
      style={{ position: 'fixed', inset: 0, zIndex: 2000, overflow: 'hidden', background: fase === 'desce' ? 'transparent' : '#02090b' }}>
      <style>{'@keyframes sm-mergulho-sobe{from{opacity:0}to{opacity:1}}@keyframes sm-mergulho-desce{from{opacity:1}to{opacity:0}}'}</style>
      {fase !== 'desce' && !reduzido && (
        <video ref={video} src={MERGULHO_ARQUIVO.video} poster={MERGULHO_ARQUIVO.poster} playsInline preload="auto"
          aria-hidden="true" onPlaying={() => setTocando(true)} onEnded={flash} onError={flash}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      )}
      {fase !== 'video' && (
        <div data-mergulho-flash aria-hidden="true" style={{
          position: 'absolute', inset: 0,
          background: LUZ_COR, // o último quadro do vídeo é esta cor
          animation: fase === 'sobe' ? `sm-mergulho-sobe ${FLASH_SOBE_MS}ms ease-in both` : `sm-mergulho-desce ${FLASH_DESCE_MS}ms ease-out both`,
        }} />
      )}
      {fase === 'video' && (
        <button type="button" data-mergulho-pular autoFocus onClick={flash} style={pular}>
          {tx('Pular', 'Skip')}
        </button>
      )}
    </div>
  );
}

const pular: CSSProperties = {
  position: 'absolute', right: 16, top: 'calc(16px + env(safe-area-inset-top, 0px))', zIndex: 2, minWidth: 72, minHeight: 44,
  padding: 0, border: 0, background: 'none', color: '#fff', font: 'inherit', fontSize: 'var(--sm2-text-md)', textDecoration: 'underline',
  textUnderlineOffset: 4, textShadow: '0 1px 3px rgba(0,0,0,.9), 0 0 8px rgba(0,0,0,.9)', cursor: 'pointer',
};
