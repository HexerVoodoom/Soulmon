// Nova Leitura e Renascimento de pet antigo: a marca v2 só vale com os eixos refeitos na calibração de hoje.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { escolherElemento } from '../../elementoCombinado';
import { ELEMENT_ORDER, ORACLE_QUESTIONS, mulberry32, type OracleInput } from '../../oracle';
import { CITIES } from '../cities';
import { FICHA_VERSAO, identityKey, perfilEhDoPet } from '../identity';
import { nascimentoSintetico, nomeSintetico } from '../perfisSinteticos';
import { items } from '../personality/questions';
import type { Answers } from '../personality/types';
import { buildSoulProfile } from '../profile';
import { DERIVED_ELEMENT_PAIRS } from '../derivedElements';
import { applyRitualAnswers } from '../ritualAnswers';
import { buildFichaESkills } from './fromInput';
import { renovarPerfil } from './renovarPerfil';

vi.setConfig({ testTimeout: 120_000 });

const PARES_DOS_OITO = new Set<string>(DERIVED_ELEMENT_PAIRS.filter(d => d.componentes.every(c => (ELEMENT_ORDER as readonly string[]).includes(c))).map(d => d.id));

function perfis(n: number): OracleInput[] {
  const rng = mulberry32(20261227);
  return Array.from({ length: n }, (_, i) => {
    const c = CITIES[Math.floor(rng() * CITIES.length)];
    const fullName = nomeSintetico(rng);
    const nasc = nascimentoSintetico(rng);
    const answers = Object.fromEntries(ORACLE_QUESTIONS.map(q => [q.id, q.options[Math.floor(rng() * q.options.length)].id]));
    // metade com o teste longo, um terço sem hora de nascimento
    const teste: Answers = i % 2 ? {} : Object.fromEntries(items.map(it => [it.id,
      it.kind === 'scenario' ? { kind: 'scenario', optionId: it.options[Math.floor(rng() * it.options.length)].id }
        : it.kind === 'forced-choice' ? { kind: 'forced-choice', choice: rng() < 0.5 ? 'a' : 'b' }
          : { kind: 'likert', value: (1 + Math.floor(rng() * 5)) as 1 }]));
    const soulProfile = buildSoulProfile({
      fullName, ...nasc, timeUnknown: i % 3 === 0, placeLabel: c.name,
      latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone,
    }, teste);
    return { fullName, ...nasc, birthPlace: c.name, answers, soulProfile };
  });
}

describe('renovarPerfil', () => {
  it('refaz os eixos iguais aos de um nascimento de hoje, partindo do perfil salvo em JSON com escala antiga', () => {
    for (const p of perfis(60)) {
      const hoje = p.soulProfile!.oracle;
      const salvo: OracleInput = JSON.parse(JSON.stringify(p));
      salvo.soulProfile!.oracle.classElements = { ...hoje.classElements, fogo: 99 };
      const novo = renovarPerfil(salvo);
      expect(novo.soulProfile!.oracle).toEqual(hoje);
      expect(novo.fichaVersao).toBe(FICHA_VERSAO);
      expect(novo.afinidades).toEqual(applyRitualAnswers(hoje, p.answers).classElements);
      expect(identityKey(novo)).toBe(identityKey(p));
    }
  });

  it('perfil sem insumo para refazer continua sem a marca', () => {
    const [p] = perfis(1);
    const semMapa = { ...p, soulProfile: { ...p.soulProfile!, astrology: undefined } } as unknown as OracleInput;
    expect(renovarPerfil(semMapa)).toBe(semMapa);
    const semAlma = { ...p, soulProfile: undefined };
    expect(renovarPerfil(semAlma)).toBe(semAlma);
  });

  it('o parceiro do elemento combinado volta a poder ser um dos 8 (com os eixos crus quase nunca era)', () => {
    let crus = 0, comRitual = 0, n = 0;
    for (const p of perfis(400)) {
      const { afinidades, soulProfile } = renovarPerfil(p);
      for (const base of ELEMENT_ORDER) {
        const oito = (a: Record<string, number>) => (PARES_DOS_OITO.has(escolherElemento(base, 2, 0.5, a).id) ? 1 : 0);
        crus += oito(soulProfile!.oracle.classElements); comRitual += oito(afinidades!); n++;
      }
    }
    console.log(`parceiro dos 8: crus ${(crus / n * 100).toFixed(1)}%, com ritual ${(comRitual / n * 100).toFixed(1)}%`);
    expect(comRitual).toBeGreaterThan(crus * 1.5);
  });

  it('subir FICHA_VERSAO não tira o desempate dos pets v2', () => {
    for (const p of perfis(20)) {
      const ficha = (fichaVersao: number) => buildFichaESkills({ ...p, fichaVersao }, identityKey(p)).fichaByStage;
      expect(ficha(3)).toEqual(ficha(2));
    }
  });
});

describe('perfil local de outro pet', () => {
  it('só barra quando as duas sementes existem e diferem', () => {
    expect(perfilEhDoPet({ seed: 1 }, 1)).toBe(true);
    expect(perfilEhDoPet({ seed: 1 }, undefined)).toBe(true);
    expect(perfilEhDoPet({}, 1)).toBe(true);
    expect(perfilEhDoPet({ seed: 1 }, 2)).toBe(false);
  });

  it('App: todo efeito que recalcula cache confere a semente, e os dois renascimentos trocam os caches', () => {
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
    expect(app.match(/if \(!saved\?\.soulProfile \|\| !perfilEhDoPet\(saved, petSeed\)\) return;/g)).toHaveLength(4);
    expect(app).not.toMatch(/if \(!saved\?\.soulProfile\) return;/);
    expect(app.match(/^\s+\.\.\.caches,$/gm)).toHaveLength(2);
  });
});
