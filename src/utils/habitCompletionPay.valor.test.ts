/** SPEC-v5 §3b: o check grava o valor feito (meta, ou passos do contador). */
import { describe, it, expect, beforeAll } from 'vitest';
import { valorDoCheck } from './habitCompletionPay';
import { loadCatalog } from '../data/catalogoCarga';
import { stepsDayKey } from './steps';
import type { GameState } from '../contexts/GameStateContext';

const HOJE = new Date('2026-12-07T12:00:00');
const st = (a: object, o: object = {}) => ({ activities: [{ id: 'h', ...a }], ...o }) as unknown as GameState;

describe('valorDoCheck', () => {
  beforeAll(async () => { await loadCatalog(); });
  it('min/qtd = meta do nível; sem meta ou jornal = nada', () => {
    expect(valorDoCheck(st({ catalogId: 'corpo-forca', level: 2 }), 'h', HOJE.toDateString())).toBe(15);
    expect(valorDoCheck(st({ catalogId: 'corpo-beber-agua', level: 3 }), 'h', HOJE.toDateString())).toBe(6);
    expect(valorDoCheck(st({ catalogId: 'sono-telas-fora', level: 2 }), 'h', HOJE.toDateString())).toBeUndefined();
    expect(valorDoCheck(st({ catalogId: 'mente-gratidao', level: 2 }), 'h', HOJE.toDateString())).toBeUndefined();
    expect(valorDoCheck(st({}), 'h', HOJE.toDateString())).toBeUndefined();
  });
  it('passos: contador de hoje com permissão; sem leitura = meta', () => {
    const steps = { today: 6200, date: stepsDayKey(HOJE) };
    expect(valorDoCheck(st({ catalogId: 'corpo-caminhar', level: 2 }, { stepsConsent: 'granted', steps }), 'h', HOJE.toDateString())).toBe(6200);
    expect(valorDoCheck(st({ catalogId: 'corpo-caminhar', level: 2 }, { steps }), 'h', HOJE.toDateString())).toBe(5000);
  });
});
