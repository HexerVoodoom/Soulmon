import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { servidorDaSkin } from '.';

describe('servidores', () => {
  it('só a skin Rosa vira Cotton Candy', () => {
    expect(servidorDaSkin('rosa')).toBe('cotton-candy');
    expect(servidorDaSkin(null)).toBe('soul-flame');
    expect(servidorDaSkin('win98')).toBe('soul-flame');
  });

  it('o registro (~170 KB, só ferramenta) não entra no bundle do app', () => {
    for (const f of ['index.ts', 'arteMapa.ts']) expect(readFileSync(`src/servidores/${f}`, 'utf8')).not.toMatch(/import .*registro\.json/);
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
