import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { StrollFind } from './play/StrollFind';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { useGroundDrop } from '../hooks/usePetScale';
import { prefersReducedMotion } from '../utils/combatFx';
import { SCENE_FOUND_X, SCENE_GROUND_Y, SCENE_PLAYER_X, SCENE_RATIO, panOffsetPx, sceneArtOf, sceneFallbackCss } from '../utils/strollScene';
import { useTurnoDaArte } from '../utils/fundoHorario';
import { dexElementName } from './ElementDex';
import type { AdventureFind } from '../utils/adventure';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import { spriteUrlFacesLeft } from '../utils/sprites';
import { mirrorSprite } from '../utils/spritePose';

/**
 * A CENA DO PASSEIO em tela cheia (pedido do dono, 05/11/2026). Substitui a folha "Da aventura de ontem" quando houve Passeio:
 *
 *  1. o Soulmon do jogador no cenário da região, e um cartãozinho no topo com o que foi (missão, destino, achado);
 *  2. "Espera… tem alguma coisa ali." → o cenário DESLIZA para o lado;
 *  3. o Soulmon descoberto (um que o jogador ainda não tinha visto — `utils/strollDiscovery.ts`), centrado, e o aviso de descoberta;
 *  4. o OK volta (desliza de volta) para o Soulmon do jogador, de onde ele fecha e sai.
 *
 * Não paga nada e nasce MUDA (R-NOVA, `docs/SOM.md`): sem som novo. Movimento reduzido: sem deslize (corte seco), a pausa dos
 * avisos continua (espera o gesto). Sem descoberta (o Drive já tem tudo) a cena é só os passos 1 e o fechamento.
 * O panorama é a arte pedida em `docs/ASSETS-A-GERAR.md` §25; sem ela, o postal da região espelhado (`utils/strollScene.ts`).
 */
export interface StrollSceneProps {
  regionId: string;
  bgId: string | null;
  playerSprite?: string | null;
  adventure: Pick<AdventureFind, 'id' | 'emoji' | 'titlePt' | 'titleEn' | 'textPt' | 'textEn'>;
  adventureIsNew?: boolean;
  stroll: { missionTitle: string; destination: string } | null;
  /** O Soulmon que o jogador ainda não tinha visto (já escolhido por `strollDiscoveryOf`); `null` = não há mais nenhum por descobrir. */
  discovery: { key: string; name: string; element: string; sprite?: string } | null;
  /** O jogador confirmou a descoberta: quem chama grava a chave no Drive (`bestiary`). Chamado UMA vez. */
  onDiscover: (key: string) => void;
  /** Sair da cena (o último botão: "Começar o dia" ou "Continuar"). */
  onFinish: () => void;
  finishLabel: string;
  /** Depois de registrar o Soulmon avistado, o botão final leva para a Home (pedido do dono, 13/11/2026). Sem ele, cai em `onFinish`. */
  onGoHome?: () => void;
  language: Language;
}

/** O rodapé dos botões: UMA posição para todas as fases (REGISTRO §413). */
const dock: CSSProperties = {
  position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', zIndex: 4,
  maxWidth: 420, margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8,
};

type Phase = 'intro' | 'notice' | 'pan-out' | 'found' | 'pan-back' | 'back';

const PAN_MS = 1400;
const topCard: CSSProperties = {
  position: 'absolute', left: 16, right: 16, top: 'calc(env(safe-area-inset-top, 0px) + 16px)', zIndex: 3,
  maxWidth: 420, margin: '0 auto', boxSizing: 'border-box', padding: 12, display: 'flex', flexDirection: 'column', gap: 10,
  backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)',
};

/** Um Soulmon pisando na linha de chão do panorama: o pé VISÍVEL cai na linha (`useGroundDrop`), com a sombra de contato. */
/** `facing` = para onde ele anda/olha; a arte de perfil esquerdo é espelhada. Sem `facing`, a arte fica como nasceu. */
export function ScenePet({ src, xPct, size, trackH, label, facing, 'data-scene-pet': tag }: { src?: string | null; xPct: number; size: number; trackH: number; label: string; facing?: 'left' | 'right'; 'data-scene-pet': string }) {
  const drop = useGroundDrop(src ?? undefined, 1, size);
  if (!src) return null;
  const mirror = !!facing && mirrorSprite(facing === 'left', spriteUrlFacesLeft(src), false);
  const groundPx = Math.round((SCENE_GROUND_Y / 100) * trackH);
  return (
    <div data-scene-pet={tag} style={{ position: 'absolute', left: `${xPct}%`, top: groundPx - size, width: size, height: size, transform: 'translateX(-50%)', pointerEvents: 'none' }}>
      <span aria-hidden="true" className="sm2-pet-shadow"
        style={{ position: 'absolute', left: '50%', bottom: -Math.round(size * 0.05), transform: 'translateX(-50%)', width: Math.round(size * 0.6), height: Math.round(size * 0.12) }} />
      <img src={src} alt={label} draggable={false} style={{ position: 'relative', top: drop, width: size, height: size, objectFit: 'contain', imageRendering: 'pixelated', ...(mirror ? { transform: 'scaleX(-1)' } : null) }} />
    </div>
  );
}

