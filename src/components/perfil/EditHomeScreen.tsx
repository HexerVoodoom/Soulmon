import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ModalSheet, sm2Cancelar, sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { BackArrow } from '../ui/BackArrow';
import { Icon } from '../ui/Icon';
import { PetStageDecor } from '../PetStageDecor';
import { ALL_SHOP_ITEMS } from '../../utils/shop';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { PET_BACKGROUNDS, visibleBackground } from '../../utils/backgrounds';
import { cenaDoHorario, useTurnoDaArte } from '../../utils/fundoHorario';
import { DECOR_SLOTS, STAGE_HEIGHT, decorRenderBox, slotBoxStyle, slotParaItem, type SlotId } from '../../utils/petStage';
import { DECOR_ART } from '../../utils/decorArt';
import {
  decorEqual, decorOptionsForSlot, editableSlots, ownedBackgroundOptions, ownedFittingCount, pickDecor, slotHoldsDrawnItem, type DecorMap,
} from '../../utils/editHome';
import { HOME_SKIN_PADRAO } from '../../utils/homeSkin';
import { SkinCarousel } from './SkinCarousel';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/**
 * EDITAR HOME (dono, 04/11/2026). Tela cheia, aberta pelo grupo Perfil das Configurações: o retângulo da Home com o
 * cenário aplicado, um ponto branco a 50% em cada espaço de decoração VAZIO, e um toque num ponto (ou numa peça
 * equipada) abre uma folha com o que a pessoa TEM e cabe naquele espaço, mais "Vazio" para desequipar.
 *
 * Tudo é RASCUNHO local: `onSave` recebe o mapa final (o App grava em `equippedDecor`, o mesmo campo da loja) e
 * `onClose` descarta. O pet fica de fora de propósito — a tela é sobre o cenário, e o pet taparia o centro do chão.
 * O cenário também é rascunho: um controle num canto livre do retângulo abre a lista dos cenários que a pessoa tem (mais "Vazio" para desequipar). D-55: é aqui que se equipa o que o Mercado já não mostra.
 * Todo espaço que o cenário oferece leva marcador, com ou sem peça (peça que não é desenhada conta como livre).
 */
export interface EditHomeProps {
  language: Language;
  ownedFurniture: string[];
  equippedDecor: DecorMap;
  equippedBackground: string | null;
  /** Cenários que a pessoa tem (o equipado entra sempre). */
  ownedBackgrounds?: string[];
  /** Skins da interface (§P5-SKIN-HOME): as que a pessoa tem e a equipada. Ausente = a seção não existe. */
  homeSkins?: { owned: readonly string[]; equipped: string | null };
  /** `skin` só vem quando a seção existe. */
  onSave: (decor: DecorMap, background: string | null, skin?: string | null) => void;
  onClose: () => void;
  /** Estado vazio: leva à loja de Decoração. */
  onOpenShop?: () => void;
}

const DOT = 20;
const HIT = 44;

