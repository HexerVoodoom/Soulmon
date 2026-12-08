/**
 * MINI-TUTORIAL DA HOME com a Ambra (pedido do dono, 25/11/2026) — a máquina de passos, PURA (sem React, sem storage).
 * A tela é o `components/coach/HomeCoach` sobre o `CoachMark`; quem liga os gestos reais é o `App.tsx`.
 *
 * Cada passo de AÇÃO só fica `feito` com o evento do próprio gesto; os passos só de fala avançam pelo botão.
 * Quem não consegue fazer a ação (alvo fora da tela, sem comida) recebe "Continuar" do próprio `CoachMark`.
 *
 * Quem recebe: só quem acabou o onboarding HOJE (`firstDay` do dia), sem nada concluído ainda e sem `home:ambra`
 * em `coachSeen`. Save antigo não tem `firstDay` de hoje, ou já tem progresso: não recebe.
 */
import type { Task } from '../contexts/GameStateContext';
import { hasSeenCoach, houveTutorialNestaAbertura } from './coachSeen';

export const HOME_COACH_KEY = 'home:ambra';
/** O tutorial da skin da Home (`components/coach/SkinCoach`), uma vez para quem já passou do onboarding. */
export const SKIN_COACH_KEY = 'home:skin';

export const HOME_COACH_STEPS = ['task', 'folder', 'feed', 'energy', 'shower', 'plus', 'later', 'avatar', 'help', 'welcome'] as const;
export type HomeCoachStep = (typeof HOME_COACH_STEPS)[number];
export type HomeCoachEvent = 'task' | 'folder' | 'feed' | 'shower' | 'plus' | 'avatar' | 'help';

export interface HomeCoachState { step: HomeCoachStep; feito: boolean }

export const startHomeCoach = (): HomeCoachState => ({ step: HOME_COACH_STEPS[0], feito: false });

/** O gesto real chegou: só marca se for o do passo atual. */
export function homeCoachEvent(s: HomeCoachState | null, e: HomeCoachEvent): HomeCoachState | null {
  if (!s || s.feito || s.step !== e) return s;
  return { ...s, feito: true };
}

/** Passo seguinte; depois do último, `null` (acabou). `de` evita avançar duas vezes o mesmo passo. */
export function homeCoachNext(s: HomeCoachState | null, de: HomeCoachStep): HomeCoachState | null {
  if (!s || s.step !== de) return s;
  const prox = HOME_COACH_STEPS[HOME_COACH_STEPS.indexOf(de) + 1];
  return prox ? { step: prox, feito: false } : null;
}

export function shouldStartHomeCoach(p: {
  coachSeen: readonly string[] | undefined;
  firstDayIsToday: boolean;
  completedSomething: boolean;
}): boolean {
  return p.firstDayIsToday && !p.completedSomething && !hasSeenCoach(p.coachSeen, HOME_COACH_KEY);
}

/** Só sem outro tutorial nesta abertura, fora do dia do onboarding, com a Rosa na mão e sem ela equipada, e nunca depois de visto. */
export function shouldStartSkinCoach(p: { coachSeen: readonly string[] | undefined; firstDayIsToday: boolean; temRosa: boolean; skinAtual: string | undefined }): boolean {
  return !houveTutorialNestaAbertura() && !p.firstDayIsToday && p.temRosa && p.skinAtual !== 'rosa' && !hasSeenCoach(p.coachSeen, SKIN_COACH_KEY);
}

export const MEET_TASK_NAME = { en: 'Get to know your Soulmon', pt: 'Conheça seu Soulmon' } as const;
const MEET_NAMES: readonly string[] = [MEET_TASK_NAME.en, MEET_TASK_NAME.pt, 'Conhecer o seu Soulmon'];

export const isMeetTask = (t: { id: string; name: string }): boolean => t.id.startsWith('meet-') || MEET_NAMES.includes(t.name);

export function meetTask(isPt: boolean, now: Date = new Date()): Task {
  return {
    id: `meet-${now.getTime()}`,
    name: isPt ? MEET_TASK_NAME.pt : MEET_TASK_NAME.en,
    category: 'mente',
    emoji: '💫',
    completed: false,
    status: 'open',
    effort: 1,
    createdAt: now.toISOString(),
  };
}

/** Garante a missão do 1º passo sem duplicar: aberta OU já concluída conta. */
export function ensureMeetTask<T extends { tasks: Task[]; completedTasks?: Array<{ id: string; name: string }> }>(state: T, isPt: boolean, now: Date = new Date()): T {
  if (state.tasks.some(isMeetTask) || (state.completedTasks ?? []).some(isMeetTask)) return state;
  return { ...state, tasks: [meetTask(isPt, now), ...state.tasks] };
}
