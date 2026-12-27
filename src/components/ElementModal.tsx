import { useState } from 'react';
import { useSwipeNav } from '../hooks/useSwipeNav';
import { DriveNavArrows } from './DriveNavArrows';
import { sm2Button } from './form/FormKit';
import { ModalSheet } from './form/FormKit';
import { PEDRA_RUNAS_URL } from '../assets/soulmon/ui/moldura/fundos';
import { elementIcon } from '../utils/elementIconArt';
import { elementLabel } from '../utils/arena';
import { elementoNomeDe } from '../utils/soulProfile/ficha/elementoNome';
import { BASE_ELEMENT_IDS, elementComponents } from '../utils/elementDex';
import { curatedComponents, curatedElementName, isCuratedElement } from '../utils/elementosCurados';
import { elementMatchups } from '../utils/elementDexMatchups';
import { textoDoElementoBase } from '../utils/elementoTextos.data';
import { useBackLayer } from '../utils/backStack';
import { useMolduraAtiva } from '../contexts/UiSkinContext';
import { tx } from '../utils/i18n';
import { SoulmonSheet, WILD_ENTRIES } from './SoulmonSheet';
import { rosterSpriteOf } from '../utils/novosSoulmon';
import { wildFoeLabel } from '../utils/wildFoeLabel';

/**
 * MODAL DO ELEMENTO (P5/24.5 e 24.6): a ficha de um elemento destrancado, extraída do `ElementDex` para ser a MESMA em todo lugar
 * (grade da aba Elementos e ícone do elemento na criatura). Cada componente da Composição destrancado é um botão que abre a ficha
 * daquele elemento; o que ainda está trancado segue "?" sem revelar nada. Pilha de navegação: "Voltar" volta UM elemento (e o
 * voltar do sistema também, via `useBackLayer`); o X (e Esc/fundo) fecha tudo.
 */
const BASE_SET: ReadonlySet<string> = new Set(BASE_ELEMENT_IDS);
export const dexElementName = (id: string, isPt: boolean): string =>
  BASE_SET.has(id) ? elementLabel(id, isPt) : isCuratedElement(id) ? curatedElementName(id, isPt) : (isPt ? elementoNomeDe(id).pt : elementoNomeDe(id).en);

function ElementRef({ id, open, isPt, onOpen }: { id: string; open: boolean; isPt: boolean; onOpen?: (id: string) => void }) {
  const icon = open ? elementIcon(id) : undefined;
  return (
    <li data-dex-ref={open ? id : undefined} data-open={open ? '1' : '0'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 32 }}>
      {open ? (() => {
        const inner = (
          <>
            {icon && <img src={icon} alt="" aria-hidden="true" width={24} height={24} draggable={false} style={{ width: 24, height: 24, imageRendering: 'pixelated' }} />}
            <span className="sm2-lib-s" style={{ color: 'var(--sm2-ink)' }}>{dexElementName(id, isPt)}</span>
          </>
        );
        return onOpen
          ? <button type="button" data-dex-ref-open={id} onClick={() => onOpen(id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 32, padding: 0, background: 'none', border: 0, cursor: 'pointer', color: 'inherit' }}>{inner}</button>
          : inner;
      })() : (
        <span className="sm2-lib-s sm-dex-lock sm-dex-lock--sm" aria-label={tx('Elemento ainda trancado', 'Element still locked')}>?</span>
      )}
    </li>
  );
}

function RefList({ title, ids, unlocked, isPt, onOpen }: { title: string; ids: readonly string[]; unlocked: ReadonlySet<string>; isPt: boolean; onOpen?: (id: string) => void }) {
  return (
    <div>
      <p className="sm2-lib-s" style={{ margin: '0 0 4px' }}>{title}</p>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {ids.map(id => <ElementRef key={id} id={id} open={unlocked.has(id)} isPt={isPt} onOpen={onOpen} />)}
      </ul>
    </div>
  );
}

