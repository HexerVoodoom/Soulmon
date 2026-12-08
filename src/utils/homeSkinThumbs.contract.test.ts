/** D-80: a miniatura da Padrão era cópia byte a byte da Cobre. Cada skin tem a SUA miniatura. */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

const dir = 'src/assets/home-skins';
describe('miniaturas das skins da Home', () => {
  it('a Padrão não é cópia de outra skin (nenhuma miniatura repetida)', () => {
    const vistos = new Map<string, string>();
    for (const f of readdirSync(dir).filter(f => f.endsWith('.webp'))) {
      const b64 = readFileSync(`${dir}/${f}`).toString('base64');
      expect(vistos.get(b64), `${f} igual a ${vistos.get(b64)}`).toBeUndefined();
      vistos.set(b64, f);
    }
    expect([...vistos.values()]).toContain('padrao.webp');
  });
});