export function StrollScene({ regionId, bgId, playerSprite, adventure, adventureIsNew, stroll, discovery, onDiscover, onFinish, finishLabel, onGoHome, language }: StrollSceneProps) {
  const isPt = language === 'pt-BR';
  const reduced = prefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('intro');
  const [vp, setVp] = useState({ w: 390, h: 844 });
  // Foco preso e fundo inerte; Esc não fecha (a cena não tem "Pular").
  const dialogRef = useDialogA11y<HTMLDivElement>(true, () => {}, { closeOnEscape: false });
  const discovered = useRef(false);
  useLayoutEffect(() => {
    const measure = () => setVp({ w: window.innerWidth || 390, h: window.innerHeight || 844 });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const trackH = vp.h;
  const trackW = Math.max(vp.w, Math.round(trackH * SCENE_RATIO));
  const petSize = Math.min(260, Math.max(120, Math.round(trackH * 0.28)));
  const anchor = phase === 'pan-out' || phase === 'found' ? SCENE_FOUND_X : SCENE_PLAYER_X;
  const offset = panOffsetPx(anchor, trackW, vp.w);

  // Os deslizes terminam sozinhos; com movimento reduzido o corte é imediato.
  useEffect(() => {
    if (phase !== 'pan-out' && phase !== 'pan-back') return undefined;
    const t = setTimeout(() => setPhase(phase === 'pan-out' ? 'found' : 'back'), reduced ? 0 : PAN_MS);
    return () => clearTimeout(t);
  }, [phase, reduced]);

  const art = sceneArtOf(regionId);
  const turno = useTurnoDaArte();
  const fallback = art ? undefined : sceneFallbackCss(bgId, turno);
  const trackStyle: CSSProperties = {
    position: 'absolute', top: 0, left: 0, width: trackW, height: trackH,
    transform: `translateX(${offset}px)`, transition: reduced ? 'none' : `transform ${PAN_MS}ms cubic-bezier(.45,.05,.25,1)`,
    backgroundColor: '#071413',
    ...(art ? { background: `#071413 url(${art}) center / cover no-repeat` } : null),
  };

  const goOnFromIntro = () => (discovery ? setPhase('notice') : onFinish());
  const confirmDiscovery = () => {
    if (discovery && !discovered.current) { discovered.current = true; onDiscover(discovery.key); }
    setPhase('pan-back');
  };
  const title = tx('Passeio', 'Stroll');

  return (
    <div ref={dialogRef} data-stroll-scene data-phase={phase} data-region={regionId} data-scene-art={art ? 'painted' : 'fallback'}
      role="dialog" aria-modal="true" aria-label={title}
      style={{ position: 'fixed', inset: 0, zIndex: 200, overflow: 'hidden', backgroundColor: '#071413' }}>
      <div data-scene-track style={trackStyle}>
        {fallback && (
          // Reserva: o postal da região, espelhado lado a lado — o espelho emenda sem costura.
          <>
            <div style={{ position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', background: `${fallback} center bottom / cover no-repeat` }} />
            <div style={{ position: 'absolute', left: '50%', top: 0, width: '50%', height: '100%', background: `${fallback} center bottom / cover no-repeat`, transform: 'scaleX(-1)' }} />
          </>
        )}
        <ScenePet facing="right" src={playerSprite} xPct={SCENE_PLAYER_X} size={petSize} trackH={trackH} label={tx('Seu Soulmon', 'Your Soulmon')} data-scene-pet="player" />
        {discovery && <ScenePet src={discovery.sprite} xPct={SCENE_FOUND_X} size={petSize} trackH={trackH} label={discovery.name} data-scene-pet="found" />}
      </div>

      {/* Texto no topo, BOTÕES SEMPRE EMBAIXO (REGISTRO §413): em toda fase o botão principal ocupa o mesmo lugar, no rodapé. Sem "Pular"
          (dono, 16/11/2026): a cena é curta e é onde o Soulmon avistado é registrado — nada de botão no topo nem solto no canto. */}
      {phase === 'intro' && (
        <div data-scene-card="intro" style={topCard}>
          <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{title}</p>
          <StrollFind adventure={adventure} isNew={adventureIsNew} stroll={stroll} language={language} />
        </div>
      )}

      {phase === 'notice' && (
        <div data-scene-card="notice" role="status" style={topCard}>
          <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{tx('Espera… tem alguma coisa ali.', 'Wait… there is something over there.')}</p>
        </div>
      )}

      {phase === 'found' && discovery && (
        <div data-scene-card="found" role="status" style={topCard}>
          <p style={{ ...sm2Hint, margin: 0 }}>{tx('Um novo Soulmon foi descoberto!', 'A new Soulmon was discovered!')}</p>
          <p data-scene-found-name style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{discovery.name}</p>
          <p style={{ ...sm2Hint, margin: 0 }}>
            {dexElementName(discovery.element, isPt) ?? discovery.element}{' · '}{tx('Entrou no Drive.', 'Added to the Drive.')}
          </p>
        </div>
      )}

      {(phase === 'intro' || phase === 'notice' || phase === 'found' || phase === 'back') && (
        <div data-scene-dock style={dock}>
          {phase === 'intro' && (
            <button type="button" data-scene-next="intro" autoFocus onClick={goOnFromIntro} style={{ ...sm2Button('primary'), width: '100%' }}>
              {discovery ? tx('Continuar', 'Continue') : finishLabel}
            </button>
          )}
          {phase === 'notice' && (
            <button type="button" data-scene-next="notice" autoFocus onClick={() => setPhase('pan-out')} style={{ ...sm2Button('primary'), width: '100%' }}>
              {tx('Olhar', 'Look')}
            </button>
          )}
          {phase === 'found' && discovery && (
            <button type="button" data-scene-next="found" autoFocus onClick={confirmDiscovery} style={{ ...sm2Button('primary'), width: '100%' }}>OK</button>
          )}
          {phase === 'back' && (
            <button type="button" data-scene-next="back" autoFocus onClick={onGoHome ?? onFinish} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Voltar para casa', 'Back home')}</button>
          )}
        </div>
      )}
    </div>
  );
}
