import { describe, it, expect } from 'vitest';
import {
  HEX_COSTS, hexItemId, parseHexItem, hexValuesOf, hexCost, sanitizeHexsmith, hexForgeRefusal, forgeHexItem,
  equipHexItem, unequipHexSlot, hexOverrides, HEX_SLOTS, hexIdentity, type HexForgeState,
} from './hexsmith';
import { fighterIdentityFromFx } from './fighterIdentity';
import { potionKey } from './elementPotion';
import { ESSENCE_ELEMENT_IDS } from './elementDex';

const rico = (over: Partial<HexForgeState> = {}): HexForgeState => ({
  foodInventory: { [potionKey('agua')]: 5 },
  gamePoints: 10_000,
  equipment: { owned: [], equipped: {}, fragments: 200 },
  ...over,
});

describe('hexsmith — catálogo', () => {
  it('cinco slots, ids válidos e inválidos', () => {
    expect(HEX_SLOTS).toEqual(['coroa', 'amuleto', 'garra', 'couraca', 'luvas', 'especial']);
    expect(parseHexItem('garra:agua')).toEqual({ slot: 'garra', value: 'agua' });
    expect(parseHexItem('coroa:heal')).toEqual({ slot: 'coroa', value: 'heal' });
    expect(parseHexItem('luvas:magic')).toEqual({ slot: 'luvas', value: 'magic' });
    for (const bad of ['garra:nao_existe', 'coroa:agua', 'luvas:agua', 'chapeu:agua', ':agua', 'garra', 42, null]) {
      expect(parseHexItem(bad)).toBeUndefined();
    }
  });
  it('slots de elemento aceitam os 273 elementos com poção', () => {
    expect(hexValuesOf('amuleto')).toBe(ESSENCE_ELEMENT_IDS);
    expect(ESSENCE_ELEMENT_IDS.length).toBe(273);
    expect(hexValuesOf('coroa').length).toBe(13); // 7 famílias + 3 efeitos + 3 famílias só de Coroa (H2) efeitos (hot, slow, silence)
    expect(hexValuesOf('luvas')).toEqual(['magic', 'ranged-slash', 'melee-slash', 'melee-smash']);
  });
  it('custos: elemento paga poções do próprio elemento; coroa e luvas pagam fragmentos + Bits', () => {
    expect(hexCost('couraca:agua')).toEqual({ ...HEX_COSTS.element, potionElement: 'agua' });
    expect(hexCost('coroa:dot')).toEqual(HEX_COSTS.coroa);
    expect(hexCost('luvas:melee-slash')).toEqual(HEX_COSTS.luvas);
    expect(hexCost('x')).toBeUndefined();
  });
});

describe('hexsmith — forjar', () => {
  it('paga tudo, entra na posse e equipa se o slot estava vazio', () => {
    const s = forgeHexItem(rico(), 'garra:agua');
    expect(s.foodInventory[potionKey('agua')]).toBe(5 - HEX_COSTS.element.potions);
    expect(s.gamePoints).toBe(10_000 - HEX_COSTS.element.bits);
    expect(s.hexsmith).toEqual({ owned: ['garra:agua'], equipped: { garra: 'garra:agua' } });
  });
  it('não troca o que já estava equipado no slot', () => {
    const s0 = { ...rico({ foodInventory: { [potionKey('agua')]: 3, [potionKey('fogo')]: 3 } }) };
    const s1 = forgeHexItem(forgeHexItem(s0, 'garra:agua'), 'garra:fogo');
    expect(s1.hexsmith!.owned).toEqual(['garra:agua', 'garra:fogo']);
    expect(s1.hexsmith!.equipped.garra).toBe('garra:agua');
  });
  it('recusa motivada e devolve o MESMO objeto', () => {
    const pobre = rico({ foodInventory: {} });
    expect(hexForgeRefusal(pobre, 'garra:agua')).toBe('potions');
    expect(forgeHexItem(pobre, 'garra:agua')).toBe(pobre);
    expect(hexForgeRefusal(rico({ equipment: { owned: [], equipped: {}, fragments: 0 } }), 'coroa:heal')).toBe('fragments');
    expect(hexForgeRefusal(rico({ gamePoints: 10 }), 'garra:agua')).toBe('bits');
    expect(hexForgeRefusal(rico(), 'x:y')).toBe('invalid');
    const tem = forgeHexItem(rico(), 'garra:agua');
    expect(hexForgeRefusal(tem, 'garra:agua')).toBe('owned');
  });
  it('§373: o Bit de Crédito também paga (antes só Bits ganhos); sem saldo, recusa por bits', () => {
    const s = rico({ gamePoints: 2000, bitsOrigin: { day: 'd', free: 0, fromCredits: 0, paidLeft: 2000 } as never });
    expect(hexForgeRefusal(s, 'garra:agua')).toBeUndefined();
    expect(hexForgeRefusal(rico({ gamePoints: 0 }), 'garra:agua')).toBe('bits');
  });
});

