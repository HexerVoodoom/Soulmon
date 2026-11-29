import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { DEFAULT_SLEEP_WINDOW, onboardingSleepWindow } from './restSetup';
import { PRESENTATION_ORDER } from './presentationQueue';

describe('onboardingSleepWindow — horário perguntado no onboarding', () => {
  it('guarda as horas digitadas', () => {
    expect(onboardingSleepWindow('22:30', '06:15')).toEqual({ start: '22:30', end: '06:15' });
  });
  it('vazio ou ilegível vale o padrão, lado a lado', () => {
    expect(onboardingSleepWindow('', undefined)).toEqual(DEFAULT_SLEEP_WINDOW);
    expect(onboardingSleepWindow('25:00', '06:00')).toEqual({ start: '23:00', end: '06:00' });
    expect(onboardingSleepWindow('21:00', 'cedo')).toEqual({ start: '21:00', end: '07:00' });
  });
});

describe('o modal de sono saiu da Home (25/11/2026)', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  it('não há intersticial de sono na fila nem no App', () => {
    expect(PRESENTATION_ORDER as readonly string[]).not.toContain('restSetup');
    expect(app).not.toContain('RestSetupModal');
  });
  it('o nascimento grava os mesmos campos de antes; sem horário no dado, o save não é tocado', () => {
    expect(app).toContain('writeLocal(STORAGE_KEYS.AUTO_SLEEP_START, sono.start');
    expect(app).toContain('writeLocal(STORAGE_KEYS.AUTO_SLEEP_END, sono.end');
    expect(app).toContain('window: sono, windowConfirmed: true');
    expect(app.match(/\.\.\.restDoOnboarding\(prev\),/g)).toHaveLength(2);
  });
});
