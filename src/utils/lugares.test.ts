import { describe, it, expect } from 'vitest';
import { LUGARES, conviteDoLugar, entregarAchado, lugarAConvidar, lugaresAbertos } from './lugares';
import { ALL_SHOP_ITEMS, SHOP_ITEMS, TOURNAMENT_ITEMS } from './shop';
import { isShopItemUnlocked } from './missions';
import { DECOR_ART } from './decorArt';
import { frameById } from './frames';

const t = (iso: string) => Date.parse(iso);
const abertos = (servidor: unknown, iso: string, s = {}) => lugaresAbertos(s, servidor, t(iso)).map(l => l.id);

describe('Além dos Portões: quando cada lugar abre', () => {
  it('padrão embutido: o 1º na virada de janeiro, o 2º em 15/01, os outros sem data', () => {
    expect(abertos(undefined, '2027-01-01T02:59:59Z')).toEqual([]);
    expect(abertos(undefined, '2027-01-01T03:00:00Z')).toEqual(['mar-suspenso']);
    expect(abertos(undefined, '2027-01-15T03:00:00Z')).toEqual(['mar-suspenso', 'campina-de-vidro']);
    expect(abertos(undefined, '2030-01-01T00:00:00Z')).toHaveLength(2);
  });
  it('a data do servidor manda (adianta, adia, fecha com null); resposta torta cai no embutido', () => {
    expect(abertos({ 'floresta-que-anda': '2027-01-20T03:00:00Z' }, '2027-01-21T00:00:00Z')).toContain('floresta-que-anda');
    expect(abertos({ 'campina-de-vidro': null }, '2027-02-01T00:00:00Z')).toEqual(['mar-suspenso']);
    for (const torto of [null, 'x', 7, { 'mar-suspenso': 'amanhã' }, { 'mar-suspenso': 5 }]) {
      expect(abertos(torto, '2027-01-02T00:00:00Z')).toEqual(['mar-suspenso']);
    }
  });
  it('quem já visitou nunca perde o lugar', () => {
    expect(abertos({ 'mar-suspenso': null }, '2027-06-01T00:00:00Z', { ownedFurniture: ['furn-jan27-gota'] })).toContain('mar-suspenso');
  });
});

describe('o achado e o convite', () => {
  it('entra uma vez só: toque duplo, recarga e fusão da nuvem não duplicam', () => {
    const um = entregarAchado({ ownedFurniture: ['furn-sofa'] }, 'mar-suspenso');
    expect(um.ownedFurniture).toEqual(['furn-sofa', 'furn-jan27-gota']);
    expect(entregarAchado(um, 'mar-suspenso')).toBe(um);
    expect(entregarAchado(JSON.parse(JSON.stringify(um)), 'mar-suspenso').ownedFurniture).toHaveLength(2);
  });
  it('emprestado à casa da guilda ainda é da pessoa: revisitar não dá outro', () => {
    const s = { ownedFurniture: [], guildDonatedItem: 'furn-jan27-gota' };
    expect(entregarAchado(s, 'mar-suspenso')).toBe(s);
  });
  it('convida um lugar por vez, e nunca de novo depois de mostrado ou visitado', () => {
    const agora = t('2027-01-16T00:00:00Z');
    expect(lugarAConvidar({}, undefined, agora)).toBe('mar-suspenso');
    expect(lugarAConvidar({ grants: { [conviteDoLugar('mar-suspenso')]: true } }, undefined, agora)).toBe('campina-de-vidro');
    expect(lugarAConvidar({ ownedFurniture: ['furn-jan27-gota', 'furn-jan27-folha'] }, undefined, agora)).toBeNull();
  });
  it('nenhum achado está à venda, e todos resolvem item, espaço e arte; a moldura existe', () => {
    const vendidos = new Set([...SHOP_ITEMS, ...TOURNAMENT_ITEMS].map(i => i.id));
    for (const { achado } of LUGARES) {
      const item = ALL_SHOP_ITEMS.find(i => i.id === achado.id)!;
      expect(item, achado.id).toMatchObject({ kind: 'furniture', slot: achado.slot, price: 0 });
      expect(vendidos.has(achado.id)).toBe(false);
      expect(isShopItemUnlocked(item, {}, true)).toBe(false);
      expect(DECOR_ART[achado.id]).toBeTruthy();
    }
    expect(frameById('moldura-arco-do-portao')?.origin).toBe('event');
  });
});
