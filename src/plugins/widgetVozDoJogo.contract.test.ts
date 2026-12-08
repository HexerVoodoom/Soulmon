import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PET_VOICE_LINES } from '../utils/petVoice';

// Dono, 08/12/2026: o widget fala as MESMAS falas do jogo. Os arrays do strings.xml
// são cópia de PET_VOICE_LINES; mudar um lado sem o outro fica vermelho aqui.
const itens = (xml: string, nome: string) => {
  const m = new RegExp(`<string-array name="widget_say_${nome}">([\\s\\S]*?)</string-array>`).exec(xml);
  expect(m, nome).not.toBeNull();
  return [...m![1].matchAll(/<item>([^<]*)<\/item>/g)].map((x) => x[1].replace(/\\'/g, "'"));
};
const en = readFileSync('android/app/src/main/res/values/strings.xml', 'utf8');
const pt = readFileSync('android/app/src/main/res/values-pt/strings.xml', 'utf8');

describe('widget fala como o jogo', () => {
  it.each(['hungry', 'dirty', 'task', 'fine'] as const)('%s', (kind) => {
    expect(itens(en, kind)).toEqual(PET_VOICE_LINES[kind].en);
    expect(itens(pt, kind)).toEqual(PET_VOICE_LINES[kind].pt);
  });
});
