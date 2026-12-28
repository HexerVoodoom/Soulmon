/**
 * 🍲 A folha do RESTAURANTE do Mercado (05/11/2026). Lê o estado do contexto e cozinha pela regra PURA (`utils/restaurant.ts ›
 * applyCook`, que reconfere a recusa sobre o `prev`). Nenhuma regra nasce aqui; nenhum efeito colateral dentro do updater.
 */
import { useState } from 'react';
import { useGameStateOptional } from '../../contexts/GameStateContext';
import { useBitsPrice } from '../../contexts/useTalentBonus';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { BitsAmount } from '../ui/BitsAmount';
import { ElementIcon } from '../ElementBaseSlots';
import { PurchaseConfirmSheet, ShopStatus, useShopFlash } from './ShopShelf';
import { MaterialIcon } from '../MaterialIcon';
import { ITEM_ART } from '../../utils/itemArt';
import { dishArt } from '../../utils/dishArt';
import { MATERIALS } from '../../utils/buildingQuestsCopy';
import { essenceName } from '../../utils/essences';
import {
  applyCook, chefsOn, cookRefusal, dishesToday, extraOwned, menuOn, playerWeekday, DISHES_PER_DAY, activeMealBuff, dishById, isCombatEffect,
  type ChefId, type Dish,
} from '../../utils/restaurant';
import { dishGivesText } from '../../utils/itemEffects';
import { HungerText } from '../ItemEffects';
import { RESTAURANT_CHEF_ART } from '../../assets/soulmon/npcs';
import { CHEF_VOICE, COMBAT_NOTE, effectText, refusalText } from '../../utils/restaurantCopy';
import { PratoFeito } from '../PratoFeito';
import { dishKey } from '../../utils/dishItems';
import { MarkIcon } from '../dayMarks/markArt';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/** Lado do ícone de ingrediente (px) e do desenho do prato. */
const ING = 20;
const DISH = 52;
/** Apagado do ingrediente que falta; o valor por servidor mora em `index.css`. */
const FALTA_OP = 'var(--sm2-falta-op, .55)';

