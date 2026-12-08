/** Bandeira em SVG do seletor de idioma (D-60): emoji de bandeira não pinta no Windows/Steam (vira "BR"). Decorativa: o nome do idioma é o rótulo. */
import type { ReactNode } from 'react';
const CORPO: Record<string, ReactNode> = {
  gb: <><rect width="60" height="40" fill="#012169" /><path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" /><path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3" /><path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="12" /><path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" /></>,
  br: <><rect width="60" height="40" fill="#009c3b" /><path d="M30 5 54 20 30 35 6 20Z" fill="#ffdf00" /><circle cx="30" cy="20" r="9" fill="#002776" /></>,
  es: <><rect width="60" height="40" fill="#aa151b" /><rect y="10" width="60" height="20" fill="#f1bf00" /></>,
  jp: <><rect width="60" height="40" fill="#fff" /><circle cx="30" cy="20" r="12" fill="#bc002d" /></>,
  cn: <><rect width="60" height="40" fill="#de2910" /><path d="M12 6l2.4 7.2H22l-6.1 4.4 2.3 7.2-6.2-4.4-6.1 4.4 2.3-7.2L2 13.2h7.6Z" fill="#ffde00" /></>,
  tw: <><rect width="60" height="40" fill="#fe0000" /><rect width="30" height="20" fill="#000095" /><circle cx="15" cy="10" r="5" fill="#fff" /></>,
  ru: <><rect width="60" height="40" fill="#fff" /><rect y="13.3" width="60" height="13.4" fill="#0039a6" /><rect y="26.7" width="60" height="13.3" fill="#d52b1e" /></>,
};

export function BandeiraIdioma({ pais }: { pais: string }) {
  const corpo = CORPO[pais];
  if (!corpo) return null;
  return (
    <svg viewBox="0 0 60 40" width="24" height="16" aria-hidden="true" focusable="false"
      style={{ display: 'inline-block', verticalAlign: 'middle', marginInlineEnd: 'var(--sm2-space-2)', borderRadius: 'var(--sm2-radius-sm)', boxShadow: '0 0 0 1px #fff4' }}>{corpo}</svg>
  );
}
