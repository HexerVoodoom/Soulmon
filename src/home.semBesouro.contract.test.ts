/** O besouro de feedback saiu da Home (dono, 29/11/2026): mora no item "Reportar bug" de Ajuda. O "!" de missões fica. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const app = readFileSync('src/App.tsx', 'utf8');

describe('topo da Home', () => {
  it('não monta botão de feedback/bug', () => {
    expect(app).not.toMatch(/HomeFeedbackButton|data-home-feedback/);
  });
  it('o "!" de missões continua', () => {
    expect(app).toMatch(/<MissionsLink/);
  });
});
