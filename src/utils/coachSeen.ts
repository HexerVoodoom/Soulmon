/**
 * `coachSeen` (campo ADITIVO do save): os tutoriais de apontar (`components/coach/CoachMark`) que esta conta já viu.
 * Chave = `'<tela>:<quem fala>'` (ex.: `'home:ambra'`). Gravada AO MOSTRAR, como todo item da fila: visto, pulado ou
 * interrompido nunca volta. Lixo na carga = `[]`. Espelho no servidor: `functions/api/_coachSeen.js`.
 */
export const COACH_SEEN_MAX = 50;
const KEY_RE = /^[a-z0-9:_-]{1,60}$/;

export function sanitizeCoachSeen(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const ok = raw.filter((x): x is string => typeof x === 'string' && KEY_RE.test(x));
  return [...new Set(ok)].slice(-COACH_SEEN_MAX);
}

/** Regra do dono: no máximo UM tutorial por abertura do app. Marca da SESSÃO (memória do módulo, some ao fechar o app). */
let tutorialNestaAbertura = false;
export const marcarTutorialNestaAbertura = (): void => { tutorialNestaAbertura = true; };
/** Itens da fila que contam como "o tutorial da vez" (intro de prédio inclusa, dono 07/12). */
export const marcarSeTutorial = (id: string): void => {
  if (id === 'welcomeTour' || id === 'homeCoach' || id === 'mapTutorial' || id === 'areaIntro' || id === 'formaCoach' || id === 'pocaoCoach') tutorialNestaAbertura = true;
};
export const houveTutorialNestaAbertura = (): boolean => tutorialNestaAbertura;

export function hasSeenCoach(seen: readonly string[] | undefined, key: string): boolean {
  return sanitizeCoachSeen(seen).includes(key);
}

/** Idempotente: chave já vista devolve o MESMO estado. */
export function markCoachSeen<T extends { coachSeen?: string[] }>(state: T, key: string): T {
  if (hasSeenCoach(state.coachSeen, key)) return state;
  return { ...state, coachSeen: sanitizeCoachSeen([...sanitizeCoachSeen(state.coachSeen), key]) };
}