/** `navIds` (opcional): a lista abrível, na ordem de exibição; liga swipe e setas anterior/próximo (sem fechar). `onNavigate` avisa o item atual. */
export function ElementModal({ id, unlocked, isPt, onClose, navIds, onNavigate, sobreTelas, vistos }: { id: string; unlocked: ReadonlySet<string>; isPt: boolean; onClose: () => void; navIds?: readonly string[]; onNavigate?: (id: string) => void; /** Aberta de outra folha (Perfil, formas): vai para o <body> e o voltar do sistema fecha a ficha, não a tela de baixo. */ sobreTelas?: boolean; /** Só no Drive: chaves do bestiário já vistas. Liga a grade "Soulmon deste elemento". */ vistos?: readonly string[] }) {
  const peleComMoldura = useMolduraAtiva();
  const [stack, setStack] = useState<string[]>([id]);
  const [dir, setDir] = useState<'next' | 'prev' | null>(null);
  const openId = stack[stack.length - 1];
  const canBack = stack.length > 1;
  const back = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : s));
  useBackLayer(canBack, back);
  const pos = navIds && !canBack ? navIds.indexOf(openId) : -1;
  const hasPrev = pos > 0, hasNext = pos >= 0 && !!navIds && pos < navIds.length - 1;
  const go = (d: 1 | -1) => { if (!navIds) return; const next = navIds[pos + d]; if (next === undefined) return; setDir(d === 1 ? 'next' : 'prev'); setStack([next]); onNavigate?.(next); };
  const swipe = useSwipeNav({ onPrev: () => go(-1), onNext: () => go(1), hasPrev, hasNext });
  const comps = elementComponents(openId) ?? curatedComponents(openId);
  // Curado: a vantagem é a do 1º componente (o dominante, que dá os golpes); neutro não tem anel (listas vazias).
  const m = openId === 'neutro' ? { strong: [], weak: [] } : elementMatchups(curatedComponents(openId)?.[0] ?? openId);
  const texto = textoDoElementoBase(openId, isPt);
  const [soulmon, setSoulmon] = useState<string | null>(null);
  const [ultimo, setUltimo] = useState<string | null>(null);
  // Só os já vistos (decisão do dono, 22/12/2026); `n` = o mesmo número da aba Wild.
  const daqui = vistos ? WILD_ENTRIES.map((e, i) => ({ e, n: i + 1 })).filter(({ e }) => e.element === openId && vistos.includes(e.key)) : [];
  const abrir = (k: string) => { setSoulmon(k); setUltimo(k); };
  return (
    <>
    <ModalSheet open sobreTelas={sobreTelas} placement="center" title={dexElementName(openId, isPt)} onClose={onClose} language={isPt ? 'pt-BR' : 'en-US'} maxWidth={320} fundo={peleComMoldura ? PEDRA_RUNAS_URL || undefined : undefined}>
      <div key={openId} className="sm2-drive-nav-conteudo" data-anim={dir ? '' : undefined} data-dir={dir ?? undefined} {...(pos >= 0 ? swipe : null)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }} data-element-detail={openId}>
        {elementIcon(openId) && <img src={elementIcon(openId)} alt="" aria-hidden="true" width={96} height={96} draggable={false} style={{ width: 96, height: 96, imageRendering: 'pixelated' }} />}
        <div style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {BASE_SET.has(openId) && <p className="sm2-lib-s" data-element-base style={{ margin: 0, alignSelf: 'center', color: 'var(--sm2-muted)' }}>{tx('Elemento base', 'Base element')}</p>}
          {texto && <p className="sm2-lib-s" data-element-text style={{ margin: 0 }}>{texto}</p>}
          {comps && <RefList title={tx('Composição', 'Composition')} ids={comps} unlocked={unlocked} isPt={isPt} onOpen={next => setStack(s => [...s, next])} />}
          <RefList title={tx('Forte contra', 'Strong against')} ids={m.strong} unlocked={unlocked} isPt={isPt} />
          <RefList title={tx('Fraco contra', 'Weak against')} ids={m.weak} unlocked={unlocked} isPt={isPt} />
          {vistos && (
            <div data-element-soulmon>
              <p className="sm2-lib-s" style={{ margin: '0 0 4px' }}>{tx('Soulmon deste elemento', 'Soulmon of this element')}</p>
              {daqui.length === 0 ? (
                <p className="sm2-lib-s" data-element-soulmon-empty style={{ margin: 0, textAlign: 'center' }}>{tx('Você ainda não encontrou Soulmon deste elemento.', "You haven't met any Soulmon of this element yet.")}</p>
              ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(44px, 1fr))', gap: 4 }}>
                  {daqui.map(({ e, n }) => (
                    <li key={e.key} style={{ display: 'flex', justifyContent: 'center' }}>
                      <button type="button" data-element-soulmon-open={e.key} data-last={ultimo === e.key ? '1' : undefined} aria-label={`${e.name} (${wildFoeLabel(e.stage, isPt)} #${n})`} onClick={() => abrir(e.key)}
                        style={{ width: '100%', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, background: 'none', border: 0, cursor: 'pointer' }}>
                        <img src={rosterSpriteOf(e)} alt="" aria-hidden="true" loading="lazy" draggable={false} width={40} height={40} style={{ width: 40, height: 40, imageRendering: 'pixelated', objectFit: 'contain' }} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {canBack && (
            <button type="button" data-element-back onClick={back} style={{ ...sm2Button('outline', false, 'md'), alignSelf: 'flex-start', minHeight: 44 }}>
              {tx('Voltar', 'Back')}
            </button>
          )}
        </div>
      </div>
      {pos >= 0 && <DriveNavArrows isPt={isPt} hasPrev={hasPrev} hasNext={hasNext} onPrev={() => go(-1)} onNext={() => go(1)} />}
    </ModalSheet>
    {soulmon && <SoulmonSheet entryKey={soulmon} navKeys={daqui.map(({ e }) => e.key)} onNavigate={abrir} onClose={() => setSoulmon(null)} isPt={isPt} />}
    </>
  );
}
