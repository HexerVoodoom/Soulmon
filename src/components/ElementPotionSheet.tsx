import { useMemo, useState, type ReactNode } from 'react';
import { ForgeResultModal } from './ForgeResultModal';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { potionArt } from '../utils/potionArt';
import { essenceName } from '../utils/essences';
import { ElementBaseSlots, ElementIcon as Icon, elName, emptySlots } from './ElementBaseSlots';
import { ingredienteRelevante, ordenarPorRelevancia } from '../utils/hexsmith';
import { FLASK_KEY, FLASK_PRICE } from '../utils/potionCosts';
import { FlaskBuyButton } from './FlaskBuyButton';
import { ITEM_ART } from '../utils/itemArt';
import { elementComposition, isPotionUnlocked, canAffordPotion, needsFlask, potionCost, potionIngredients, potionKey, potionListFor, selectedBases, type PotionRecipe } from '../utils/elementPotion';
import type { Language } from '../utils/i18n';
import { Icon as UiIcon } from './ui/Icon';
import { ELEMENTO_NEUTRO_ID } from '../utils/elementoNeutro';
import { favoritesFirst, readPotionFavorites, toggleFavorite, writePotionFavorites } from '../utils/potionFavorites';
import { NEUTRO_POTION_COSTS, neutroProgresso } from '../utils/neutroPotion';
import { tx } from '../utils/i18n';
import { Acordeao, useAcordeaoFechados } from './DriveAcordeao';
import { ELEMENTO_CATEGORIAS, ELEMENTO_CATEGORIA_ROTULO, elementoCategoria } from '../utils/elementoCategoria';

/**
 * POÇÃO DE ELEMENTO (Laboratório > Vesca, 30/10/2026; lista completa 12/11/2026). Mostra TODAS as poções, cada uma com o ícone e, por
 * ingrediente, quanto o jogador TEM de quanto PRECISA. Filtro: três espaços de elemento base (E) + status (todas, posso criar, essências
 * suficientes, base, composta). As que já dá para criar vêm primeiro, destacadas, com "Criar" ativo → confirmação com o custo → `onCraft`.
 * Regras e custos: `utils/elementPotion.ts` (nada de literal aqui).
 */
export interface ElementPotionSheetProps {
  open: boolean;
  language: Language;
  essences: Record<string, number> | undefined;
  /** Inventário (`foodInventory`): o composto consome 1 poção de cada base. */
  inventory?: Record<string, number>;
  /** Compra 1 frasco de alma (o servidor cobra); sem ela o botão não aparece. */
  onBuyFlask?: () => Promise<unknown>;
  /** Frascos de graça a receber (`FlaskRewards`), logo abaixo da contagem. */
  recompensa?: ReactNode;
  onBack: () => void;
  /** Devolve `false` quando a criação foi recusada (saldo/bloqueio): aí o modal de resultado NÃO abre. */
  onCraft: (elementId: string) => void | boolean;
  /** Elementos desbloqueados na Biblioteca (`defeatedElements`). Bloqueado = "???" e não se cria. */
  unlocked?: readonly string[];
  /** `true`: monta o conteúdo direto na folha do prédio (sem `ModalSheet` próprio) — o Centro de Evolução abre a poção no MESMO modal. */
  inline?: boolean;
}

const PAGE = 30;
/** Categorias do Drive na ordem de sempre: Base, compostos e o Especial por último (dono, 08/12/2026). */
const ORDEM_SECOES = ELEMENTO_CATEGORIAS;

