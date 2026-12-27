/**
 * A árvore de talentos do usuário (o Vínculo é o level dele): pontos = Vínculo até 48, a árvore fecha com 48, teto de 5% que não empilha,
 * troca de talentos sempre paga e volta dos pontos da árvore antiga.
 */
import { describe, it, expect } from 'vitest';
import { BITS_PER_COMPLETE_DAY } from './dailyReset';
import { MINIGAME_BITS_PER_DAY } from './currencies';
import {
  TALENT_TREE, TALENT_POINTS_MAX, RESPEC_COST_PER_POINT, RESPEC_COST_MAX, talentAttrBonus, applyRespecOne, hydrateTalentPicks, isRetiredTalent,
  talentPointsFor, isValidPicks, sanitizeTalentPicks, canPick, pickTalent, pointsLeft, talentBonus, talentOf, talentPrice, respecCost, applyRespec,
} from './talents';
import { bondLevelFor, xpForLevel, BOND_MAX_LEVEL } from './bond';
import { combinedBonus, combinedAttrBonus, COMBAT_BONUS_CAP } from './combate/bonus';
import { combatantAt, REFERENCE_BUILDS, RULER_LEVELS } from './combate/level';
import { fight, PVP_HP_SCALE } from './combate/fight';
import { hitsToKnockOut, attacksPerWindow } from './combate/curve';
import { specialOf, cleanCheerScale, CHEER_SCALE_MAX } from './combate/specials';
import { duelCheerEvents } from './combate/duel';
import type { Combatant } from './combate/curve';

const rep = (id: string, n: number) => Array<string>(n).fill(id);
const LUTA = [...rep('com-ataque', 2), ...rep('com-defesa', 2), ...rep('com-veloc', 2)];
const TUDO = TALENT_TREE.flatMap((n) => rep(n.id, n.maxRank));

describe('1. pontos = Vínculo até 48; vetor inválido é DESCARTADO', () => {
  it('1 ponto por Vínculo até o teto, e o teto compra a árvore inteira', () => {
    for (const l of [1, 7, 20, 21, 47, 48]) expect(talentPointsFor(l)).toBe(l);
    expect(talentPointsFor(49)).toBe(48);
    expect(talentPointsFor(BOND_MAX_LEVEL)).toBe(TALENT_POINTS_MAX);
    for (const lixo of [NaN, -3, 0, null, undefined, 'x', Infinity]) expect(talentPointsFor(lixo), String(lixo)).toBe(1);
    expect(TUDO).toHaveLength(48);
    expect(sanitizeTalentPicks(TUDO, 48)).toEqual(TUDO);
    expect(pointsLeft(TUDO, 60)).toBe(0);
  });
  it('o ponto vem do XP: cada degrau dá o ponto do Vínculo', () => {
    for (let L = 1; L <= 48; L++) expect(talentPointsFor(bondLevelFor(xpForLevel(L)))).toBe(L);
  });
  it('com exatamente os pontos o vetor vale; com 1 a mais é descartado inteiro', () => {
    expect(sanitizeTalentPicks(LUTA, 6)).toEqual(LUTA);
    expect(isValidPicks(LUTA, 5)).toBe(false);
    expect(sanitizeTalentPicks(LUTA, 5)).toEqual([]);
  });
  it('id desconhecido, grau a mais, tipo errado: tudo descartado', () => {
    for (const lixo of [['xxx'], rep('com-ataque', 3), ['com-ataque', 7], 'com-ataque', { 0: 'com-ataque', length: 1 }, ['__proto__'], ['constructor'], null]) {
      expect(sanitizeTalentPicks(lixo, 48), JSON.stringify(lixo)).toEqual([]);
    }
  });
  it('pickTalent respeita ponto e grau e nunca lança', () => {
    let picks: readonly string[] = [];
    for (let i = 0; i < 9; i++) picks = pickTalent(picks, 'com-ataque', 20);
    expect(picks).toHaveLength(2);
    expect(canPick(picks, 'com-ataque', 20)).toBe(false);
    expect(pointsLeft(picks, 20)).toBe(18);
    expect(pickTalent(['com-ataque'], 'com-defesa', 1)).toEqual(['com-ataque']); // sem ponto
  });
});

