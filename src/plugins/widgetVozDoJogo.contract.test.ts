import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PET_VOICE_LINES, voiceLinesFor } from '../utils/petVoice';
import { widgetVoiceJson, WIDGET_VOICE_KINDS } from './SoulmonWidgetPlugin';

// Dono, 08/12/2026: o widget fala as MESMAS falas do jogo e segue a personalidade.
// Os arrays do strings.xml são o padrão (cópia de PET_VOICE_LINES); mudar um lado sem o outro fica vermelho aqui.
const itens = (xml: string, nome: string) => {
  const m = new RegExp(`<string-array name="widget_say_${nome}"[^>]*>([\\s\\S]*?)</string-array>`).exec(xml);
  expect(m, nome).not.toBeNull();
  return [...m![1].matchAll(/<item>([^<]*)<\/item>/g)].map((x) => x[1].replace(/\\'/g, "'"));
};
const en = readFileSync('android/app/src/main/res/values/strings.xml', 'utf8');
const pt = readFileSync('android/app/src/main/res/values-pt/strings.xml', 'utf8');
const kotlin = readFileSync('android/app/src/main/java/com/soulmon/widget/WidgetVoice.kt', 'utf8');

describe('widget fala como o jogo', () => {
  it.each([['hungry', 'hungry'], ['dirty', 'dirty'], ['task', 'cheer'], ['fine', 'default'], ['pending', 'pending']] as const)('%s = %s', (nome, kind) => {
    expect(itens(en, nome)).toEqual(PET_VOICE_LINES[kind].en);
    expect(itens(pt, nome)).toEqual(PET_VOICE_LINES[kind].pt);
  });

  it('voiceJson leva as falas da personalidade, nos dois idiomas, e só as 5 chaves que o Kotlin aceita', () => {
    const j = JSON.parse(widgetVoiceJson('brincalhao'));
    expect(Object.keys(j).sort()).toEqual(['en', 'pt']);
    for (const [k, kind] of Object.entries(WIDGET_VOICE_KINDS)) {
      expect(j.pt[k]).toEqual(voiceLinesFor(kind, 'brincalhao').pt);
      expect(j.en[k]).toEqual(voiceLinesFor(kind, 'brincalhao').en);
      expect(kotlin).toContain(`"${k}"`);
    }
    expect(j.pt.hungry).toContain('Eu comeria um cavalo.');
    expect(JSON.parse(widgetVoiceJson('neutro')).pt.default).toEqual(PET_VOICE_LINES.default.pt);
  });

  it('cada fala do widget cabe na régua do Kotlin: ≤ 80, sem % (fora o único %s do pendente)', () => {
    for (const v of ['neutro', 'acolhedor', 'brincalhao', 'calmo', 'animado', 'direto', 'curioso', 'mentor'] as const) {
      const j = JSON.parse(widgetVoiceJson(v));
      for (const lang of ['pt', 'en']) for (const [k, ls] of Object.entries(j[lang]) as [string, string[]][]) for (const l of ls) {
        expect(l.length, l).toBeLessThanOrEqual(80);
        expect(l.split('%s').length - 1, l).toBe(k === 'pending' ? 1 : 0);
      }
    }
  });

  it('o bridge valida antes de gravar e o renderer não usa String.format no texto vindo de fora', () => {
    const plugin = readFileSync('android/app/src/main/java/com/soulmon/plugins/SoulmonWidgetPlugin.kt', 'utf8');
    expect(plugin).toMatch(/WidgetVoice\.sanitize\(call\.getString\("voiceJson"\)\)/);
    expect(plugin).toMatch(/else editor\.remove\("voice_json"\)/);
    expect(kotlin).toMatch(/MAX_ITEMS = 12/);
    expect(kotlin).toMatch(/MAX_LEN = 80/);
    expect(kotlin).toMatch(/as\? String/);
  });
});
