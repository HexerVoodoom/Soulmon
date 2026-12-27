// Desempate do elemento do topo (dono, 26/12/2026): sorteio determinístico só para pet NOVO (`fichaVersao: 2`).
import { describe, expect, it, vi } from 'vitest';
import { buildSoulProfile } from '../profile';
import { CITIES } from '../cities';
import { ORACLE_QUESTIONS, hashString, mulberry32, type OracleInput } from '../../oracle';
import { nomeSintetico, nascimentoSintetico } from '../perfisSinteticos';
import { CLASS_ELEMENT_ORDER } from '../types';
import { identityKey } from '../identity';
import { applyRitualAnswers } from '../ritualAnswers';
import { buildFicha } from './buildSheet';
import { buildFichaESkills } from './fromInput';

vi.setConfig({ testTimeout: 300_000 });

function perfis(n: number): OracleInput[] {
  const rng = mulberry32(20261226);
  return Array.from({ length: n }, () => {
    const c = CITIES[Math.floor(rng() * CITIES.length)];
    const fullName = nomeSintetico(rng);
    const nasc = nascimentoSintetico(rng);
    const answers = Object.fromEntries(ORACLE_QUESTIONS.map(q => [q.id, q.options[Math.floor(rng() * q.options.length)].id]));
    const soulProfile = buildSoulProfile({
      fullName, ...nasc, timeUnknown: false, placeLabel: c.name,
      latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone,
    }, {});
    return { fullName, ...nasc, birthPlace: c.name, answers, soulProfile };
  });
}

describe('desempate do topo da ficha', () => {
  it('sem marca (save antigo): ficha e skills idênticas às de antes da mudança', () => {
    const tudo = perfis(80).map(p => {
      const { fichaByStage, stageSkills } = buildFichaESkills(p, identityKey(p));
      return { fichaByStage, stageSkills };
    });
    // gerado com o código ANTERIOR à marca; se mudar, pet existente mudou
    expect(hashString(JSON.stringify(tudo))).toBe(4126227493);
  });

  it('com a marca: determinística, mesmo total, e o topo rookie sai parelho (máx/mín ≤ 2×)', () => {
    const conta = () => Object.fromEntries(CLASS_ELEMENT_ORDER.map(e => [e, 0])) as Record<string, number>;
    const antes = conta();
    const depois = conta();
    const topo = (e: Partial<Record<string, number>>) =>
      [...CLASS_ELEMENT_ORDER].sort((a, b) => (e[b] ?? 0) - (e[a] ?? 0))[0];
    for (const p of perfis(4000)) {
      const eixos = applyRitualAnswers(p.soulProfile!.oracle, p.answers, 'curto');
      const ficha = (novo: boolean) => buildFicha(p.fullName, eixos, 'rookie', identityKey(p), undefined, undefined, undefined, novo);
      const velha = ficha(false);
      const nova = ficha(true);
      expect(nova).toEqual(ficha(true));
      expect(nova.totals).toEqual(velha.totals);
      antes[topo(velha.elementos)]++;
      depois[topo(nova.elementos)]++;
    }
    const razao = (c: Record<string, number>) => Math.max(...Object.values(c)) / Math.min(...Object.values(c));
    console.log('topo rookie max/min antes', razao(antes), 'depois', razao(depois), JSON.stringify(depois));
    expect(razao(depois)).toBeLessThanOrEqual(2);
  });

  it('com a marca não sobra empate no topo em estágio nenhum, nem com as empatadas presas num par comprado', () => {
    for (const p of perfis(400)) {
      const velha = buildFichaESkills(p, identityKey(p)).fichaByStage;
      const nova = buildFichaESkills({ ...p, fichaVersao: 2 }, identityKey(p)).fichaByStage;
      for (const st of Object.keys(nova) as (keyof typeof nova)[]) {
        const pts = CLASS_ELEMENT_ORDER.map(e => nova[st].elementos[e] ?? 0);
        expect(pts.filter(x => x === Math.max(...pts)), st).toHaveLength(1);
        expect(nova[st].totals).toEqual(velha[st].totals);
      }
    }
  });

  it('a marca chega pela fonte única (perfil salvo → buildFichaESkills)', () => {
    const todos = perfis(40);
    const mudou = todos.filter(p => JSON.stringify(buildFichaESkills({ ...p, fichaVersao: 2 }, identityKey(p)).fichaByStage)
      !== JSON.stringify(buildFichaESkills(p, identityKey(p)).fichaByStage));
    expect(mudou.length).toBeGreaterThan(0);
  });
});