describe('2. a árvore antiga: os pontos voltam livres, sem cobrar', () => {
  const antiga = ['tal-pvp-01', 'tal-pvp-01', 'tal-com-05', 'tal-pve-07'];
  it('todo id antigo é reconhecido e some no saneamento; o que for novo no mesmo vetor fica', () => {
    expect(antiga.every(isRetiredTalent)).toBe(true);
    for (const n of TALENT_TREE) expect(isRetiredTalent(n.id)).toBe(false);
    expect(sanitizeTalentPicks(antiga, 20)).toEqual([]);
    expect(pointsLeft(sanitizeTalentPicks(antiga, 20), 20)).toBe(20);
    expect(sanitizeTalentPicks([...antiga, 'com-ataque'], 20)).toEqual(['com-ataque']);
  });
  it('na carga o save antigo fica marcado (para o aviso), vale 0, e o primeiro ponto novo limpa a marca', () => {
    expect(hydrateTalentPicks(antiga, 20)).toEqual(antiga);
    expect(talentAttrBonus(antiga, 20)).toEqual({ atk: 0, def: 0, spd: 0 });
    expect(talentOf({ talentPicks: antiga, totalXP: xpForLevel(20) }, 'bitsDiscount')).toBe(0);
    expect(pickTalent(sanitizeTalentPicks(antiga, 20), 'com-ataque', 20)).toEqual(['com-ataque']);
    expect(hydrateTalentPicks([...antiga, 'com-ataque'], 20)).toEqual(['com-ataque']);
    expect(hydrateTalentPicks(['lixo'], 20)).toEqual([]);
    expect(hydrateTalentPicks(rep('tal-pvp-01', 999), 20)).toEqual([]);
  });
});

describe('3. teto de 5% NÃO empilhável (régua: razão das médias, HP×3)', () => {
  it('o talento sozinho dá 3% (1% por canal); Duelo, Fenda, Arena e Pesadelo leem o mesmo', () => {
    const b = talentAttrBonus(TUDO, 48);
    for (const k of ['atk', 'def', 'spd'] as const) expect(b[k]).toBeCloseTo(0.01, 12);
    expect(talentBonus(TUDO, 48)).toBeCloseTo(0.03, 12);
    expect(talentAttrBonus(rep('com-defesa', 2), 20)).toEqual({ atk: 0, def: 0, spd: 0 }); // sem o pré-requisito: vetor inválido
    expect(talentBonus(LUTA, 5)).toBe(0); // 6 graus com 5 pontos
  });
  it('com equipamento e outras fontes no talo, a soma para em 5%', () => {
    expect(combinedBonus({ talent: talentBonus(TUDO, 48), equipment: 0.2, commerce: 0.1, rebirth: 0.1 })).toBeLessThanOrEqual(COMBAT_BONUS_CAP);
  });
});

