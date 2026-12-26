/**
 * Riqueza da personalidade (26/12/2026): determinismo, cobertura (arquétipo ×
 * nuance e toda mania) e equilíbrio da distribuição.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { soulmonCharacterFor, SOULMON_ARCHETYPES, type SoulmonVoiceMode } from './soulmonCharacter';
import { chatSettingsFor } from './personality';
import { petVoiceLine, setPetVoiceArchetype } from './petVoice';
import { MANIAS, maniaById } from '../../functions/api/_manias.js';
import { items } from './soulProfile/personality/questions';
import { scoreProfile } from './soulProfile/personality/scoring';
import type { Answers } from './soulProfile/personality/types';
import { mulberry32 } from './oracle/base';

afterEach(() => setPetVoiceArchetype('neutro'));

/** `n` testes respondidos ao acaso (semente fixa), já pontuados. */
function amostra(n: number) {
  const rng = mulberry32(2026);
  return Array.from({ length: n }, () => {
    const a: Answers = {};
    for (const it of items) {
      if (it.kind === 'likert' || it.kind === 'frequency') a[it.id] = { kind: 'likert', value: (1 + Math.floor(rng() * 5)) as 1 };
      else if (it.kind === 'forced-choice') a[it.id] = { kind: 'forced-choice', choice: rng() < 0.5 ? 'a' : 'b' };
      else if (it.kind === 'scenario') a[it.id] = { kind: 'scenario', optionId: it.options[Math.floor(rng() * it.options.length)].id };
    }
    const p = scoreProfile(a);
    return {
      traitPoints: p.traitPoints, answered: p.answeredCount,
      facetPoints: Object.fromEntries(Object.values(p.traits).map(t => [t.dimension, t.facets[0]?.score ?? 50])),
    };
  });
}

describe('personalidade rica', () => {
  const perfis = amostra(3000);

  it('mesmo pet = mesma personalidade; pets diferentes variam as manias', () => {
    const de = (petId: number) => soulmonCharacterFor({ ...perfis[1], petId });
    expect(de(42)).toEqual(de(42));
    expect(new Set(Array.from({ length: 50 }, (_, i) => de(i).manias!.join())).size).toBeGreaterThan(10);
  });

  it('sem id do pet não há mania; sem teste não há nuance nem mania', () => {
    expect(soulmonCharacterFor(perfis[1]).manias).toBeUndefined();
    const neutro = soulmonCharacterFor({ petId: 1 });
    expect(neutro.manias).toBeUndefined();
    expect(neutro.nuance).toBeUndefined();
  });

  it('todo arquétipo × nuance e toda mania são alcançáveis', () => {
    const pares = new Set<string>();
    const manias = new Set<string>();
    perfis.forEach((p, i) => {
      for (const mode of ['complementar', 'similar'] as SoulmonVoiceMode[]) {
        const c = soulmonCharacterFor({ ...p, mode, petId: i });
        expect(c.nuance).not.toBe(c.archetype);
        pares.add(`${c.archetype}+${c.nuance ?? 'sem'}`);
        c.manias?.forEach(m => manias.add(m));
      }
    });
    const faltam = SOULMON_ARCHETYPES.flatMap(a => [...SOULMON_ARCHETYPES.filter(x => x !== a), 'sem'].map(n => `${a}+${n}`))
      .filter(par => !pares.has(par));
    // Contraditório por construção: brincalhão pede plano solto (C baixa) e mentor pede C alta.
    expect(faltam).toEqual(['brincalhao+mentor', 'mentor+brincalhao']);
    for (const a of SOULMON_ARCHETYPES) {
      expect(MANIAS[a].length).toBeGreaterThanOrEqual(8);
      MANIAS[a].forEach((_, i) => expect(manias, `${a}.${i}`).toContain(`${a}.${i}`));
    }
  });

  it('distribuição: nenhum arquétipo > 2,5× outro e neutro ≤ 15%, nos 2 modos, com e sem veto', () => {
    for (const mode of ['complementar', 'similar'] as SoulmonVoiceMode[]) {
      for (const struggles of [[], ['ansiedade']] as const) {
        const n: Record<string, number> = {};
        for (const p of perfis) {
          const a = soulmonCharacterFor({ ...p, mode, struggles }).archetype;
          n[a] = (n[a] ?? 0) + 1;
        }
        const { neutro = 0, ...vozes } = n;
        const v = Object.values(vozes);
        expect(v.length).toBe(struggles.length ? 4 : 7);
        expect(Math.max(...v) / Math.min(...v), `${mode}/${struggles} ${JSON.stringify(n)}`).toBeLessThanOrEqual(2.5);
        expect(neutro / perfis.length).toBeLessThanOrEqual(0.15);
      }
    }
  });

  it('nuance e manias aparecem na fala de ócio e vão ao chat', () => {
    setPetVoiceArchetype('calmo', 'curioso', ['calmo.0']);
    const falas = new Set(Array.from({ length: 100 }, (_, i) => petVoiceLine('idle', true, i / 100)));
    expect(falas).toContain(maniaById('calmo.0')!.pt);
    setPetVoiceArchetype('calmo');
    const semTempero = new Set(Array.from({ length: 100 }, (_, i) => petVoiceLine('idle', true, i / 100)));
    expect(falas.size).toBeGreaterThan(semTempero.size + 1);
    const c = soulmonCharacterFor({ ...perfis[1], petId: 7 });
    expect(chatSettingsFor(null, null, c).character).toMatchObject({ manias: c.manias });
  });
});
