import { describe, it, expect } from 'vitest';
import { DREAM_CATALOG } from './restWindow';
import { DREAM_ITEMS, DREAM_DECOR, dreamItemName } from './dreamItems';
import { DREAM_ITEM_ART } from './dreamItemArt';
import { dreamTwin, grantDreamTwin } from './dreamDecorTwin';
import { ALL_SHOP_ITEMS, isDreamReward } from './shop';
import { shopBuyRefusal } from './shopBuy';

const lendarios = DREAM_CATALOG.filter(d => d.rarity === 'legendary').map(d => d.id);

describe('objetos dos sonhos', () => {
  it('o mapa cobre os 31 sonhos do catálogo, sem sobra', () => {
    expect(DREAM_CATALOG).toHaveLength(31);
    expect(Object.keys(DREAM_ITEMS).sort()).toEqual(DREAM_CATALOG.map(d => d.id).sort());
    for (const d of DREAM_CATALOG) expect(DREAM_ITEMS[d.id].en && DREAM_ITEMS[d.id].pt, d.id).toBeTruthy();
  });
  it('nome do objeto por idioma; sem entrada cai no nome da cena', () => {
    const d = DREAM_CATALOG[0];
    expect(dreamItemName(d, false)).toBe('Cloud Tuft');
    expect(dreamItemName(d, true)).toBe('Tufo de Nuvem');
    expect(dreamItemName({ id: 'x', labelEn: 'Scene', labelPt: 'Cena' }, false)).toBe('Scene');
  });
  it('sem PNG instalado a arte é vazia: o chamador usa o emoji de reserva', () => {
    for (const d of DREAM_CATALOG) expect(DREAM_ITEM_ART[d.id] === undefined || typeof DREAM_ITEM_ART[d.id] === 'string').toBe(true);
  });
});

describe('decoração do sonho lendário (dono, 20/12/2026)', () => {
  it('são 9, exatamente os lendários, e existem no catálogo como mobília sem preço e fora da venda', () => {
    expect(Object.keys(DREAM_DECOR).sort()).toEqual([...lendarios].sort());
    expect(lendarios).toHaveLength(9);
    for (const { id } of Object.values(DREAM_DECOR)) {
      const item = ALL_SHOP_ITEMS.find(i => i.id === id)!;
      expect(item.kind).toBe('furniture');
      expect(item.price).toBe(0);
      expect(isDreamReward(item)).toBe(true);
      expect(shopBuyRefusal({ gamePoints: 1e9, emblems: 1e9 } as never, item)).toBe('not-for-sale');
    }
  });
  it('1ª vez do lendário dá a decoração; a 2ª não; idempotente', () => {
    const id = lendarios[0];
    const decor = DREAM_DECOR[id].id;
    expect(grantDreamTwin([], id, true)).toEqual([decor]);
    expect(grantDreamTwin(undefined, id, true)).toEqual([decor]);
    const owned = [decor];
    expect(grantDreamTwin(owned, id, true)).toBe(owned);
    const outro = ['furn-chair'];
    expect(grantDreamTwin(outro, id, false)).toBe(outro);
  });
  it('comum e raro nunca dão decoração, mesmo na 1ª vez; os antigos gêmeos saíram', () => {
    for (const d of DREAM_CATALOG.filter(x => x.rarity !== 'legendary')) {
      expect(dreamTwin(d.id), d.id).toBeNull();
      const owned = ['furn-chair'];
      expect(grantDreamTwin(owned, d.id, true)).toBe(owned);
    }
    expect(dreamTwin(null)).toBeNull();
  });
});
