import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAGE_NAMES } from '../utils/oracle/base';

// D-57 (dono, 08/12/2026): widgets e alarme em PT+EN via recursos; estágio com os nomes do jogo; sem diminutivo.
const main = 'android/app/src/main';
const en = readFileSync(`${main}/res/values/strings.xml`, 'utf8');
const pt = readFileSync(`${main}/res/values-pt/strings.xml`, 'utf8');
const str = (xml: string, k: string) => xml.match(new RegExp(`<string name="${k}">([^<]*)</string>`))?.[1];

describe('D-57: widgets e alarme traduzidos', () => {
  it('rótulos de estágio = STAGE_NAMES do jogo', () => {
    const pares = { rookie: 'rookie', champion: 'champion', ultimate: 'perfeito', mega: 'mega', ultra: 'ultra' } as const;
    for (const [k, id] of Object.entries(pares)) {
      expect(str(en, `widget_stage_${k}`)).toBe(STAGE_NAMES[id].en);
      expect(str(pt, `widget_stage_${k}`)).toBe(STAGE_NAMES[id].pt);
    }
    expect(readFileSync(`${main}/java/com/soulmon/widget/WidgetRenderer.kt`, 'utf8')).not.toMatch(/"(Rookie|Champion|Ultimate|Mega|Ultra)"/);
  });
  it('manifesto e canal de alarme sem texto fixo', () => {
    expect(readFileSync(`${main}/AndroidManifest.xml`, 'utf8')).not.toMatch(/android:label="Soulmon[^"]*"/);
    expect(readFileSync(`${main}/java/com/soulmon/notifications/AlarmReceiver.kt`, 'utf8')).not.toMatch(/"Soulmon Alarms"|"Alarm notifications/);
    for (const k of ['alarm_channel_name', 'alarm_channel_description', 'widget_vertical_label', 'widget_chat_label', 'widget_screen_label', 'widget_full_label']) {
      expect(str(en, k)).toBeTruthy();
      expect(str(pt, k)).toBeTruthy();
    }
  });
  it('PT sem diminutivo nos widgets', () => {
    expect(pt).not.toMatch(/(?<!\p{L})(?!minh|sozinh|caminh|vizinh|carinh|linh|cozinh)\p{L}+inh[oa]s?(?!\p{L})/iu);
  });
});
