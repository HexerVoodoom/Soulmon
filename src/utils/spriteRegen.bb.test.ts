import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { regenAvailability } from './spriteRegen';
import { emptySpriteLibrary, recordSprite } from './spriteLibrary';

describe('"Gerar a aparência de novo" não existe para o bebê (QA 01/12/2026)', () => {
  it.each(['/assets/bb-fogo-01-a.webp', 'https://x.test/bb.png'])('arte %s: escondido, com ou sem Créditos', url => {
    const library = recordSprite(emptySpriteLibrary(), { url, formId: 'bb', at: 1 }, { adopt: 'now' });
    for (const credits of [0, 999]) {
      expect(regenAvailability({ accountTier: 'paid', credits, library, formId: 'bb', busy: false, now: new Date() } as never)).toBe('hidden');
    }
  });

  it('o aviso "está demorando" passa pela fila central e só na Home', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain("bbDemora: bbEspera.demorando && currentView === 'home' && evolutionCeremony === null");
    expect(app).toContain("interstitial === 'bbDemora' && bbEspera.demorando");
  });
});
