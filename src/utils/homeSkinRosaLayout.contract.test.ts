/** D-73b: a Rosa reposiciona a Home (medidores fora da cena, cerejeira, pílula, laço/coração), e só ela: a Padrão não carrega CSS de skin. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const rosa = readFileSync('src/skins/home/rosa.css', 'utf8');
const regras = rosa.split('}').map(r => r.trim()).filter(r => r.includes('{'));

describe('skin Rosa: layout da referência', () => {
  it('traz as quatro mudanças de layout', () => {
    expect(rosa).toMatch(/:is\(\.sm3-stats, \.sm3-cuidar\) \{ bottom: -48px/);
    expect(rosa).toContain('bg-cerejeira-bosque-de-cerejeiras.webp');
    expect(rosa).toMatch(/\.sm3-hoje-head \{[^}]*border-radius: 999px/);
    expect(rosa).toContain('rosa/laco.webp');
    expect(rosa).toContain('rosa/coracao.webp');
    for (const f of ['laco', 'coracao']) expect(existsSync(`src/assets/skins-home/rosa/${f}.webp`), f).toBe(true);
  });
  it('toda regra vale só com a Rosa ativa (a Padrão fica idêntica)', () => {
    for (const r of regras) expect(r.startsWith(':root[data-home-skin="rosa"]') || r.startsWith('/*'), r.slice(0, 80)).toBe(true);
    expect(existsSync('src/skins/home/padrao.css')).toBe(false); // Padrão = sem data-home-skin, sem CSS
  });
});
