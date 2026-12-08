/**
 * BETA12 (B2) — as variantes de fala por caráter obedecem à MESMA régua do resto
 * de `petVoice`: nenhuma frase cobra (PT e EN), os dois idiomas sempre — e a
 * regra nova: nada de "no seu tempo / se quiser / quando estiver pronto".
 * Sem teste (neutro) as falas são as genéricas de sempre.
 */
import { describe, it, expect, afterEach } from 'vitest';
import {
  ARCHETYPE_VOICE_LINES, PET_VOICE_LINES, petVoiceLine, setPetVoiceArchetype, getPetVoiceArchetype,
} from './petVoice';
import { SOULMON_ARCHETYPES } from './soulmonCharacter';

afterEach(() => setPetVoiceArchetype('neutro'));

// A régua de tom de TODAS as listas (padrão e arquétipos) mora em petVoice.test.ts.
describe('falas por caráter — cobertura', () => {
  it('todo arquétipo do Soulmon tem variantes, e só eles', () => {
    expect(Object.keys(ARCHETYPE_VOICE_LINES).sort()).toEqual([...SOULMON_ARCHETYPES].sort());
  });

  it('cada arquétipo cobre os gestos frequentes, o humor, o dia difícil e a matriz do dia', () => {
    const matriz = ['Low', 'Mid', 'High'].flatMap(h => ['None', 'Some', 'Most'].map(p => `day${h}${p}`));
    for (const arq of SOULMON_ARCHETYPES) {
      const kinds = Object.keys(ARCHETYPE_VOICE_LINES[arq]);
      for (const k of ['hungry', 'dirty', 'shower', 'task', 'cheer', 'pending', 'default', 'idle', 'rub', 'fine',
        'mood1', 'mood2', 'mood3', 'mood4', 'mood5', 'lagging', 'hardDays', ...matriz]) {
        expect(kinds, `${arq}/${k}`).toContain(k);
      }
    }
  });

  it('a fome fala como gente', () => {
    expect(PET_VOICE_LINES.hungry.pt).toContain('Tô com fome.');
    expect(PET_VOICE_LINES.hungry.en).toContain("I'm hungry.");
  });
});

describe('a escolha da fala', () => {
  it('sem teste (neutro) devolve a genérica — nada mudou para quem não fez o teste', () => {
    expect(getPetVoiceArchetype()).toBe('neutro');
    expect(PET_VOICE_LINES.idle.pt).toContain(petVoiceLine('idle', true, 0));
    expect(PET_VOICE_LINES.task.en).toContain(petVoiceLine('task', false, 0.99));
  });

  it('com arquétipo, as variantes entram nos gestos cobertos e a genérica segue nos outros', () => {
    setPetVoiceArchetype('animado');
    expect(ARCHETYPE_VOICE_LINES.animado.hungry!.pt).toContain(petVoiceLine('hungry', true, 0.1));
    expect(ARCHETYPE_VOICE_LINES.animado.task!.en).toContain(petVoiceLine('task', false, 0.9));
    // `haunted` não tem variante: cai na genérica.
    expect(PET_VOICE_LINES.haunted.pt).toContain(petVoiceLine('haunted', true, 0.5));
  });

  it('o parâmetro explícito vale mais que o do módulo; o traço de nascimento vale mais que os dois', () => {
    setPetVoiceArchetype('calmo');
    expect(ARCHETYPE_VOICE_LINES.direto.fine!.pt).toContain(petVoiceLine('fine', true, 0, undefined, 'direto'));
    // `guloso` tem fala própria para `task`.
    expect(petVoiceLine('task', true, 0, 'guloso', 'animado')).toBe('Fez! Isso vira comida, né?');
  });

  it('arquétipo inválido volta ao neutro', () => {
    setPetVoiceArchetype('animado');
    setPetVoiceArchetype('inexistente' as never);
    expect(getPetVoiceArchetype()).toBe('neutro');
    setPetVoiceArchetype(null);
    expect(getPetVoiceArchetype()).toBe('neutro');
  });
});
