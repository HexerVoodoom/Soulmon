import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CHAT_VOICE_LINES, CHAT_ASK_RATE, chatVoiceLine, type ChatVoiceCell, type ChatVoiceInput } from './chatVoiceLines';
import { SOULMON_ARCHETYPES, type VoiceArchetype } from './soulmonCharacter';
import type { VoiceLines } from './petVoice';
import { expectTom } from '../test/reguaVoz';

const CELULAS: ChatVoiceCell[] = [
  'greeting', 'farewell', 'encouragement', 'compliment', 'affection', 'food', 'evolution', 'name', 'task',
  'time', 'help', 'sad', 'happy', 'yes', 'no', 'question',
  'feelingHappy', 'feelingTired', 'feelingIdle', 'defaultAsk', 'defaultHappy', 'defaultTired', 'defaultIdle',
];
const VOZES: VoiceArchetype[] = ['neutro', ...SOULMON_ARCHETYPES];
const TODAS = VOZES.flatMap(a => CELULAS.map((c): [string, VoiceLines, VoiceArchetype, ChatVoiceCell] => [`${a}/${c}`, CHAT_VOICE_LINES[a][c], a, c]));

/** Diminutivos que já estavam no ar em `getPetResponse`: o neutro foi movido sem mudança. */
const HERDADAS = new Set(['Também tô com fominha!', 'Devagarinho...']);
/** O que o chat acrescenta à régua: nada de algarismo, sequência, prazo, telefone, serviço ou saúde. */
const FORA_DO_CHAT = /\d|sequência|streak|prazo|deadline|telefone|\bphone\b|hotline|\bCVV\b|médic|terap|psic[óo]|doctor|therap|remédio|medicine/i;

