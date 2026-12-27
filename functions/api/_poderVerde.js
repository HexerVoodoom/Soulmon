// Poder pede detalhes em verde pantanoso (dono, 22/12/2026): só acento mínimo, nunca cor do corpo. Este módulo atualiza o prompt
// GRAVADO no save ou em `sprite:img:` (texto antigo, em vermelho), senão o redesenho seguiria pedindo vermelho.
import { escolherChaveDeMatiz } from './_chromaHue.js';

export const PODER_ACENTO = 'only tiny murky swamp-green';
export const PODER_DETALHE = 'only a few tiny murky swamp-green details (thin runes or small marks), a minimal part of the design, never a body color or large aura';

const ANTIGOS = /\b(?:one aggressive blood-red accent|one deep crimson accent|burnt-orange war accent|one toxic-purple accent|one electric-blue accent|one dark scarlet accent)\b/g;
const FUNDO = /on a solid flat pure #00FF00 chroma-green background( \([^)]*\), the creature itself )contains no green and no green fringe/;
const OUTROS = {
  magenta: ['#FF00FF chroma-magenta', 'contains no magenta, no hot pink and no magenta fringe'],
  blue: ['#0000FF chroma-blue', 'contains no blue and no blue fringe'],
};

/** Prompt antigo de Poder (ou ultra) com o acento novo; fundo verde vira magenta/azul para o recorte não comer o detalhe. Idempotente. */
export function poderEmVerde(prompt) {
  if (typeof prompt !== 'string') return prompt;
  const novo = prompt
    .replace(ANTIGOS, PODER_DETALHE)
    .replace('with red accents', `with ${PODER_ACENTO} accents`)
    .replace('with red, cyan and ', `with ${PODER_ACENTO}, cyan and `);
  if (!novo.includes('swamp-green') || !FUNDO.test(novo)) return novo;
  const [hex, sem] = OUTROS[escolherChaveDeMatiz(novo.replace(FUNDO, '')).key];
  return novo.replace(FUNDO, (_, meio) => `on a solid flat pure ${hex} background${meio}${sem}`);
}
