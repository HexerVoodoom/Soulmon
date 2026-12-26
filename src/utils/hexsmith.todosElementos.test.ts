import { describe, it, expect } from 'vitest';
import { ESSENCE_ELEMENT_IDS, essenceComposition } from './elementDex';
import { HEX_ELEMENT_SLOTS, HEX_MAX_OWNED, forgeHexItem, hexItemId, hexValuesOf, parseHexItem, sanitizeHexsmith } from './hexsmith';
// @ts-expect-error módulo JS do servidor, sem .d.ts
import { forgeOnServer, sanitizeHexsmith as sanitizeNoServidor } from '../../functions/api/_hexsmith.js';
import { potionKey } from './elementPotion';

const rico = (id: string) => ({ foodInventory: { [potionKey(id)]: 1 }, gamePoints: 10_000, equipment: { fragments: 500 } });

describe('Hexsmith: todo elemento com poção cria item (bug do Carniceiro, 01/12/2026)', () => {
  it('há simples, duplos, triplos e quádruplos na lista', () => {
    expect([...new Set(ESSENCE_ELEMENT_IDS.map(id => essenceComposition(id)!.length))].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 20]);
  });

  it.each(HEX_ELEMENT_SLOTS)('%s: aparece no catálogo e forja no app e no servidor, os 289', slot => {
    for (const el of ESSENCE_ELEMENT_IDS) {
      expect(hexValuesOf(slot)).toContain(el);
      const id = hexItemId(slot, el);
      expect(parseHexItem(id), id).toEqual({ slot, value: el });
      const servidor = forgeOnServer(rico(el), id);
      expect(servidor.ok, `servidor ${id}`).toBe(true);
      const app = forgeHexItem(rico(el) as never, id) as unknown as { state?: { hexsmith?: unknown } };
      expect(JSON.stringify(app), `app ${id}`).toContain(id);
    }
  });

  it('o save guarda todos de uma vez, nas duas pontas', () => {
    const owned = HEX_ELEMENT_SLOTS.flatMap(slot => ESSENCE_ELEMENT_IDS.map(el => hexItemId(slot, el)));
    expect(owned.length).toBeLessThanOrEqual(HEX_MAX_OWNED);
    expect(sanitizeHexsmith({ owned, equipped: {} }).owned).toHaveLength(owned.length);
    expect(sanitizeNoServidor({ owned, equipped: {} }).owned).toHaveLength(owned.length);
  });
});
