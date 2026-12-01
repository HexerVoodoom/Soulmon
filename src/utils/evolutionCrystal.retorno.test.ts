// BUG (dono, item 17): sair do app com o Soulmon no cristal e voltar concluía a evolução SEM a arte nova (ele virava o cristal).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { precisaRookieGratis, semArteNovaDoCristal, startCrystal } from './evolutionCrystal';
import { emptySpriteLibrary, recordSprite } from './spriteLibrary';

const APP = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8');
const toque = new Date('2026-11-29T10:00:00Z');
const cristal = startCrystal('bb', 'rookie', 'harmony', toque);
const com = (at: number) => recordSprite(emptySpriteLibrary(), { url: 'https://x.test/r.png', formId: 'rookie', at }, { adopt: 'now' });

describe('voltar ao app com o Soulmon no cristal', () => {
  it('o "dá para gerar?" do cristal não depende do chunk lazy das pistas (no boot ele ainda não chegou)', () => {
    expect(APP).toMatch(/canGenerate: temArtePropria &&/);
    expect(APP.match(/const temArtePropria = [^\n]+/)![0]).not.toContain('descritoresCarregados');
    expect(APP).toMatch(/const spriteGenOn = temArtePropria && descritoresCarregados\(\)/);
  });

  it('o rookie grátis interrompido é pedido de novo, a partir do save', () => {
    const base = { crystal: cristal, stage: 'bb', geraProprio: false, temPrompt: true, library: emptySpriteLibrary() };
    expect(precisaRookieGratis(base)).toBe(true);
    expect(precisaRookieGratis({ ...base, library: com(toque.getTime() + 1) })).toBe(false);
    expect(precisaRookieGratis({ ...base, geraProprio: true })).toBe(false);
    expect(precisaRookieGratis({ ...base, temPrompt: false })).toBe(false);
    // geração que falhou: já no rookie, tenta de novo
    expect(precisaRookieGratis({ ...base, crystal: null, stage: 'rookie' })).toBe(true);
    expect(precisaRookieGratis({ ...base, crystal: null })).toBe(false);
  });

  it('a arte que chegou depois do toque não aparece antes da cerimônia; a antiga continua', () => {
    const nova = com(toque.getTime() + 60_000);
    expect(semArteNovaDoCristal(nova, cristal, 'rookie').sprites.rookie).toBeUndefined();
    expect(nova.sprites.rookie).toBeDefined(); // o acervo do save não muda
    expect(semArteNovaDoCristal(nova, null, null)).toBe(nova);
    const antiga = com(toque.getTime() - 60_000);
    expect(semArteNovaDoCristal(antiga, cristal, 'rookie')).toBe(antiga);
  });
});
