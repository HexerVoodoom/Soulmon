/**
 * O EQUILÍBRIO DA FUSÃO DE 16 PARA 6 MATERIAIS (dono, 20/12/2026): o tempo até cada peça do Soulsmith fica a ±15% do de antes.
 *
 * Conta: ganho médio por dia de cada material, somando as fontes reais (entrada nos prédios, missões do dia, jornada de foco, Feira), contra
 * o custo total da peça do nível 1 ao 15. `ANTES` é a mesma conta rodada no código de 16 materiais (main em 575891886), congelada aqui.
 * Mudou fonte, receita ou fator? Este teste diz qual peça saiu da faixa. Tabela: `docs/BALANCO-SOULSMITH.md`.
 */
import { describe, expect, it } from 'vitest';
import { FORGE_PIECES, UPGRADE_COST } from './forge';
import { upgradeCost } from './forgeActions';
import { MATERIAL_IDS, QUEST_BUILDINGS, materialOf, type MaterialId } from './buildingQuests';
import { dailyMissionsFor } from './dailyMissions';
import { FOCUS_ENVIRONMENTS } from './focusExpedition';
import { chestLoot, completionLoot, journeyChests } from './focusJourney';

const DIAS = 364;
/** [focos de 25 min por dia, fração das missões do dia cumpridas] e os dias por peça de ANTES, na ordem de `FORGE_PIECES`. */
const PERFIS = [
  { nome: 'só entra nos prédios', focos: 0, missoes: 0, antes: [98, 98, 98, 98, 98, 98, 98, 98, 98] },
  { nome: 'típico: 1 foco e metade das missões', focos: 1, missoes: 0.5, antes: [51, 74, 63, 76, 69, 82, 52, 71, 81] },
  { nome: 'dedicado: 2 focos e metade das missões', focos: 2, missoes: 0.5, antes: [47, 67, 52, 67, 56, 73, 45, 65, 69] },
];

function ganhoPorDia(focos: number, missoes: number): Record<MaterialId, number> {
  const r = Object.fromEntries(MATERIAL_IDS.map(id => [id, 0])) as Record<MaterialId, number>;
  for (let d = 0; d < DIAS; d++) {
    const day = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10);
    for (const b of QUEST_BUILDINGS) { const m = materialOf(b); if (m) r[m] += 1; }
    for (const m of dailyMissionsFor(day, 10)) r[m.material] += missoes;
    for (let n = 1; n <= focos; n++) {
      const env = FOCUS_ENVIRONMENTS[(d + n * 3) % FOCUS_ENVIRONMENTS.length].id;
      const seed = (d * 7919 + n * 104729) >>> 0;
      const loot = [...journeyChests(seed, 'p25').flatMap(c => chestLoot(seed, c, [], env)), ...completionLoot(seed, n, env)];
      for (const it of loot) if (it.kind === 'material') r[it.id] += it.qty;
    }
  }
  for (const id of MATERIAL_IDS) r[id] = r[id] / DIAS + (focos ? 1 / 7 / MATERIAL_IDS.length : 0); // Feira: 1 material por semana
  return r;
}

/** Dias até o nível 15: o material que demora mais manda (os dois correm em paralelo). */
function diasDaPeca(i: number, ganho: Record<MaterialId, number>): { principal: number; apoio: number; dias: number } {
  const p = FORGE_PIECES[i];
  const total = (m: MaterialId) => Object.keys(UPGRADE_COST).reduce((n, to) => n + (upgradeCost(p, Number(to)).find(c => c.material === m)?.n ?? 0), 0);
  const principal = total(p.mats[0]) / ganho[p.mats[0]];
  const apoio = total(p.mats[1]) / ganho[p.mats[1]];
  return { principal, apoio, dias: Math.max(principal, apoio) };
}

describe('6 materiais: o tempo até cada peça não mudou', () => {
  for (const perfil of PERFIS) {
    it(`${perfil.nome}: toda peça a ±15% de antes, e o apoio nunca segura o principal`, () => {
      const g = ganhoPorDia(perfil.focos, perfil.missoes);
      const linhas = FORGE_PIECES.map((p, i) => {
        const d = diasDaPeca(i, g);
        return { id: p.id, antes: perfil.antes[i], depois: Math.round(d.dias), pct: Math.round((d.dias / perfil.antes[i] - 1) * 100), apoioOk: d.apoio <= d.principal };
      });
      if (process.env.SOULSMITH_TABELA) process.stdout.write(`${perfil.nome} ${JSON.stringify(g)}\n${linhas.map(l => JSON.stringify(l)).join('\n')}\n`);
      for (const l of linhas) { expect(Math.abs(l.pct), JSON.stringify(l)).toBeLessThanOrEqual(15); expect(l.apoioOk, l.id).toBe(true); }
    });
  }

  it('os três slots nunca disputam o mesmo material, e os dois de cada receita são diferentes', () => {
    const doSlot = (s: string) => new Set(FORGE_PIECES.filter(p => p.slot === s).flatMap(p => [...p.mats]));
    const todos = ['nucleo', 'carapaca', 'rastro'].flatMap(s => [...doSlot(s)]);
    expect(new Set(todos).size).toBe(todos.length);
    expect(todos.length).toBe(MATERIAL_IDS.length);
    for (const p of FORGE_PIECES) expect(p.mats[0]).not.toBe(p.mats[1]);
  });

  it('cada ambiente de foco oferece 2 materiais diferentes, sem par repetido, e todo material sai em pelo menos um', () => {
    const pares = FOCUS_ENVIRONMENTS.map(e => [...e.materials].sort().join('+'));
    expect(new Set(pares).size).toBe(FOCUS_ENVIRONMENTS.length);
    for (const e of FOCUS_ENVIRONMENTS) expect(new Set(e.materials).size).toBe(2);
    expect(new Set(FOCUS_ENVIRONMENTS.flatMap(e => [...e.materials]))).toEqual(new Set(MATERIAL_IDS));
  });
});
