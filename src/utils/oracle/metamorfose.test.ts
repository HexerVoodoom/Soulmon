// Regra de metamorfose (dono, 26/12/2026): larva → pupa → besouro/borboleta/mariposa.
import { describe, expect, it } from 'vitest';
import { generateOracle } from '../../test/oracleSync';
import { ALIGNMENT_ORDER, mulberry32, ORACLE_QUESTIONS, type AlignmentId, type CreatureStage, type OracleInput, type OracleResult } from '../oracle';
import { CREATURE_FAMILIES } from './familias';
import { CHAMPION_SHAPES, MEGA_SHAPES, PERFECT_SHAPES } from './motor';
import { CHANCE_METAMORFOSE, ehLarval, faseDoTexto, IMAGO_SHAPES, linhaImago, PUPA_SHAPES, textoNaFase, type Fase } from './metamorfose';
import { CITIES } from '../soulProfile/cities';
import { generateOracleComplete } from '../soulProfile/pipeline';
import { buildSoulProfile } from '../soulProfile/profile';
import { nascimentoSintetico, nomeSintetico } from '../soulProfile/perfisSinteticos';

const rng = mulberry32(26122026);
const pessoa = (extra: Partial<OracleInput> = {}): OracleInput => ({
  fullName: nomeSintetico(rng), ...nascimentoSintetico(rng), birthPlace: `Cidade ${Math.floor(rng() * 97)}`,
  answers: Object.fromEntries(ORACLE_QUESTIONS.map(q => [q.id, q.options[Math.floor(rng() * q.options.length)].id])),
  ...extra,
});
const forma = (r: OracleResult, stage: CreatureStage['stage'], branch?: AlignmentId) =>
  r.creature.stages.find(s => s.stage === stage && s.branch === branch)!;
/** A fase que o PROMPT mostra. A 1ª variante cita a inspiração do bestiário:
 *  ela nunca traz outra fase (uma centopeia inspirando um lobo pode). */
const fase = (s: CreatureStage): Fase | null => {
  const f = faseDoTexto(s.imagePromptFallback);
  expect(f ? [f] : [null, 'larva'], s.imagePrompt).toContain(faseDoTexto(s.imagePrompt));
  return f;
};

/** Confere as invariantes numa criatura e soma os sorteios. */
const conta = () => ({ larvais: 0, ramos: 0, pupas: 0, adultos: 0 });
function confere(r: OracleResult, c: ReturnType<typeof conta>) {
  const rookie = fase(forma(r, 'rookie'));
  expect([null, 'larva']).toContain(rookie);
  if (rookie) c.larvais++;
  for (const b of ALIGNMENT_ORDER) {
    const [ch, pe, me] = (['champion', 'perfeito', 'mega'] as const).map(e => fase(forma(r, e, b)));
    if (!rookie) { expect([ch, pe, me]).toEqual([null, null, null]); continue; }
    c.ramos++;
    expect(['larva', 'pupa']).toContain(ch);
    expect(['larva', 'imago']).toContain(pe);
    if (ch === 'pupa') c.pupas++;
    if (pe === 'imago') { c.adultos++; expect(ch).toBe('pupa'); }
    expect(me).toBe(pe);
    // O corpo sorteado (texto de tela) bate com a fase do prompt.
    const dos = (pool: typeof PUPA_SHAPES, e: 'champion' | 'perfeito') => pool.some(s => forma(r, e, b).description.pt.includes(s.pt));
    expect(dos(PUPA_SHAPES, 'champion')).toBe(ch === 'pupa');
    expect(dos(IMAGO_SHAPES, 'perfeito')).toBe(pe === 'imago');
  }
  expect(fase(forma(r, 'ultra'))).toBe(fase(forma(r, 'mega', r.dominantAlignment)));
}

