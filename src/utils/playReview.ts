/**
 * Pedido de avaliação na Play (09/11/2026; D-117): a cada evolução de estágio, no 1º dia ao completar o dia, no 2º dia
 * de uso na 1ª tarefa concluída e ao fechar a retrospectiva semanal. No máximo 1 por dia (`lastAskedAt`) e NUNCA mais
 * depois que a pessoa aceitou avaliar. "Agora não" só fecha. Estado só no aparelho (localStorage).
 * Pura (sem DOM) para teste; a leitura/gravação fica em quem chama.
 */
export interface PlayReviewState { accepted?: true; lastAskedAt?: number; day2?: string }

export const PLAY_PACKAGE = 'com.soulmon';
/** Abaixo disto a "tela" do Google não apareceu (cota/ausência): cai no link da loja. */
export const REVIEW_MIN_VISIBLE_MS = 800;

export function parsePlayReview(raw: string | null | undefined): PlayReviewState {
  if (!raw) return {};
  try {
    const o = JSON.parse(raw) as unknown;
    if (!o || typeof o !== 'object') return {};
    const r = o as Record<string, unknown>;
    return {
      ...(r.accepted === true ? { accepted: true as const } : {}),
      ...(typeof r.lastAskedAt === 'number' && Number.isFinite(r.lastAskedAt) ? { lastAskedAt: r.lastAskedAt } : {}),
      ...(typeof r.day2 === 'string' ? { day2: r.day2 } : {}),
    };
  } catch { return {}; }
}

/** O limite de todos os momentos: nunca para quem aceitou, no máximo 1 pedido por dia do aparelho. */
export function canAskReview(state: PlayReviewState, now: number): boolean {
  if (state.accepted) return false;
  return state.lastAskedAt === undefined || new Date(state.lastAskedAt).toDateString() !== new Date(now).toDateString();
}

/** Evolução de estágio PARA CIMA (o limite é `canAskReview`). */
export const isStageUp = (prevLevelIndex: number, nextLevelIndex: number): boolean =>
  nextLevelIndex > prevLevelIndex && prevLevelIndex >= 0;

// shortcut: 2º dia = 1º dia de uso depois do `firstDay`, só até 7 dias dele (senão veterano contaria como novato);
// contar dias de uso de verdade se a janela incomodar.
/** Guarda o 2º dia de uso. `firstDay`/`today` são chaves de `playerDayKey`. Devolve o mesmo objeto se nada muda. */
export function markDay2(state: PlayReviewState, firstDay: string | undefined, today: string): PlayReviewState {
  if (state.day2 || !firstDay) return state;
  const dias = (Date.parse(today) - Date.parse(firstDay)) / 86_400_000;
  return dias > 0 && dias <= 7 ? { ...state, day2: today } : state;
}

/** 1º dia: o dia acabou de ficar completo. */
export const isFirstDayComplete = (firstDay: string | undefined, today: string, justCompletedDay: boolean): boolean =>
  justCompletedDay && firstDay === today;

/** 2º dia de uso: a 1ª tarefa do dia acabou de ser concluída. */
export const isSecondDayFirstTask = (state: PlayReviewState, today: string, justDidFirstTask: boolean): boolean =>
  justDidFirstTask && state.day2 === today;

export const markAsked = (s: PlayReviewState, now: number): PlayReviewState => ({ ...s, lastAskedAt: now });
export const markAccepted = (s: PlayReviewState, now: number): PlayReviewState => ({ ...s, accepted: true, lastAskedAt: now });

export const storeUrl = (): string => `market://details?id=${PLAY_PACKAGE}`;
