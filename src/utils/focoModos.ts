/**
 * Os ritmos de foco (foco/descanso). Fonte ÚNICA da lista de ids, sem imports (o chunk de entrada lê isto).
 * Minutos e baús vivem em `focoTimer.ts` (FOCO_MODES) e `focusJourney.ts` (JOURNEY_MODES); o servidor espelha em `_focusJourney.js`.
 * p25 e p50 são os modos originais; p15 e p90 entraram em 20/12/2026 (lápis do ritmo).
 */
export const FOCO_MODE_IDS = ['p15', 'p25', 'p50', 'p90'] as const;
export type FocoModeId = typeof FOCO_MODE_IDS[number];
export const DEFAULT_FOCO_MODE: FocoModeId = 'p25';
export const isFocoMode = (v: unknown): v is FocoModeId => (FOCO_MODE_IDS as readonly unknown[]).includes(v);
