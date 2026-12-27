import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { WIDGET_LIST_URL } from './SoulmonWidgetPlugin';

const ler = (p: string) => readFileSync(p, 'utf8');
const W = 'android/app/src/main/java/com/soulmon/widget/';

/** D-134: o TS e o Kotlin falam as mesmas chaves e eventos da aba List; sem isto o widget e o jogo se perdem em silêncio. */
describe('aba List: contrato TS <-> Kotlin', () => {
  it('chave listaJson, eventos list_done/list_undone e o deep link batem', () => {
    expect(ler('android/app/src/main/java/com/soulmon/plugins/SoulmonWidgetPlugin.kt')).toContain('call.getString("listaJson")');
    const fila = ler(`${W}WidgetEventQueue.kt`);
    expect(fila).toContain('"list_done"');
    expect(fila).toContain('"list_undone"');
    expect(ler('src/utils/widgetEvents.ts')).toMatch(/'list_done' \|\| ev\.kind === 'list_undone'/);
    expect(ler(`${W}WidgetLista.kt`)).toContain(`"${WIDGET_LIST_URL}"`);
    expect(ler('android/app/src/main/AndroidManifest.xml')).toContain('android:host="lista"');
  });
  it('a aba tem texto nos dois idiomas e botão nos dois layouts', () => {
    for (const f of ['values', 'values-pt']) {
      const s = ler(`android/app/src/main/res/${f}/strings.xml`);
      for (const k of ['widget_home_tab_list', 'widget_home_list_empty', 'widget_home_list_mark', 'widget_home_list_unmark', 'widget_home_list_edit']) expect(s).toContain(`name="${k}"`);
    }
    for (const l of ['widget_soulmon_home', 'widget_soulmon_home_compact']) expect(ler(`android/app/src/main/res/layout/${l}.xml`)).toContain('@+id/widget_home_tab_list');
  });
  it('a aba List tem o botão Editar embaixo, que abre a Lista no jogo', () => {
    expect(ler(`${W}WidgetRenderer.kt`)).toContain('setOnClickPendingIntent(R.id.widget_home_footer, abre)');
  });
  it('tocar na linha da lista marca E desmarca (não só itens abertos)', () => {
    expect(ler(`${W}WidgetHomeTasksService.kt`)).toMatch(/item\.checkable \|\| lista/);
    expect(ler(`${W}SoulmonWidgetHomeProvider.kt`)).toContain('KIND_LIST_UNDONE');
  });
});
