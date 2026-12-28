/** A mochila de peças do Soulsmith: uma peça por tipo, base fixa de 3, e `equipment.ts` sem sorteio nem relógio. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EQUIP_CATALOG, BACKPACK_BASE, backpackUsed, equipBuyRefusal, sanitizeEquipment, type EquipmentState } from './equipment';

const eqOf = (equipped: Record<string, string>, extra: string[] = []): EquipmentState => ({ owned: [...Object.values(equipped), ...extra], equipped, fragments: 0 });
const T1 = { nucleo: 'eq-nucleo-t1', carapaca: 'eq-carapaca-t1', rastro: 'eq-rastro-t1' };

describe('a mochila', () => {
  it('a base é 3', () => expect(BACKPACK_BASE).toBe(3));
  it('Soulsmith: UMA peça por tipo — a mochila de peças não ocupa mais nada (o tier mais alto fica, o resto deixa de ser possuído)', () => {
    expect(backpackUsed(eqOf({ nucleo: 'eq-nucleo-t1' }))).toBe(0);
    const antigo = eqOf(T1, EQUIP_CATALOG.filter((i) => !Object.values(T1).includes(i.id)).map((i) => i.id)); // as 9 do save antigo
    expect(sanitizeEquipment(antigo).owned).toEqual(['eq-nucleo-t3', 'eq-carapaca-t3', 'eq-rastro-t3']);
    expect(backpackUsed(antigo)).toBe(0);
  });
  it('comprar o tier maior de um slot ocupado nunca é recusado por mochila (a compra legada só substitui)', () => {
    const equipment: EquipmentState = { owned: ['eq-nucleo-t1', 'eq-carapaca-t1'], equipped: { nucleo: 'eq-nucleo-t1', carapaca: 'eq-carapaca-t1' }, fragments: 99 };
    expect(equipBuyRefusal({ gamePoints: 99999, equipment }, 'eq-carapaca-t3', 'bits')).toBeUndefined();
  });
});

describe('4. sem sorteio, sem pressa, sem dinheiro', () => {
  const ler = (f: string) => readFileSync(resolve(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
  const sem = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  it('equipment.ts não tem Math.random nem relógio ', () => {
    expect(sem(ler('utils/equipment.ts'))).not.toMatch(/Math\s*\.\s*random|Date\s*\.\s*now|new Date\(/);
  });
});
