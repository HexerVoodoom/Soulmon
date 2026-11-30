import { GROUND_Y, STAGE_HEIGHT } from './petStage';

/**
 * Caixa da ARTE do cenário dentro da composição (px; `top` negativo = sobe acima dela).
 * A janela da Home é mais alta que a composição: a arte cresce até o topo da janela e a linha do chão
 * (`GROUND_Y`) fica no mesmo pixel, então pet e decoração não se mexem (dono, 29/11/2026: cena maior).
 */
export function cenaArteCaixa(janela: number, desce: number): { top: number; height: number } {
  const sobra = Math.max(0, janela - STAGE_HEIGHT + desce);
  if (janela < STAGE_HEIGHT || sobra === 0) return { top: 0, height: STAGE_HEIGHT };
  return { top: -sobra, height: STAGE_HEIGHT + (sobra * 100) / GROUND_Y };
}
