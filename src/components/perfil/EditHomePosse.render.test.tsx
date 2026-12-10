// @vitest-environment jsdom
/**
 * D-55: o possuído saiu do Mercado; cenário e decoração se equipam em Editar Home (Configurações › Perfil).
 * Inclui o que a Guilda deu e não se compra (`bg-guild-*`, Concha da Maré) e o conjunto da assinatura.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { EditHomeScreen } from './EditHomeScreen';
import { MercadoStallSheet } from '../mercado/MercadoSheets';
import { ALL_SHOP_ITEMS, GUILD_ITEMS, SHOP_ITEMS, SUBSCRIPTION_ITEMS, TOURNAMENT_ITEMS, isGuildReward } from '../../utils/shop';
import { stallItems, tournamentShopItems, MERCADO_STALLS, STALL_CURRENCIES } from '../../utils/mercadoCatalog';
import { shopBuyRefusal, applyShopBuy } from '../../utils/shopBuy';
import { isShopItemUnlocked } from '../../utils/missions';
import { DECOR_ART } from '../../utils/decorArt';
import { PET_BACKGROUNDS } from '../../utils/backgrounds';
import { RAID_TROPHY_ID, GROVE_STAGES } from '../../utils/guildRules';

afterEach(cleanup);

type Props = Parameters<typeof EditHomeScreen>[0];
function abrir(over: Partial<Props> = {}) {
  const onSave = vi.fn();
  renderWithCss(<EditHomeScreen language="pt-BR" ownedFurniture={[]} equippedDecor={{}} equippedBackground="bg-room" ownedBackgrounds={['bg-room']} onSave={onSave} onClose={() => {}} {...over} />);
  return onSave;
}
const click = (sel: string) => fireEvent.click(document.querySelector(sel)!);
const save = () => click('[data-edit-home-save]');

describe('seletor de cenário e decoração em Editar Home', () => {
  it('equipa cenário do Bosque e do trimestre que a pessoa tem', () => {
    const sub = SUBSCRIPTION_ITEMS.find(i => i.kind === 'bg')!;
    for (const id of [`bg-guild-${GROVE_STAGES[0]}`, sub.id]) {
      expect(PET_BACKGROUNDS[id], id).toBeTruthy();
      const onSave = abrir({ ownedBackgrounds: ['bg-room', id] });
      click('[data-edit-bg-open]');
      click(`[data-edit-bg-option="${id}"]`);
      save();
      expect(onSave).toHaveBeenCalledWith({}, id);
      cleanup();
    }
  });

  it('desequipa o cenário com "Vazio"', () => {
    const onSave = abrir();
    click('[data-edit-bg-open]');
    click('[data-edit-bg-option="empty"]');
    save();
    expect(onSave).toHaveBeenCalledWith({}, null);
  });

  it('Concha da Maré: equipa no espaço `trophy` e desequipa', () => {
    const bg = Object.keys(PET_BACKGROUNDS).find(id => PET_BACKGROUNDS[id].slots.includes('trophy') && PET_BACKGROUNDS[id].setting !== 'void')!;
    const onSave = abrir({ equippedBackground: bg, ownedFurniture: [RAID_TROPHY_ID] });
    click('[data-edit-slot="trophy"]');
    click(`[data-edit-option="${RAID_TROPHY_ID}"]`);
    save();
    expect(onSave).toHaveBeenLastCalledWith({ trophy: RAID_TROPHY_ID }, bg);
    cleanup();
    const off = abrir({ equippedBackground: bg, ownedFurniture: [RAID_TROPHY_ID], equippedDecor: { trophy: RAID_TROPHY_ID } });
    click('[data-edit-slot="trophy"]');
    click('[data-edit-option="empty"]');
    save();
    expect(off).toHaveBeenLastCalledWith({}, bg);
  });
});

describe('Concha da Maré: conquista, nunca compra', () => {
  it('não possuída: não aparece em NENHUMA vitrine (nem com Emblemas de sobra)', () => {
    renderWithCss(<MercadoStallSheet language="pt-BR" points={999} emblems={999} stall="decoracao" ownedBackgrounds={[]} equippedBackground={null} ownedFurniture={[]} equippedDecor={{}} missionProgress={{}} onBuy={() => true} onEquip={() => {}} onEquipFurniture={() => {}} />);
    expect(document.body.textContent).not.toContain('Concha da Maré');
    for (const stall of MERCADO_STALLS) for (const c of STALL_CURRENCIES[stall]) {
      expect(stallItems(stall, c).map(i => i.id)).not.toContain(RAID_TROPHY_ID);
    }
    expect(tournamentShopItems().map(i => i.id)).not.toContain(RAID_TROPHY_ID);
    expect(SHOP_ITEMS.map(i => i.id)).not.toContain(RAID_TROPHY_ID);
    expect(TOURNAMENT_ITEMS.map(i => i.id)).not.toContain(RAID_TROPHY_ID);
  });

  it('catálogo: existe, é decoração do slot `trophy`, sem preço, travada por missão inexistente e com arte', () => {
    const item = ALL_SHOP_ITEMS.find(i => i.id === RAID_TROPHY_ID)!;
    expect(item).toBeTruthy();
    expect(GUILD_ITEMS).toContain(item);
    expect(isGuildReward(item)).toBe(true);
    expect(item).toMatchObject({ kind: 'furniture', slot: 'trophy', fits: 'any', price: 0 });
    expect(item.currency).toBeUndefined();
    expect(item.unlock?.kind).toBe('mission');
    expect(item.nameEn).toBe('Tide shell');
    expect(DECOR_ART[RAID_TROPHY_ID]).toMatch(/trophy-concha-mare/); // arte real da rodada 3 (era o placeholder em SVG)
    // paleta do Visor: nada de magenta/roxo/rosa no placeholder
    expect(decodeURIComponent(DECOR_ART[RAID_TROPHY_ID])).not.toMatch(/#(?:f0f|ff00ff|8b5cf6|a855f7|ec4899|d946ef)/i);
  });

  it('NÃO é vendável por caminho nenhum: destravada de mentira, sem saldo ou com saldo, a compra é recusada', () => {
    const item = ALL_SHOP_ITEMS.find(i => i.id === RAID_TROPHY_ID)!;
    expect(isShopItemUnlocked(item, {})).toBe(false);
    expect(isShopItemUnlocked(item, { [(item.unlock as { missionId: string }).missionId]: 999 })).toBe(false);
    const rico = { gamePoints: 9999, emblems: 9999, foodInventory: {}, ownedFurniture: [] as string[] };
    expect(shopBuyRefusal(rico, item)).toBe('not-for-sale');
    const r = applyShopBuy(rico, item);
    expect(r.refused).toBe('not-for-sale');
    expect(r.state).toBe(rico);
  });

  it('a compra de item comum continua funcionando (a trava é só da conquista)', () => {
    const chip = SHOP_ITEMS.find(i => i.kind === 'chip')!;
    expect(shopBuyRefusal({ gamePoints: chip.price, foodInventory: {} }, chip)).toBeUndefined();
  });
});

describe('D-55: o possuído que não cabe continua visível em Editar Home', () => {
  const sofa = ALL_SHOP_ITEMS.find(i => i.kind === 'furniture' && i.fits === 'indoor')!;
  const aberto = Object.keys(PET_BACKGROUNDS).find(id => PET_BACKGROUNDS[id].setting === 'outdoor')!;

  it('lista a peça com o porquê; sem cenário não diz que "o cenário não aceita"', () => {
    abrir({ equippedBackground: aberto, ownedFurniture: [sofa.id] });
    expect(document.querySelector(`[data-edit-home-waiting-item="${sofa.id}"]`)).not.toBeNull();
    expect(document.querySelector('[data-edit-home-waiting]')!.textContent).toContain('não aceita estas peças');
    cleanup();
    abrir({ equippedBackground: null, ownedFurniture: [sofa.id] });
    expect(document.querySelector(`[data-edit-home-waiting-item="${sofa.id}"]`)).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/cenário não aceita/);
    expect(document.body.textContent).toContain('escolher um cenário');
  });

  it('"Ver a loja de Decoração" abre a lojinha de Decoração', () => {
    expect(readFileSync('src/App.tsx', 'utf8')).toContain("onOpenShop: () => { setPendingSheet({ area: 'mercado', lot: 'decoracao' })");
  });
});
