import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { assetDoSlot, servidorDaSkin } from '.';

describe('servidores', () => {
  it('só a skin Rosa vira Cotton Candy', () => {
    expect(servidorDaSkin('rosa')).toBe('cotton-candy');
    expect(servidorDaSkin(null)).toBe('soul-flame');
    expect(servidorDaSkin('win98')).toBe('soul-flame');
  });

  it('slot sem arte no Cotton Candy cai na Soul Flame', () => {
    expect(assetDoSlot('home.fundo', 'cotton-candy')).toMatch(/skins-home\/rosa\/fundo/);
    const sf = assetDoSlot('home.btn-mapa', 'soul-flame');
    expect(sf).toMatch(/home-btn-mapa/);
    expect(assetDoSlot('nao.existe', 'cotton-candy')).toBeNull();
  });

  it('registro bate com o código e todo arquivo existe (scripts/servidores.mjs --check)', () => {
    expect(() => execFileSync('node', ['scripts/servidores.mjs', '--check'], { stdio: 'pipe' })).not.toThrow();
  });
});

describe('tokens --sv-*', () => {
  it('index.css está em sincronia com o registro', () => {
    expect(() => execFileSync('node', ['scripts/servidores-tokens.mjs', '--check'], { stdio: 'pipe' })).not.toThrow();
  });
});
