import { describe, it, expect } from 'vitest';
import { gateLoginOutcome } from './SoulmonOnboarding';
import { sanitizeEvent } from '../utils/telemetry';
import type { AuthErro } from '../utils/auth';

// Código fora da faixa da telemetria é descartado em silêncio (foi o caso do google-cm = 15).
const ERROS: Partial<Record<AuthErro, true>> = {
  'popup-fechado': true, 'sem-resposta': true, rede: true, 'popup-bloqueado': true,
  'google-config': true, 'google-12500': true, 'google-sem-conta': true, 'google-servicos': true,
  'google-cm': true, 'google-sem-token': true, 'plugin-ausente': true, 'google-credencial': true,
  restauracao: true, 'beta-fechado': true,
};

describe('gate_login', () => {
  it('todo erro de login cabe na faixa aceita pela telemetria', () => {
    for (const erro of [...Object.keys(ERROS) as AuthErro[], undefined]) {
      const outcome = gateLoginOutcome(erro);
      expect(sanitizeEvent('gate_login', { outcome }), String(erro)).not.toBeNull();
      expect(sanitizeEvent('gate_login_vc', { outcome, build: 39 }), String(erro)).not.toBeNull();
    }
  });
});
