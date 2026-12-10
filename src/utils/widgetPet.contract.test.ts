/** D-99: widget só do pet, de 1x1 à tela toda, sprite escalando, toque abre o jogo. Contrato dos arquivos Android (sem aparelho). */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const ler = (p: string) => readFileSync(`android/app/src/main/${p}`, 'utf8');
const info = ler('res/xml/soulmon_widget_pet_info.xml');
const layout = ler('res/layout/widget_soulmon_pet.xml');
const renderer = ler('java/com/soulmon/widget/WidgetRenderer.kt');
const renderPet = renderer.slice(renderer.indexOf('fun renderPet('), renderer.indexOf('private fun setSprite'));

describe('widget só do pet', () => {
  it('nasce 1x1, redimensiona até a tela toda e aparece no seletor com preview', () => {
    expect(info).toContain('android:targetCellWidth="1"');
    expect(info).toContain('android:targetCellHeight="1"');
    expect(info).toContain('android:resizeMode="horizontal|vertical"');
    for (const lado of ['Width', 'Height']) expect(Number(info.match(new RegExp(`maxResize${lado}="(\\d+)dp"`))?.[1])).toBeGreaterThanOrEqual(1000);
    expect(info).not.toContain('android:previewLayout'); // teria prioridade sobre a miniatura
    expect(info).toMatch(/android:previewImage="@drawable\/\w+"/);
    expect(info).not.toContain('hide_from_picker');
  });
  it('o sprite ocupa o widget inteiro (escala junto) e alterna 2 quadros (idle)', () => {
    expect(layout).not.toMatch(/layout_(width|height)="\d+dp"[^>]*>\s*<ImageView/);
    expect(layout.match(/<ViewFlipper[\s\S]*?>/)![0]).toMatch(/layout_width="match_parent"[\s\S]*layout_height="match_parent"[\s\S]*autoStart="true"/);
    expect(layout.match(/scaleType="fitCenter"/g)).toHaveLength(2);
  });
  it('toque abre o jogo e redimensionar redesenha', () => {
    expect(renderPet).toContain('attachClick(context, views)');
    expect(ler('java/com/soulmon/widget/SoulmonWidgetPetProvider.kt')).toMatch(/onAppWidgetOptionsChanged[\s\S]*renderPet\(/);
    expect(ler('AndroidManifest.xml')).toContain('.widget.SoulmonWidgetPetProvider');
  });
});
