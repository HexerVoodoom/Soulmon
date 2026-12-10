import type { BranchType } from '../../types/attributes';
/**
 * O duelo do lado do CLIENTE no núcleo v3 (PR5, contexto §2.19): o NPC do treino e a torcida por balde.
 * (A paridade com o servidor está em `functions/api/combate.parity.test.js`; as regras do servidor, em
 * `functions/api/_duel.v3.test.js`.)
 */
import { describe, it, expect } from 'vitest';
import { REFERENCE_BUILD_NAMES, REFERENCE_BUILDS, STAGE_LEVEL_CAPS, combatantAt, firstLevelOfStage, stageOfLevel } from './level';
import { CHEER, SPECIAL_FAMILIES, specialOf } from './specials';
import { fight, PVP_HP_SCALE } from './fight';
import {
  DUEL_CHEER_BUCKETS, NPC_ATK_HANDICAP, duelElementAdvantage, NPC_LEVEL_GAP, bucketTapTimes, duelCheerEvents, npcCombatant, npcSide, sanitizeTaps, simulatePvp,
} from './duel';

const N = 1200;
const fam = (i: number) => SPECIAL_FAMILIES[((i % 7) + 7) % 7];
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

/** A vitória do jogador (qualquer build e família) contra o NPC do treino, em cada estágio, com o NPC de `npcLevel(L)`. */
function vitoriaPorEstagio(npcLevel: (L: number) => ReturnType<typeof combatantAt>) {
  return STAGE_LEVEL_CAPS.map((hi, st) => {
    const lo = firstLevelOfStage(st);
    let w = 0;
    for (let s = 0; s < N; s++) {
      const L = lo + (s % (hi - lo + 1));
      const me = { combatant: combatantAt(L, REFERENCE_BUILDS[REFERENCE_BUILD_NAMES[s % 4]]), special: specialOf(fam(s >> 2)) };
      const npc = { combatant: npcLevel(L), special: specialOf('direct') };
      const r = fight(me, npc, { seed: s * 17 + 3, hpScale: PVP_HP_SCALE });
      w += r.winner === 'A' ? 1 : r.winner === 'draw' ? 0.5 : 0;
    }
    return w / N;
  });
}

describe('AC9. o NPC do treino: o espelho do MESMO level com um handicap de ataque; o jogador vence 55–75% em CADA level (QA L04-01)', () => {
  it('NPC_LEVEL_GAP = 0 e o NPC é o espelho EQUILIBRADO do level do jogador, com bônus de ataque negativo (o handicap)', () => {
    expect(NPC_LEVEL_GAP).toBe(0);
    expect(NPC_ATK_HANDICAP).toBeGreaterThan(0);
    for (let L = 1; L <= 40; L++) {
      const npc = npcCombatant(L);
      expect(npc).toEqual({ ...combatantAt(L, REFERENCE_BUILDS.balanced), bonus: -NPC_ATK_HANDICAP });
      expect(stageOfLevel(npc.level)).toBe(stageOfLevel(L));
    }
    expect(npcCombatant(1).level).toBe(1);
    expect(npcCombatant(9).level).toBe(9);
    expect(npcSide(20).special.family).toBe('direct');
  });

  /** A vitória do jogador (qualquer build e família) em UM level contra o NPC do treino. */
  const vitoriaNoLevel = (L: number, npcOf: (L: number) => ReturnType<typeof combatantAt>, n = 400) => {
    let w = 0;
    for (let s = 0; s < n; s++) {
      const me = { combatant: combatantAt(L, REFERENCE_BUILDS[REFERENCE_BUILD_NAMES[s % 4]]), special: specialOf(fam(s >> 2)) };
      const npc = { combatant: npcOf(L), special: specialOf('direct') };
      const r = fight(me, npc, { seed: s * 17 + 3, hpScale: PVP_HP_SCALE });
      w += r.winner === 'A' ? 1 : r.winner === 'draw' ? 0.5 : 0;
    }
    return w / n;
  };
  /** O 1º, o do meio e o último level de cada estágio (a régua de 15 levels): o gate de antes só media a média do estágio. */
  const NIVEIS = [...new Set(STAGE_LEVEL_CAPS.flatMap((hi, st) => { const lo = firstLevelOfStage(st); return [lo, Math.round((lo + hi) / 2), hi]; }))];

  it('a vitória do jogador fica entre 55% e 75% em TODO level amostrado, o 1º level de cada estágio incluído (impressa)', () => {
    const linhas = NIVEIS.map(L => [L, vitoriaNoLevel(L, npcCombatant)] as const);
    console.log('[QA L04-01] NPC do treino, vitória do jogador por level:', linhas.map(([L, w]) => `${L}:${pct(w)}`).join(' '));
    for (const [L, w] of linhas) {
      expect(w, `level ${L}`).toBeGreaterThanOrEqual(0.55);
      expect(w, `level ${L}`).toBeLessThanOrEqual(0.75);
    }
  });

  it('RED: o NPC antigo ("2 levels abaixo", piso no estágio) tinha o pico e o vale que o gate por média escondia', () => {
    const antigo = (L: number) => combatantAt(Math.max(firstLevelOfStage(stageOfLevel(L)), L - 2), REFERENCE_BUILDS.balanced);
    const v = NIVEIS.map(L => vitoriaNoLevel(L, antigo, 240));
    console.log('[QA L04-01] RED NPC antigo por level:', NIVEIS.map((L, i) => `${L}:${pct(v[i])}`).join(' '));
    expect(Math.min(...v)).toBeLessThan(0.55); // o vale do 1º level de cada estágio (espelho puro)
    expect(Math.max(...v)).toBeGreaterThan(0.92); // o pico no meio do estágio
  });
});