describe('faseDoTexto', () => {
  it.each<[string, Fase | null]>([
    ['a blue caterpillar', 'larva'], ['Mandruvá', 'larva'], ['mandruva', 'larva'], ['giant centipede', 'larva'], ['centopéia', 'larva'], ['lacraia', 'larva'], ['grub', 'larva'],
    ['silk cocoon', 'pupa'], ['crisálida', 'pupa'], ['Casulo', 'pupa'], ['pupae', 'pupa'],
    ['dragon-beetle', 'imago'], ['dragão-besouro', 'imago'], ['luna moth', 'imago'], ['mothman', 'imago'], ['borboletas azuis', 'imago'], ['vaga-lume', 'imago'], ['vagalume', 'imago'], ['fireflies', 'imago'], ['scarab', 'imago'],
    ['mammoth', null], ['behemoth', null], ['mother', null], ['earthworm', null], ['minhoca', null], ['sanguessuga', null],
    ['bee', null], ['abelha', null], ['dragonfly', null], ['libélula', null], ['mantis', null], ['insectoid', null], ['lagarto', null], ['', null],
  ])('%s → %s', (t, f) => expect(faseDoTexto(t)).toBe(f));

  it('diminutivo, aumentativo e grafias soltas contam; vizinhos de grafia não', () => {
    for (const t of ['borboletinha azul', 'besourinho', 'besourão de guerra', 'mariposinha', 'lady bug', 'butter fly', 'chrysalid'])
      expect(faseDoTexto(t) === 'imago' || faseDoTexto(t) === 'pupa', t).toBe(true);
    for (const t of ['lagartinha', 'centopeinha']) expect(faseDoTexto(t), t).toBe('larva');
    expect(faseDoTexto('casulinho')).toBe('pupa');
    for (const t of ['moth-eaten cape', 'Beetlejuice', 'embolagarta', 'lagarto', 'lagartixa', 'mothership', 'pupil'])
      expect(faseDoTexto(t), t).toBeNull();
    // Renascimento pedindo o adulto no diminutivo: o rookie nasce lagarta.
    for (let i = 0; i < 40; i++) {
      const r = generateOracle(pessoa({ rebirth: { criatura: 'borboletinha azul', escolaNome: 'Escola', elementoNome: 'Ar' } } as Partial<OracleInput>), i);
      expect(forma(r, 'rookie').imagePrompt).not.toMatch(/borbolet|butterfl/i);
      expect(faseDoTexto(forma(r, 'rookie').imagePromptFallback)).toBe('larva');
    }
  });

  it('só o bicho principal conta; casulo e adulto valem em qualquer posição', () => {
    const outros = ['wolf', 'lobo', 'dragon', 'dragão', 'cat', 'pega', 'rosa'];
    for (const x of ['caterpillar', 'centipede-wolf', 'lagarta-dragão', 'a green caterpillar with a cat face', 'wolf-beetle', 'dragão com casulo', 'dragon caterpillar', 'pega uma lagarta', 'um bichinho rosa, uma lagarta'])
      expect(ehLarval(x, outros), x).toBe(true);
    for (const x of ['wolf-centipede', 'wolf and a centipede', 'lobo com centopeia', 'lobo lagarta', 'Dragão-lagarta', 'a wolf', ''])
      expect(ehLarval(x, outros), x).toBe(false);
    for (let i = 0; i < 40; i++) {
      const r = generateOracle(pessoa({ petDescription: 'a wolf with a centipede tail' }), i);
      for (const b of ALIGNMENT_ORDER) expect(PUPA_SHAPES.some(s => forma(r, 'champion', b).description.en.includes(s.en))).toBe(false);
    }
  });

  it('todo bicho larval sorteado como principal é larval, lacraia inclusive', () => {
    const vistos = new Set<string>();
    for (let i = 0; i < 4000; i++) {
      const r = generateOracle(pessoa(), i);
      if (!/^(Caterpillar|Myriapod) family/.test(r.creature.concept.en)) continue;
      const sub = /family \(([^)]+)\)/.exec(r.creature.concept.en)![1];
      if (!faseDoTexto(sub)) continue; // piolho-de-cobra etc. já caem no nome
      vistos.add(sub);
      expect(faseDoTexto(forma(r, 'rookie').imagePromptFallback), sub).toBe('larva');
    }
    expect([...vistos].some(s => /centipede/i.test(s)), [...vistos].join()).toBe(true);
  }, 120000);

  it('textoNaFase troca no idioma do termo e não toca no resto', () => {
    expect(textoNaFase('a blue butterfly', 'larva')).toBe('a blue caterpillar');
    expect(textoNaFase('dragão-besouro', 'pupa')).toBe('dragão-casulo');
    expect(textoNaFase('dragon-caterpillar', 'imago', 'moth')).toBe('dragon-moth');
    expect(textoNaFase('caterpillar-grub', 'pupa')).toBe('cocoon');
    expect(textoNaFase('luna moth', 'imago', 'beetle')).toBe('luna moth');
    expect(textoNaFase('woolly mammoth', 'larva')).toBe('woolly mammoth');
  });
});

