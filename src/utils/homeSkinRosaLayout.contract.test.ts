/** D-73b/D-73c: a Rosa reposiciona a Home (medidores fora da cena, cerejeira, pílula, laço/coração), e só ela: a Padrão não carrega CSS de skin. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const rosa = readFileSync('src/skins/home/rosa.css', 'utf8');
const regras = rosa.split('}').map(r => r.trim()).filter(r => r.includes('{'));

describe('skin Rosa: layout da referência', () => {
  it('traz as mudanças de layout (D-73b/D-73c)', () => {
    expect(rosa).toMatch(/:is\(\.sm3-stats, \.sm3-cuidar\) \{ bottom: -47px/);
    expect(rosa).toContain('bg-cerejeira-bosque-de-cerejeiras.webp');
    expect(rosa).toMatch(/\.sm3-hoje-titulo \{[^}]*border-radius: 999px/);
    for (const f of ['laco', 'coracao', 'nuvem-carinha']) {
      expect(rosa).toContain(`rosa/${f}.webp`);
      expect(existsSync(`src/assets/skins-home/rosa/${f}.webp`), f).toBe(true);
    }
  });
  it('não baixa alvo de toque: cuidados e "+" seguem com 44 px', () => {
    expect(rosa).toMatch(/\.sm3-cuidar \.sm3-cuidado \{ width: 44px; height: 44px;/);
    expect(rosa).not.toMatch(/\.sm3-add \{[^}]*(width|height): (?:[0-3]?\d|4[0-3])px/);
  });
  it('toda regra vale só com a Rosa ativa (a Padrão fica idêntica)', () => {
    for (const r of regras) expect(r.startsWith(':root[data-home-skin="rosa"]') || r.startsWith('/*'), r.slice(0, 80)).toBe(true);
    expect(existsSync('src/skins/home/padrao.css')).toBe(false); // Padrão = sem data-home-skin, sem CSS
  });
});