export function EditHomeScreen({ language, ownedFurniture, equippedDecor, equippedBackground: rawBackground, ownedBackgrounds = [], homeSkins, onSave, onClose, onOpenShop }: EditHomeProps) {
  const isPt = language === 'pt-BR';
  // Mesma leitura da Home: cenário aposentado não desenha (o save nunca é tocado).
  const savedBackground = visibleBackground(rawBackground);
  const [bgDraft, setBgDraft] = useState<string | null>(savedBackground);
  const [pickingBg, setPickingBg] = useState(false);
  const [skinDraft, setSkinDraft] = useState<string>(homeSkins?.equipped ?? HOME_SKIN_PADRAO);
  const equippedBackground = bgDraft;
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);
  const [draft, setDraft] = useState<DecorMap>(() => ({ ...equippedDecor }));
  const [picking, setPicking] = useState<SlotId | null>(null);

  const bg = equippedBackground ? PET_BACKGROUNDS[equippedBackground] : null;
  const turno = useTurnoDaArte();
  const pintura = (id: string) => {
    const cena = cenaDoHorario(id, turno);
    return `${cena?.css} center bottom / cover no-repeat, ${cena?.baseColor ?? 'var(--sm2-surface)'}`;
  };
  const slots = editableSlots(equippedBackground);
  const dirty = !decorEqual(draft, equippedDecor) || bgDraft !== savedBackground || (!!homeSkins && skinDraft !== (homeSkins.equipped ?? HOME_SKIN_PADRAO));
  const bgOptions = ownedBackgroundOptions(ownedBackgrounds, savedBackground);
  const nothingOwned = ownedFittingCount(equippedBackground, ownedFurniture) === 0 && Object.keys(draft).length === 0;
  // D-55: o Mercado esconde o possuído, então a peça que não cabe aqui precisa aparecer nesta tela.
  const fitting = new Set(slots.flatMap(s => decorOptionsForSlot(s, equippedBackground, ownedFurniture).map(i => i.id)));
  const waiting = ALL_SHOP_ITEMS.filter(i => i.kind === 'furniture' && ownedFurniture.includes(i.id) && !fitting.has(i.id));
  const slotName = (s: SlotId) => (isPt ? DECOR_SLOTS[s].namePt : DECOR_SLOTS[s].nameEn);
  const options = picking ? decorOptionsForSlot(picking, equippedBackground, ownedFurniture) : [];
  const title = tx('Editar Home', 'Edit Home');

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-edit-home
      className="sm2-sheet-fade"
      style={{
        position: 'fixed', inset: 0, zIndex: 120, display: 'flex', flexDirection: 'column',
        backgroundColor: 'var(--sm2-bg)', color: 'var(--sm2-ink)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px 0 12px', flexShrink: 0 }}>
        <BackArrow onClick={onClose} language={language} style={{ margin: 0 }} />
        <h2 style={{ fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-md)', fontWeight: 600, margin: 0, flex: 1 }}>{title}</h2>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '16px 16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <p style={{ ...sm2Hint, margin: 0, textAlign: 'center', maxWidth: 420 }}>
          {slots.length > 0
            ? tx('Toque num ponto para pôr uma peça, ou numa peça para trocá-la.', 'Tap a dot to place an item, or an item to swap it.')
            : bg
              ? tx('Este cenário não aceita decoração. Toque no quadrado do canto para escolher outro.', "This scene doesn't take decoration. Tap the square in the corner to pick another.")
              : tx('Toque no quadrado do canto para escolher um cenário.', 'Tap the square in the corner to pick a scene.')}
        </p>

        {/* O retângulo da Home: mesma altura do palco real, mesma ancoragem dos espaços. */}
        <div
          data-edit-home-stage
          style={{
            position: 'relative', width: '100%', maxWidth: 440, height: STAGE_HEIGHT, flexShrink: 0,
            overflow: 'hidden', borderRadius: 'var(--sm2-radius-lg)', border: '1px solid var(--sm2-line)',
            background: bg ? pintura(equippedBackground!) : 'var(--sm2-surface)',
            imageRendering: 'pixelated',
          }}
        >
          {/* Brilho branco em volta dos objetos: mostra o que dá para tocar (dono, 04/11/2026). */}
          <div data-edit-glow style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #fff)' }}>
            <PetStageDecor equippedDecor={draft} equippedBackground={equippedBackground} trophies={[]} language={language} />
          </div>
          <button
            type="button"
            data-edit-bg-open
            aria-label={tx('Trocar cenário', 'Change scene')}
            onClick={() => setPickingBg(true)}
            style={{
              position: 'absolute', left: 8, top: 8, zIndex: 4, width: HIT, height: HIT, padding: 0, cursor: 'pointer',
              background: 'none', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <span aria-hidden="true" style={{
              width: 28, height: 28, borderRadius: 8, opacity: 0.85, boxSizing: 'border-box',
              border: '2px solid #fff', boxShadow: '0 0 0 3px rgba(255,255,255,.18)',
              background: bg ? pintura(equippedBackground!) : 'var(--sm2-surface)',
              imageRendering: 'pixelated',
            }} />
          </button>
          {slots.map(slotId => {
            const filled = slotHoldsDrawnItem(slotId, draft, equippedBackground);
            // Peça com caixa própria (caixa de presente do Natal) usa a mesma do palco: o toque e o marcador acompanham a arte.
            const slot = filled ? slotParaItem(ALL_SHOP_ITEMS.find(i => i.id === draft[slotId]) ?? {}, slotId) : DECOR_SLOTS[slotId];
            const box = slotBoxStyle(slot);
            const rb = decorRenderBox(slot);
            // Centro visual da caixa do espaço (a caixa já vem ancorada ao chão/parede).
            const cy = `calc(${box.top} + ${box.marginTop + rb.h / 2}px)`;
            return (
              <button
                key={slotId}
                type="button"
                data-edit-slot={slotId}
                data-filled={filled ? 'true' : 'false'}
                aria-label={`${slotName(slotId)}${filled ? '' : tx(' (vazio)', ' (empty)')}`}
                onClick={() => setPicking(slotId)}
                style={filled ? {
                  ...box, zIndex: 2, background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                  minWidth: HIT, minHeight: HIT,
                } : {
                  position: 'absolute', left: box.left, top: cy, width: HIT, height: HIT, marginLeft: -HIT / 2, marginTop: -HIT / 2,
                  zIndex: 3, background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <span aria-hidden="true" data-edit-dot style={{
                  width: DOT, height: DOT, borderRadius: '50%', background: '#fff', opacity: 0.5,
                  // alvo: bolinha branca, um vão vazio e um anel só de contorno em volta (dono, 04/11/2026).
                  outline: '2px solid #fff', outlineOffset: 5,
                  // Espaço com peça: o mesmo marcador, no centro da caixa, sem roubar o toque da peça.
                  ...(filled ? { position: 'absolute' as const, left: '50%', top: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' as const } : null),
                }} />
              </button>
            );
          })}
        </div>

        {homeSkins && <SkinCarousel language={language} owned={homeSkins.owned} value={skinDraft} onChange={setSkinDraft} />}

        {nothingOwned && slots.length > 0 && (
          <div data-edit-home-empty style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', maxWidth: 360 }}>
            <p style={{ ...sm2Text, margin: 0 }}>
              {tx('Você ainda não tem decoração que combine com este cenário.', "You don't own any decoration that fits this scene yet.")}
            </p>
            {onOpenShop && (
              <button type="button" data-edit-home-shop onClick={onOpenShop} style={sm2Button('outline')}>
                {tx('Ver a loja de Decoração', 'Visit the Decoration shop')}
              </button>
            )}
          </div>
        )}

        {waiting.length > 0 && (
          <div data-edit-home-waiting style={{ width: '100%', maxWidth: 440 }}>
            <p style={{ ...sm2Hint, margin: '0 0 4px' }}>
              {bg
                ? tx('Este cenário não aceita estas peças. Elas esperam outro cenário.', "This scene doesn't take these items. They wait for another scene.")
                : tx('Sem cenário, estas peças ficam guardadas.', 'With no scene, these items stay stored.')}
            </p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {waiting.map(it => (
                <li key={it.id} data-edit-home-waiting-item={it.id} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 48 }}>
                  {DECOR_ART[it.id]
                    ? <img src={DECOR_ART[it.id]} alt="" width={40} height={40} style={{ objectFit: 'contain', imageRendering: 'pixelated' }} />
                    : <span aria-hidden style={{ width: 40, textAlign: 'center' }}>{it.icon}</span>}
                  <span style={sm2Text}>{isPt ? it.namePt : it.nameEn}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div style={{
        padding: '12px 16px calc(12px + env(safe-area-inset-bottom, 0px))',
        borderTop: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)', flexShrink: 0,
        maxWidth: 440, width: '100%', boxSizing: 'border-box', alignSelf: 'center',
      }}>
        <div className="sm2-acoes">
          <button type="button" data-edit-home-save onClick={() => (homeSkins ? onSave(draft, bgDraft, skinDraft === HOME_SKIN_PADRAO ? null : skinDraft) : onSave(draft, bgDraft))} disabled={!dirty} style={sm2Button('primary', !dirty)}>
            {tx('Salvar', 'Save')}
          </button>
          <button type="button" data-edit-home-cancel onClick={onClose} style={sm2Cancelar()}>
            {tx('Cancelar', 'Cancel')}
          </button>
        </div>
      </div>

      <ModalSheet open={pickingBg} moldura="dono" fundoVazio title={tx('Cenário', 'Scene')} onClose={() => setPickingBg(false)} language={language} sobreTelas>
        <div className="sm2-nova-corpo">
        <ul data-edit-bg-options style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <li>
            <OptionRow
              dataKey="empty"
              attr="data-edit-bg-option"
              selected={!bgDraft}
              label={tx('Vazio', 'Empty')}
              onClick={() => { setBgDraft(null); setPickingBg(false); }}
              leading={<span aria-hidden style={{ width: 40, height: 40, borderRadius: 8, boxSizing: 'border-box', border: '2px dashed var(--sm2-muted)' }} />}
            />
          </li>
          {bgOptions.map(id => {
            const b = PET_BACKGROUNDS[id];
            return (
              <li key={id}>
                <OptionRow
                  dataKey={id}
                  attr="data-edit-bg-option"
                  selected={bgDraft === id}
                  label={isPt ? b.namePt : b.nameEn}
                  onClick={() => { setBgDraft(id); setPickingBg(false); }}
                  leading={<span aria-hidden style={{
                    width: 40, height: 40, borderRadius: 8, boxSizing: 'border-box', border: '1px solid var(--sm2-line)',
                    background: pintura(id), imageRendering: 'pixelated',
                  }} />}
                />
              </li>
            );
          })}
        </ul>
        </div>
      </ModalSheet>

      <ModalSheet open={picking !== null} moldura="dono" fundoVazio title={picking ? slotName(picking) : ''} onClose={() => setPicking(null)} language={language} sobreTelas>
        <div className="sm2-nova-corpo">
        {picking && (
          <ul data-edit-options style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <li>
              <OptionRow
                dataKey="empty"
                selected={!draft[picking]}
                label={tx('Vazio', 'Empty')}
                onClick={() => { setDraft(d => pickDecor(d, picking, null)); setPicking(null); }}
                leading={<span aria-hidden style={{ width: 24, height: 24, borderRadius: '50%', border: '2px dashed var(--sm2-muted)', boxSizing: 'border-box' }} />}
              />
            </li>
            {options.map(it => (
              <li key={it.id}>
                <OptionRow
                  dataKey={it.id}
                  selected={draft[picking] === it.id}
                  label={isPt ? it.namePt : it.nameEn}
                  onClick={() => { setDraft(d => pickDecor(d, picking, it.id)); setPicking(null); }}
                  leading={DECOR_ART[it.id]
                    ? <img src={DECOR_ART[it.id]} alt="" width={40} height={40} style={{ objectFit: 'contain', imageRendering: 'pixelated' }} />
                    : <span aria-hidden style={{ fontSize: '1.75rem', lineHeight: 1 }}>{it.icon}</span>}
                />
              </li>
            ))}
            {options.length === 0 && (
              <li>
                <p style={{ ...sm2Hint, margin: '8px 0 0' }}>
                  {tx('Você não tem peça para este espaço neste cenário.', "You don't own an item for this spot in this scene.")}
                </p>
                {onOpenShop && (
                  <button type="button" onClick={onOpenShop} style={{ ...sm2Button('ghost'), marginTop: 4 }}>
                    {tx('Ver a loja', 'Visit the shop')}
                  </button>
                )}
              </li>
            )}
          </ul>
        )}
        </div>
      </ModalSheet>
    </div>,
    document.body,
  );
}

function OptionRow({ selected, label, leading, onClick, dataKey, attr = 'data-edit-option' }: {
  selected: boolean; label: string; leading: ReactNode; onClick: () => void; dataKey: string; attr?: string;
}) {
  return (
    <button
      type="button"
      {...{ [attr]: dataKey }}
      onClick={onClick}
      aria-pressed={selected}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 56, padding: '0 8px',
        background: selected ? 'var(--sm2-primary-soft)' : 'none', border: 'none', borderRadius: 'var(--sm2-radius-md)',
        cursor: 'pointer', color: 'var(--sm2-ink)', textAlign: 'left',
      }}
    >
      <span style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{leading}</span>
      <span style={{ ...sm2Text, flex: 1 }}>{label}</span>
      {selected && <Icon name="check" size={24} fill={1} tone="inherit" />}
    </button>
  );
}
