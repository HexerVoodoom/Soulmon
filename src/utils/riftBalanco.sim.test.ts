/**
 * META DE BALANCEAMENTO DO RIFT (dono, 22/12/2026): (a) um champion vence rookies com folga; (b) um champion que já enfrenta inimigos champion
 * avança pelo menos 1 andar de elemento ("Fogo 1" → "Fogo 2") por run, SEM poções; e o rookie não chega ao conteúdo champion.
 *
 * Mede com a onda e a luta REAIS da descida (`dungeonWaveOf` + `playAutoFight`), sementes fixas. Uma CAMPANHA por jogador: +1 Lv por dia completo até
 * o teto do estágio, evolução pelos dias do gauge, 2 runs por dia com HP cheio, largando do recorde + 1. Sem bônus, sem ofício, sem poção.
 * Tabela com mais jogadores: `RIFT_SIM=200 node node_modules/vitest/vitest.mjs run src/utils/riftBalanco.sim.test.ts --silent=false`.
 */
import { describe, expect, it, vi } from 'vitest';
import { FORM_REQUIREMENTS, STAGE_LEVEL_CAPS } from '../types/progression';
import { REFERENCE_BUILDS, REFERENCE_BUILD_NAMES, combatantAt, firstLevelOfStage } from './combate/level';
import { SPECIAL_FAMILIES } from './combate/specials';
import { clearBonus } from './dungeon';
import { dungeonWaveOf, playAutoFight } from './dungeonAway';
import type { DungeonPlayerCfg } from './dungeonFight';
import { startLayerFor } from './dungeonIdle';
import { JEITO_PADRAO } from './profissaoMasmorra';
import { isRiftPortalLayer } from './riftMap';
import { riftWavePlan } from './riftSets';

vi.setConfig({ testTimeout: 1_200_000 });

const ESTAGIOS = ['rookie', 'champion', 'ultimate'] as const;
const CAMINHOS = ['power', 'harmony', 'benevolence'] as const;
const RUNS_POR_DIA = 2;

function jogador(s: number, level: number) {
  const e = STAGE_LEVEL_CAPS.findIndex(cap => level <= cap);
  const caminho = e === 0 ? null : CAMINHOS[s % 3];
  const cfg: DungeonPlayerCfg = { combatant: combatantAt(level, REFERENCE_BUILDS[REFERENCE_BUILD_NAMES[s % 4]]), family: SPECIAL_FAMILIES[(s >> 2) % 7], tipo: caminho };
  return { cfg, stage: caminho ? `${ESTAGIOS[e]}-${caminho}` : 'rookie' };
}

/** Uma run: do `recorde` + 1 até cair ou acabar a `energia`. */
function run(s: number, level: number, recorde: number, energia: number, seed: number) {
  const { cfg, stage } = jogador(s, level);
  let hp = 1, en = 0, limpas = 0, bits = 0, record = recorde;
  while (limpas < energia) {
    if (isRiftPortalLayer(startLayerFor(record))) record++;
    const layer = startLayerFor(record);
    for (const e of dungeonWaveOf(seed, layer, level, stage)) {
      const { res } = playAutoFight(cfg, e, seed, hp, en);
      if (res.winner !== 'player') return { limpas, record, bits, hp: 0 };
      hp = res.hpLeft; en = res.energyLeft; bits += e.points;
    }
    limpas++; record = layer; bits += clearBonus(layer); hp = Math.min(1, hp + JEITO_PADRAO.curaAndar);
  }
  return { limpas, record, bits, hp };
}

interface Linha { runs: number; limpas: number; comAvanco: number; bits: number; de: number; ate: number }

