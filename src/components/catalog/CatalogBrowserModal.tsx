import { useMemo, useState } from 'react';
import { Icon } from '../ui/Icon';
import { categoryIconArt } from '../../assets/soulmon/icons/categories';
import { PixelIcon } from '../ui/PixelIcon';
import { ACTIVITY_ICON_ART } from '../../assets/soulmon/icones-ui/interacao';
import { ModalSheet, Segment, sm2Button, sm2Hint, sm2Text, Field } from '../form/FormKit';
import { AttributePointsRow } from '../ui/AttributePointsRow';
import { CATEGORY_ATTRIBUTES, type ActivityCategory } from '../../types/attributes';
import { categoryLabel } from '../../types/category-icons';
import { CatalogMindNotice } from './CatalogMindNotice';
import { ACTIVITY_CATALOG } from '../../data/activityCatalog';
import { LIFE_AREA_LABEL, LIFE_AREAS, type CatalogItem, type LifeArea } from '../../types/activityCatalog';
import { catalogHabitCapNotice } from '../../utils/catalogChoice';
import { UnlockNudge } from '../UnlockNudge';
import { tx } from '../../utils/i18n';

/**
 * F4 do `docs/PLANO-CATALOGO-ATIVIDADES.md` — o `CreateModal` "vira
 * Catálogo": abas por área, busca, cartão com "por que funciona", e
 * "Algo que não está aqui?" para quem quer criar do zero (legado).
 *
 * Decisão do dono (28/09/2026): o "criar do zero" continua existindo, mas
 * ESCONDIDO atrás desse botão — nunca é a primeira coisa que a pessoa vê.
 *
 * Este componente é ADITIVO: não altera `CreateModal.tsx` (o fluxo legado,
 * que continua servindo o botão "Algo que não está aqui?" sem nenhuma
 * mudança de comportamento) — reduz o risco de regressão no formulário que
 * já está em produção.
 */
interface CatalogBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: 'pt-BR' | 'en-US';
  /** Item escolhido no nível 1 (o navegador só oferece o nível inicial; subir
   *  de nível é convite de `EvolveTaskModal`/`catalogLevel.ts`, depois). */
  onAdd: (item: CatalogItem) => void;
  /** "Algo que não está aqui?" — abre o fluxo legado de criar do zero. */
  onCreateFromScratch: () => void;
  /** Atividades que a pessoa já tem: o item do catálogo que já está na lista não se adiciona de novo. */
  existingActivities?: ReadonlyArray<{ catalogId?: string | null }>;
  /** §376: quantos hábitos de todo dia já ocupam a cota (`contaCotaDeHabitos`) e o teto (`activityCapFor`). Com a cota
   *  cheia o item do catálogo (sempre hábito de todo dia) não cabe: o "Adicionar" fica desligado e o aviso explica. */
  habitsCount?: number;
  habitsCap?: number;
  /** O teto que morde é o do modo grátis (mesma regra do `CreateModal`). */
  capIsDemoBoundary?: boolean;
  /** §385: conta grátis no limite — o mesmo `UnlockNudge` (motivo `task-limit`) do `CreateModal`. Nunca abre sozinho. */
  onUnlock?: () => void;
}

/** A lupa (e o X que a fecha): ícone pelado num alvo de 44. */
const lupa = {
  flex: '0 0 44px', width: 44, height: 44,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'none', border: 'none', padding: 0, cursor: 'pointer',
  color: 'var(--sm2-ink)',
} as const;

/** Categoria dominante de uma área do catálogo: a que tem MAIS itens na área
 *  (empate: a que aparece primeiro no catálogo). Os pontos da área são os da
 *  regra real, `CATEGORY_ATTRIBUTES[categoria dominante]`. */
export function dominantCategoryOfArea(area: LifeArea): ActivityCategory | null {
  const count = new Map<ActivityCategory, number>();
  for (const i of ACTIVITY_CATALOG) if (i.area === area) count.set(i.category, (count.get(i.category) ?? 0) + 1);
  let best: ActivityCategory | null = null;
  for (const [c, n] of count) if (best === null || n > count.get(best)!) best = c;
  return best;
}

