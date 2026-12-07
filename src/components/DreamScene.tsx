import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { ScenePet } from './StrollScene';
import { prefersReducedMotion } from '../utils/combatFx';
import { entrarNaSuperficie } from '../utils/musica';
import { DREAM_ART } from '../utils/dreamArt';
import { SCENE_FOUND_X, SCENE_GROUND_Y, SCENE_PLAYER_X, SCENE_RATIO, panOffsetPx, dreamSceneArt } from '../utils/dreamScene';
import type { Dream } from '../utils/restWindow';
import { tx, type Language } from '../utils/i18n';

/**
 * O SONHO em TELA CHEIA (S47, spec `docs/design/SONHOS-TELA-CHEIA.md`): o Soulmon anda na horizontal (o cenário desliza como no Passeio),
 * encontra o item (o sonho da noite na coleção), a tela faz um FLASH BRANCO e ele ACORDA: o cartão final paga a Honra (`onClaim`, uma vez).
 * Música = a de dormir (`musica.ts`); nasce MUDA de efeitos (R-NOVA). Movimento reduzido: sem deslize e sem flash (corte seco), a pausa fica.
 */
export interface DreamSceneProps {
  petSprite?: string | null;
  /** O sonho da noite (coleção); `null` = ainda não coletado, a cena mostra um brilho genérico. */
  dream: Dream | null;
  honor: number;
  /** Semente da noite: escolhe a cena. */
  seed: number;
  /** Colhe a Honra e fecha (o botão final e o × fazem o mesmo). */
  onClaim: () => void;
  language: Language;
}

type Phase = 'walk' | 'found' | 'flash' | 'woke';
const WALK_MS = 2600;
const FLASH_MS = 900;
const dock: CSSProperties = {
  position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', zIndex: 4,
  maxWidth: 420, margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8,
};
const card: CSSProperties = {
  position: 'absolute', left: 16, right: 16, top: 'calc(env(safe-area-inset-top, 0px) + 16px)', zIndex: 3,
  maxWidth: 420, margin: '0 auto', boxSizing: 'border-box', padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
  backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)',
};

