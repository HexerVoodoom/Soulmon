/** O que os itens da Hexsmith equipados reescrevem no Soulmon (`utils/hexsmith.ts`), lido do save. Sem provider (demo, testes) = nada. */
import { useMemo } from 'react';
import { useGameStateOptional } from '../contexts/GameStateContext';
import { hexOverrides, type HexOverrides } from '../utils/hexsmith';
import { isCorvo, CORVO_STRIKES } from '../utils/corvoPet';

export function useHexOverrides(): HexOverrides {
  const gs = useGameStateOptional()?.gameState;
  const hx = gs?.hexsmith;
  const corvo = isCorvo({ soulmonMeta: gs?.soulmonMeta ?? undefined });
  // O corvo ataca com projétil mágico (dono, 20/12/2026) sem item equipado; um item do jogador vence.
  return useMemo(() => (corvo ? { ...CORVO_STRIKES, ...hexOverrides(hx) } : hexOverrides(hx)), [hx, corvo]);
}