export function RestauranteSheet({ language }: { language: Language }) {
  const isPt = language === 'pt-BR';
  const ctx = useGameStateOptional();
  const bitsPrice = useBitsPrice();
  const { flash, say } = useShopFlash();
  const [pending, setPending] = useState<Dish | null>(null);
  /** O modal "prato feito": um por vez; fazer outro igual enquanto aberto só soma (`made`), outro prato troca o modal. */
  const [done, setDone] = useState<{ dishId: string; made: number } | null>(null);
  /** Domingo: os dois chefs; tocar um filtra o cardápio dele e mostra a fala dele (tocar de novo volta ao cardápio inteiro). */
  const [chefSel, setChefSel] = useState<ChefId | null>(null);
  if (!ctx) return null;
  const { gameState, setGameState } = ctx;
  const now = Date.now();
  const weekday = playerWeekday(new Date(now), gameState.playerDayTz);
  const chefs = chefsOn(weekday);
  const menu = menuOn(weekday).filter(d => !chefSel || d.chef === chefSel);
  const used = dishesToday(gameState, now);
  const buff = activeMealBuff(gameState, now);
  const buffDish = buff ? dishById(buff.dish) : undefined;

  const cook = (d: Dish) => {
    const t = Date.now();
    const refused = cookRefusal(gameState, d.id, t);
    if (refused) { say(d.id, false, refusalText(refused, isPt)); return; }
    setGameState(prev => applyCook(prev, d.id, t).state);
    setDone(p => (p && p.dishId === d.id ? { dishId: d.id, made: p.made + 1 } : { dishId: d.id, made: 1 }));
    say(d.id, true, isPt ? `${d.namePt} feito e guardado em Arquivos.` : `${d.nameEn} made and stored in Files.`);
  };

  const extraName = (d: Dish) => d.extra.type === 'essence'
    ? essenceName(d.extra.id, isPt)
    : (() => { const m = MATERIALS.find(x => x.id === d.extra.id); return m ? (isPt ? m.namePt : m.nameEn) : d.extra.id; })();
  const extraIcon = (d: Dish) => {
    if (d.extra.type === 'essence') return <ElementIcon id={d.extra.id} size={ING} />;
    const m = MATERIALS.find(x => x.id === d.extra.id);
    return m ? <MaterialIcon id={m.id} emoji={m.icon} size={ING} /> : null;
  };

  return (
    <div data-restaurante data-restaurante-weekday={weekday} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <ShopStatus
        flash={flash}
        language={language}
        idle={isPt
          ? `Todo prato vai para Arquivos; ao usar, enche a fome inteira e dá um reforço. Um reforço de 24 h por vez (os do sapo e do grilo correm à parte); até ${DISHES_PER_DAY} pratos por dia. ${COMBAT_NOTE.pt}`
          : `Every dish goes to Files; when used it fills hunger all the way and gives a boost. One 24h boost at a time (frog and cricket ones run alongside); up to ${DISHES_PER_DAY} dishes a day. ${COMBAT_NOTE.en}`}
      />
      {chefs.length > 1 && (
        <div data-restaurante-chefs role="group" aria-label={tx('Chefs de domingo', 'Sunday chefs')} style={{ display: 'flex', gap: 8 }}>
          {chefs.map(c => {
            const v = CHEF_VOICE[c];
            const on = chefSel === c;
            return (
              <button
                key={c}
                type="button"
                data-restaurante-chef={c}
                aria-pressed={on}
                onClick={() => setChefSel(on ? null : c)}
                style={{ ...sm2Button('outline', false), flex: 1, minWidth: 0, minHeight: 44, padding: '4px 8px', gap: 6, justifyContent: 'center', opacity: chefSel && !on ? 0.6 : 1 }}
              >
                <img src={RESTAURANT_CHEF_ART[c]} alt="" aria-hidden="true" width={32} height={32} draggable={false} style={{ width: 32, height: 32, objectFit: 'contain', objectPosition: 'bottom', flexShrink: 0 }} />
                <span style={{ minWidth: 0, overflowWrap: 'anywhere', textAlign: 'left' }}>{(isPt ? v.namePt : v.nameEn).split(',')[0]}</span>
              </button>
            );
          })}
        </div>
      )}
      {chefSel && (
        <p data-restaurante-chef-line style={{ ...sm2Hint, margin: 0 }}>{isPt ? CHEF_VOICE[chefSel].linePt : CHEF_VOICE[chefSel].lineEn}</p>
      )}
      <p data-restaurante-status style={{ ...sm2Hint, margin: 0 }}>
        <span className="sm2-num">{used}/{DISHES_PER_DAY}</span> {tx('pratos hoje', 'dishes today')}
        {buff && buffDish ? (isPt
          ? ` · ativo: ${buffDish.namePt} (${effectText({ kind: buff.kind, value: buff.value }, true)}, até ${new Date(buff.until).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })})`
          : ` · active: ${buffDish.nameEn} (${effectText({ kind: buff.kind, value: buff.value }, false)}, until ${new Date(buff.until).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })})`) : null}
      </p>

      <ul data-restaurante-menu style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {menu.map(d => {
          const refused = cookRefusal(gameState, d.id, now);
          const has = extraOwned(gameState, d.extra);
          return (
            <li key={d.id} data-dish={d.id} data-dish-chef={d.chef} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', ...sm2Text }}>
              <span aria-hidden="true" data-dish-art={dishArt(d.id) ? 'img' : 'emoji'} style={{ width: DISH, height: DISH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: DISH * 0.8, lineHeight: 1, flexShrink: 0 }}>
                {dishArt(d.id)
                  ? <img src={dishArt(d.id)} alt="" width={DISH} height={DISH} draggable={false} style={{ width: DISH, height: DISH, objectFit: 'contain', imageRendering: 'pixelated' }} />
                  : d.icon}
              </span>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 600 }}>{isPt ? d.namePt : d.nameEn}</span>
                <span data-dish-effect style={{ ...sm2Hint }}><HungerText text={dishGivesText(d.id, isPt)} isPt={isPt} /></span>
                <span data-dish-cost style={{ ...sm2Hint, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {Object.entries(d.foods).map(([emoji, n]) => {
                    const own = gameState.foodInventory?.[emoji] ?? 0;
                    return (
                      <span key={emoji} data-dish-food={emoji} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, opacity: own >= n ? 1 : FALTA_OP }}>
                        {ITEM_ART[emoji]
                          ? <img src={ITEM_ART[emoji]} alt="" aria-hidden="true" width={ING} height={ING} draggable={false} style={{ width: ING, height: ING, imageRendering: 'pixelated' }} />
                          : <span aria-hidden="true">{emoji}</span>}
                        <span className="sm2-num">{own}/{n}</span>
                      </span>
                    );
                  })}
                  {d.marks && (
                    <span data-dish-mark={d.marks.kind} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: (gameState.markKitchen?.[d.marks.kind] ?? 0) >= d.marks.qty ? 1 : FALTA_OP }}>
                      <MarkIcon kind={d.marks.kind} size={ING} />
                      {d.marks.kind === 'frog' ? tx('Sapos', 'Frogs') : tx('Grilos', 'Crickets')} <span className="sm2-num">{gameState.markKitchen?.[d.marks.kind] ?? 0}/{d.marks.qty}</span>
                    </span>
                  )}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: has >= d.extra.qty ? 1 : FALTA_OP }}>
                    {extraIcon(d)}
                    {extraName(d)} <span className="sm2-num">{has}/{d.extra.qty}</span>
                  </span>
                </span>
              </div>
              <button
                type="button"
                data-dish-cook={d.id}
                disabled={!!refused}
                title={refused ? refusalText(refused, isPt) : undefined}
                aria-label={isPt ? `Cozinhar ${d.namePt} por ${bitsPrice(d.bits)} Bits` : `Cook ${d.nameEn} for ${bitsPrice(d.bits)} Bits`}
                onClick={() => setPending(d)}
                // opacidade no botão todo: a arte força a tinta clara e o BitsAmount seguia aceso, parecendo ativo (dono, 10/12).
                style={{ ...sm2Button('outline', !!refused), flexShrink: 0, padding: '4px 8px', gap: 4, opacity: refused ? 0.45 : 1 }}
              >
                <span>{tx('Cozinhar', 'Cook')}</span>
                <BitsAmount value={bitsPrice(d.bits)} size={14} />
              </button>
            </li>
          );
        })}
      </ul>

      <PurchaseConfirmSheet
        open={!!pending}
        language={language}
        question={pending ? <HungerText isPt={isPt} text={isPt ? `Cozinhar ${pending.namePt}? Vai para Arquivos. Ao usar: ${dishGivesText(pending.id, true)}.` : `Cook ${pending.nameEn}? It goes to Files. When used: ${dishGivesText(pending.id, false)}.`} /> : ''}
        balance={gameState.gamePoints ?? 0}
        cost={bitsPrice(pending?.bits ?? 0)}
        currency="bits"
        onCancel={() => setPending(null)}
        onConfirm={() => { const d = pending; setPending(null); if (d) cook(d); }}
      />
      {done && (
        <PratoFeito language={language} dishId={done.dishId} made={done.made} inFolder={gameState.foodInventory?.[dishKey(done.dishId)] ?? 0} onClose={() => setDone(null)} />
      )}
    </div>
  );
}
