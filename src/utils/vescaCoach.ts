/** Os tutoriais da Vesca (26/12/2026, dono): QUEM recebe cada um. Puro; a tela é `components/coach/VescaCoach`, a vez é da fila central. */
import { hasSeenCoach, houveTutorialNestaAbertura } from './coachSeen';
import { activeCrystal, type EvolutionCrystal } from './evolutionCrystal';
import type { FormasAlt } from './formasAlternativas';
import { isPotionKey } from './elementPotion';
import { planPotionForm, pocaoAtiva, type PocaoEmCurso, type PotionFormState } from './potionForm';
import { canSwitchLaterally } from './trocaLateral';

export const FORMA_COACH_KEY = 'forma:vesca';
export const POCAO_COACH_KEY = 'pocao:vesca';

/** O nó da árvore a apontar; `lateral` = outra forma do mesmo nível (a troca pede confirmação), senão é variante de elemento da atual. */
export interface FormaParaEnsinar { formId: string; lateral: boolean }

export function formaParaEnsinar(s: {
  coachSeen?: string[]; evolutionStage: string; unlockedEvolutions?: string[]; formasAlt?: FormasAlt;
  evolutionCrystal?: EvolutionCrystal; pocaoEmCurso?: PocaoEmCurso;
}): FormaParaEnsinar | null {
  if (houveTutorialNestaAbertura() || hasSeenCoach(s.coachSeen, FORMA_COACH_KEY) || activeCrystal(s) || pocaoAtiva(s)) return null;
  // Só o nível ATUAL: nos de baixo o toque é "Degenerar", que não é grátis.
  const outra = s.unlockedEvolutions?.find(id => canSwitchLaterally({ currentStageId: s.evolutionStage, targetStageId: id, unlockedEvolutions: s.unlockedEvolutions }));
  if (outra) return { formId: outra, lateral: true };
  return (s.formasAlt?.[s.evolutionStage]?.length ?? 0) >= 2 ? { formId: s.evolutionStage, lateral: false } : null;
}

/** A poção a apontar, ou `null` enquanto nenhuma criaria uma forma NOVA agora (BB/Rookie, cristal, teto…): espera sem gastar o "visto". */
export function pocaoParaEnsinar(s: PotionFormState & { coachSeen?: string[] }, podeDesenhar: boolean): string | null {
  if (houveTutorialNestaAbertura() || hasSeenCoach(s.coachSeen, POCAO_COACH_KEY)) return null;
  return Object.keys(s.foodInventory).find(k => {
    if (!isPotionKey(k)) return false;
    const plano = planPotionForm(s, k, podeDesenhar);
    return !('refused' in plano) && !plano.hasArt;
  }) ?? null;
}