describe('chatVoiceLines — cobertura e tom', () => {
  it('8 vozes, e cada uma com exatamente as células esperadas', () => {
    expect(Object.keys(CHAT_VOICE_LINES).sort()).toEqual([...VOZES].sort());
    for (const v of VOZES) expect(Object.keys(CHAT_VOICE_LINES[v]).sort()).toEqual([...CELULAS].sort());
  });

  it.each(TODAS)('%s', (_nome, v, voz, celula) => {
    expect(v.pt.length).toBeGreaterThanOrEqual(3);
    expect(v.pt.length).toBeLessThanOrEqual(voz === 'neutro' ? 6 : 5);
    expectTom({ pt: v.pt.filter(l => voz !== 'neutro' || !HERDADAS.has(l)), en: v.en });
    expect(v.en.length).toBe(v.pt.length);
    for (const l of [...v.pt, ...v.en]) {
      expect(l).not.toMatch(FORA_DO_CHAT);
      expect(l.split('%s').length > 1, l).toBe(celula === 'name');
      expect(l.length, l).toBeLessThanOrEqual(70);
    }
  });

  it('nenhuma fala se repete na mesma categoria, entre vozes nem dentro da voz', () => {
    const grupo = (c: ChatVoiceCell) => c.replace(/(Happy|Tired|Idle|Ask)$/, '');
    for (const lang of ['pt', 'en'] as const) {
      const vistas = new Map<string, string>();
      for (const [nome, v, voz, c] of TODAS) for (const l of v[lang]) {
        const chave = `${lang}|${grupo(c)}|${l.toLowerCase().replace(/[^\p{L}%]+/gu, ' ').trim()}`;
        // O neutro repete "Hmm..." entre humores do padrão, como já repetia.
        if (vistas.get(chave)?.startsWith('neutro/') && voz === 'neutro') continue;
        expect(vistas.get(chave), `"${l}" em ${nome}`).toBeUndefined();
        vistas.set(chave, nome);
      }
    }
  });

  it('a voz se reconhece pela forma: animado exclama, curioso pergunta, calmo e direto não exclamam, direto é o mais curto', () => {
    const falas = (a: VoiceArchetype) => CELULAS.filter(c => c !== 'sad').flatMap(c => [...CHAT_VOICE_LINES[a][c].pt, ...CHAT_VOICE_LINES[a][c].en]);
    for (const l of falas('animado')) expect(l).toContain('!');
    for (const l of falas('curioso')) expect(l).toContain('?');
    for (const l of [...falas('calmo'), ...falas('direto')]) expect(l).not.toContain('!');
    const media = (a: VoiceArchetype) => falas(a).reduce((s, l) => s + l.length, 0) / falas(a).length;
    for (const a of SOULMON_ARCHETYPES) if (a !== 'direto') expect(media('direto')).toBeLessThan(media(a));
  });

  it('tristeza: sem piada, proposta de tarefa, minimização nem empolgação', () => {
    const FORA = /!|jorge|george|ploft|ploof|hehe|haha|tarefa|\btask|\bbora\b|\bvamos\b|let's|que tal|how about|vai passar|will pass|passa logo|não (é|foi) nada|it's nothing|anima|cheer up|não fi(ca|que) triste|don't be sad|\bforte\b|strong|respira|breathe|dorm|sleep|água|water/i;
    for (const v of VOZES) for (const l of [...CHAT_VOICE_LINES[v].sad.pt, ...CHAT_VOICE_LINES[v].sad.en]) expect(l, v).not.toMatch(FORA);
  });

  it('o neutro é o que está em `getPetResponse`, palavra por palavra (sai quando o banco for ligado)', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/ChatBox.tsx'), 'utf8').split('${petName}').join('%s');
    const noChat = [...src.slice(src.indexOf('const getPetResponse'), src.indexOf('const getAIResponse')).matchAll(/pick\(\[(.*?)\]\)/g)]
      .map(m => [...m[1].matchAll(/`([^`]*)`/g)].map(x => x[1]).join('|')).sort();
    const noBanco = CELULAS.flatMap(c => [CHAT_VOICE_LINES.neutro[c].pt.join('|'), CHAT_VOICE_LINES.neutro[c].en.join('|')]).sort();
    expect(noBanco).toEqual(noChat);
  });
});

describe('chatVoiceLine — a escolha', () => {
  const base: ChatVoiceInput = { category: 'greeting', voice: 'direto', isPt: true, mood: 'idle', pick: 0, petName: 'Lumo' };
  const L = CHAT_VOICE_LINES;

  it('categoria, voz e idioma; o sorteio nunca sai da lista', () => {
    const g = L.direto.greeting;
    expect(chatVoiceLine(base)).toBe(g.pt[0]);
    expect(chatVoiceLine({ ...base, isPt: false })).toBe(g.en[0]);
    expect(chatVoiceLine({ ...base, pick: 1 })).toBe(g.pt[g.pt.length - 1]);
    expect(chatVoiceLine({ ...base, pick: -5 })).toBe(g.pt[0]);
  });

  it('feeling e o padrão mudam com o humor', () => {
    expect(chatVoiceLine({ ...base, category: 'feeling', mood: 'happy' })).toBe(L.direto.feelingHappy.pt[0]);
    expect(chatVoiceLine({ ...base, category: 'feeling', mood: 'tired' })).toBe(L.direto.feelingTired.pt[0]);
    expect(chatVoiceLine({ ...base, category: null, mood: 'tired', pick: CHAT_ASK_RATE })).toBe(L.direto.defaultTired.pt[0]);
    expect(chatVoiceLine({ ...base, category: null, pick: 1 })).toBe(L.direto.defaultIdle.pt[2]);
  });

  it('sem categoria, a fatia de baixo do sorteio pergunta e alcança todas as perguntas', () => {
    const ditas = [0, 0.1, 0.24].map(pick => chatVoiceLine({ ...base, category: null, pick }));
    expect(ditas).toEqual(L.direto.defaultAsk.pt);
  });

  it('o nome do pet entra no marcador, mesmo com caractere especial', () => {
    expect(chatVoiceLine({ ...base, category: 'name', petName: '$& Lumo' })).toBe('$& Lumo. Só.');
  });
});
