import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// ---------------------------------------------------------------------------
// WIDGET GRANDE DA HOME, lado nativo (decisão do dono, 18/11/2026). Nenhum
// teste em `node` alcança o RemoteViews: este guard lê os fontes.
// ---------------------------------------------------------------------------
const A = 'android/app/src/main/';
const ler = (p: string) => readFileSync(A + p, 'utf8');
const manifest = ler('AndroidManifest.xml');
const provider = ler('java/com/soulmon/widget/SoulmonWidgetHomeProvider.kt');
const service = ler('java/com/soulmon/widget/WidgetHomeTasksService.kt');
const renderer = ler('java/com/soulmon/widget/WidgetRenderer.kt');
const info = ler('res/xml/soulmon_widget_home_info.xml');
const layout = ler('res/layout/widget_soulmon_home.xml');

describe('widget grande da Home (nativo)', () => {
  it('registrado no manifesto, com a lista protegida por BIND_REMOTEVIEWS', () => {
    expect(manifest).toMatch(/android:name="\.widget\.SoulmonWidgetHomeProvider"/);
    expect(manifest).toMatch(/android:name="\.widget\.WidgetHomeTasksService"\s+android:permission="android\.permission\.BIND_REMOTEVIEWS"\s+android:exported="false"/);
  });

  it('vertical e redimensionável dentro de um limite', () => {
    expect(info).toMatch(/android:resizeMode="horizontal\|vertical"/);
    expect(info).toMatch(/android:targetCellWidth="4"/);
    expect(info).toMatch(/android:targetCellHeight="5"/);
    expect(info).toMatch(/android:maxResizeHeight="\d+dp"/);
    expect(info).toMatch(/android:minResizeHeight="\d+dp"/);
  });

  it('D-56: V-Pet com a moldura escolhida em cima, lista num card escuro arredondado separado', () => {
    expect(renderer).toMatch(/vpetBitmaps\(context, WidgetVpet\.CAGE\)/);
    expect(renderer).not.toMatch(/defaultCasing|setVpet\(views, top, R\.drawable\.vpet_moldura\)/);
    const compact = ler('res/layout/widget_soulmon_home_compact.xml');
    const card = ler('res/drawable/widget_home_panel.xml');
    for (const l of [layout, compact]) {
      expect(l.match(/@drawable\/widget_home_panel/g)).toHaveLength(1);
      expect(l).toMatch(/widget_home_panel"[\s\S]*widget_home_title[\s\S]*widget_home_list/);
      expect(l).not.toMatch(/android:id="@\+id\/widget_root"[^>]*widget_home_panel/);
    }
    expect(layout.indexOf('widget_vpet"')).toBeLessThan(layout.indexOf('widget_home_panel'));
    expect(card).toMatch(/<solid android:color="#(?!FF)[0-9A-F]{2}[0-9A-F]{6}"/);
    expect(card).toMatch(/<corners android:radius/);
  });

  it('o check funciona em todas as versões: ImageView + fill-in, nunca só o checkbox da API 31+', () => {
    expect(service).toMatch(/setOnClickFillInIntent\(\s*R\.id\.widget_home_check_hit/);
    expect(service + renderer).not.toMatch(/setCompoundButtonChecked|setOnCheckedChangeResponse/);
    expect(renderer).toMatch(/setPendingIntentTemplate\(\s*R\.id\.widget_home_list/);
  });

  it('o check SÓ MARCA: grava na fila e redesenha; nada de regra de jogo no nativo', () => {
    expect(provider).toMatch(/WidgetEventQueue\.Store\.addDone\(context, eventKind, id,/);
    expect(provider + service).not.toMatch(/foodInventory|totalXP|gamePoints|awardBond/);
    // só item da lista de hoje, do mesmo tipo, aberto e sem etapas (adendo ao §478: hábitos)
    expect(provider).toMatch(/homeTaskItems\(context\)\.none \{ it\.id == id && it\.kind == kind && it\.checkable \}/);
    expect(service).toMatch(/if \(item\.checkable \|\| lista\)/); // D-134: a lista também desmarca
  });

  it('o resto do widget abre o jogo e entra no updateAll (atualiza com o estado e com o WidgetRefreshWorker)', () => {
    const i = renderer.indexOf('fun renderHome(');
    expect(renderer.slice(i, renderer.indexOf('fun updateHome', i))).toMatch(/attachClick\(context, views\)/);
    const all = renderer.slice(renderer.indexOf('fun updateAll('), renderer.indexOf('private fun attachClick'));
    expect(all).toMatch(/SoulmonWidgetHomeProvider::class\.java[\s\S]*renderHome\(context, mgr, id\)/);
  });
});