describe('hexsmith — equipar e ler', () => {
  it('troca de slot nunca perde o item; esvaziar mantém a posse', () => {
    const s0 = { hexsmith: { owned: ['garra:agua', 'garra:fogo'], equipped: { garra: 'garra:agua' } } };
    const s1 = equipHexItem(s0, 'garra:fogo');
    expect(s1.hexsmith!.equipped.garra).toBe('garra:fogo');
    expect(s1.hexsmith!.owned).toEqual(['garra:agua', 'garra:fogo']);
    const s2 = unequipHexSlot(s1, 'garra');
    expect(s2.hexsmith!.equipped.garra).toBeUndefined();
    expect(s2.hexsmith!.owned.length).toBe(2);
    expect(equipHexItem(s0, 'garra:terra')).toBe(s0);
  });
  it('sanitiza lixo: posse inválida sai, equipado sem posse ou no slot errado sai', () => {
    expect(sanitizeHexsmith({ owned: ['garra:agua', 'garra:agua', 'lixo', 3], equipped: { garra: 'garra:agua', coroa: 'garra:agua', luvas: 'luvas:melee-slash' } }))
      .toEqual({ owned: ['garra:agua'], equipped: { garra: 'garra:agua' } });
    expect(sanitizeHexsmith(null)).toEqual({ owned: [], equipped: {} });
  });
  it('overrides: só o equipado reescreve', () => {
    const hx = { owned: ['coroa:heal', 'amuleto:fogo', 'garra:agua', 'couraca:terra', 'luvas:magic'],
      equipped: { coroa: 'coroa:heal', amuleto: 'amuleto:fogo', garra: 'garra:agua', couraca: 'couraca:terra', luvas: 'luvas:magic' } };
    expect(hexOverrides(hx)).toEqual({ specialFamily: 'heal', specialElement: 'fogo', basicElement: 'agua', defenseElement: 'terra', strike: 'magic' });
    expect(hexOverrides(undefined)).toEqual({});
  });
});

describe('custo em fragmentos (10/11/2026: sumidouro de novo)', () => {
  it('tabela vigente: elemento 12 · coroa 70 · luvas 18, todos pedem fragmentos', () => {
    expect(HEX_COSTS.element.fragments).toBe(12);
    expect(HEX_COSTS.coroa.fragments).toBe(70);
    expect(HEX_COSTS.luvas.fragments).toBe(18);
    expect(hexCost('garra:agua')!.fragments).toBe(12);
    expect(hexCost('coroa:heal')!.fragments).toBe(70);
    expect(hexCost('luvas:magic')!.fragments).toBe(18);
  });
  it('recusa sem fragmentos suficientes (um a menos) e não consome nada', () => {
    for (const id of ['garra:agua', 'coroa:heal', 'luvas:magic']) {
      const c = hexCost(id)!;
      const st = rico({ equipment: { owned: [], equipped: {}, fragments: c.fragments - 1 }, foodInventory: { [potionKey('agua')]: 9 } });
      expect(hexForgeRefusal(st, id)).toBe('fragments');
    }
  });
});

describe('HEX Especial (6º slot, só visual)', () => {
  it('troca só o visual do especial; save antigo sem o slot segue igual', () => {
    expect(hexOverrides({ owned: ['luvas:magic'], equipped: { luvas: 'luvas:magic' } }).specialStrike).toBeUndefined();
    const hx = hexOverrides({ owned: ['especial:melee-smash'], equipped: { especial: 'especial:melee-smash' } });
    expect(hx).toEqual({ specialStrike: 'melee-smash' });
    expect(hexCost('especial:magic')).toEqual({ potions: 0, bits: 2 * HEX_COSTS.luvas.bits, fragments: 2 * HEX_COSTS.luvas.fragments });
    const golpe = { elemento: 'fogo', escola: null, forma: 'ranged' as const };
    const id = hexIdentity({ basico: golpe, especial: { ...golpe, familia: 'heal' as const } }, hx);
    expect(id.especial).toMatchObject({ forma: 'melee', impacto: 'concussao', familia: 'heal' });
    expect(id.basico.forma).toBe('ranged');
    expect(fighterIdentityFromFx({ golpeEsp: 'melee-smash' }).especial).toMatchObject({ forma: 'melee', impacto: 'concussao' });
  });
});
