import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// D-47: o summon anima (ViewFlipper de 2 quadros) em TODO layout de widget que mostra a criatura.
const DIR = new URL('../../android/app/src/main/res/layout/', import.meta.url);
const SEM_CRIATURA = new Set(['widget_soulmon_home_compact.xml']);

describe('widget: summon animado em todo widget (D-47)', () => {
  const layouts = readdirSync(DIR).filter((f) => f.startsWith('widget_soulmon') && !SEM_CRIATURA.has(f));

  it.each(layouts)('%s tem ViewFlipper autoStart com a criatura', (f) => {
    const xml = readFileSync(new URL(f, DIR), 'utf8');
    expect(xml).toMatch(/<ViewFlipper[^>]*android:autoStart="true"/);
    expect(xml).toMatch(/@\+id\/widget_(sprite|vpet)_2"/);
  });

  it('o renderer põe um quadro em cada ImageView do V-Pet', () => {
    const renderer = readFileSync(new URL('../../android/app/src/main/java/com/soulmon/widget/WidgetRenderer.kt', import.meta.url), 'utf8');
    expect(renderer).toContain('R.id.widget_vpet, R.id.widget_vpet_2');
  });
});