export function CatalogBrowserModal({ isOpen, onClose, language = 'en-US', onAdd, onCreateFromScratch, existingActivities, habitsCount = 0, habitsCap, capIsDemoBoundary = false, onUnlock }: CatalogBrowserModalProps) {
  const isPt = language === 'pt-BR';
  const jaTem = new Set((existingActivities ?? []).map(a => a?.catalogId).filter((x): x is string => typeof x === 'string' && !!x));
  const avisoTeto = catalogHabitCapNotice(habitsCount, habitsCap, isPt, capIsDemoBoundary);
  const [area, setArea] = useState<LifeArea | 'todas'>('todas');
  const [query, setQuery] = useState('');
  const [pendingMindItem, setPendingMindItem] = useState<CatalogItem | null>(null);
  /* D4 (navegação do dono, 01/10/2026): a busca é uma LUPA no canto, que
     expande no campo ao toque. Fechar a lupa limpa o filtro — busca invisível
     filtrando a lista seria um estado escondido. */
  const [buscaAberta, setBuscaAberta] = useState(false);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACTIVITY_CATALOG.filter((item) => {
      if (area !== 'todas' && item.area !== area) return false;
      if (!q) return true;
      const name = (isPt ? item.name.pt : item.name.en).toLowerCase();
      return name.includes(q);
    });
  }, [area, query, isPt]);

  const requestAdd = (item: CatalogItem) => {
    if (avisoTeto) return;
    if (item.optInOnly) { setPendingMindItem(item); return; }
    onAdd(item);
  };

  return (
    <ModalSheet open={isOpen} onClose={onClose} onBack={pendingMindItem ? () => setPendingMindItem(null) : undefined} placement="center" titulo="inline" maxWidth={420} moldura="dono" fundoVazio language={language} title={tx('Catálogo de atividades', 'Activity catalog')}>
      <div className="sm2-nova-corpo">
      {pendingMindItem ? (
        <CatalogMindNotice
          item={pendingMindItem}
          language={language}
          showBack={false}
          onCancel={() => setPendingMindItem(null)}
          onConfirm={() => { onAdd(pendingMindItem); setPendingMindItem(null); }}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
          {/* D4: filtros e a lupa na MESMA faixa. A faixa de áreas rola na
              horizontal SEM barra visível (`.sm2-scroll-x-quiet`). */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {buscaAberta ? (
              <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Field
                  autoFocus
                  placeholder={tx('Buscar…', 'Search…')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={tx('Buscar no catálogo', 'Search the catalog')}
                  style={{ flex: 1, minWidth: 0 }}
                />
                <button
                  type="button"
                  onClick={() => { setQuery(''); setBuscaAberta(false); }}
                  aria-label={tx('Fechar busca', 'Close search')}
                  style={lupa}
                >
                  <Icon name="close" size={24} />
                </button>
              </div>
            ) : (
              <>
                <div
                  role="radiogroup"
                  aria-label={tx('Área', 'Area')}
                  className="sm2-scroll-x-quiet sm2-catalogo-areas"
                  style={{ flex: 1, minWidth: 0, display: 'flex', gap: 6, overflowX: 'auto' }}
                >
                  <Segment selected={area === 'todas'} onSelect={() => setArea('todas')} label={tx('Todas', 'All')} />
                  {LIFE_AREAS.map((a) => (
                    <Segment
                      key={a}
                      selected={area === a}
                      onSelect={() => setArea(a)}
                      label={<>{categoryIconArt(a) && <img data-cat-icon={a} src={categoryIconArt(a)} alt="" aria-hidden="true" width={24} height={24} draggable={false} style={{ flexShrink: 0, objectFit: 'contain' }} />}{isPt ? LIFE_AREA_LABEL[a].pt : LIFE_AREA_LABEL[a].en}</>}
                      ariaLabel={isPt ? LIFE_AREA_LABEL[a].pt : LIFE_AREA_LABEL[a].en}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setBuscaAberta(true)}
                  aria-label={tx('Buscar no catálogo', 'Search the catalog')}
                  aria-expanded={false}
                  data-catalog-search
                  style={lupa}
                >
                  <Icon name="search" size={24} />
                </button>
              </>
            )}
          </div>

          {area !== 'todas' && (() => {
            const dom = dominantCategoryOfArea(area);
            if (!dom) return null;
            return (
              <div data-testid="area-points">
                <AttributePointsRow attributes={CATEGORY_ATTRIBUTES[dom]} isPt={isPt} />
                <p style={{ ...sm2Hint, margin: '2px 0 0' }}>
                  {isPt ? `Por atividade, conforme a categoria mais comum da área: ${categoryLabel(dom, true)}.` : `Per activity, based on the most common category in this area: ${categoryLabel(dom, false)}.`}
                </p>
              </div>
            );
          })()}

          {/* §385: o aviso do teto fica FIXO no topo ao rolar a lista (sticky no corpo rolável da folha). */}
          {avisoTeto && (
            <div data-catalog-cap-sticky style={{ position: 'sticky', top: 0, zIndex: 1, background: 'var(--sm2-surface)', padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p role="status" data-catalog-cap style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{avisoTeto}</p>
              {capIsDemoBoundary && onUnlock && <UnlockNudge language={language} reason="task-limit" onOpen={onUnlock} />}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map((item) => (
              <div key={item.id} className="sm2-conta-card" style={{ padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  {/* D5: sem emoji como ícone. 04/10/2026 (decisão do dono): o ícone de
                      atividade em pixel (`ACTIVITY_ICON_ART`), quando a atividade tem um. */}
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    {ACTIVITY_ICON_ART[item.id] && <PixelIcon src={ACTIVITY_ICON_ART[item.id]} size={32} style={{ flex: 'none' }} />}
                    <span style={{ ...sm2Text, fontWeight: 600 }}>
                      {isPt ? item.name.pt : item.name.en}
                    </span>
                  </span>
                  {/* Alvo de toque ≥ 44 (QA R7): o `sm` do kit já dá 44 de altura. */}
                  <button type="button" disabled={jaTem.has(item.id) || !!avisoTeto} onClick={() => requestAdd(item)} style={{ ...sm2Button('primary', jaTem.has(item.id) || !!avisoTeto, 'sm'), padding: '0 12px' }}>
                    {jaTem.has(item.id) ? tx('Adicionado', 'Added') : avisoTeto ? tx('Limite', 'Limit') : tx('Adicionar', 'Add')}
                  </button>
                </div>
                <p style={{ ...sm2Hint, margin: '4px 0 0' }}>{isPt ? item.why.pt : item.why.en}</p>
              </div>
            ))}
            {items.length === 0 && (
              <p style={sm2Text}>{tx('Nada encontrado.', 'Nothing found.')}</p>
            )}
          </div>

          <button type="button" onClick={onCreateFromScratch} style={{ ...sm2Button('outline'), width: '100%' }}>
            <Icon name="add" size={20} fill={0} tone="inherit" />
            {tx('Criar o meu próprio hábito', 'Create my own habit')}
          </button>
        </div>
      )}
      </div>
    </ModalSheet>
  );
}
