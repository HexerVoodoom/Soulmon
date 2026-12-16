import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon';
import { HOME_SKINS_VISIVEIS as HOME_SKINS, type HomeSkin } from '../../utils/homeSkin';
import { HOME_SKIN_THUMBS } from '../../utils/homeSkinArt';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

const SETA = 44;

/**
 * CARROSSEL DE SKINS da tela Editar Home (§P5-SKIN-HOME, pedido do dono, 02/12/2026): SÓ a imagem de cada skin, na largura do preview do cenário
 * (a tela rola), setas ◀ ▶ nas laterais e deslizar (scroll-snap); embaixo, centralizado, o NOME da skin e mais nada. O 1º slide é a Rosa (padrão).
 * Tocar na imagem de uma skin que a pessoa tem a escolhe (rascunho; vale no Salvar; o contorno marca a escolhida). Skin que não tem: cadeado sobre a
 * imagem, sem texto. A paleta que sobrepõe o tema claro/escuro é da aplicação, não daqui.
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
        style={{ flex: '0 0 100%', scrollSnapAlign: 'center', boxSizing: 'border-box' }}>
        <button type="button" disabled={!minha} aria-pressed={emUso} aria-label={nome}
          {...(minha ? { 'data-edit-skin-option': k.id } : { 'data-skin-bloqueada': k.id })}
          {...(emUso ? { 'data-skin-em-uso': '' } : {})}
          onClick={() => onChange(k.id)}
          style={{ position: 'relative', display: 'block', width: '100%', padding: 0, border: `3px solid ${emUso ? k.accent : 'transparent'}`, borderRadius: 'var(--sm2-radius-lg)', boxShadow: emUso ? `0 0 12px ${k.accent}` : undefined, overflow: 'hidden', background: k.bg, cursor: minha ? 'pointer' : 'default', boxSizing: 'border-box' }}>
          {thumb && <img src={thumb} alt="" draggable={false} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto', filter: minha ? undefined : 'grayscale(.6) brightness(.7)' }} />}
          {!minha && (
            <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff' }}>
              <Icon name="lock" size={32} fill={1} tone="inherit" />
            </span>
          )}
        </button>
      </div>
    );
  };

  const atual = HOME_SKINS[indice];
  return (
    <section data-edit-skins aria-roledescription="carousel" aria-label={tx('Servidor', 'Server')}
      style={{ width: '100%', maxWidth: 440, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 8, paddingBottom: 12 }}>
      <div style={{ textAlign: 'center' }}>
        <h3 data-servidor-titulo style={{ margin: 0, fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-md)', fontWeight: 600 }}>{tx('Escolha seu servidor', 'Choose your server')}</h3>
        <p style={{ margin: 0, fontSize: 'var(--sm2-text-sm)', color: 'var(--sm2-muted)' }}>{tx('Muda só o visual. Seu progresso é o mesmo.', 'Only the look changes. Your progress stays.')}</p>
      </div>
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
              aria-label={lado === 'ant' ? tx('Servidor anterior', 'Previous server') : tx('Próximo servidor', 'Next server')}
              onClick={() => irPara(i)}
              style={{ position: 'absolute', top: '50%', [lado === 'ant' ? 'left' : 'right']: 6, transform: 'translateY(-50%)', width: SETA, height: SETA, padding: 0, border: 'none', borderRadius: '50%', background: 'rgba(0,0,0,.45)', cursor: fora ? 'default' : 'pointer', opacity: fora ? 0.25 : 1, color: '#fff', display: 'grid', placeItems: 'center' }}>
              <Icon name={lado === 'ant' ? 'chevron_left' : 'chevron_right'} size={32} fill={1} tone="inherit" />
            </button>
          );
        })}
      </div>
      <p data-skin-nome aria-live="polite" style={{ margin: 0, textAlign: 'center', fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-md)', fontWeight: 600 }}>
        {isPt ? atual.namePt : atual.nameEn}
      </p>
    </section>
  );
}