describe('4. o canal é POR ATRIBUTO, com UM teto de 5% na soma', () => {
  const N = 60;
  const niveis = [RULER_LEVELS[0], RULER_LEVELS[Math.floor(RULER_LEVELS.length / 2)], RULER_LEVELS[RULER_LEVELS.length - 1]];
  /** Vantagem média de A sobre B: Σ tA / Σ tB − 1, HP×3, mesma semente (a régua do §2.25: razão das médias). */
  const adv = (a: Combatant, b: Combatant) => {
    let ta = 0, tb = 0;
    for (let s = 1; s <= N; s++) {
      const r = fight({ combatant: a, special: null }, { combatant: b, special: null }, { seed: s * 104729 + a.level, hpScale: 3 });
      ta += r.timeA; tb += r.timeB;
    }
    return ta / tb - 1;
  };

  it('a SOMA dos três canais passa pelo teto único: nunca mais que 5%, e o formato da build fica', () => {
    const t = talentAttrBonus(LUTA, 20);
    const c = combinedAttrBonus({ talent: t, equipment: { atk: 0.2 }, commerce: { def: 0.1 }, rebirth: { spd: 0.1 } });
    expect(c.atk + c.def + c.spd).toBeCloseTo(COMBAT_BONUS_CAP, 12);
    expect(c.atk / c.def).toBeCloseTo((0.01 + 0.2) / (0.01 + 0.1), 9); // a proporção das fontes se mantém
    expect(combinedAttrBonus({ talent: { atk: 0.01 } })).toEqual({ atk: 0.01, def: 0, spd: 0 }); // abaixo do teto: intacto
    expect(combinedAttrBonus({ talent: { atk: -1, def: NaN, spd: Infinity } })).toEqual({ atk: 0, def: 0, spd: 0 });
  });

  it('cada canal, no teto, vale ~5% na razão das médias (HP×3): nenhum atributo é atalho', () => {
    for (const ch of ['atk', 'def', 'spd'] as const) {
      let pior = -Infinity, melhor = Infinity;
      for (const L of niveis) {
        const base = combatantAt(L, REFERENCE_BUILDS.balanced);
        const forte = combatantAt(L, REFERENCE_BUILDS.balanced, combinedAttrBonus({ talent: { [ch]: 0.2 } }));
        const v = adv(forte, base) - adv(base, base);
        pior = Math.max(pior, v); melhor = Math.min(melhor, v);
      }
      expect(pior, ch).toBeLessThanOrEqual(0.055);
      expect(melhor, ch).toBeGreaterThan(0.035);
    }
  });

  it('o canal MISTO (ATK+DEF+SPD), com todas as outras fontes fictícias, também fica ≤ 5,5%', () => {
    const c = combinedAttrBonus({ talent: talentAttrBonus(LUTA, 20), equipment: { atk: 0.2, def: 0.2, spd: 0.2 }, commerce: { atk: 0.1 }, rebirth: { def: 0.1 } });
    let pior = -Infinity;
    for (const L of niveis) {
      const base = combatantAt(L, REFERENCE_BUILDS.balanced);
      pior = Math.max(pior, adv(combatantAt(L, REFERENCE_BUILDS.balanced, c), base) - adv(base, base));
    }
    expect(pior).toBeLessThanOrEqual(0.055);
  });

  it('PROVA DE VERMELHO: sem o teto na soma dos três canais, ATK+DEF+SPD passam de +20%', () => {
    const cru = { atk: 0.07, def: 0.07, spd: 0.07 }; // cada canal "pequeno", a soma não
    const L = niveis[1];
    const base = combatantAt(L, REFERENCE_BUILDS.balanced);
    expect(adv(combatantAt(L, REFERENCE_BUILDS.balanced, cru), base) - adv(base, base)).toBeGreaterThan(0.2);
    const c = combinedAttrBonus({ talent: cru });
    expect(adv(combatantAt(L, REFERENCE_BUILDS.balanced, c), base) - adv(base, base)).toBeLessThanOrEqual(0.055);
  });

  it('a conta é exata: DEF e SPD entram no stat sem tocar o motor', () => {
    const b = combatantAt(20, REFERENCE_BUILDS.balanced);
    const d = combatantAt(20, REFERENCE_BUILDS.balanced, { def: 0.05 });
    const s = combatantAt(20, REFERENCE_BUILDS.balanced, { spd: 0.05 });
    expect(hitsToKnockOut(b, d) / hitsToKnockOut(b, b)).toBeCloseTo(1.05, 12); // o rival precisa de 5% mais golpes
    expect(attacksPerWindow(s.spd) / attacksPerWindow(b.spd)).toBeCloseTo(1.05, 12);
    expect(combatantAt(20, REFERENCE_BUILDS.balanced, 0.05).bonus).toBe(0.05); // o escalar legado segue sendo o ATK
  });
});