export function DreamScene({ petSprite, dream, honor, seed, onClaim }: DreamSceneProps) {
  const reduced = prefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('walk');
  const [moved, setMoved] = useState(reduced); // o 1º quadro nasce no ponto de partida; o deslize começa no seguinte
  const [vp, setVp] = useState({ w: 390, h: 844 });
  useLayoutEffect(() => {
    const measure = () => setVp({ w: window.innerWidth || 390, h: window.innerHeight || 844 });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  useEffect(() => entrarNaSuperficie('dormir'), []);
  useEffect(() => { if (!reduced) { const t = setTimeout(() => setMoved(true), 60); return () => clearTimeout(t); } return undefined; }, [reduced]);
  useEffect(() => {
    if (phase !== 'walk' && phase !== 'flash') return undefined;
    const t = setTimeout(() => setPhase(phase === 'walk' ? 'found' : 'woke'), reduced ? 0 : phase === 'walk' ? WALK_MS : FLASH_MS);
    return () => clearTimeout(t);
  }, [phase, reduced]);
  // Saída a qualquer momento (× e Escape): mesmo caminho do botão final, a Honra é colhida uma vez.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClaim(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClaim]);

  // PAISAGEM (dono, 06/12/2026): em tela deitada o panorama ocupa a altura e desliza na horizontal; em retrato (o app é travado nele) ele
  // cabe na LARGURA, como uma faixa deitada no meio da tela, e o Soulmon anda dentro dela, sem deslize de câmera.
  const portrait = vp.h > vp.w;
  const trackH = portrait ? Math.round(vp.w / SCENE_RATIO) : vp.h;
  const trackTop = portrait ? Math.round((vp.h - trackH) / 2) : 0;
  const trackW = Math.max(vp.w, Math.round(trackH * SCENE_RATIO));
  const petSize = Math.min(260, Math.max(72, Math.round(trackH * 0.28)));
  const itemSize = Math.round(petSize * 0.5);
  // O Soulmon para a um passo do item (distância em px, para não sobrepor em nenhuma largura); a câmera centra os dois.
  const gapPct = ((petSize + itemSize) / 2 / trackW) * 100 + 1;
  const offset = panOffsetPx(moved ? SCENE_FOUND_X - gapPct / 2 : SCENE_PLAYER_X, trackW, vp.w);
  const petX = moved ? SCENE_FOUND_X - gapPct : SCENE_PLAYER_X;
  const art = dreamSceneArt(seed, dream?.id);
  const title = tx('Sonho', 'Dream');
  const label = dream ? (tx(dream.labelPt, dream.labelEn)) : (tx('um sonho bom', 'a good dream'));
  const tr = reduced ? 'none' : `${WALK_MS}ms cubic-bezier(.45,.05,.25,1)`;
  const groundPx = Math.round((SCENE_GROUND_Y / 100) * trackH);

  return (
    <div data-dream-scene data-phase={phase} data-scene-art={art ? 'painted' : 'fallback'} data-orientation={portrait ? 'portrait' : 'landscape'} role="dialog" aria-modal="true" aria-label={title}
      style={{ position: 'fixed', inset: 0, zIndex: 210, overflow: 'hidden', backgroundColor: '#0b1620' }}>
      <div data-scene-track style={{
        position: 'absolute', top: trackTop, left: 0, width: trackW, height: trackH, transform: `translateX(${offset}px)`, transition: reduced ? 'none' : `transform ${tr}`,
        ...(art ? { background: `#0b1620 url(${art}) center / cover no-repeat` } : null),
      }}>
        <div style={{ position: 'absolute', left: `${petX}%`, top: 0, width: 0, height: 0, transition: reduced ? 'none' : `left ${tr}` }}>
          <ScenePet src={petSprite} xPct={0} size={petSize} trackH={trackH} label={tx('Seu Soulmon', 'Your Soulmon')} data-scene-pet="player" />
        </div>
        <div data-dream-item aria-label={label} style={{
          position: 'absolute', left: `${SCENE_FOUND_X}%`, top: groundPx - itemSize - Math.round(petSize * 0.03), width: itemSize, height: itemSize, transform: 'translateX(-50%)',
          fontSize: Math.round(itemSize * 0.8), lineHeight: `${itemSize}px`, textAlign: 'center', filter: 'drop-shadow(0 0 14px rgba(255,255,255,.7))', pointerEvents: 'none',
        }}>
          {dream && DREAM_ART[dream.id]
            ? <img data-dream-item-art src={DREAM_ART[dream.id]} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' }} />
            : (dream?.emoji ?? '✨')}
        </div>
      </div>

      <button type="button" data-scene-close aria-label={tx('Fechar', 'Close')} onClick={onClaim}
        style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', right: 10, zIndex: 7, width: 44, height: 44, border: 0, borderRadius: 22, background: 'rgba(0,0,0,.45)', color: '#fff', fontSize: 22, lineHeight: '44px', cursor: 'pointer' }}>×</button>
      {phase === 'walk' && (
        <div data-scene-card="walk" role="status" style={card}><p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{tx('Você está sonhando…', 'You are dreaming…')}</p></div>
      )}
      {phase === 'found' && (
        <>
          <div data-scene-card="found" role="status" style={card}>
            <p style={{ ...sm2Hint, margin: 0 }}>{tx('Seu Soulmon encontrou algo.', 'Your Soulmon found something.')}</p>
            <p data-dream-label style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{label}</p>
          </div>
          <div data-scene-dock style={dock}>
            <button type="button" data-scene-next="found" autoFocus onClick={() => setPhase('flash')} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Pegar', 'Take it')}</button>
          </div>
        </>
      )}
      {(phase === 'flash' || phase === 'woke') && !reduced && (
        <div data-dream-flash style={{ position: 'absolute', inset: 0, zIndex: 6, backgroundColor: '#fff', pointerEvents: 'none', animation: phase === 'flash' ? `dream-flash ${FLASH_MS}ms ease-in forwards` : `dream-unflash ${FLASH_MS}ms ease-out forwards` }} />
      )}
      {phase === 'woke' && (
        <>
          <div data-scene-card="woke" role="status" style={card}>
            <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{tx('Bom dia!', 'Good morning!')}</p>
            <p data-dream-honor className="sm2-num" style={{ ...sm2Text, margin: 0 }}>{tx(`+${honor} de Honra`, `+${honor} Honor`)}</p>
            <p style={{ ...sm2Hint, margin: 0 }}>{tx('Um presente, sem pressa. Amanhã a gente segue junto.', 'A gift, no rush. Tomorrow we keep going together.')}</p>
          </div>
          <div data-scene-dock style={dock}>
            <button type="button" data-scene-next="woke" autoFocus onClick={onClaim} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Começar o dia', 'Start the day')}</button>
          </div>
        </>
      )}
    </div>
  );
}

export default DreamScene;
