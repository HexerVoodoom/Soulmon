import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { RitualDialog } from './ritual/RitualKit';
import { MiniGlass } from './ui/MiniGlass';
import { RewardPreview } from './ui/RewardPreview';
import { ScenePet } from './StrollScene';
import { prefersReducedMotion } from '../utils/combatFx';
import { entrarNaSuperficie } from '../utils/musica';
import { consentirNestaSessao } from '../utils/trilha';
import { DREAM_ITEM_ART } from '../utils/dreamItemArt';
import { dreamItemName } from '../utils/dreamItems';
import { SCENE_FOUND_X, SCENE_GROUND_Y, SCENE_PLAYER_X, SCENE_RATIO, panOffsetPx, dreamSceneArt } from '../utils/dreamScene';
import type { Dream } from '../utils/restWindow';
import { tx, type Language } from '../utils/i18n';

/**
 * O SONHO em TELA CHEIA (S47, spec `docs/design/SONHOS-TELA-CHEIA.md`): o Soulmon anda na horizontal (o cenário desliza como no Passeio),
 * encontra o item (o sonho da noite na coleção + a decoração gêmea; o antigo modal "Bom dia!" acabou, 20/12/2026); ao pegar, a tela fica BRANCA e some até a Home (dono, 08/12/2026: o flash só na saída) e `onClaim` paga a Honra.
 * Música = a de dormir (`musica.ts`); nasce MUDA de efeitos (R-NOVA). Movimento reduzido: sem deslize e sem flash, a saída é um fade simples.
 */
export interface DreamSceneProps {
  petSprite?: string | null;
  /** O sonho da noite (coleção); `null` = ainda não coletado, a cena mostra um brilho genérico. */
  dream: Dream | null;
  /** Honra da noite de sonho sorteado; 0 no sonho avulso (a linha some). */
  honor: number;
  /** Primeira vez que esta cena entra na coleção. */
  isNew?: boolean;
  /** A decoração gêmea da cena (já creditada com o sonho, `utils/dreamDecorTwin.ts`); com `onEquip`, o "Equipar" aparece na recompensa. */
  decor?: { namePt: string; nameEn: string };
  onEquip?: () => void;
  /** VISITA a um lugar de Além dos Portões (`VisitaLugar.tsx`): mesma cena, com o título, a pintura e o achado do lugar. */
  visita?: { titulo: string; arte?: string; item: { nome: string; icon: string; arte?: string }; fala: string };
  /** Semente da noite: escolhe a cena. */
  seed: number;
  /** Colhe a Honra e fecha (o botão final e o × fazem o mesmo). */
  onClaim: () => void;
  language: Language;
}

type Phase = 'walk' | 'found' | 'reward' | 'exit';
const WALK_MS = 6000; // passo de sonho: era 2600, rápido demais (dono, 24/12/2026)
const noop = () => {}; // Escape/× da cena já colhem (efeito abaixo); o diálogo não fecha por conta própria
const FLASH_MS = 500;
const FADE_MS = 900;
const REDUCED_FADE_MS = 400;
const dock: CSSProperties = {
  position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', zIndex: 4,
  maxWidth: 420, margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8,
};
const heading: CSSProperties = {
  position: 'absolute', left: 20, right: 64, top: 'calc(env(safe-area-inset-top, 0px) + 18px)', zIndex: 4, margin: 0,
  color: '#fff', fontSize: 'var(--sm2-text-2xl)', lineHeight: 1.1, fontWeight: 700, textAlign: 'left', textShadow: '0 2px 12px rgba(0,0,0,.55)',
};
const panel: CSSProperties = {
  padding: 12, display: 'flex', flexDirection: 'column', gap: 4,
  backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)',
};
// Bordas de sonho: desfoque só na moldura (a máscara abre o centro) + véu escuro em gradiente.
const vignette: CSSProperties = {
  position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none',
  backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)',
  maskImage: 'radial-gradient(ellipse 75% 70% at 50% 55%, transparent 55%, #000 100%)',
  WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 55%, transparent 55%, #000 100%)',
  background: 'linear-gradient(rgba(11,22,32,.55), transparent 140px), radial-gradient(ellipse 80% 75% at 50% 55%, transparent 50%, rgba(11,22,32,.6) 100%)',
};