describe('pools', () => {
  it('corpos gerais e famílias de nascimento não têm pupa nem adulto', () => {
    for (const s of [...CHAMPION_SHAPES, ...PERFECT_SHAPES, ...MEGA_SHAPES]) for (const t of [s.pt, s.en]) expect([null, 'larva'], t).toContain(faseDoTexto(t));
    for (const f of CREATURE_FAMILIES) for (const s of f.subs) for (const t of [f.name.pt, f.name.en, s.pt, s.en, s.noun.pt, s.noun.en]) {
      expect([null, 'larva'], t).toContain(faseDoTexto(t));
    }
  });
  it('todo adulto é reconhecido e cada linha tem corpo para os 3 ramos', () => {
    for (const s of IMAGO_SHAPES) expect([faseDoTexto(s.en), faseDoTexto(s.pt), linhaImago(s.pt)]).toEqual(['imago', 'imago', linhaImago(s.en)]);
    for (const l of ['beetle', 'butterfly', 'moth']) expect(IMAGO_SHAPES.filter(s => !s.alignments.length && linhaImago(s.en) === l).length).toBeGreaterThanOrEqual(3);
    for (const s of PUPA_SHAPES) expect([null, 'pupa']).toContain(faseDoTexto(s.en));
  });
});

describe('metamorfose em milhares de criaturas', () => {
  it('invariantes por ramo e as duas taxas de 90%', () => {
    const c = conta();
    const N = 6000;
    // Metade sorteia a espécie; a outra pede larva, para sobrar ramo na taxa.
    for (let i = 0; i < N; i++) confere(generateOracle(pessoa(i % 2 ? { favoriteCreature: 'caterpillar' } : {}), i), c);
    const [pupa, adulto] = [c.pupas / c.ramos, c.adultos / c.pupas];
    console.log(`N=${N} larvais=${c.larvais} ramos=${c.ramos} larva→pupa=${pupa.toFixed(4)} pupa→adulto=${adulto.toFixed(4)}`);
    expect(CHANCE_METAMORFOSE).toBe(0.9);
    expect(c.larvais).toBeGreaterThan(N / 2); // também há larval sorteado
    expect(c.larvais).toBeLessThan(N);
    for (const t of [pupa, adulto]) { expect(t).toBeGreaterThan(0.87); expect(t).toBeLessThan(0.93); }
  }, 300000);

  it('vale no pipeline completo, com inspiração do bestiário e classe no prompt', async () => {
    const c = conta();
    let inspiradas = 0;
    for (let i = 0; i < 400; i++) {
      const p = pessoa();
      const cidade = CITIES[i % CITIES.length];
      const soulProfile = buildSoulProfile({
        fullName: p.fullName, birthDate: p.birthDate, birthTime: p.birthTime, timeUnknown: false, placeLabel: cidade.name,
        latitude: cidade.latitude, longitude: cidade.longitude, timeZone: cidade.timeZone,
      }, {});
      const { result } = await generateOracleComplete({ ...p, soulProfile }, i);
      confere(result, c);
      inspiradas += result.creature.stages.filter(s => s.imagePrompt.includes('Draw inspiration from')).length;
    }
    console.log(`pipeline N=400 larvais=${c.larvais} ramos=${c.ramos} pupas=${c.pupas} adultos=${c.adultos} formas com inspiração=${inspiradas}/4400`);
    expect(c.larvais).toBeGreaterThan(5);
    expect(inspiradas).toBeGreaterThan(3000);
  }, 300000);

  it('é um sorteio POR RAMO: há criaturas com ramos diferentes entre si', () => {
    let mistas = 0;
    for (let i = 0; i < 300; i++) {
      const r = generateOracle(pessoa({ favoriteCreature: 'caterpillar' }), i);
      if (new Set(ALIGNMENT_ORDER.map(b => fase(forma(r, 'champion', b)))).size > 1) mistas++;
    }
    expect(mistas).toBeGreaterThan(30); // esperado 27%
  });
});

describe('texto livre: a regra vence', () => {
  const rebirth = (criatura: string) => ({ rebirth: { criatura, escolaNome: 'Fire', elementoNome: 'Fire' } });
  it.each<[string, Partial<OracleInput>, string]>([
    ['petDescription EN', { petDescription: 'a blue butterfly' }, 'butterfly'],
    ['petDescription PT', { petDescription: 'um besouro azul de armadura' }, 'beetle'],
    ['favoriteCreature', { favoriteCreature: 'besouro' }, 'beetle'],
    ['renascimento', rebirth('mariposa'), 'moth'],
    ['renascimento pedindo a pupa', rebirth('casulo'), ''],
  ])('%s nasce larva e chega ao adulto pedido', (_n, extra, linha) => {
    const c = conta();
    for (let i = 0; i < 120; i++) {
      const r = generateOracle(pessoa(extra), i);
      confere(r, c);
      if (linha) for (const b of ALIGNMENT_ORDER) {
        const s = forma(r, 'perfeito', b);
        const corpo = IMAGO_SHAPES.find(x => s.description.en.includes(x.en));
        if (corpo) expect(linhaImago(corpo.en)).toBe(linha);
      }
    }
    expect(c.larvais).toBe(120);
    expect(c.adultos).toBeGreaterThan(0);
  });
});
