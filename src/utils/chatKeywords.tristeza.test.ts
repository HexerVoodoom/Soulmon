import { describe, expect, it } from 'vitest';
import { detectMessageCategory } from './chatKeywords';

/** Notícia ruim precisa de colo; frase comum não pode virar pêsames. */
const TRISTE = [
  'hoje foi horrível', 'que dia péssimo', 'oi, tô mal', 'me sinto sozinho', 'to muito ansiosa', 'fiquei deprimido', 'fui demitida hoje',
  'meu cachorro morreu', 'briguei com a minha mãe', 'reprovei na prova', 'minha namorada terminou comigo', 'não tô nada bem', 'deu tudo errado',
  'ninguém me chamou, sinto que não tenho amigos', 'minha avó tá no hospital',
  'today was awful', 'I had a really bad day', 'hey, I feel so alone', 'my grandma passed away', 'I got fired', 'I miss him a lot', "I'm not okay", 'i think i failed',
];
const COMUM = [
  'mal posso esperar', 'não tô triste', 'não tô mais triste', 'hoje foi ótimo', 'a prova foi difícil mas eu passei!', 'menos mal',
  'calm down', 'sit down', 'not bad', "I'm not sad", "I'm down to play", 'it was hard but I passed', 'bom dia', 'me ajuda', 'quero jogar',
];

describe('detectMessageCategory — notícia ruim', () => {
  it.each(TRISTE)('acolhe: %s', f => expect(detectMessageCategory(f)).toBe('sad'));
  it.each(COMUM)('não é tristeza: %s', f => expect(detectMessageCategory(f)).not.toBe('sad'));

  it('frase longa que só esbarra numa palavra não ganha resposta de efeito', () => {
    expect(detectMessageCategory('meu melhor amigo se mudou e a gente quase não fala mais')).toBeNull();
    expect(detectMessageCategory('hoje comi bolo na casa da vizinha')).toBeNull();
  });
});
