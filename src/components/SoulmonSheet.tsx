import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { ModalSheet, sm2Button } from './form/FormKit';
import { useSwipeNav } from '../hooks/useSwipeNav';
import { DriveNavArrows } from './DriveNavArrows';
import { elementIcon } from '../utils/elementIconArt';
import { dexElementName } from './ElementModal';
import { ENEMY_ROSTER, ENEMY_STAGES } from '../utils/enemyRoster';
import { rosterSpriteOf } from '../utils/novosSoulmon';
import { useGameStateOptional } from '../contexts/GameStateContext';
import { tx } from '../utils/i18n';

const SimulationFight = lazy(() => import('./SimulationFight').then(m => ({ default: m.SimulationFight })));

/** Ordem da aba Wild: por estágio (sort estável); a posição na lista é o número `#N`. */
export const WILD_ENTRIES = [...ENEMY_ROSTER].sort((a, b) => ENEMY_STAGES.indexOf(a.stage) - ENEMY_STAGES.indexOf(b.stage));

/** Chunk da luta que não carrega (offline): avisa o pop, que mostra o erro no próprio rodapé. */
class SimulationBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** O pop do Soulmon (aba Wild e grade do modal de elemento). `navKeys` = a lista que as setas percorrem. */
export function SoulmonSheet({ entryKey, navKeys, onNavigate, onClose, isPt, elementUnlocked, onElement }: {
  entryKey: string; navKeys: readonly string[]; onNavigate: (key: string) => void; onClose: () => void; isPt: boolean;
  /** Sem `onElement` a linha do elemento é só texto (evita pilha circular). */
  elementUnlocked?: ReadonlySet<string>; onElement?: (id: string) => void;
}) {
  const temJogo = !!useGameStateOptional();
  const [dir, setDir] = useState<'next' | 'prev' | null>(null);
  const [sim, setSim] = useState<number | null>(null); // semente da luta simulada
  const [falhou, setFalhou] = useState(false);
  const pos = navKeys.indexOf(entryKey);
  const hasPrev = pos > 0, hasNext = pos >= 0 && pos < navKeys.length - 1;
  const go = (d: 1 | -1) => { const k = navKeys[pos + d]; if (k === undefined) return; setDir(d === 1 ? 'next' : 'prev'); onNavigate(k); };
  const swipe = useSwipeNav({ onPrev: () => go(-1), onNext: () => go(1), hasPrev, hasNext });
  const entry = WILD_ENTRIES.find(e => e.key === entryKey);
  if (!entry) return null;
  const icon = elementIcon(entry.element);
  const elemento = (
    <>
      {icon && <img src={icon} alt="" aria-hidden="true" width={24} height={24} draggable={false} style={{ width: 24, height: 24, imageRendering: 'pixelated' }} />}
      <span>{tx('Elemento', 'Element')}: {dexElementName(entry.element, isPt)}</span>
    </>
  );
  return (
    <>
      {/* Testar fecha o pop: ele some enquanto a luta roda e, ao encerrar, não volta. Se a luta não carregar, reabre com o erro. */}
      <ModalSheet open={sim === null} sobreTelas placement="center" title={entry.name} onClose={onClose} language={isPt ? 'pt-BR' : 'en-US'} maxWidth={320}
        footer={temJogo ? (
          <>
            {falhou && <p role="alert" className="sm2-lib-s" style={{ margin: '0 0 8px', textAlign: 'center' }}>{tx('Não deu para abrir a simulação.', "The simulation couldn't open.")}</p>}
            <button type="button" data-soulmon-try onClick={() => { setFalhou(false); setSim(Math.floor(Math.random() * 0x7fffffff)); }}
              style={{ ...sm2Button('primary', false, 'md'), width: '100%', minHeight: 48 }}>
              {tx('Testar', 'Try')}
            </button>
          </>
        ) : undefined}>
        <div key={entry.key} className="sm2-drive-nav-conteudo" data-anim={dir ? '' : undefined} data-dir={dir ?? undefined} {...(pos >= 0 ? swipe : null)} data-bestiary-detail={entry.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          {rosterSpriteOf(entry) && (
            <img src={rosterSpriteOf(entry)} alt="" aria-hidden="true" draggable={false} width={160} height={160}
              style={{ width: 160, height: 160, imageRendering: 'pixelated', objectFit: 'contain' }} />
          )}
          <p className="sm2-lib-s" data-bestiary-element={entry.element} style={{ margin: 0, color: 'var(--sm2-ink)' }}>
            {onElement && elementUnlocked?.has(entry.element) ? (
              <button type="button" data-bestiary-element-open={entry.element} onClick={() => onElement(entry.element)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, padding: 0, background: 'none', border: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}>{elemento}</button>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>{elemento}</span>
            )}
          </p>
        </div>
        {pos >= 0 && <DriveNavArrows isPt={isPt} hasPrev={hasPrev} hasNext={hasNext} onPrev={() => go(-1)} onNext={() => go(1)} />}
      </ModalSheet>
      {sim !== null && (
        <SimulationBoundary onError={() => { setSim(null); setFalhou(true); }}>
          <Suspense fallback={null}>
            <SimulationFight entry={entry} seed={sim} isPt={isPt} onEnd={onClose} />
          </Suspense>
        </SimulationBoundary>
      )}
    </>
  );
}
