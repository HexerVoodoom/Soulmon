import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { HOME_SKINS, homeSkinComoAbrir, type HomeSkin } from '../../utils/homeSkin';
import { HOME_SKIN_THUMBS } from '../../utils/homeSkinArt';
import type { Language } from '../../utils/i18n';

const SETA = 44;

/**
 * CARROSSEL DE SKINS da tela Editar Home (§P5-SKIN-HOME, pedido do dono, 02/12/2026): um slide por skin, setas ◀ ▶ nas laterais e deslizar
 * (scroll-snap). O 1º slide é a skin padrão (Rosa). Skin que a pessoa tem: "Usar" (vira rascunho; vale no Salvar da tela). Skin que não tem:
 * cadeado e a origem (loja, conquista, assinatura). A skin vale igual no claro e no escuro (a paleta é dela): o carrossel só mostra.
 */
export function SkinCarousel({ language, owned, value, onChange }: {
  language: Language;
  owned: readonly string[];
  /** A skin do rascunho (a que o Salvar vai gravar). */
  value: string;
  onChange: (id: string) => void;
}) {
  const isPt = language === 'pt-BR';
  const pista = useRef<HTMLDivElement>(null);
  const [indice, setIndice] = useState(() => Math.max(0, HOME_SKINS.findIndex(k => k.id === value)));

  const irPara = (i: number) => {
    const alvo = Math.min(HOME_SKINS.length - 1, Math.max(0, i));
    setIndice(alvo);
    const el = pista.current;
    if (!el || typeof el.scrollTo !== 'function') return;
    const reduzido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: alvo * el.clientWidth, behavior: reduzido ? 'auto' : 'smooth' });
  };

  // Abre já no slide da skin do rascunho.
  useEffect(() => {
    const el = pista.current;
    if (el && typeof el.scrollTo === 'function') el.scrollTo({ left: indice * el.clientWidth, behavior: 'auto' });
    // só na montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aoDeslizar = () => {
    const el = pista.current;
    if (!el || el.clientWidth === 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== indice && i >= 0 && i < HOME_SKINS.length) setIndice(i);
  };

  const slide = (k: HomeSkin) => {
    const nome = isPt ? k.namePt : k.nameEn;
    const minha = owned.includes(k.id);
    const emUso = value === k.id;
    const thumb = HOME_SKIN_THUMBS[k.id];
    return (
      <div key={k.id} data-skin-slide={k.id} aria-roledescription="slide" aria-label={nome}
        style={{ flex: '0 0 100%', scrollSnapAlign: 'center', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '0 ' + (SETA + 4) + 'px' }}>
        <span aria-hidden="true" style={{ position: 'relative', width: 118, height: 216, borderRadius: 10, overflow: 'hidden', boxSizing: 'border-box', border: `3px solid ${k.accent}`, background: `linear-gradient(160deg, ${k.bg}, ${k.accent})`, flex: 'none' }}>
          {thumb && <img src={thumb} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', filter: minha ? undefined : 'grayscale(.6) brightness(.7)' }} />}
          {!minha && (
            <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <Icon name="lock" size={36} fill={1} tone="inherit" />
            </span>
          )}
        </span>
        <span style={{ ...sm2Text, fontWeight: 600 }}>{nome}</span>
        {minha ? (
          emUso ? (
            <span data-skin-em-uso style={{ ...sm2Hint, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Icon name="check_circle" size={20} fill={1} tone="primary" />{isPt ? 'Escolhida' : 'Chosen'}
            </span>
          ) : (
            <button type="button" data-edit-skin-option={k.id} style={{ ...sm2Button('outline', false, 'sm') }} onClick={() => onChange(k.id)}>
              {isPt ? 'Usar' : 'Use'}
            </button>
          )
        ) : (
          <span data-skin-bloqueada={k.id} style={{ ...sm2Hint, textAlign: 'center', maxWidth: 200 }}>{homeSkinComoAbrir(k, isPt)}</span>
        )}
      </div>
    );
  };

  return (
    <section data-edit-skins aria-roledescription="carousel" aria-label={isPt ? 'Skin da interface' : 'Interface skin'}
      style={{ width: '100%', maxWidth: 440, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 6, paddingBottom: 8 }}>
      <h3 style={{ fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-md)', fontWeight: 600, margin: 0, textAlign: 'center' }}>
        {isPt ? 'Skin da interface' : 'Interface skin'}
      </h3>
      <div style={{ position: 'relative' }}>
        <div ref={pista} data-skin-pista onScroll={aoDeslizar}
          style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
          {HOME_SKINS.map(slide)}
        </div>
        {(['ant', 'prox'] as const).map(lado => {
          const i = indice + (lado === 'ant' ? -1 : 1);
          const fora = i < 0 || i >= HOME_SKINS.length;
          return (
            <button key={lado} type="button" data-skin-seta={lado} disabled={fora}
              aria-label={lado === 'ant' ? (isPt ? 'Skin anterior' : 'Previous skin') : (isPt ? 'Próxima skin' : 'Next skin')}
              onClick={() => irPara(i)}
              style={{ position: 'absolute', top: '50%', [lado === 'ant' ? 'left' : 'right']: 0, transform: 'translateY(-50%)', width: SETA, height: SETA, padding: 0, border: 'none', background: 'none', cursor: fora ? 'default' : 'pointer', opacity: fora ? 0.25 : 1, color: 'var(--sm2-ink)', display: 'grid', placeItems: 'center' }}>
              <Icon name={lado === 'ant' ? 'chevron_left' : 'chevron_right'} size={36} fill={1} tone="inherit" />
            </button>
          );
        })}
      </div>
      <p style={{ ...sm2Hint, margin: 0, textAlign: 'center' }} aria-live="polite">{indice + 1} / {HOME_SKINS.length}</p>
    </section>
  );
}
