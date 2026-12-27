/**
 * PARIDADE dos talentos entre o app (`src/utils/talents.ts`) e o servidor (`_talents.js`), e a
 * validacao do vetor no `save.js`. Nunca confiar no cliente: invalido = descartado.
 */
import { describe, it, expect } from 'vitest';
import * as srv from './_talents.js';
import { TALENT_TREE, TALENT_POINTS_MAX, talentPointsFor, isValidPicks, sanitizeTalentPicks, talentAttrBonus, talentValue, talentOf } from '../../src/utils/talents';
import { simulatePvp } from '../../src/utils/combate/duel';
import { xpForLevel } from '../../src/utils/bond';
import { onRequest } from './save.js';
import { duelSide, simulateDuel } from './_duel.js';
import * as srv2 from './_combate.js';

const KINDS = TALENT_TREE.map((n) => n.kind);
describe('o catalogo do servidor e o do app sao o MESMO', () => {
  it('mesmos nos, grau maximo, efeito e pre-requisitos', () => {
    expect(Object.keys(srv.PICKABLE).sort()).toEqual(TALENT_TREE.map((n) => n.id).sort());
    for (const { id, path: _p, ...n } of TALENT_TREE) expect(srv.PICKABLE[id], id).toEqual(n);
  });
  it('mesmo teto de pontos e mesmos pontos por Vinculo', () => {
    expect(srv.TALENT_POINTS_MAX).toBe(TALENT_POINTS_MAX);
    for (const l of [1, 2, 20, 21, 47, 48, 49, 1000, NaN, -1, null, 'x']) expect(srv.talentPointsFor(l)).toBe(talentPointsFor(l));
  });
  it('a decisao (valido/descartado/podado) e cada valor batem em vetores com lixo e em compras aleatorias embaralhadas', () => {
    const ids = [...Object.keys(srv.PICKABLE), 'tal-pvp-04', 'lixo', 7, null];
    const bons = Object.keys(srv.PICKABLE);
    let s = 987654321;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 2 ** 32;
    let validos = 0;
    const confere = (picks, lvl) => {
      expect(srv.isValidPicks(picks, lvl), JSON.stringify([picks, lvl])).toBe(isValidPicks(picks, lvl));
      expect(srv.sanitizeTalentPicks(picks, lvl)).toEqual(sanitizeTalentPicks(picks, lvl));
      for (const k of KINDS) expect(srv.talentValue(picks, lvl, k), k).toBe(talentValue(picks, lvl, k));
      expect(srv.talentAttrBonus(picks, lvl)).toEqual(talentAttrBonus(picks, lvl));
    };
    for (let i = 0; i < 1500; i++) {
      confere(Array.from({ length: Math.floor(rnd() * 23) }, () => ids[Math.floor(rnd() * ids.length)]), Math.floor(rnd() * 50));
      const lvl = 1 + Math.floor(rnd() * 50);
      const picks = [];
      for (let k = 0; k < 60; k++) { const id = bons[Math.floor(rnd() * bons.length)]; if (isValidPicks([...picks, id], lvl)) picks.push(id); }
      if (picks.length > 5) validos++;
      confere(picks, lvl);
      confere([...picks].sort(() => rnd() - 0.5), lvl);
      confere([...picks, bons[Math.floor(rnd() * bons.length)]], lvl);
    }
    expect(validos).toBeGreaterThan(500);
  });
});

const ID = 'b'.repeat(32);
function fakeKV() {
  const store = new Map(); const meta = new Map();
  return {
    store,
    get: async (k) => store.get(k) ?? null,
    getWithMetadata: async (k) => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); if (o?.metadata !== undefined) meta.set(k, o.metadata); },
    delete: async (k) => { store.delete(k); meta.delete(k); },
  };
}
async function salva(state) {
  const env = { DIGIAPP_SAVES: fakeKV() };
  const res = await onRequest({ request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }) }), env });
  expect(res.status).toBe(200);
  return JSON.parse(env.DIGIAPP_SAVES.store.get(ID));
}
const GRAUS = (id, n) => Array(n).fill(id);
const LUTA = [...GRAUS('com-ataque', 2), ...GRAUS('com-defesa', 2), ...GRAUS('com-veloc', 2)];

