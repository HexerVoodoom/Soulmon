import { isDesktopStore } from '../../utils/desktopStore';
import { elementShopVisible } from '../../utils/elementExclusive';
import type { BitsExchangeOutcome } from '../../utils/bitsPackCopy';
import { missionsInQueueOrder } from '../../utils/missionOrder';
import { useState, type CSSProperties } from 'react';
import { PixelTabs } from '../pixel/PixelKit';
import { AchievementLevelList, type AchievementProgressMap } from '../AchievementLevelList';
import { RewardPill } from '../nav/RewardChip';
import { Icon } from '../ui/Icon';
import { CreditIcon } from '../ui/CreditIcon';
import { HonorIcon } from '../ui/HonorIcon';
import { BitsAmount } from '../ui/BitsAmount';
import { BitsIcon } from '../ui/BitsIcon';
import { InfoTip } from '../ui/InfoTip';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { achievementTarget } from '../../utils/missionTargets';
import { resolveGo, type MissionNav } from '../nav/MissionCard';
import { UnlockNudge } from '../UnlockAccountModal';
import { STALL_CURRENCIES, stallItems, type MercadoStall } from '../../utils/mercadoCatalog';
import { MISSIONS, MISSION_CATEGORIES, isMissionComplete, type MissionCategory } from '../../utils/missions';
import { SHOP_ITEMS, type ShopItem } from '../../utils/shop';
import { PET_BACKGROUNDS } from '../../utils/backgrounds';
import { MiniGlass } from '../ui/MiniGlass';
import { PixelIcon } from '../ui/PixelIcon';
import { STATUS_ICON_ART } from '../../assets/soulmon/icones-ui/interacao';
import { CREDIT_COLOR, diamondsText, type CurrencyId } from '../../utils/currencies';
import type { Language } from '../../utils/i18n';
import { elementsMatchingBases, isPotionUnlocked } from '../../utils/elementPotion';
import { ESSENCE_ELEMENT_IDS } from '../../utils/elementDex';
import { essenceName } from '../../utils/essences';
import { essenceUnitPrice } from '../../utils/essenceShop';
import { RECOVERY_ITEMS, recoveryBlock, type RecoveryKind } from '../../utils/recoveryShop';
import { EssenceBuySheet } from './EssenceBuySheet';
import { ElementBaseSlots, ElementIcon, emptySlots } from '../ElementBaseSlots';
import { SubscriptionShelf, subscriptionPending } from './SubscriptionShelf';
import { FrameShelf } from './FrameShelf';
import { SkinShelf, type HomeSkinsPanel } from './SkinShelf';
import { HOME_SKINS_VISIVEIS } from '../../utils/homeSkin';
import { WidgetFramePicker } from '../WidgetFramePicker';
import type { WidgetFramePickerData } from '../../utils/widgetFrames';
import { ShopItemSheet } from './ShopItemSheet';
import {
  CreditExchange, CurrencyBalance, PurchaseConfirmSheet, ShopShelf, ShopStatus, WeeklyMissionList, bgThumb, useShopFlash,
  type ShopActions, type ShopOwnership,
} from './ShopShelf';
import type { WeeklyMission, WeeklyMissionId } from '../../utils/weeklyMissions';
import { tx } from '../../utils/i18n';

/**
 * O CONTEÚDO DAS LOJINHAS DO MERCADO (minimal-ui F5) — o que entra dentro do
 * `AreaSheet` quando se toca num lote do Mercado. Mock aprovado:
 * `product/squad-minimal-ui/propostas/loja/mock.html` (4 modais, abas por
 * moeda; Conquistas filtra por categoria).
 *
 * Não reimplementa regra: a vitrine vem de `utils/mercadoCatalog.ts`, a
 * compra de `onBuy` (→ `handleShopBuy`), a troca de `onExchangeCredits`.
 */

/** Cabeçalho da folha (abas + saldo): no FLUXO normal, rola junto e sem fundo próprio. Com a moldura, um bloco sólido sticky virava uma barra turquesa
 *  desalinhada com o resto rolando por baixo dela (feedback do dono, 18/11/2026). */
const stickyHead: CSSProperties = {
  display: 'flex', flexDirection: 'column', gap: 8,
  paddingBottom: 8,
};

function currencyLabel(c: CurrencyId, isPt: boolean): string {
  if (c === 'emblems') return tx('Honra', 'Honor');
  if (c === 'credits') return tx('Diamantes', 'Diamonds');
  return 'Bits';
}

