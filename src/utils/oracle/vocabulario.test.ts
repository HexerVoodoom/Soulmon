import { describe, expect, it } from 'vitest';
import { buildSoulProfile } from '../soulProfile/profile';
import { CLASS_ELEMENT_ORDER } from '../soulProfile/types';
import { GRUPO_PESO } from '../soulProfile/bestiary/select';
import { generateOracleWithFamilies, POOLS_DE_PROMPT, CLASS_MATRIX, MEGA_REGALIAS, REALM_EMBLEMS } from './motor';
import { applyRitualAnswers } from '../soulProfile/ritualAnswers';
import { nomeSintetico, nascimentoSintetico } from '../soulProfile/perfisSinteticos';
import { CITIES } from '../soulProfile/cities';
import { ORACLE_QUESTIONS, mulberry32, ALIGNMENT_ORDER } from '../oracle';
import { CHAMPION_MORPHS_EXTRA, PERFECT_MORPHS_EXTRA, MEGA_MORPHS_EXTRA } from './formas';
import { ROLE_METAMORPHS_EXTRA } from './formasReino';
import * as familias from './familias';
import { BESTIARY_GROUP_LOOK, CLASS_ELEMENT_LOOK, CLASS_SCHOOL_LOOK } from './vocabularioClasse';
import { ELEMENT_MOTIFS, THEME_MOTIFS } from './formas';
import { REALM_MOTIFS } from './formasReino';
import { IMAGO_SHAPES, PUPA_SHAPES } from './metamorfose';

const PROIBIDO = /\b(gears?|cogs?|clockwork|steampunk|harness|pipes?|circuits?|armou?r(ed)?|knight(ly)?|blades?|cannons?|gauntlets?|helm(et)?s?|(great)?swords?)\b/i;
// Cor que briga com o acento do caminho (dourado na benevolência só pelo acento 1-em-4).
const PROIBIDO_POR_CAMINHO = { benevolencia: /\b(gold(en)?|amber|yellow)\b/i, poder: /\b(magenta|pink)\b/i, harmonia: null };

/** Toda string em inglês dentro de um pool (ignora pt, ids e chaves de sorteio). */
function ingles(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (!v || typeof v !== 'object') return [];
  return Object.entries(v).filter(([k]) => !['pt', 'nounPt', 'id', 'familias', 'elements', 'alignments', 'kin'].includes(k))
    .flatMap(([, x]) => ingles(x));
}
type Item = string | { en: string };
const texto = (x: Item | { noun: { en: string } }) =>
  typeof x === 'string' ? x : 'en' in x ? x.en : (x as { noun: { en: string } }).noun.en;

/** Achata `pool` / `{chave: pool}` em [rótulo, lista]. */
function listas(nome: string, v: unknown): Array<[string, unknown[]]> {
  if (Array.isArray(v)) return [[nome, v]];
  return Object.entries(v as object).flatMap(([k, x]) => listas(`${nome}.${k}`, x));
}

