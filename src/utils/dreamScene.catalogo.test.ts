import { describe, it, expect } from 'vitest';
import { DREAM_CATALOG } from './restWindow';
import { dreamSceneArt } from './dreamScene';
import { DREAM_ART } from './dreamArt';

// D-124: todo sonho do catálogo tem cena PRÓPRIA (não a genérica A/B) e thumbnail.
describe('D-124: cada sonho tem cena própria e thumbnail', () => {
  it.each(DREAM_CATALOG.map((d) => d.id))('%s', (id) => {
    const own = dreamSceneArt(0, id);
    const generic = dreamSceneArt(0, null);
    expect(own).toBeTruthy();
    expect(own).toMatch(new RegExp(`cena-${id}`));
    expect(own).not.toBe(generic);
    expect(DREAM_ART[id]).toBeTruthy();
  });
});

// D-124: thumbnail no padrao dos demais = 96x96 RGBA (cantos arredondados transparentes), nao um quadrado opaco.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
describe('D-124: thumbnails no padrao (96x96 RGBA)', () => {
  it.each(DREAM_CATALOG.map((d) => d.id))('%s', (id) => {
    const png = readFileSync(resolve(__dirname, `../assets/soulmon/dreams/${id}.png`));
    expect(png.readUInt32BE(16)).toBe(96);
    expect(png.readUInt32BE(20)).toBe(96);
    expect(png[25]).toBe(6); // color type 6 = RGBA
  });
});
