import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ELEMENT_CORES } from './elementCores.data';
import { elementIconIds } from './elementIconArt';

describe('cores dos elementos (fonte única do especial)', () => {
  it('todo ícone tem cores', () => {
    expect(Object.keys(ELEMENT_CORES).sort()).toEqual(elementIconIds().sort());
  });
  it('o documento mostra as mesmas cores da tabela', () => {
    const linhas = new Map(readFileSync('docs/ELEMENTOS-CORES.md', 'utf8').split('\n').map(l => l.split(' | ')).filter(c => c.length >= 6).map(c => [c[0].slice(2), `${c[3]} ${c[4]}`]));
    for (const [id, cores] of Object.entries(ELEMENT_CORES)) expect(linhas.get(id)?.match(/#[0-9a-f]{6}/g), id).toEqual(cores.filter(Boolean));
  });
});