describe('pools de prompt', () => {
  const todos = [
    ...Object.entries(POOLS_DE_PROMPT).flatMap(([n, v]) => listas(n, v)),
    ...listas('ELEMENT_MOTIFS', ELEMENT_MOTIFS),
    ...Object.entries(THEME_MOTIFS).map(([k, v]) => [`THEME_MOTIFS.${k}`, v.motifs] as [string, unknown[]]),
    ...listas('REALM_MOTIFS', REALM_MOTIFS),
    ...listas('PUPA_SHAPES', PUPA_SHAPES), ...listas('IMAGO_SHAPES', IMAGO_SHAPES),
    ...listas('CLASS_ELEMENT_LOOK', CLASS_ELEMENT_LOOK),
    ...listas('CLASS_SCHOOL_LOOK', CLASS_SCHOOL_LOOK),
    ...listas('BESTIARY_GROUP_LOOK', BESTIARY_GROUP_LOOK),
  ];

  it('toda chave tem >= 5 opções, sem repetição e sem termo proibido', () => {
    for (const [nome, lista] of todos) {
      const t = lista.map(x => texto(x as Item));
      expect(t.length, nome).toBeGreaterThanOrEqual(5);
      expect(new Set(t).size, nome).toBe(t.length);
      expect(t.filter(x => PROIBIDO.test(x)), nome).toEqual([]);
    }
  });

  it('nenhum pool lido pelo motor tem termo proibido nem cor que briga com o caminho', () => {
    const tudo = [todos.map(([, l]) => l), CLASS_MATRIX, MEGA_REGALIAS, REALM_EMBLEMS, familias, CHAMPION_MORPHS_EXTRA, PERFECT_MORPHS_EXTRA,
      MEGA_MORPHS_EXTRA, ROLE_METAMORPHS_EXTRA];
    expect([...new Set(ingles(tudo).filter(x => PROIBIDO.test(x)))]).toEqual([]);
    const P = POOLS_DE_PROMPT;
    for (const al of ALIGNMENT_ORDER) {
      const re = PROIBIDO_POR_CAMINHO[al];
      if (!re) continue;
      const doCaminho = [P.TYPE_LOOK[al], P.ALIGNMENT_DESIGNS[al], MEGA_REGALIAS[al],
        [...P.CHAMPION_SHAPES, ...P.PERFECT_SHAPES, ...P.MEGA_SHAPES].filter(f => f.alignments.includes(al))];
      expect(ingles(doCaminho).filter(x => re.test(x)), al).toEqual([]);
    }
  });

  it('o traço de classe segue o dominante PÓS-ritual, e os 20 aparecem (máx/mín ≤2×)', () => {
    const rng = mulberry32(27122026);
    const contagem = Object.fromEntries(CLASS_ELEMENT_ORDER.map(e => [e, 0]));
    for (let i = 0; i < 2000; i++) {
      const c = CITIES[Math.floor(rng() * CITIES.length)];
      const base = { fullName: nomeSintetico(rng), ...nascimentoSintetico(rng), birthPlace: c.name };
      const soul = buildSoulProfile({ ...base, timeUnknown: false, placeLabel: c.name, latitude: c.latitude,
        longitude: c.longitude, timeZone: c.timeZone }, {});
      const answers = Object.fromEntries(ORACLE_QUESTIONS.map(q => [q.id, q.options[Math.floor(rng() * q.options.length)].id]));
      const pos = applyRitualAnswers(soul.oracle, answers).classElements;
      const dominante = CLASS_ELEMENT_ORDER.reduce((m, e) => (pos[e] > pos[m] ? e : m), CLASS_ELEMENT_ORDER[0]);
      const p = generateOracleWithFamilies({ ...base, answers, soulProfile: soul }, familias, i).creature.stages[0].imagePrompt;
      expect(CLASS_ELEMENT_LOOK[dominante].some(t => p.includes(t)), dominante).toBe(true);
      contagem[dominante]++;
    }
    const v = Object.values(contagem);
    expect(Math.max(...v) / Math.min(...v), JSON.stringify(contagem)).toBeLessThanOrEqual(2);
  }, 180000);

  it('toda família visual tem >= 4 subfamílias; todo grupo do bestiário e elemento de classe tem traço', () => {
    for (const f of familias.CREATURE_FAMILIES) {
      expect(f.subs.length, f.id).toBeGreaterThanOrEqual(4);
      expect(f.subs.filter(s => PROIBIDO.test(s.en)), f.id).toEqual([]);
    }
    expect(Object.keys(BESTIARY_GROUP_LOOK).sort()).toEqual(Object.keys(GRUPO_PESO).sort());
    expect(Object.keys(CLASS_ELEMENT_LOOK).sort()).toEqual([...CLASS_ELEMENT_ORDER].sort());
  });

  it('cada um dos 20 elementos de classe, a escola e o grupo mudam o prompt', () => {
    const base = {
      fullName: 'Maria Aparecida da Silva', birthDate: '1994-07-23', birthTime: '14:35', birthPlace: 'São Paulo',
    };
    const soul = buildSoulProfile({ ...base, timeUnknown: false, placeLabel: 'São Paulo', latitude: -23.55,
      longitude: -46.63, timeZone: 'America/Sao_Paulo' }, {}, new Date('2026-08-15T12:00:00Z'));
    const prompt = (classElement: string, extra: object = {}) => {
      const classElements = Object.fromEntries(CLASS_ELEMENT_ORDER.map(e => [e, e === classElement ? 100 : 0]));
      return generateOracleWithFamilies(
        { ...base, soulProfile: { ...soul, oracle: { ...soul.oracle, classElements } }, ...extra } as never,
        familias, 7,
      ).creature.stages[0].imagePrompt;
    };
    for (const el of CLASS_ELEMENT_ORDER) {
      expect(CLASS_ELEMENT_LOOK[el].some(t => prompt(el).includes(t)), el).toBe(true);
    }
    const p = prompt('fada', {
      classSchool: 'benca', bestiaryInspiration: { texto: '', familia: 'peixe', biologia: [], nome: 'x' },
    });
    expect(CLASS_SCHOOL_LOOK.benca.some(t => p.includes(t))).toBe(true);
    expect(BESTIARY_GROUP_LOOK.peixe.some(t => p.includes(t))).toBe(true);
  });
});
