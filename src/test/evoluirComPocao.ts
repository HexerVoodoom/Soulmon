/**
 * SÓ PARA TESTE: monta o estado de "forma de poção" que as regras de foto/troca/queda leem (`potionElement`). Até 30/11/2026 era a
 * evolução com poção pendente; hoje quem cria essa forma em produção é `utils/potionForm.ts`.
 */
export function applyPotionOnEvolve<T extends { evolutionPotion?: string; potionElement?: string }>(prev: T): T {
  const { potionElement } = prev;
  if (!prev.evolutionPotion && potionElement === undefined) return prev;
  return { ...prev, evolutionPotion: undefined, potionElement: prev.evolutionPotion };
}