describe('a torcida por balde (a conta do cliente é a do servidor)', () => {
  it('sanitizeTaps, bucketTapTimes e duelCheerEvents', () => {
    expect(DUEL_CHEER_BUCKETS).toBe(20);
    expect(sanitizeTaps([99, -1, 'x', 4.9])).toEqual([CHEER.tapsCapPerBucket, 0, 0, 4, ...Array(16).fill(0)]);
    expect(sanitizeTaps(undefined)).toEqual(Array(20).fill(0));
    expect(bucketTapTimes([2, 0, 1])).toEqual([3, 3, 9]);
    expect(duelCheerEvents([16, 16])).toEqual([{ t: 6, side: 0 }]);
    expect(duelCheerEvents(Array(100).fill(1e9))).toEqual(duelCheerEvents(Array(20).fill(16)));
  });

  it('simulatePvp: determinístico pela semente; o empate existe; a torcida só soma', () => {
    const a = { combatant: combatantAt(10, REFERENCE_BUILDS.balanced), special: specialOf('direct') };
    expect(simulatePvp({ me: a, opp: a, seed: 5, taps: [] })).toEqual(simulatePvp({ me: a, opp: a, seed: 5, taps: [] }));
    let ganhou = 0, perdeu = 0;
    for (let s = 0; s < 400; s++) {
      const sem = simulatePvp({ me: a, opp: a, seed: s, taps: [] }).winner;
      const com = simulatePvp({ me: a, opp: a, seed: s, taps: Array(20).fill(16) }).winner;
      if (sem === 'me' && com !== 'me') perdeu++;
      if (sem !== 'me' && com === 'me') ganhou++;
    }
    expect(ganhou).toBeGreaterThan(perdeu); // a torcida desequilibra a favor de quem torce
  });
});