describe('save.js valida talentPicks contra o Vinculo do proprio save', () => {
  it('picks validos passam intactos; 1 a mais que os pontos descarta o vetor INTEIRO', async () => {
    expect((await salva({ totalXP: xpForLevel(6), talentPicks: LUTA })).talentPicks).toEqual(LUTA);
    expect((await salva({ totalXP: xpForLevel(5), talentPicks: LUTA })).talentPicks).toEqual([]);
  });
  it('a arvore inteira cabe no Vinculo 48 e nao no 47', async () => {
    const tudo = TALENT_TREE.flatMap((n) => GRAUS(n.id, n.maxRank));
    expect((await salva({ totalXP: xpForLevel(48), talentPicks: tudo })).talentPicks).toEqual(tudo);
    expect((await salva({ totalXP: xpForLevel(48) - 1, talentPicks: tudo })).talentPicks).toEqual([]);
  });
  it('XP ausente/lixo = Vinculo 1: so cabe 1 ponto', async () => {
    expect((await salva({ talentPicks: ['com-ataque', 'com-ataque'] })).talentPicks).toEqual([]);
    expect((await salva({ totalXP: 'muito', talentPicks: ['com-ataque', 'com-ataque'] })).talentPicks).toEqual([]);
    expect((await salva({ talentPicks: ['com-ataque'] })).talentPicks).toEqual(['com-ataque']);
  });
  it('id inventado, grau a mais, tipo errado: descartado; arvore antiga: os pontos voltam', async () => {
    for (const picks of [['x'], GRAUS('com-ataque', 3), [1], 'com-ataque', { a: 1 }, null, ['tal-pvp-01', 'tal-pvp-01', 'tal-com-05']]) {
      expect((await salva({ totalXP: xpForLevel(30), talentPicks: picks })).talentPicks, JSON.stringify(picks)).toEqual([]);
    }
  });
  it('o que so viola pre-requisito e PODADO', async () => {
    expect((await salva({ totalXP: xpForLevel(10), talentPicks: ['com-defesa', 'com-ataque', 'tar-dia'] })).talentPicks).toEqual(['com-ataque', 'com-defesa']);
  });
  it('save sem o campo continua sem o campo', async () => {
    expect('talentPicks' in (await salva({ totalXP: 5 }))).toBe(false);
  });
});

describe('talentoDe: o que o servidor paga sai do save guardado, nunca do cliente', () => {
  it('le o valor do save; sem save, save quebrado ou picks acima do Vinculo = 0', async () => {
    const save = { totalXP: xpForLevel(10), talentPicks: ['tar-xp', ...GRAUS('tar-presente', 3), ...GRAUS('tar-seiva', 2)] };
    const env = (v) => ({ DIGIAPP_SAVES: { get: async () => v } });
    for (const [k, n] of [['giftBits', 6], ['clanSap', 2], ['dayBits', 0]]) {
      expect(await srv.talentoDe(env(JSON.stringify(save)), ID, k)).toBe(n);
      expect(talentOf(save, k)).toBe(n);
    }
    for (const ruim of [null, '{', 'null', '[]', JSON.stringify({ ...save, totalXP: 0 })]) expect(await srv.talentoDe(env(ruim), ID, 'giftBits')).toBe(0);
    expect(await srv.talentoDe({ DIGIAPP_SAVES: { get: async () => { throw new Error('kv'); } } }, ID, 'giftBits')).toBe(0);
  });
});

describe('o duelo usa o talento pelos mesmos canais do cliente', () => {
  const base = { evolutionStage: 'rookie', perfectDays: 3, powerPoints: 2, harmonyPoints: 2, benevolencePoints: 2 };
  const cheio = [...LUTA, ...GRAUS('com-energia', 3), ...GRAUS('com-resist', 3)];
  const b0 = duelSide(base).combatant;
  const canais = (c) => ({ atk: c.bonus, def: (1 + c.def / 8) / (1 + b0.def / 8) - 1, spd: (1 + c.spd / 8) / (1 + b0.spd / 8) - 1 });
  it('cada canal vale 1% cheio; energia inicial 9 e resistencia 18%', () => {
    const lado = duelSide({ ...base, totalXP: xpForLevel(20), talentPicks: cheio });
    for (const v of Object.values(canais(lado.combatant))) expect(v).toBeCloseTo(0.01, 9);
    expect(lado.startEnergy).toBe(9);
    expect(lado.dotResist).toBeCloseTo(0.18, 12);
  });
  it('sem talento, ou com picks acima do Vinculo do save, vale 0', () => {
    for (const s of [base, { ...base, totalXP: 0, talentPicks: cheio }, { ...base, totalXP: xpForLevel(20), talentPicks: ['tal-pvp-01'] }]) {
      const lado = duelSide(s);
      for (const v of Object.values(canais(lado.combatant))) expect(v).toBeCloseTo(0, 12);
      expect([lado.startEnergy, lado.dotResist]).toEqual([0, 0]);
    }
  });
  it('simulateDuel (servidor) == simulatePvp (cliente) com o talento dos dois lados', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const me = duelSide({ ...base, totalXP: xpForLevel(20), talentPicks: cheio });
      const opp = { ...me, special: srv2.specialOf('dot') };
      const taps = Array(20).fill(seed % 17);
      const { fx: _fx, ...cli } = simulatePvp({ me, opp, seed, taps }); // `fx` e so do cliente
      expect(simulateDuel({ me, opp, seed, taps })).toEqual(cli);
    }
  });
});