export function ElementPotionSheet({ open, language, essences, inventory, onBuyFlask, recompensa, onBack, onCraft, unlocked, inline = false }: ElementPotionSheetProps) {
  const isPt = language === 'pt-BR';
  const [slots, setSlots] = useState<(string | null)[]>(emptySlots);
  const [shown, setShown] = useState(PAGE);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  /** Poção recém-criada (base ou composta) para o modal de resultado: um por confirmação. */
  const [result, setResult] = useState<string | null>(null);

  const flasks = inventory?.[FLASK_KEY] ?? 0;
  const [favs, setFavs] = useState<Set<string>>(readPotionFavorites);
  const toggleFav = (id: string) => setFavs(f => { const n = toggleFavorite(f, id); writePotionFavorites(n); return n; });

  // O Neutro é uma poção como as outras: entra por último (e some quando há base escolhida no filtro, pois não contém nenhuma).
  const list = useMemo(() => {
    const l = potionListFor(essences, inventory, slots, unlocked);
    if (selectedBases(slots).length > 0) return favoritesFirst(l, favs);
    const n = neutroProgresso(essences, inventory);
    return favoritesFirst([...l, { id: ELEMENTO_NEUTRO_ID, essences: [], potions: [], enoughEssences: n.completo, canCraft: n.completo }], favs);
  }, [essences, inventory, slots, unlocked, favs]);
  // Chave compartilhada com Bestiário/Dex (DRIVE_ACORDEAO_FECHADOS): os ids `pocao-*` são próprios, mas o storage é um só.
  const { fechados, alternar } = useAcordeaoFechados();
  const setSlot = (i: number, id: string | null) => { setSlots(s => s.map((v, j) => (j === i ? id : v))); setShown(PAGE); setDone(null); };
  const back = () => { if (sel) setSel(null); else onBack(); };

  const ehNeutro = sel === ELEMENTO_NEUTRO_ID;
  const costRows = sel && !ehNeutro ? potionCost(sel) : [];
  const potionRows = sel ? potionIngredients(sel) : [];
  const t = {
    title: tx('Criar poção', 'Create potion'),
    back: tx('Voltar', 'Back'),
    none: tx('Nenhuma poção com esse filtro.', 'No potion matches this filter.'),
    create: tx('Criar', 'Create'),
    more: tx('Mostrar mais', 'Show more'),
    confirmQ: tx('Gastar estas essências?', 'Spend these essences?'),
    confirmBtn: tx('Confirmar', 'Confirm'),
    made: tx('Poção criada! Está em Arquivos.', 'Potion created! It is in Files.'),
    flask: tx('Frasco de Alma', 'Soul Flask'),
    noFlask: tx('Falta 1 Frasco de Alma', 'Missing 1 Soul Flask'),
    locked: tx('Elemento ainda não desbloqueado no Drive', 'Element not yet unlocked in the Drive'),
    lockedHint: tx('Desbloqueie no Drive', 'Unlock in the Drive'),
    note: tx('Básica: 100 essências da própria + 1 Frasco de Alma. Composta: 1 poção de cada base + 50 essências dela, sem frasco. Especial: 1 poção de cada base + 50 essências neutras.', 'Basic: 100 of its own essence + 1 Soul Flask. Compound: 1 potion of each base + 50 of its essence, no flask. Special: 1 potion of each base + 50 Neutral essence.'),
    secTitulo: (c: (typeof ELEMENTO_CATEGORIAS)[number]) => ELEMENTO_CATEGORIA_ROTULO[c][isPt ? 'pt' : 'en'],
    resultTitle: tx('Poção criada', 'Potion created'),
    resultEffect: tx('Use a poção em Arquivos: o Soulmon ganha na hora uma forma alternativa com este elemento.', 'Use the potion in Files: your Soulmon gets an alternative form with this element right away.'),
    close: tx('Fechar', 'Close'),
    favOn: (n: string) => (isPt ? `Tirar ${n} dos favoritos` : `Remove ${n} from favorites`),
    favOff: (n: string) => (isPt ? `Favoritar ${n}` : `Favorite ${n}`),
    potionOf: (id: string) => tx('Poção de ', '') + elName(id, isPt) + tx('', ' potion'),
  };
  const art = (id: string, big: boolean) => (potionArt(id)
    ? <img src={potionArt(id)} alt="" aria-hidden="true" width={big ? 40 : 24} height={big ? 40 : 24} draggable={false} data-potion-art={id} style={{ width: big ? 40 : 24, height: big ? 40 : 24, objectFit: 'contain' }} />
    : (big ? <Icon id={id} size={32} /> : <Icon id={id} size={24} />));
  const confirmDisabled = !sel || !canAffordPotion(essences, sel, inventory);

  /** Elementos relevantes ao que se está criando: ele mesmo e as bases que o compõem. */
  const relevantes = (id: string): ReadonlySet<string> => new Set([id, ...(elementComposition(id) ?? [])]);
  const row = (r: PotionRecipe) => {
    if (!isPotionUnlocked(r.id, unlocked)) {
      return (
        <li key={r.id} data-element-locked aria-label={t.locked} style={{ minHeight: 44, display: 'flex', alignItems: 'center', gap: 10, ...sm2Text, color: 'var(--sm2-muted)' }}>
          <span aria-hidden="true" style={{ width: 24, textAlign: 'center' }}>?</span><span aria-hidden="true">???</span>
          <span style={{ ...sm2Hint, marginLeft: 'auto' }}>{t.lockedHint}</span>
        </li>
      );
    }
    return (
      <li key={r.id} data-potion-item={r.id} data-can-craft={r.canCraft ? 'true' : 'false'} className="sm2-pocao-item">
        <div className="sm2-pocao-head">
          {art(r.id, true)}
          <strong style={{ ...sm2Text, flex: 1, minWidth: 0 }}>{t.potionOf(r.id)}</strong>
          {(() => { const on = favs.has(r.id); return (
            <button type="button" data-potion-fav={r.id} className="sm2-pocao-fav" aria-pressed={on} aria-label={(on ? t.favOn : t.favOff)(t.potionOf(r.id))} onClick={() => toggleFav(r.id)}>
              <UiIcon name="star" size={22} fill={on ? 1 : 0} tone={on ? 'gold' : 'inherit'} />
            </button>
          ); })()}
          <button type="button" data-potion-create={r.id} style={sm2Button('primary', !r.canCraft, 'sm')} disabled={!r.canCraft} onClick={() => { setSel(r.id); setDone(null); }}>{t.create}</button>
        </div>
        <ul className="sm2-pocao-ing">
          {r.id === ELEMENTO_NEUTRO_ID && (() => { const n = neutroProgresso(essences, inventory); return (
            <>
              <li data-ing-neutro-bases data-ok={n.basesFeitas === n.basesTotal ? 'true' : 'false'}><span style={{ flex: 1 }}>{tx('1 poção de cada elemento base', '1 potion of each base element')}</span><span className="sm2-num">{n.basesFeitas}/{n.basesTotal}</span></li>
              <li data-ing-neutro-essence data-ok={n.neutro >= n.neutroNeed ? 'true' : 'false'}><Icon id={ELEMENTO_NEUTRO_ID} size={24} /><span style={{ flex: 1 }}>{essenceName(ELEMENTO_NEUTRO_ID, isPt)}</span><span className="sm2-num">{Math.min(n.neutro, n.neutroNeed)}/{n.neutroNeed}</span></li>
            </>
          ); })()}
          {ordenarPorRelevancia(r.potions, p => ingredienteRelevante({ tipo: 'pocao', elemento: p.id }, relevantes(r.id))).map(p => (
            <li key={`p-${p.id}`} data-ing-potion={p.id} data-ok={p.have >= p.need ? 'true' : 'false'}>
              {art(p.id, false)}<span style={{ flex: 1 }}>{t.potionOf(p.id)}</span><span className="sm2-num">{p.have}/{p.need}</span>
            </li>
          ))}
          {needsFlask(r.id) && (
            <li data-ing-flask data-ok={flasks >= 1 ? 'true' : 'false'}>
              <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={24} height={24} draggable={false} /><span style={{ flex: 1 }}>{flasks >= 1 ? t.flask : t.noFlask}</span><span className="sm2-num">{Math.min(flasks, 1)}/1</span>
            </li>
          )}
          {r.essences.map(e => (
            <li key={`e-${e.id}`} data-ing-essence={e.id} data-ok={e.have >= e.need ? 'true' : 'false'}>
              <Icon id={e.id} size={24} /><span style={{ flex: 1 }}>{essenceName(e.id, isPt)}</span><span className="sm2-num">{e.have}/{e.need}</span>
            </li>
          ))}
        </ul>
      </li>
    );
  };

  const footerNode = sel ? (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {/* §316c (13/11/2026, dono): folha de poção é modal branco, fica com o botão padrão do app (não o CTA do site). */}
          <button type="button" data-potion-confirm style={{ ...sm2Button('primary', confirmDisabled, 'md'), minWidth: 220 }} disabled={confirmDisabled}
            onClick={() => { const ok = onCraft(sel) !== false; if (ok) { setDone(sel); setResult(sel); } setSel(null); }}>
            <UiIcon name="auto_awesome" size={22} tone="inherit" /><span>{t.confirmBtn}</span><Icon id={sel} size={24} />
          </button>
        </div>
      ) : undefined;
  const corpo = (
    <>
      <div data-element-potion style={{ display: 'grid', gap: 12 }}>
        <div data-potion-flask style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, ...sm2Text }}>
          <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={32} height={32} draggable={false} />
          <span style={{ flex: 1 }}>{t.flask}: <span className="sm2-num" data-flask-count>{flasks}</span></span>
          {onBuyFlask && <span style={{ marginLeft: 'auto' }}><FlaskBuyButton language={language} onBuy={onBuyFlask} /></span>}
        </div>
        {!sel && recompensa}
        {done && <p role="status" style={sm2Text} data-potion-made>{t.made} ({elName(done, isPt)})</p>}

        {!sel && (
          <>
            <ElementBaseSlots slots={slots} isPt={isPt} onChange={setSlot} />
            {list.length === 0 ? (
              <p style={sm2Text} data-potion-none>{t.none}</p>
            ) : (
              <div data-potion-options>
                {ORDEM_SECOES.map(c => {
                  const ids = (c === 'special' ? list : list.slice(0, shown)).filter(r => elementoCategoria(r.id) === c);
                  if (ids.length === 0) return null;
                  return (
                    <Acordeao key={c} id={'pocao-' + c} titulo={t.secTitulo(c)} contagem={String(ids.length)} aberto={!fechados.includes('pocao-' + c)} onToggle={() => alternar('pocao-' + c)}>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>{ids.map(row)}</ul>
                    </Acordeao>
                  );
                })}
              </div>
            )}
            {list.filter(r => elementoCategoria(r.id) !== 'special').length > shown && <button type="button" data-potion-more style={sm2Button('outline', false, 'sm')} onClick={() => setShown(n => n + PAGE)}>{t.more}</button>}
            <p style={sm2Hint}>{t.note}</p>
          </>
        )}

        {sel && (
          <div data-potion-cost>
            <p style={{ ...sm2Text, display: 'flex', alignItems: 'center', gap: 8 }}>{art(sel, true)}<strong>{elName(sel, isPt)}</strong></p>
            <p style={sm2Hint}>{t.confirmQ}</p>
            {ehNeutro && (
              <ul data-neutro-resumo style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 6, ...sm2Text }}>
                <li>{tx('1 poção de cada elemento base (sai do estoque)', '1 potion of each base element (taken from your stock)')}</li>
                <li>{isPt ? `${NEUTRO_POTION_COSTS.neutroEssence} essências do Neutro` : `${NEUTRO_POTION_COSTS.neutroEssence} Neutral essence`}</li>
              </ul>
            )}
            <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 6 }}>
              {costRows.map(c => (
                <li key={c.id} data-cost={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, ...sm2Text }}>
                  <Icon id={c.id} size={24} /><span style={{ flex: 1 }}>{essenceName(c.id, isPt)}</span>
                  <span className="sm2-num">{c.qty} / {essences?.[c.id] ?? 0}</span>
                </li>
              ))}
            </ul>
            {needsFlask(sel) && <p data-cost-flask style={{ display: 'flex', alignItems: 'center', gap: 10, ...sm2Text }}>
              <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={24} height={24} draggable={false} /><span style={{ flex: 1 }}>{t.flask}</span><span className="sm2-num">1 / {flasks}</span>
            </p>}
            {potionRows.length > 0 && (
              <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0, display: 'grid', gap: 6 }}>
                {potionRows.map(c => (
                  <li key={c.id} data-cost-potion={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, ...sm2Text }}>
                    <Icon id={c.id} size={24} /><span style={{ flex: 1 }}>{t.potionOf(c.id)}</span>
                    <span className="sm2-num">{c.qty} / {inventory?.[potionKey(c.id)] ?? 0}</span>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={back} style={{ ...sm2Button('quiet'), marginTop: 12 }}>{t.back}</button>
          </div>
        )}
      </div>
      {result && (
        <ForgeResultModal language={language} title={t.resultTitle} name={t.potionOf(result)} effect={t.resultEffect}
          art={art(result, true)} closeLabel={t.close} onClose={() => setResult(null)} />
      )}
    </>
  );
  if (inline) return open ? <div data-element-potion-inline style={{ display: 'grid', gap: 12 }}>{corpo}{footerNode}</div> : null;
  return (
    <ModalSheet open={open} title={t.title} onClose={onBack} onBack={back} moldura="dono" fundoVazio language={language} footer={footerNode}>
      <div className="sm2-nova-corpo">{corpo}</div>
    </ModalSheet>
  );
}
