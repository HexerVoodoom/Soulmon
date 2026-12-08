/** Spec 13 (dono, 29/11/2026): a conta paga que ficou com um inicial tem o botão na Home, e ele leva ao ritual. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { revelacaoPendente } from './inicioBB';
import { STARTER_IDS } from './sprites';

const APP = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8');
const base = { accountTier: 'paid' as const, demoCharacterId: STARTER_IDS[0], evolutionStage: 'rookie' };

describe('revelação pendente do pago com inicial', () => {
  it('só vale para conta paga, com inicial, fora do bebê', () => {
    expect(revelacaoPendente(base)).toBe(true);
    expect(revelacaoPendente({ ...base, accountTier: 'demo' })).toBe(false);
    expect(revelacaoPendente({ ...base, demoCharacterId: undefined })).toBe(false);
    expect(revelacaoPendente({ ...base, evolutionStage: 'bb' })).toBe(false);
    // D-32: receptáculo com o Soul Link pago e o ritual por fazer
    expect(revelacaoPendente({ ...base, demoCharacterId: undefined, receptaculo: { elemento: 'fogo' } })).toBe(true);
    expect(revelacaoPendente({ ...base, demoCharacterId: undefined, receptaculo: { elemento: 'fogo' }, accountTier: 'demo' })).toBe(false);
  });
  it('o Centro de Evolução convida a revelar em vez de dizer que ele fica como é', () => {
    expect(APP).toMatch(/revelacaoPendente=\{revelacaoPendente\(gameState\)\}/);
    expect(readFileSync(resolve(__dirname, '../components/EvolutionPath.tsx'), 'utf8')).toContain('Revele o seu Soulmon próprio para evoluir.');
  });
  it('o toque abre o ritual ANTES do bloqueio dos iniciais, e o botão da Home não os esconde', () => {
    const toque = APP.indexOf('{ setUpgradeRitual(true); return; } // pago com inicial');
    expect(toque).toBeGreaterThan(0);
    expect(APP.indexOf('if (inicialNaoEvolui(gameState.demoCharacterId, evolutionStage)) return;')).toBeGreaterThan(toque);
    expect(APP).toMatch(/inicialNaoEvolui\(gameState\.demoCharacterId, gameState\.evolutionStage\) && !revelacaoPendente\(gameState\)\) return false;/);
  });
});
