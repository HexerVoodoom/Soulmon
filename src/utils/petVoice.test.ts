/**
 * A régua de TOM da voz do pet (dono, 08/12/2026): coloquial, pode pedir ajuda e
 * convidar com leveza ("Tô com fome", "Me ajuda a limpar aqui?"). Continua fora:
 * cobrança com culpa, saudade pela ausência, ameaça de perda, número do que
 * falta, emoji e — regra nova — diminutivo em PT.
 */
import { describe, it, expect } from 'vitest';
import {
  PET_VOICE_LINES, ARCHETYPE_VOICE_LINES, petVoiceLine, dayVoice, dayMoodBand, dayProgressBand,
  DAY_REACTIONS_MAX, LAGGING_HOUR, type PetVoiceKind, type VoiceLines,
} from './petVoice';
import { SOULMON_ARCHETYPES } from './soulmonCharacter';
import { MANIAS } from '../../functions/api/_manias.js';

const KINDS = Object.keys(PET_VOICE_LINES) as PetVoiceKind[];
/** Todas as listas: padrão + cada arquétipo. */
const TODAS: Array<[string, VoiceLines]> = [
  ...KINDS.map((k): [string, VoiceLines] => [`padrão/${k}`, PET_VOICE_LINES[k]]),
  ...SOULMON_ARCHETYPES.flatMap(a => Object.entries(ARCHETYPE_VOICE_LINES[a]).map(([k, v]): [string, VoiceLines] => [`${a}/${k}`, v!])),
  ...SOULMON_ARCHETYPES.map((a): [string, VoiceLines] => [`manias/${a}`, { pt: MANIAS[a].map(m => m.pt), en: MANIAS[a].map(m => m.en) }]),
];

const COBRANCA_PT = /você (deveria|devia)|atrasou|atrasad|falhou|esqueceu|finalmente|até que enfim|preguiçoso|\bculpa|perdeu/i;
const COBRANCA_EN = /you should(n't)? have|\blate\b|failed|failure|you forgot|finally|at last|you('re| are)? lazy|guilt|\blost\b/i;
/** Saudade-culpa: a criatura nunca sente pela ausência de quem lê. */
const SAUDADE = /saudade|senti sua falta|miss(ed)? you|missing you|sozinho sem|lonely/i;
/** Ameaça de perda. */
const AMEACA = /vou embora|vou morrer|vou sumir|me perder|vai me perder|leave you|i'll die|going to die|lose me/i;
/** Número do que falta: algarismo colado em tarefa/falta. */
const NUMERO_QUE_FALTA = /\d+\s*(tarefa|task|falta|left|mais|more)|(falta|faltam|left)\s*\d/i;
/** Diminutivo em PT (dono, 08/12/2026). Lista explícita de sufixos, com as exceções de palavra comum. */
const DIMINUTIVO = /\b\p{L}+(inho|inha|inhos|inhas|zinho|zinha|zinhos|zinhas)\b/iu;
const NAO_DIMINUTIVO = /\b(caminho|caminhos|carinho|carinhos|vizinho|vizinha|sozinho|sozinha|cozinha|linha|linhas|minha|minhas|vinho|ninho|espinho|moinho|rainha|galinha|farinha|tinha|vinha|sinha|marinho|padrinho)\b/gi;

describe('petVoice — a régua de tom, em todas as listas', () => {
  for (const [nome, v] of TODAS) {
    it(nome, () => {
      expect(v.pt.length, nome).toBeGreaterThan(0);
      expect(v.en.length, nome).toBe(v.pt.length);
      for (const l of v.pt) {
        expect(l, l).not.toMatch(COBRANCA_PT);
        expect(l.replace(NAO_DIMINUTIVO, ''), `diminutivo: "${l}"`).not.toMatch(DIMINUTIVO);
      }
      for (const l of v.en) expect(l, l).not.toMatch(COBRANCA_EN);
      for (const l of [...v.pt, ...v.en]) {
        expect(l, l).not.toMatch(SAUDADE);
        expect(l, l).not.toMatch(AMEACA);
        expect(l, l).not.toMatch(NUMERO_QUE_FALTA);
        expect(/\p{Extended_Pictographic}/u.test(l), l).toBe(false);
      }
    });
  }

  it('o guard de diminutivo pega o que tem que pegar e solta palavra comum', () => {
    for (const d of ['Tô com fominha.', 'Limpinho!', 'Aqui pertinho.', 'Cansadinho hoje.', 'Um lanchinho?']) {
      expect(d.replace(NAO_DIMINUTIVO, '')).toMatch(DIMINUTIVO);
    }
    for (const ok of ['Minha barriga.', 'Que carinho bom.', 'Tá no caminho certo.']) {
      expect(ok.replace(NAO_DIMINUTIVO, '')).not.toMatch(DIMINUTIVO);
    }
  });

  it('o pendente carrega exatamente um %s; nenhuma outra fala tem %', () => {
    for (const [nome, v] of TODAS) for (const l of [...v.pt, ...v.en]) {
      expect(l.split('%s').length - 1, `${nome}: ${l}`).toBe(nome.endsWith('/pending') ? 1 : 0);
    }
  });

  it('tristeza nunca vira piada: o brincalhão no humor pra baixo não brinca', () => {
    const b = ARCHETYPE_VOICE_LINES.brincalhao;
    for (const k of ['mood1', 'mood2', 'dayLowNone', 'dayLowSome', 'dayLowMost'] as const) {
      for (const l of b[k]!.pt) expect(l).not.toMatch(/pijama|cavalo|pipoca|bombeiro|samba|autógrafo|hehe/i);
    }
  });

  it('as falas mantidas pelo dono existem', () => {
    expect(PET_VOICE_LINES.idle.pt).toContain('Tava te esperando.');
    expect(ARCHETYPE_VOICE_LINES.mentor.rub!.pt).toContain('Carinho é remédio.');
  });
});