describe('Vantagem no PvP (dono, 09/12/2026): tipo e elemento ±0,09 golpe cada', () => {
  const mk = (L: number, el?: string) => ({ combatant: combatantAt(L, REFERENCE_BUILDS.balanced), special: specialOf('direct'), ...(el ? { fx: { basica: null, especial: null, elBasica: el } } : {}) });
  const vitorias = (elMe?: string, elOpp?: string, elementScale: 0 | 0.09 = 0.09) => {
    let w = 0;
    const n = 300;
    for (let s = 0; s < n; s++) {
      const L = 5 + (s % 40);
      const r = simulatePvp({ me: mk(L, elMe), opp: mk(L, elOpp), seed: s * 13 + 1, elementScale });
      w += r.winner === 'me' ? 1 : r.winner === 'draw' ? 0.5 : 0;
    }
    return w / n;
  };
  it('duelElementAdvantage: pelo anel, na base dominante; ausente = neutro', () => {
    expect(duelElementAdvantage('fogo', 'planta')).toBe(1);
    expect(duelElementAdvantage('planta', 'fogo')).toBe(-1);
    expect(duelElementAdvantage('vapor', 'planta')).toBe(1); // vapor -> fogo
    expect(duelElementAdvantage('fogo', 'fogo')).toBe(0);
    expect(duelElementAdvantage(undefined, 'fogo')).toBe(0);
    expect(duelElementAdvantage('fogo', null)).toBe(0);
  });
  it('sem elemento nos dois lados a luta é a de antes; com vantagem o dono vence mais, com desvantagem menos (escala 0,09)', () => {
    const neutro = vitorias();
    const favor = vitorias('fogo', 'planta');
    const contra = vitorias('planta', 'fogo');
    const iguais = vitorias('fogo', 'fogo');
    expect(iguais).toBe(neutro);
    expect(favor).toBeGreaterThan(neutro);
    expect(contra).toBeLessThan(neutro);
    expect(favor + contra).toBeCloseTo(2 * neutro, 0);
  });
  it('medição D-110 (mesmo level e build): taxas de vitória por cenário', () => {
    const taxa = (me: [string?, BranchType?], opp: [string?, BranchType?]) => {
      let w = 0;
      for (let s = 0; s < 300; s++) {
        const L = 5 + (s % 40);
        const lado = ([el, tipo]: [string?, BranchType?]) => ({ ...mk(L), fx: { basica: null, especial: null, elBasica: el, tipo } });
        const r = simulatePvp({ me: lado(me), opp: lado(opp), seed: s * 13 + 1 });
        w += r.winner === 'me' ? 1 : r.winner === 'draw' ? 0.5 : 0;
      }
      return Math.round((w / 300) * 1000) / 10;
    };
    const t = {
      neutro: taxa([], []),
      tipoFavor: taxa([undefined, 'harmony'], [undefined, 'benevolence']),
      tipoContra: taxa([undefined, 'benevolence'], [undefined, 'harmony']),
      elFavor: taxa(['fogo'], ['planta']),
      elContra: taxa(['planta'], ['fogo']),
      ambosFavor: taxa(['fogo', 'harmony'], ['planta', 'benevolence']),
      ambosContra: taxa(['planta', 'benevolence'], ['fogo', 'harmony']),
      tipoFavorElContra: taxa(['planta', 'harmony'], ['fogo', 'benevolence']),
    };
    console.log('D110', JSON.stringify(t));
    // Alvo do dono (09/12/2026): ~58% com um matchup, ~66% com os dois, neutro ~54%.
    for (const um of [t.tipoFavor, t.elFavor]) { expect(um).toBeGreaterThanOrEqual(56); expect(um).toBeLessThanOrEqual(61); }
    expect(t.ambosFavor).toBeGreaterThanOrEqual(63);
    expect(t.ambosFavor).toBeLessThanOrEqual(69);
    expect(t.tipoContra).toBeLessThan(t.neutro);
    expect(t.ambosContra).toBeLessThan(t.tipoContra);
    expect(t.tipoFavorElContra).toBe(t.neutro);
  });
  it('escala 0 explícita: o elemento não muda NADA', () => {
    expect(vitorias('fogo', 'planta', 0)).toBe(vitorias(undefined, undefined, 0));
    expect(vitorias('planta', 'fogo', 0)).toBe(vitorias(undefined, undefined, 0));
  });
  it('só um lado com elemento = neutro (elemento ausente não é desvantagem)', () => {
    expect(vitorias('fogo', undefined)).toBe(vitorias());
  });
  it('não toca no HP nem nos atributos do combatente e o teto de bônus segue o de antes', () => {
    const a = mk(20, 'fogo'), b = mk(20, 'planta');
    const antes = JSON.stringify([a.combatant, b.combatant]);
    simulatePvp({ me: a, opp: b, seed: 5 });
    expect(JSON.stringify([a.combatant, b.combatant])).toBe(antes);
  });
});