/**
 * D-25 (19/10/2026): a moeda da lojinha em PÍLULAS com ícone — Bits (moeda própria) e Honor (medalha dourada),
 * uma fileira só. Escolha única (`tablist`/`tab`); o nome da pílula é o texto ("Bits", "Honor"), o ícone é
 * decorativo. Cada moeda mantém o ícone e a tinta próprios: nunca Bits e Honra com o mesmo ícone.
 */
export function CurrencyPills({ tabs, value, onChange, isPt }: {
  tabs: readonly CurrencyId[]; value: CurrencyId; onChange: (c: CurrencyId) => void; isPt: boolean;
}) {
  return (
    <div role="tablist" aria-label={tx('Moeda da lojinha', 'Stall currency')} data-currency-pills style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {tabs.map(c => {
        const on = c === value;
        return (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={on}
            data-currency-pill={c}
            className={on ? 'sm2-kit-chip sm2-kit-chip-on' : 'sm2-kit-chip'}
            onClick={() => onChange(c)}
          >
            {c === 'bits' ? <BitsIcon size={20} />
              : c === 'emblems' ? <HonorIcon size={20} />
              : <CreditIcon size={20} />}
            <span>{currencyLabel(c, isPt)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Linha de apoio da região viva quando nada aconteceu ainda. */
function idleLine(c: CurrencyId, isPt: boolean): string {
  if (c === 'emblems') return tx('Honra só vem do Torneio — e só compra cosmético.', 'Honor only comes from the Tournament — and only buys cosmetics.');
  if (c === 'credits') return tx('Diamantes viram Bits aqui. O contrário não existe.', "Diamonds turn into Bits here. There's no way back.");
  return tx('Ganhe Bits nos minijogos.', 'Earn Bits in the minigames.');
}

export interface MercadoStallProps extends ShopOwnership, ShopActions {
  stall: MercadoStall;
  language: Language;
  points: number;
  emblems: number;
  /** D-24: a aba em que a lojinha de Background abre (o Perfil leva a `frames`). Padrão: `backgrounds`. */
  initialKind?: StallKind;
  /** Sem uso na aba Honra desde 02/12/2026 (missões semanais só em Missões); props mantidas p/ compat. */
  weekly?: { mission: WeeklyMission; count: number; done: boolean; claimed: boolean }[];
  onClaimWeekly?: (id: WeeklyMissionId) => void;
  /** Moldura do WIDGET V-Pet (dinheiro real, `utils/widgetFrames.ts`): a 3ª aba da lojinha de Background. Sem isto a aba não existe. */
  widgetFrames?: WidgetFramePickerData;
  /** Skins da Home (§P5-SKIN-HOME): a aba só existe com isto (interruptor `HOME_SKINS_ATIVAS`). */
  homeSkins?: HomeSkinsPanel;
}

/** As abas da lojinha de Background (D-24): Backgrounds à esquerda (abre nela), Frames à direita. */
export type StallKind = 'backgrounds' | 'frames' | 'skins' | 'widget';
export const STALL_KIND_ORDER: readonly StallKind[] = ['backgrounds', 'frames', 'skins', 'widget'];

/** Uma lojinha de compra (Itens, Decoração ou Background), com abas por moeda. */
export function MercadoStallSheet(props: MercadoStallProps) {
  const { stall, language, points, emblems, initialKind } = props;
  const isPt = language === 'pt-BR';
  const tabs = STALL_CURRENCIES[stall];
  const [cur, setCur] = useState<'bits' | 'emblems'>(tabs[0] as 'bits' | 'emblems');
  const { flash, say } = useShopFlash();
  /** C3: a lojinha da Panora vende DUAS coisas — separadas em Backgrounds / Frames; a moeda (Bits / Honra) fica dentro de cada uma. */
  const [picked, setKind] = useState<StallKind>(initialKind ?? 'backgrounds');
  // D-55: a aba Skins só existe com skin de loja ainda não possuída; sem ela, cai na primeira aba.
  const skinsAVenda = !!props.homeSkins && HOME_SKINS_VISIVEIS.some(k => k.origin === 'shop' && !props.homeSkins!.posse.includes(k.id));
  const kind: StallKind = picked === 'skins' && !skinsAVenda ? 'backgrounds' : picked;
  const showFrames = stall === 'background' && kind === 'frames';
  /** A aba do widget V-Pet não tem moeda do jogo: o preço vem da Play. */
  const showWidget = stall === 'background' && kind === 'widget' && !!props.widgetFrames;
  const showSkins = stall === 'background' && kind === 'skins';
  const balance = cur === 'emblems' ? emblems : points;

  return (
    <div data-mercado-stall={stall} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={stickyHead}>
        {stall === 'background' && (
          <PixelTabs
            items={STALL_KIND_ORDER.filter(k => (k !== 'widget' || !!props.widgetFrames) && (k !== 'skins' || skinsAVenda)).map(k => ({ key: k, label: k === 'frames' ? (tx('Molduras', 'Frames')) : k === 'skins' ? 'Skins' : k === 'widget' ? 'Widget' : 'Backgrounds' }))}
            value={kind}
            onChange={setKind}
            ariaLabel={tx('O que a Panora vende', 'What Panora sells')}
          />
        )}
        {tabs.length > 1 && !showWidget && !showSkins && (
          <CurrencyPills tabs={tabs} value={cur} onChange={c => setCur(c as 'bits' | 'emblems')} isPt={isPt} />
        )}
        {!showWidget && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <ShopStatus flash={flash} idle={idleLine(cur, isPt)} language={language} />
          </div>
          <CurrencyBalance currency={cur} value={balance} language={language} />
        </div>}
      </div>


      {/* 02/12/2026 (dono): a aba Honra só mostra a loja de Honra — missões semanais ficam em Missões. */}

      {showWidget ? (
        <WidgetFramePicker language={language} data={props.widgetFrames!} shopOnly />
      ) : showSkins ? (
        <SkinShelf language={language} balance={points} panel={props.homeSkins!} />
      ) : showFrames ? (
        <FrameShelf
          language={language}
          currency={cur}
          balance={balance}
          owned={props.ownedFrames ?? []}
          petElement={props.petElement}
          onBuy={props.onBuyFrame}
        />
      ) : (
        <ShopShelf
          language={language}
          // B1: cenário de conquista só se compra no prédio Conquistas; já tido não aparece (D-55).
          items={stallItems(stall, cur).filter(i => (i.unlock?.kind !== 'mission' || props.ownedBackgrounds.includes(i.id) || (props.ownedFurniture ?? []).includes(i.id))
            && elementShopVisible(i, props.petElement, [...props.ownedBackgrounds, ...(props.ownedFurniture ?? [])]))}
          currency={cur}
          balance={balance}
          ownership={props}
          actions={props}
          say={say}
          flash={flash}
          hideDecorRule
          moreBelow={cur === 'bits' && (stall === 'background' || stall === 'decoracao')
            && subscriptionPending(stall === 'background' ? 'bg' : 'furniture', props).length > 0}
          atEnd={cur === 'bits' && !showFrames && !showWidget && (stall === 'background' || stall === 'decoracao') ? (
            <SubscriptionShelf
              language={language}
              kind={stall === 'background' ? 'bg' : 'furniture'}
              ownership={props}
              actions={props}
            />
          ) : undefined}
        />
      )}
    </div>
  );
}

function categoryLabel(c: MissionCategory, isPt: boolean): string {
  switch (c) {
    case 'evolution': return tx('Evolução', 'Evolution');
    case 'dungeon': return tx('Masmorra', 'Dungeon');
    case 'games': return tx('Jogos', 'Games');
    case 'constancy': return tx('Constância', 'Consistency');
  }
}

/**
 * CONQUISTAS — as missões permanentes (`utils/missions.ts`), filtradas por
 * CATEGORIA em vez de moeda. Cada uma libera a compra de um cenário exclusivo,
 * que é comprado na lojinha de Background (aqui só se lê — não há preço nesta
 * folha, e por isso não há moeda nenhuma nela).
 *
 * WP4.12 (achado E4) vale aqui: sem progresso, NENHUM "0/N" — uma coluna de
 * zeros lê como boletim. A condição em palavras aparece sempre.
 */
export function ConquistasSheet({ language, missionProgress, claimed, onClaim, nav, shop, achievementProgress, missoesNota }: {
  /** Texto de apoio das missões antigas (só o ícone "!" de Missões usa); aparece na visão "Missões". */
  missoesNota?: string;
  language: Language;
  /** As conquistas com nível (`achievementProgress`): quando vêm, a folha ganha a visão "Com nível" (abre nela) ao lado das missões. */
  achievementProgress?: AchievementProgressMap;
  missionProgress: Record<string, number>;
  /** Conquistas já resgatadas (REGISTRO §56). Ausente = save não migrado: cumprida já vale como resgatada. */
  claimed?: readonly string[];
  /** O Resgatar (só no ícone "!" de Missões). Sem ele (prédio do Mercado) a cumprida só aponta onde resgatar. */
  onClaim?: (id: string) => void;
  /** Para onde a conquista leva (REGISTRO §62): só no ícone "!" (no Mercado o jogador já está comprando). */
  nav?: MissionNav;
  /** C2: só no prédio Conquistas do Mercado — liga o Comprar do cenário liberado. Sem isto (ícone "!" de Missões) o card só aponta o Mercado. */
  shop?: { ownedBackgrounds: readonly string[]; balance: number; onBuy: (itemId: string) => boolean };
}) {
  const isPt = language === 'pt-BR';
  /** C2: compra em dois toques (Comprar -> Confirmar), como na prateleira (D1). */
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ id: string; ok: boolean; msg: string } | null>(null);
  const [cat, setCat] = useState<MissionCategory>(MISSION_CATEGORIES[0]);
  const [visao, setVisao] = useState<'niveis' | 'missoes'>('niveis');
  /** Cenário tocado — abre a MESMA folha de prévia grande da lojinha de Background (ShopItemSheet). */
  const [preview, setPreview] = useState<{ item: ShopItem; missionId: string; buyable: boolean } | null>(null);
  const list = missionsInQueueOrder(
    MISSIONS.filter(m => m.category === cat),
    m => {
      const feita = isMissionComplete(m.id, missionProgress);
      return !feita ? 'open' : (claimed === undefined || claimed.includes(m.id)) ? 'claimed' : 'ready';
    },
  );

  const comNivel = achievementProgress !== undefined;
  const seletor = comNivel && (
    <PixelTabs
      variant="compact"
      items={[{ key: 'niveis', label: tx('Com nível', 'Leveled') }, { key: 'missoes', label: tx('Missões', 'Missions') }]}
      value={visao}
      onChange={setVisao}
      ariaLabel={tx('Tipo de conquista', 'Achievement type')}
    />
  );
  if (comNivel && visao === 'niveis') {
    return (
      <div data-conquistas="niveis" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {seletor}
        <p data-achievements-auto style={{ ...sm2Hint, margin: 0 }}>{tx('Prêmios são pagos automaticamente.', 'Rewards are paid automatically.')}</p>
        <AchievementLevelList progress={achievementProgress} language={language} />
      </div>
    );
  }

  return (
    <div data-conquistas style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {seletor}
      {missoesNota && <p data-achievements-hint style={{ ...sm2Hint, margin: 0 }}>{missoesNota}</p>}
      <div style={stickyHead}>
        <PixelTabs
          items={MISSION_CATEGORIES.map(c => ({ key: c, label: categoryLabel(c, isPt) }))}
          value={cat}
          onChange={setCat}
          ariaLabel={tx('Categoria das conquistas', 'Achievement category')}
        />
      </div>
      {/* H9 (01/10/2026, navegação do dono): cada conquista é um card que diz
          as DUAS coisas que a pessoa quer saber — COMO se ganha (a condição em
          palavras) e O QUE se ganha (a miniatura do cenário que ela libera). */}
      <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sm2-space-3, 12px)', listStyle: 'none', margin: 0, padding: 0 }}>
        {list.map(m => {
          const done = isMissionComplete(m.id, missionProgress);
          const resgatada = done && (!m.bgReward || claimed === undefined || claimed.includes(m.id));
          const go = resolveGo(nav, achievementTarget(m.category, m.id), language);
          const cur = Math.min(missionProgress[m.id] ?? 0, m.target);
          const reward = SHOP_ITEMS.find(i => i.id === m.bgReward);
          const rewardName = reward ? (isPt ? reward.namePt : reward.nameEn) : null;
          const thumb = reward ? bgThumb(reward.id) : null;
          return (
            <li
              key={m.id}
              data-mission={m.id}
              data-done={done || undefined}
              className="sm2-conq-card"
              style={{
                display: 'flex', flexDirection: 'column', gap: 10, padding: '12px',
                boxSizing: 'border-box', borderRadius: 'var(--sm2-radius-md)',
                // Concluída = anel `primary-ink`; em aberto = tracejado `muted`
                // (estado por FORMA, nunca por opacidade — D-L8). O fundo é o
                // do card do sistema (`surface-2`) nos dois estados — I2.
                border: done ? '1px solid var(--sm2-primary-ink)' : '1px dashed var(--sm2-muted)',
                backgroundColor: 'var(--sm2-surface-2)',
              }}
            >
              <div className="sm2-conq-topo" style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                {/* Ícone PELADO (regra do dono), 24 da escala viva. */}
                <Icon name={m.iconName} size={24} fill={done ? 1 : 0} tone={done ? 'primary' : 'muted'} />
                {go.onGo && !resgatada ? (
                  <button type="button" data-mission-go onClick={go.onGo} style={{ ...sm2Text, flex: 1, minWidth: 0, minHeight: 32, padding: 0, textAlign: 'left', fontWeight: 600, fontFamily: 'var(--sm2-font-display)', color: 'var(--sm2-ink)', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}>{isPt ? m.namePt : m.nameEn}</button>
                ) : (
                  <span style={{ ...sm2Text, flex: 1, minWidth: 0, fontWeight: 600, fontFamily: 'var(--sm2-font-display)', color: 'var(--sm2-ink)' }}>{isPt ? m.namePt : m.nameEn}</span>
                )}
                {/* 29/11/2026 (dono): cada conquista tem um "?" em círculo no CANTO do card. `trigger` próprio = nunca é recolhido no "i" da moldura. */}
                <InfoTip language={language} label={isPt ? `Como ganhar: ${m.namePt}` : `How to earn: ${m.nameEn}`} align="right" className="sm2-conq-ajuda"
                  trigger={<span className="sm2-conq-q" aria-hidden="true">?</span>}>
                  <span data-mission-how style={{ display: 'block' }}>{isPt ? m.descPt : m.descEn}</span>
                  {rewardName && !done && (
                    <span style={{ display: 'block', marginTop: 6 }}>
                      {tx('Cenário exclusivo: a lojinha de Background libera quando esta conquista fecha.', 'Exclusive scene: the Background stall unlocks it when this achievement is done.')}
                    </span>
                  )}
                </InfoTip>
                {resgatada ? (
                  <Icon name="check_circle" size={24} fill={1} tone="primary" label={tx('resgatada', 'claimed')} />
                ) : done ? (
                  onClaim ? (
                    <button type="button" data-claim-mission={m.id} style={sm2Button('primary', false, 'sm')} onClick={() => onClaim(m.id)}><Icon name="check" size={20} tone="inherit" />{tx('Resgatar', 'Claim')}</button>
                  ) : (
                    <span data-claim-hint style={{ ...sm2Hint, flex: 'none' }}>{tx('Resgate em Missões (!)', 'Claim in Missions (!)')}</span>
                  )
                ) : m.target > 1 && cur > 0 ? (
                  <span className="sm2-num" style={{ ...sm2Hint, flex: 'none', whiteSpace: 'nowrap' }}>{cur}/{m.target}</span>
                ) : null}
              </div>
              {go.lockNote && !resgatada && <p data-mission-lock style={{ ...sm2Hint, margin: 0 }}>{go.lockNote}</p>}
              {rewardName && (
                <div data-mission-reward style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    data-mission-preview={reward!.id}
                    aria-label={isPt ? `Ver ${rewardName}` : `View ${rewardName}`}
                    onClick={() => setPreview({ item: reward!, missionId: m.id, buyable: !!shop && resgatada && !shop.ownedBackgrounds.includes(reward!.id) })}
                    style={{ padding: 0, border: 'none', background: 'none', cursor: 'pointer', flex: 'none', display: 'flex' }}
                  >
                  <MiniGlass size={52} style={{ width: 96, height: 52, flex: 'none' }}>
                    {thumb
                      ? <img src={thumb} alt="" width={96} height={52} className="sm2-shop-bg" />
                      : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: PET_BACKGROUNDS[reward!.id]?.css }} />}
                    {!resgatada && <span aria-hidden="true" className="sm2-shop-veil" />}
                  </MiniGlass>
                  </button>
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ ...sm2Hint, letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600 }}>
                      {tx('O que ganha', 'What you get')}
                    </span>
                    <RewardPill><Icon name="palette" size={20} fill={1} tone="gold" />{rewardName}</RewardPill>
                    {resgatada && !shop && (
                      <span data-mission-buy-hint style={sm2Hint}>{tx('Resgatada — compre na lojinha de Background, no Mercado.', 'Claimed — buy it in the Background stall at the Market.')}</span>
                    )}
                    {done && !resgatada && (
                      <span style={sm2Hint}>{tx('Resgate para liberar a compra no Mercado.', 'Claim it to unlock buying at the Market.')}</span>
                    )}
                    {aviso?.id === m.id && <span role="status" data-mission-buy-flash style={sm2Hint}>{aviso.msg}</span>}
                  </span>
                  {/* C2: bloqueado = cadeado; liberado = Comprar + preço (ou "Seu" se já comprou). */}
                  {!resgatada ? (
                    <span data-mission-locked aria-label={tx('bloqueado', 'locked')} style={{ ...sm2Hint, flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <PixelIcon src={STATUS_ICON_ART.cadeado} size={20} />
                      {tx('bloqueado', 'locked')}
                    </span>
                  ) : shop && reward ? (
                    shop.ownedBackgrounds.includes(reward.id) ? (
                      <span data-mission-owned style={{ ...sm2Hint, flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="check_circle" size={20} fill={1} tone="primary" />
                        {tx('Seu', 'Yours')}
                      </span>
                    ) : confirmando === m.id ? (
                      <button type="button" data-mission-buy-confirm={reward.id} aria-label={isPt ? `Confirmar ${reward.price} Bits` : `Confirm ${reward.price} Bits`} style={{ ...sm2Button('primary', false, 'sm'), flex: 'none' }}
                        onClick={() => {
                          setConfirmando(null);
                          const ok = shop.onBuy(reward.id);
                          setAviso({ id: m.id, ok, msg: ok ? (isPt ? `${rewardName} comprado.` : `${rewardName} purchased.`) : (isPt ? `Saldo insuficiente para ${rewardName}.` : `Not enough to buy ${rewardName}.`) });
                        }}>
                        {tx('Confirmar', 'Confirm')} <BitsAmount value={reward.price} size={16} style={{ color: 'inherit' }} />
                      </button>
                    ) : (
                      <button type="button" data-mission-buy={reward.id} style={{ ...sm2Button('primary', shop.balance < reward.price, 'sm'), flex: 'none' }}
                        aria-label={isPt ? `Comprar ${rewardName} por ${reward.price} Bits` : `Buy ${rewardName} for ${reward.price} Bits`}
                        onClick={() => {
                          if (shop.balance < reward.price) { setAviso({ id: m.id, ok: false, msg: isPt ? `Faltam Bits para ${rewardName}. Eles vêm dos minijogos.` : `Not enough Bits for ${rewardName} yet. They come from the minigames.` }); return; }
                          setAviso(null);
                          setConfirmando(m.id);
                        }}>
                        {tx('Comprar', 'Buy')} · <BitsAmount value={reward.price} size={16} style={{ color: 'inherit' }} />
                      </button>
                    )
                  ) : null}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <ShopItemSheet
        item={preview?.item ?? null}
        language={language}
        currency="bits"
        balance={shop?.balance ?? 0}
        owned={!!preview && !!shop && shop.ownedBackgrounds.includes(preview.item.id)}
        equipped={false}
        hidePrimary={!preview?.buyable}
        onClose={() => setPreview(null)}
        onBuy={it => {
          const mid = preview?.missionId;
          setPreview(null);
          if (!shop || !mid) return;
          const nome = isPt ? it.namePt : it.nameEn;
          if (shop.balance < it.price) { setAviso({ id: mid, ok: false, msg: isPt ? `Faltam Bits para ${nome}. Eles vêm dos minijogos.` : `Not enough Bits for ${nome} yet. They come from the minigames.` }); return; }
          setAviso(null);
          setConfirmando(mid);
        }}
        onEquip={() => setPreview(null)}
        bitsPrice={(v, dim) => <BitsAmount value={v} size={16} style={dim ? { color: 'var(--sm2-muted)' } : undefined} />}
        emblemPrice={(v) => <span className="sm2-num">{v}</span>}
      />
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// CAMBISTA (30/10/2026, dono) — o prédio da troca. Abas: Bits (a troca Créditos → Bits e o convite
// passivo, que moravam na lojinha de Itens), Essências (compra por Créditos no servidor, §205;
// sem campo novo no save) e Outros (reservada para futuros itens, como energia).
// ─────────────────────────────────────────────────────────────────────────────

export type CambistaTab = 'bits' | 'essences' | 'other';
export const CAMBISTA_TABS: readonly CambistaTab[] = ['bits', 'essences', 'other'];

export interface CambistaSheetProps {
  language: Language;
  credits: number;
  onExchangeCredits: (packId: string) => Promise<boolean | BitsExchangeOutcome>;
  /** §386 (A4c): abre a compra de Créditos que já existe (atalho quando falta saldo). */
  onGetCredits?: () => void;
  /** §386: reenvia os pacotes de Bits pendentes ao abrir (o servidor só devolve o que já tinha entregue). */
  onRecoverPendingBits?: () => void;
  /** WP5.1 — o canal PASSIVO. `demo` vê o convite permanente na aba Bits (a do dinheiro real). */
  accountTier?: 'demo' | 'paid';
  onUnlock?: () => void;
  /** Elementos desbloqueados na Biblioteca (`defeatedElements`): o resto aparece como "???". */
  unlockedElements?: readonly string[];
  /** Saldo de essências (só para mostrar "você tem N" e o teto). */
  essences?: Record<string, number>;
  /** §205: compra no SERVIDOR (preço, saldo e trancado decididos lá). Sem a prop, a lista é só vitrine. */
  onBuyEssence?: (element: string, qty: number) => Promise<boolean>;
  /** Aba Outros (24/11/2026): Recuperar energia/vida por Créditos (servidor cobra e conta o teto semanal). Sem a prop, os botões ficam desabilitados. */
  onBuyRecovery?: (kind: RecoveryKind) => Promise<{ ok: boolean; reason?: string }>;
  recoveryState?: { energy: number; maxEnergy: number; hp: number; maxHp: number };
}

export function CambistaSheet({ language, credits, onExchangeCredits, onRecoverPendingBits, onGetCredits, accountTier, onUnlock, unlockedElements, essences, onBuyEssence, onBuyRecovery, recoveryState }: CambistaSheetProps) {
  const isPt = language === 'pt-BR';
  const [tab, setTab] = useState<CambistaTab>('bits');
  const [slots, setSlots] = useState<(string | null)[]>(emptySlots);
  const { flash, say } = useShopFlash();
  const [pendingEss, setPendingEss] = useState<string | null>(null);
  const [buyingEss, setBuyingEss] = useState(false);
  const [buyingRec, setBuyingRec] = useState<RecoveryKind | null>(null);
  const [recMsg, setRecMsg] = useState<string | null>(null);
  /** Recuperar energia/vida: o servidor cobra e recusa com weekly-cap (volta na próxima semana); cheio e saldo bloqueiam o botão. */
  const doRecovery = async (kind: RecoveryKind) => {
    if (!onBuyRecovery) return;
    setBuyingRec(kind); setRecMsg(null);
    try {
      const r = await onBuyRecovery(kind);
      setRecMsg(r.ok
        ? (tx('Feito!', 'Done!'))
        : r.reason === 'weekly-cap'
          ? (tx('Limite semanal atingido: volta na próxima semana.', 'Weekly limit reached: back next week.'))
          : r.reason === 'insufficient'
            ? (tx('Diamantes insuficientes.', 'Not enough Diamonds.'))
            : r.reason === 'full'
              ? (tx('Já está cheio.', 'Already full.'))
              : (tx('A troca não foi concluída. Tente de novo.', 'The trade did not go through. Try again.')));
    } finally { setBuyingRec(null); }
  };
  const confirmEssence = async (qty: number) => {
    const id = pendingEss;
    if (!id || !onBuyEssence) return;
    setPendingEss(null);
    setBuyingEss(true);
    try { await onBuyEssence(id, qty); } finally { setBuyingEss(false); }
  };
  const label = (t: CambistaTab) => t === 'bits' ? 'Bits' : t === 'essences' ? (tx('Essências', 'Essences')) : (tx('Outros', 'Other'));
  return (
    <div data-cambista data-cambista-tab={tab} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={stickyHead}>
        <PixelTabs
          items={CAMBISTA_TABS.map(t => ({ key: t, label: label(t) }))}
          value={tab}
          onChange={setTab}
          ariaLabel={tx('O que o Cambista troca', 'What the Exchanger trades')}
        />
        {tab === 'bits' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ShopStatus flash={flash} idle={idleLine('credits', isPt)} language={language} />
            </div>
            <CurrencyBalance currency="credits" value={credits} language={language} />
          </div>
        )}
      </div>

      {tab === 'bits' && (
        <>
          <CreditExchange language={language} credits={credits} onExchangeCredits={onExchangeCredits} onRecoverPending={onRecoverPendingBits} onGetCredits={onGetCredits} say={say} />
          {/* ─── O CONVITE PERMANENTE (WP5.1, canal PASSIVO) ───────────────
              A pessoa ENCONTRA: fora do cap semanal, não some com `offerDismissed`, sem ×.
              Mora na aba do dinheiro real, DEPOIS do que a pessoa veio ver. */}
          {tab === 'bits' && accountTier === 'demo' && onUnlock && !isDesktopStore() && (
            <section data-unlock-passive style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <p style={{ ...sm2Hint, margin: 0 }}>
                {tx('Sem pressa: isto fica aqui sempre que você quiser olhar.', 'No rush — this stays here whenever you want to look.')}
              </p>
              <div style={{ maxWidth: 280 }}>
                <UnlockNudge language={language} reason="shop" onOpen={onUnlock} />
              </div>
            </section>
          )}
        </>
      )}

      {tab === 'essences' && (
        <section data-cambista-essences aria-label={tx('Essências', 'Essences')} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <p style={{ ...sm2Hint, margin: 0, flex: 1, minWidth: 0 }}>
              {tx('Essências por Diamantes: 1 por elemento base, 2 por par, 3 por tripla. Pacote de 5 sai com 10% de desconto.', 'Essences for Diamonds: 1 per base element, 2 per pair, 3 per triple. A pack of 5 is 10% off.')}
            </p>
            <CurrencyBalance currency="credits" value={credits} language={language} />
          </div>
          <ElementBaseSlots slots={slots} isPt={isPt} onChange={(i, id) => setSlots(v => v.map((x, j) => (j === i ? id : x)))} />
          <ul data-cambista-essence-list style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 2, maxHeight: 320, overflowY: 'auto' }}>
            {elementsMatchingBases(slots, ESSENCE_ELEMENT_IDS).map(id => {
              const known = isPotionUnlocked(id, unlockedElements);
              const name = known ? essenceName(id, isPt) : '???';
              return (
                <li key={id} data-essence-row={id} data-essence-locked={known ? undefined : ''} style={{ opacity: known ? 1 : 0.6, minHeight: 40, display: 'flex', alignItems: 'center', gap: 8, ...sm2Text }}>
                  {known ? <ElementIcon id={id} size={24} /> : <span aria-hidden="true" style={{ width: 24, textAlign: 'center' }}>?</span>}
                  <span style={{ flex: 1, minWidth: 0 }} aria-label={known ? undefined : (tx('Elemento ainda não desbloqueado no Drive', 'Element not yet unlocked in the Drive'))}>
                    {name}
                  </span>
                  {known && onBuyEssence ? (
                    <button
                      type="button"
                      data-essence-buy
                      disabled={buyingEss}
                      aria-label={isPt ? `Comprar ${name}, ${diamondsText(essenceUnitPrice(id))} cada` : `Buy ${name}, ${diamondsText(essenceUnitPrice(id))} each`}
                      onClick={() => setPendingEss(id)}
                      style={{ ...sm2Button('outline', buyingEss), flexShrink: 0, padding: '4px 10px', gap: 4 }}
                    >
                      <span>{tx('Comprar', 'Buy')}</span>
                      <CreditIcon size={20} />
                      <span className="sm2-num" data-essence-price>{essenceUnitPrice(id)}</span>
                    </button>
                  ) : (
                    <span style={{ ...sm2Hint, flexShrink: 0 }}>{known ? (isPt ? `${essenceUnitPrice(id)} Créd.` : `${essenceUnitPrice(id)} Cr.`) : tx('trancado', 'locked')}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <EssenceBuySheet
            id={pendingEss}
            language={language}
            credits={credits}
            owned={pendingEss ? (essences?.[pendingEss] ?? 0) : 0}
            busy={buyingEss}
            onCancel={() => setPendingEss(null)}
            onConfirm={qty => { void confirmEssence(qty); }}
          />
        </section>
      )}

      {tab === 'other' && (
        <div data-cambista-other style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(['energy', 'life'] as const).map(kind => {
            const item = RECOVERY_ITEMS[kind];
            const st = recoveryState ?? { energy: 0, maxEnergy: 1, hp: 0, maxHp: 1 };
            const bloqueio = recoveryBlock(kind, { credits, ...st });
            const off = !onBuyRecovery || bloqueio !== null || buyingRec !== null;
            const nome = kind === 'energy' ? (tx('Recuperar energia', 'Recover energy')) : (tx('Recuperar vida', 'Recover life'));
            const efeito = kind === 'energy' ? (isPt ? `+${item.restores} de energia` : `+${item.restores} energy`) : (isPt ? `+${item.restores} coração` : `+${item.restores} heart`);
            return (
              <div key={kind} data-recovery-item={kind} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, border: '1px solid var(--sm2-line)', background: 'var(--sm2-surface-2)' }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ ...sm2Text, display: 'block', fontWeight: 600 }}>{nome}</span>
                  <span style={{ ...sm2Hint, display: 'block' }}>{efeito}{' · '}{isPt ? `até ${item.weeklyCap} por semana` : `up to ${item.weeklyCap} per week`}</span>
                  {bloqueio && recoveryState && <span data-recovery-why style={{ ...sm2Hint, display: 'block' }}>{bloqueio === 'full' ? (tx('Já está cheio', 'Already full')) : (tx('Diamantes insuficientes', 'Not enough Diamonds'))}</span>}
                </span>
                <button type="button" data-recovery-buy={kind} disabled={off} aria-disabled={off ? true : undefined} onClick={() => void doRecovery(kind)} style={{ ...sm2Button('primary', off), flexShrink: 0 }}>
                  <span className="sm2-num">{item.credits}</span>{' '}{tx('Diam.', 'Diamonds')}
                </button>
              </div>
            );
          })}
          {recMsg && <p role="status" data-recovery-msg style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>{recMsg}</p>}
        </div>
      )}
    </div>
  );
}
