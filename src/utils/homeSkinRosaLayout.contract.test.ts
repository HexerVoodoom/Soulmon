/** D-73b/D-73c: a Rosa reposiciona a Home (medidores fora da cena, cerejeira, pílula, laço/coração), e só ela: a Padrão não carrega CSS de skin. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const rosa = readFileSync('src/skins/home/rosa.css', 'utf8');
const regras = rosa.split('}').map(r => r.trim()).filter(r => r.includes('{'));

describe('skin Rosa: layout da referência', () => {
  it('traz as mudanças de layout (D-73b/D-73c)', () => {
    expect(rosa).toMatch(/:is\(\.sm3-stats, \.sm3-cuidar\) \{ bottom: -5px/);
    // dono 07/12: o fundo da cena para onde a Padrão põe os medidores (42 px antes da base)
    expect(rosa).toMatch(/\.sm3-cena-viewport \{ clip-path: inset\(0 0 42px round 18px\)/);
    expect(rosa).toMatch(/\.sm3-cena::after \{ inset: 0 0 42px;/);
    expect(rosa).not.toMatch(/--sm3-cena-h|data-cena-arte|bg-cerejeira/); // D-79/D-83: mesma caixa da Padrão, fundo equipado
    expect(rosa).toMatch(/\.sm3-hoje-titulo \{[^}]*border-radius: 999px/);
    for (const f of ['laco', 'coracao', 'nuvem-carinha']) {
      expect(rosa).toContain(`rosa/${f}.webp`);
      expect(existsSync(`src/assets/skins-home/rosa/${f}.webp`), f).toBe(true);
    }
  });
  it('não baixa alvo de toque: cuidados com 44 px, linha da lista com 44 px', () => {
    expect(rosa).toMatch(/\.sm3-cuidar \.sm3-cuidado \{ width: 44px; height: 44px;/);
    expect(rosa).toMatch(/\.sm2-ritual-row \{ min-height: 44px; \}/);
  });
  it('toda regra vale só com a Rosa ativa (a Padrão fica idêntica)', () => {
    for (const r of regras) expect(r.startsWith(':root[data-home-skin="rosa"]') || r.startsWith('/*'), r.slice(0, 80)).toBe(true);
    expect(existsSync('src/skins/home/padrao.css')).toBe(false); // Padrão = sem data-home-skin, sem CSS
  });
});