describe('petVoice — a escolha', () => {
  it('nunca sai do intervalo', () => {
    const n = PET_VOICE_LINES.task.pt.length;
    expect(petVoiceLine('task', true, 0)).toBe(PET_VOICE_LINES.task.pt[0]);
    expect(petVoiceLine('task', true, 0.999)).toBe(PET_VOICE_LINES.task.pt[n - 1]);
    expect(petVoiceLine('task', true, 1)).toBe(PET_VOICE_LINES.task.pt[n - 1]);
    expect(petVoiceLine('task', false, -5)).toBe(PET_VOICE_LINES.task.en[0]);
  });
});

describe('WP3.10 — o traço de nascimento na voz', () => {
  it('o traço substitui a fala genérica onde tem fala própria', () => {
    expect(petVoiceLine('rub', true, 0, 'carinhoso')).not.toBe(petVoiceLine('rub', true, 0));
  });
  it('sem fala para AQUELE gesto, cai na genérica', () => {
    expect(petVoiceLine('shower', true, 0, 'carinhoso')).toBe(petVoiceLine('shower', true, 0));
  });
  it('traço desconhecido não quebra nem cala o pet', () => {
    expect(petVoiceLine('task', true, 0, 'inexistente')).toBe(petVoiceLine('task', true, 0));
  });
});

describe('o dia na voz: cortes', () => {
  it('humor: 1–2 pra baixo, 3 neutro, 4–5 bem', () => {
    expect([1, 2, 3, 4, 5].map(dayMoodBand)).toEqual(['Low', 'Low', 'Mid', 'High', 'High']);
  });
  it('progresso: nada; ≥1 e < metade; ≥ metade', () => {
    expect(dayProgressBand(0, 6)).toBe('None');
    expect(dayProgressBand(1, 6)).toBe('Some');
    expect(dayProgressBand(2, 6)).toBe('Some');
    expect(dayProgressBand(3, 6)).toBe('Most');
    expect(dayProgressBand(6, 6)).toBe('Most');
    expect(dayProgressBand(1, 0)).toBe('Some');
  });

  const base = { state: null, day: 'd1', hour: 10, mood: 3, done: 1, total: 4, hardDay: false, pick: 0, chance: 0.5 };

  it('sorteia a célula humor × progresso e para no teto de 2 por dia', () => {
    let r = dayVoice(base);
    expect(r.kind).toBe('dayMidSome');
    r = dayVoice({ ...base, state: r.state, mood: 5, done: 3 });
    expect(r.kind).toBe('dayHighMost');
    r = dayVoice({ ...base, state: r.state });
    expect(r.kind).toBeNull();
    expect(r.state.reactions).toBe(DAY_REACTIONS_MAX);
    // Dia novo zera.
    expect(dayVoice({ ...base, state: r.state, day: 'd2' }).kind).toBe('dayMidSome');
  });

  it('sem humor registrado ou sem ganhar o sorteio, não fala', () => {
    expect(dayVoice({ ...base, mood: null }).kind).toBeNull();
    expect(dayVoice({ ...base, pick: 0.9 }).kind).toBeNull();
  });

  it('demorando: 15h+, nada feito, 1 vez por dia; antes das 15h não', () => {
    expect(dayVoice({ ...base, hour: LAGGING_HOUR - 1, done: 0 }).kind).toBe('dayMidNone');
    const r = dayVoice({ ...base, hour: LAGGING_HOUR, done: 0, pick: 0.9 });
    expect(r.kind).toBe('lagging');
    expect(dayVoice({ ...base, state: r.state, hour: 20, done: 0 }).kind).toBeNull();
    expect(dayVoice({ ...base, hour: 16, done: 1 }).kind).toBe('dayMidSome');
  });

  it('humor pra baixo não recebe o "demorando": acolhe', () => {
    expect(dayVoice({ ...base, hour: 18, done: 0, mood: 1 }).kind).toBe('dayLowNone');
  });

  it('dia difícil fala primeiro e só uma vez por dia', () => {
    const r = dayVoice({ ...base, hardDay: true });
    expect(r.kind).toBe('hardDays');
    expect(dayVoice({ ...base, state: r.state, hardDay: true }).kind).toBe('dayMidSome');
  });
});
