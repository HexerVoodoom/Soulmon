import { describe, expect, it } from 'vitest';
import { buildSoulProfile } from '../soulProfile/profile';
import { CLASS_ELEMENT_ORDER } from '../soulProfile/types';
import { GRUPO_PESO } from '../soulProfile/bestiary/select';
import { generateOracleWithFamilies, POOLS_DE_PROMPT } from './motor';
import * as familias from './familias';
import { BESTIARY_GROUP_LOOK, CLASS_ELEMENT_LOOK, CLASS_SCHOOL_LOOK } from './vocabularioClasse';
import { ELEMENT_MOTIFS, THEME_MOTIFS } from './formas';
import { REALM_MOTIFS } from './formasReino';
import { IMAGO_SHAPES, PUPA_SHAPES } from './metamorfose';

const PROIBIDO = /\b(gears?|cogs?|clockwork|steampunk|harness|pipes?|circuits?)\b/i;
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
