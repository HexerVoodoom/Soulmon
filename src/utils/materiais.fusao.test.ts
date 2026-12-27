// 16 materiais → 6 (dono, 20/12/2026): o save guarda as 16 gavetas de sempre; só a leitura soma. App antigo e novo convivem na mesma conta.
import { describe, it, expect } from 'vitest';
import { MATERIAL_CAP, MATERIAL_IDS, MATERIAL_SLOTS, SLOT_IDS, addMaterial, currentMaterialId, materialCapOf, sanitizeBuildingQuests, spendMaterial, stockOf } from './buildingQuests';

const q = (materials: object) => ({ day: 'Sun Dec 20 2026', visited: [], claimed: [], materials });
const total = (m: object) => Object.values(m).reduce((n: number, v) => n + (v ?? 0), 0);
const servidor = '../../functions/api/_buildingQuests.js'; // variável: JS do servidor, sem .d.ts

describe('fusão dos materiais', () => {
  it('as 16 gavetas cobrem os 6 sem repetir, e id antigo aponta para o do mesmo sub-mapa', () => {
    expect(new Set(SLOT_IDS).size).toBe(16);
    expect(MATERIAL_IDS).toHaveLength(6);
    for (const id of MATERIAL_IDS) for (const g of MATERIAL_SLOTS[id]) expect(currentMaterialId(g)).toBe(id);
  });
  it('nenhum estoque se perde, nem com todas as gavetas cheias', () => {
    const cheio = sanitizeBuildingQuests(q(Object.fromEntries(SLOT_IDS.map(i => [i, MATERIAL_CAP]))))!;
    expect(MATERIAL_IDS.reduce((n, id) => n + stockOf(cheio, id), 0)).toBe(16 * MATERIAL_CAP);
    for (const id of MATERIAL_IDS) expect(stockOf(cheio, id)).toBe(materialCapOf(id));
  });
  it('gastar baixa exatamente o pedido e esvazia primeiro as gavetas antigas', () => {
    const [vivo, velho] = MATERIAL_SLOTS.ore;
    const m = spendMaterial({ [vivo]: 5, [velho]: 3 }, 'ore', 6) as Record<string, number | undefined>;
    expect(total(m)).toBe(2);
    expect(m[velho] ?? 0).toBe(0);
    expect(m[vivo]).toBe(2);
  });
  it('ida e volta novo → servidor → antigo → novo: o total se mantém', async () => {
    const { sanitizeBuildingQuests: srv } = await import(/* @vite-ignore */ servidor) as { sanitizeBuildingQuests(r: unknown): { materials: Record<string, number> } };
    const [vivo, ...velhas] = MATERIAL_SLOTS.ore;
    const antes = { [vivo]: 1, ...Object.fromEntries(velhas.map((g, i) => [g, i + 3])) };
    const novo = sanitizeBuildingQuests(q(addMaterial(antes, 'ore', 2)))!;
    const n = stockOf(novo, 'ore');
    expect(n).toBe(total(antes) + 2);
    const gravado = srv(JSON.parse(JSON.stringify(novo)));
    // O app antigo lê cada gaveta por si: ganhou 1 numa antiga, gastou 2 de outra gaveta.
    const antigo = { ...gravado, materials: { ...gravado.materials, [velhas[0]]: gravado.materials[velhas[0]] + 1, [vivo]: gravado.materials[vivo] - 2 } };
    expect(stockOf(sanitizeBuildingQuests(JSON.parse(JSON.stringify(antigo)))!, 'ore')).toBe(n - 1);
  });
});