/** A campanha de `n` jogadores até o fim do ultimate (ou do champion): uma linha por perfil × estágio dos inimigos comuns do andar de largada. */
function campanha(n: number, energiaPorRun: number, estagios = 3) {
  const t = new Map<string, Linha>();
  for (let s = 0; s < n; s++) {
    let recorde = 0, k = 0;
    for (let e = 0; e < estagios; e++) {
      const { gauge, required } = FORM_REQUIREMENTS[ESTAGIOS[e]];
      const dias = Math.ceil(gauge / required);
      const [lo, cap] = [firstLevelOfStage(e), STAGE_LEVEL_CAPS[e]];
      for (let d = 0; d < dias; d++) {
        const L = Math.min(cap, lo + d);
        const fase = L < lo + 2 ? 'recém' : L < cap ? 'médio' : d < dias - 7 ? 'avançado' : 'última semana';
        for (let r = 0; r < RUNS_POR_DIA; r++) {
          const inimigo = riftWavePlan(startLayerFor(recorde)).comum;
          const chave = `${ESTAGIOS[e]} ${fase} × ${inimigo}`;
          const x = run(s, L, recorde, energiaPorRun, s * 1000 + k++);
          const l = t.get(chave) ?? { runs: 0, limpas: 0, comAvanco: 0, bits: 0, de: Infinity, ate: 0 };
          t.set(chave, { runs: l.runs + 1, limpas: l.limpas + x.limpas, comAvanco: l.comAvanco + +(x.limpas > 0), bits: l.bits + x.bits, de: Math.min(l.de, recorde), ate: Math.max(l.ate, x.record) });
          recorde = x.record;
        }
      }
    }
  }
  return t;
}

const imprime = (t: Map<string, Linha>) => [...t].map(([k, l]) => `[RIFT] ${k}: ${(l.limpas / l.runs).toFixed(2)} andares/run · ${(100 * l.comAvanco / l.runs).toFixed(0)}% das runs avançam · ${(l.bits / l.runs).toFixed(0)} bits/run · recorde ${l.de}→${l.ate} · ${l.runs} runs`).join('\n');

/** Taxa de limpar UM andar com HP cheio, e o HP que sobra, sobre os andares `camadas`. */
function andar(level: number, camadas: readonly number[], n: number) {
  let v = 0, hp = 0;
  for (const c of camadas) for (let s = 0; s < n; s++) {
    const x = run(s, level, c - 1, 1, 50_000 + s * 37 + c);
    if (x.limpas) { v++; hp += x.hp - JEITO_PADRAO.curaAndar; }
  }
  return { taxa: v / (n * camadas.length), hp: v ? hp / v : 0 };
}
const ROOKIES = [5, 12, 20, 28, 31, 34, 36, 37, 38, 39, 40];

describe('a meta do dono (22/12/2026)', () => {
  it('(a) champion, do 1º ao último Lv, limpa qualquer andar de inimigos rookie com folga', () => {
    for (const L of [7, 8, 10, 13]) {
      const a = andar(L, ROOKIES, 28);
      expect(a.taxa, `Lv ${L}`).toBeGreaterThanOrEqual(0.99);
      expect(a.hp, `HP que sobra, Lv ${L}`).toBeGreaterThanOrEqual(0.6);
    }
  });
  it('(b) champion contra inimigos champion avança ≥ 1 andar por run em média, e em ≥ 95% das runs, até a última semana do estágio; sem passar dele', () => {
    for (const energia of [5, 8]) {
      const t = campanha(16, energia, 2);
      for (const fase of ['médio', 'avançado', 'última semana']) {
        const l = t.get(`champion ${fase} × champion`)!;
        expect(l.limpas / l.runs, `${fase}, ${energia} de energia`).toBeGreaterThanOrEqual(1);
        expect(l.comAvanco / l.runs, `${fase}, ${energia} de energia`).toBeGreaterThanOrEqual(0.95);
      }
      const fim = t.get('champion última semana × champion')!;
      expect(fim.limpas / fim.runs, 'ainda é luta: no fim do estágio a run acaba por HP, não por energia').toBeLessThanOrEqual(2.5);
      expect([...t.keys()].filter(k => k.startsWith('rookie') && !k.endsWith('× rookie')), 'rookie não chega aos inimigos champion').toEqual([]);
      expect([...t.keys()].filter(k => k.startsWith('champion') && k.endsWith('× ultimate'))).toEqual([]);
    }
  });
  it('rookie no último Lv não limpa andar de inimigos champion', () => {
    expect(andar(6, [41, 42, 60], 28).taxa).toBe(0);
  });
});

const N = Number(process.env.RIFT_SIM ?? 0);
describe.runIf(N > 0)('tabela (só sob demanda)', () => {
  it('imprime', () => {
    for (const L of [6, 7, 8, 10, 13]) { const a = andar(L, ROOKIES, 84); console.log(`[RIFT] Lv ${L} × andares rookie (1-40): limpa ${(100 * a.taxa).toFixed(1)}% · HP que sobra ${(100 * a.hp).toFixed(0)}%`); }
    for (const en of [5, 8]) console.log(`[RIFT] ENERGIA ${en}/run\n${imprime(campanha(N, en))}`);
  });
});