describe('5. troca de talentos: SEMPRE paga, em Bits', () => {
  it('custa Bits por ponto gasto, com teto; sem nada a refazer não cobra', () => {
    expect(respecCost([])).toBe(0);
    expect(respecCost(LUTA)).toBe(6 * RESPEC_COST_PER_POINT);
    expect(respecCost(TUDO)).toBe(RESPEC_COST_MAX);
    expect(applyRespec({ talentPicks: [], gamePoints: 999 })).toEqual({ ok: false, reason: 'nothing', cost: 0 });
  });
  it('sem Bits suficientes (ou Bits NaN) nada muda; com Bits, limpa a árvore e debita', () => {
    expect(applyRespec({ talentPicks: LUTA, gamePoints: 10 })).toEqual({ ok: false, reason: 'no-bits', cost: 150 });
    expect(applyRespec({ talentPicks: LUTA, gamePoints: NaN }).ok).toBe(false);
    expect(applyRespec({ talentPicks: LUTA, gamePoints: 200, outro: 'x' })).toEqual({ ok: true, cost: 150, state: { talentPicks: [], gamePoints: 50, outro: 'x' } });
  });
  it('tirar UM ponto custa um ponto; sem o grau ou sem Bits nada muda; o desconto da sorte não vale aqui', () => {
    expect(applyRespecOne({ talentPicks: LUTA, gamePoints: 100 }, 'com-veloc')).toEqual({ ok: true, cost: 25, state: { talentPicks: LUTA.slice(0, 5), gamePoints: 75 } });
    expect(applyRespecOne({ talentPicks: LUTA, gamePoints: 5 }, 'com-veloc')).toMatchObject({ ok: false, reason: 'no-bits' });
    expect(applyRespecOne({ talentPicks: LUTA, gamePoints: 100 }, 'tar-xp')).toMatchObject({ ok: false, reason: 'not-picked' });
    expect(applyRespecOne({ talentPicks: rep('sor-desconto', 3), gamePoints: 25 }, 'sor-desconto')).toMatchObject({ ok: true, cost: 25 });
  });
});

describe('6. desconto em Bits', () => {
  const s = (n: number) => ({ talentPicks: rep('sor-desconto', n), totalXP: xpForLevel(5) });
  it('2%, 4% e 6%, inteiro para cima, nunca de graça e nunca aumenta', () => {
    expect([0, 1, 2, 3].map((n) => talentPrice(s(n), 500))).toEqual([500, 490, 480, 470]);
    expect([0, 1, 2, 3].map((n) => talentPrice(s(n), 20))).toEqual([20, 20, 20, 19]);
    expect(talentPrice(s(3), 1)).toBe(1);
    expect(talentPrice(s(3), 0)).toBe(0);
    expect(talentPrice({ ...s(3), totalXP: 0 }, 500)).toBe(500); // pontos a mais para o Vínculo
  });
  it('com a árvore cheia o poder de compra sobe no máximo 25% (REGISTRO §26): Bits do dia cheio ÷ preço', () => {
    const max = (kind: string) => { const n = TALENT_TREE.find((t) => t.kind === kind)!; return n.perRank * n.maxRank; };
    const base = BITS_PER_COMPLETE_DAY + MINIGAME_BITS_PER_DAY;
    const ganho = (base + max('dayBits') + max('riftBitsCap')) / base / (1 - max('bitsDiscount'));
    expect(ganho).toBeCloseTo(1.235, 3);
    expect(ganho).toBeLessThanOrEqual(1.25);
  });
});

describe('o núcleo da torcida continua com teto (nenhum talento mexe nele)', () => {
  it('um multiplicador sem teto não passa: corta em CHEER_SCALE_MAX', () => {
    const TETO = Array(20).fill(16);
    expect(cleanCheerScale(3)).toBe(CHEER_SCALE_MAX);
    expect(cleanCheerScale(NaN)).toBe(1);
    expect(cleanCheerScale(0.2)).toBe(1);
    const lado = { combatant: combatantAt(20, REFERENCE_BUILDS.balanced), special: specialOf('direct') };
    for (let s = 0; s < 30; s++) {
      expect(fight(lado, lado, { seed: s, hpScale: PVP_HP_SCALE, cheer: duelCheerEvents(TETO, 0, 3) }).timeB)
        .toBe(fight(lado, lado, { seed: s, hpScale: PVP_HP_SCALE, cheer: duelCheerEvents(TETO, 0, 1.15) }).timeB);
    }
  });
});
