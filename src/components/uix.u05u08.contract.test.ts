/** U-05..U-08: safe area do ConsentGate, piso de fonte no Dex/Bestiário e toque do chip de custo da Forja. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const ler = (p: string) => readFileSync(p, 'utf8');

describe('legibilidade e toque (U-05..U-08)', () => {
  it('U-05: ConsentGate soma a safe area nos quatro lados', () => {
    const s = ler('src/components/ConsentGate.tsx');
    for (const lado of ['top', 'right', 'bottom', 'left']) expect(s).toContain(`env(safe-area-inset-${lado}`);
  });
  it('U-06: nome do elemento com 11px e sem reticências', () => {
    const s = ler('src/components/ElementDex.tsx');
    expect(s).toContain("fontSize: 11, lineHeight: 1.2");
    expect(s).not.toContain('ellipsis');
  });
  it('U-07: legenda do Bestiário usa o token de texto pequeno', () => {
    expect(ler('src/index.css')).toMatch(/\.sm2-dex-cap \{ font-size: var\(--sm2-text-xs\);/);
  });
  it('U-08: chip de custo estende o toque sem mudar o desenho', () => {
    expect(ler('src/index.css')).toMatch(/\.sm2-vit-cost \{ position: relative; &::after \{[^}]*inset: -7px 0;/);
  });
});