export function DreamScene({ petSprite, dream, honor, isNew, decor, onEquip, visita, seed, onClaim, language }: DreamSceneProps) {
  const reduced = prefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('walk');
  const [moved, setMoved] = useState(reduced); // o 1º quadro nasce no ponto de partida; o deslize começa no seguinte
  const claimRef = useRef(onClaim);
  claimRef.current = onClaim;
  const [vp, setVp] = useState({ w: 390, h: 844 });
  useLayoutEffect(() => {
    const measure = () => setVp({ w: window.innerWidth || 390, h: window.innerHeight || 844 });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  // A cena só abre pelo toque em "Entrar no sonho": é gesto (D11), então a música de dormir já pode soar (respeita o interruptor).
  useEffect(() => { consentirNestaSessao(); return entrarNaSuperficie('dormir'); }, []);
  useEffect(() => { if (!reduced) { const t = setTimeout(() => setMoved(true), 60); return () => clearTimeout(t); } return undefined; }, [reduced]);
  useEffect(() => {
    if (phase === 'found' || phase === 'reward') return undefined;
    const t = phase === 'walk'
      ? setTimeout(() => setPhase('found'), reduced ? 0 : WALK_MS)
      : setTimeout(() => claimRef.current(), reduced ? REDUCED_FADE_MS : FLASH_MS + FADE_MS);
    return () => clearTimeout(t);
  }, [phase, reduced]);
  // Saída a qualquer momento (× e Escape): mesmo caminho do botão final, a Honra é colhida uma vez.
  useEffect(() => {
    if (phase === 'exit') return undefined; // na saída o timer já colhe; × e Escape não pagam de novo
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClaim(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClaim, phase]);

  // TELA CHEIA (dono, 08/12/2026): o panorama ocupa a altura toda em qualquer orientação; a câmera desliza junto com o Soulmon.
  const trackH = vp.h;
  const trackW = Math.max(vp.w, Math.round(trackH * SCENE_RATIO));
  const petSize = Math.min(260, Math.max(72, Math.round(trackH * 0.28)));
  const itemSize = Math.round(petSize * 0.5);
  // O Soulmon para a um passo do item (distância em px, para não sobrepor em nenhuma largura); a câmera centra os dois.
  const gapPct = ((petSize + itemSize) / 2 / trackW) * 100 + 1;
  const offset = panOffsetPx(moved ? SCENE_FOUND_X - gapPct / 2 : SCENE_PLAYER_X, trackW, vp.w);
  const petX = moved ? SCENE_FOUND_X - gapPct : SCENE_PLAYER_X;
  const art = visita ? visita.arte : dreamSceneArt(seed, dream?.id);
  const itemArt = visita ? visita.item.arte : dream ? DREAM_ITEM_ART[dream.id] : undefined;
  const itemEmoji = visita?.item.icon ?? dream?.emoji ?? '✨';
  const title = visita?.titulo ?? tx('Um bom sonho', 'A good dream');
  const label = visita ? visita.item.nome : dream ? dreamItemName(dream, language === 'pt-BR') : tx('Algo brilhante', 'Something shiny'); // o OBJETO do sonho, não a cena
  const tr = reduced ? 'none' : `${WALK_MS}ms cubic-bezier(.45,.05,.25,1)`;
  const groundPx = Math.round((SCENE_GROUND_Y / 100) * trackH);

  return (
    <div data-dream-scene data-phase={phase} data-scene-art={art ? 'painted' : 'fallback'} role="dialog" aria-modal="true" aria-labelledby="dream-scene-title"
      style={{ position: 'fixed', inset: 0, zIndex: 210, overflow: 'hidden', backgroundColor: '#0b1620',
        ...(phase === 'exit' ? { animation: reduced ? `dream-fade-out ${REDUCED_FADE_MS}ms ease-out forwards` : `dream-fade-out ${FADE_MS}ms ease-out ${FLASH_MS}ms forwards` } : null) }}>
      <div data-scene-track style={{
        position: 'absolute', top: 0, left: 0, width: trackW, height: trackH, transform: `translateX(${offset}px)`, transition: reduced ? 'none' : `transform ${tr}`,
        ...(art ? { background: `#0b1620 url(${art}) center / cover no-repeat` } : null),
      }}>
        <div style={{ position: 'absolute', left: `${petX}%`, top: 0, width: 0, height: 0, transition: reduced ? 'none' : `left ${tr}` }}>
          <ScenePet facing="right" src={petSprite} xPct={0} size={petSize} trackH={trackH} label={tx('Seu Soulmon', 'Your Soulmon')} data-scene-pet="player" />
        </div>
        <div data-dream-item aria-label={label} style={{
          position: 'absolute', left: `${SCENE_FOUND_X}%`, top: groundPx - itemSize - Math.round(petSize * 0.03), width: itemSize, height: itemSize, transform: 'translateX(-50%)',
          ['--dream-item-px' as string]: `${itemSize}px`, lineHeight: `${itemSize}px`, textAlign: 'center', filter: 'drop-shadow(0 0 14px rgba(255,255,255,.7))', pointerEvents: 'none',
        }}>
          {itemArt
            ? <img data-dream-item-art src={itemArt} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' }} />
            : itemEmoji}
        </div>
      </div>

      {phase !== 'exit' && <button type="button" data-scene-close aria-label={tx('Fechar', 'Close')} onClick={onClaim}
        style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', right: 10, zIndex: 7, width: 44, height: 44, border: 0, borderRadius: 22, background: 'rgba(0,0,0,.45)', color: '#fff', lineHeight: '44px', cursor: 'pointer' }}>×</button>}
      <div data-scene-vignette style={vignette} />
      <h1 id="dream-scene-title" data-scene-title style={heading}>{title}</h1>
      {phase === 'found' && (
        // Em linha (cartão + botão): o dock baixo deixa o item no chão (80% da altura) visível acima dele, também em 360x640.
        <div data-scene-dock style={{ ...dock, flexDirection: 'row', alignItems: 'stretch' }}>
          <div data-scene-card="found" role="status" style={{ ...panel, flex: 1, minWidth: 0, justifyContent: 'center' }}>
            <p data-dream-label style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{label}</p>
            {isNew && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Nova na sua coleção de sonhos', 'New in your dream collection')}</p>}
            {honor > 0 && <p data-dream-honor className="sm2-num" style={{ ...sm2Hint, margin: 0 }}>{`+${honor} ${tx('de Honra', 'Honor')}`}</p>}
          </div>
          <button type="button" data-scene-next="found" autoFocus onClick={() => setPhase('reward')} style={{ ...sm2Button('primary'), flex: '0 0 auto', alignSelf: 'center', minWidth: 132 }}>{tx('Pegar', 'Take it')}</button>
        </div>
      )}
      {phase === 'reward' && (
        // Mesmo padrão do Treino vencido/Pesadelo: RitualDialog `cristal` + prêmio no slot MiniGlass (DreamDex) + linha RewardPreview (HonorIcon oficial).
        <div data-scene-reward style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
          <RitualDialog label={tx('Você ganhou', 'You got')} onClose={noop} zIndex={5} maxWidth={340} cristal={{ title: tx('Você ganhou', 'You got') }}>
            <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <MiniGlass size={96}>
                {itemArt
                  ? <img data-reward-art src={itemArt} alt="" width={72} height={72} draggable={false} style={{ display: 'block', imageRendering: 'pixelated' }} />
                  : <span aria-hidden="true" style={{ fontSize: 'var(--sm2-text-2xl)', lineHeight: 1 }}>{itemEmoji}</span>}
              </MiniGlass>
              <p data-reward-label style={{ ...sm2Text, margin: 0, fontWeight: 700, fontSize: 'var(--sm2-text-xl)' }}>{label}</p>
              {honor > 0 && <span data-reward-honor style={{ fontSize: 'var(--sm2-text-2xl)', fontWeight: 700 }}>
                <RewardPreview items={[{ kind: 'honor', amount: honor }]} mode="after" language={language} size={28} />
              </span>}
              {decor && <p data-dream-decor style={{ ...sm2Hint, margin: 0 }}>{language === 'pt-BR' ? `Com ela veio a decoração ${decor.namePt} — já está com você.` : `The ${decor.nameEn} decoration came with it — it is already yours.`}</p>}
              {visita && <p data-visita-fala style={{ ...sm2Hint, margin: 0 }}>{visita.fala}</p>}
              <button type="button" data-scene-next="reward" autoFocus onClick={() => setPhase('exit')} style={{ ...sm2Button('primary'), width: '100%' }}>OK</button>
              {(decor || visita) && onEquip && <button type="button" data-dream-equip onClick={() => { onEquip(); setPhase('exit'); }} style={{ ...sm2Button('outline'), width: '100%' }}>{tx('Equipar', 'Equip')}</button>}
            </div>
          </RitualDialog>
        </div>
      )}
      {phase === 'exit' && !reduced && (
        <div data-dream-flash style={{ position: 'absolute', inset: 0, zIndex: 6, backgroundColor: '#fff', pointerEvents: 'none', animation: `dream-flash ${FLASH_MS}ms ease-in forwards` }} />
      )}
    </div>
  );
}

export default DreamScene;
