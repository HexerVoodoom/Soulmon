/**
 * A régua de TOM da voz do pet, compartilhada por `petVoice.test.ts` e
 * `chatVoiceLines.test.ts`: uma lista de palavras proibidas só.
 */
import { expect } from 'vitest';
import type { VoiceLines } from '../utils/petVoice';

const COBRANCA_PT = /você (deveria|devia)|atrasou|atrasad|falhou|esqueceu|finalmente|até que enfim|preguiçoso|\bculpa|perdeu/i;
const COBRANCA_EN = /you should(n't)? have|\blate\b|failed|failure|you forgot|finally|at last|you('re| are)? lazy|guilt|\blost\b/i;
/** Saudade-culpa: a criatura nunca sente pela ausência de quem lê. */
const SAUDADE = /saudade|senti sua falta|miss(ed)? you|missing you|sozinho sem|lonely/i;
/** Ameaça de perda. */
const AMEACA = /vou embora|vou morrer|vou sumir|me perder|vai me perder|leave you|i'll die|going to die|lose me/i;
/** Número do que falta: algarismo colado em tarefa/falta. */
const NUMERO_QUE_FALTA = /\d+\s*(tarefa|task|falta|left|mais|more)|(falta|faltam|left)\s*\d/i;
/** Diminutivo em PT (dono, 08/12/2026). Lista explícita de sufixos, com as exceções de palavra comum. */
export const DIMINUTIVO = /\b\p{L}+(inho|inha|inhos|inhas|zinho|zinha|zinhos|zinhas)\b/iu;
export const NAO_DIMINUTIVO = /\b(caminho|caminhos|carinho|carinhos|vizinho|vizinha|sozinho|sozinha|cozinha|linha|linhas|minha|minhas|vinho|ninho|espinho|moinho|rainha|galinha|farinha|tinha|vinha|sinha|marinho|padrinho)\b/gi;

export function expectTom(v: VoiceLines): void {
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
}
