import { describe, it, expect } from 'vitest';
import {
  HOME_COACH_KEY, HOME_COACH_STEPS, ensureMeetTask, homeCoachEvent, homeCoachNext, isMeetTask, meetTask,
  shouldStartHomeCoach, startHomeCoach, type HomeCoachEvent, type HomeCoachState,
} from './homeCoach';
import { markCoachSeen, sanitizeCoachSeen } from './coachSeen';

const EVENTOS: HomeCoachEvent[] = ['task', 'folder', 'feed', 'shower', 'plus', 'avatar', 'help'];

describe('máquina do tutorial da Home', () => {
  it('a ordem é a do roteiro', () => {
    expect([...HOME_COACH_STEPS]).toEqual(['task', 'folder', 'feed', 'energy', 'shower', 'plus', 'later', 'avatar', 'help', 'welcome']);
  });

  it('só o evento do passo atual marca como feito', () => {
    for (const step of HOME_COACH_STEPS) {
      const s: HomeCoachState = { step, feito: false };
      for (const e of EVENTOS) expect(homeCoachEvent(s, e)?.feito).toBe(e === step);
    }
    expect(homeCoachEvent(null, 'task')).toBeNull();
  });

  it('avança um passo por vez, ignora avanço repetido e acaba no fim', () => {
    let s: HomeCoachState | null = startHomeCoach();
    for (const step of HOME_COACH_STEPS) {
      expect(s?.step).toBe(step);
      const prox: HomeCoachState | null = homeCoachNext(s, step);
      if (prox) expect(homeCoachNext(prox, step)).toBe(prox);
      s = prox;
    }
    expect(s).toBeNull();
  });

  it('só quem acabou o onboarding hoje, sem progresso e sem ter visto', () => {
    const novo = { coachSeen: [], firstDayIsToday: true, completedSomething: false };
    expect(shouldStartHomeCoach(novo)).toBe(true);
    expect(shouldStartHomeCoach({ ...novo, coachSeen: undefined })).toBe(true);
    expect(shouldStartHomeCoach({ ...novo, firstDayIsToday: false })).toBe(false);
    expect(shouldStartHomeCoach({ ...novo, completedSomething: true })).toBe(false);
  });

  it('roda uma vez: marcar o visto é idempotente e fecha a porta', () => {
    const marcado = markCoachSeen({ coachSeen: [] as string[] }, HOME_COACH_KEY);
    expect(marcado.coachSeen).toEqual(['home:ambra']);
    expect(markCoachSeen(marcado, HOME_COACH_KEY)).toBe(marcado);
    expect(shouldStartHomeCoach({ coachSeen: marcado.coachSeen, firstDayIsToday: true, completedSomething: false })).toBe(false);
  });

  it('sanitizador tolera lixo', () => {
    for (const lixo of [undefined, null, 'x', 1, {}]) expect(sanitizeCoachSeen(lixo)).toEqual([]);
    expect(sanitizeCoachSeen([null, 2, {}, '<a>', 'home:ambra', 'home:ambra'])).toEqual(['home:ambra']);
  });

  it('a missão do 1º passo não duplica (aberta, concluída ou com o nome antigo)', () => {
    const vazio = { tasks: [] as ReturnType<typeof meetTask>[], completedTasks: [] as { id: string; name: string }[] };
    const com = ensureMeetTask(vazio, true);
    expect(com.tasks.map(t => t.name)).toEqual(['Conheça seu Soulmon']);
    expect(ensureMeetTask(com, false)).toBe(com);
    const feita = { tasks: [] as ReturnType<typeof meetTask>[], completedTasks: [{ id: 'meet-1', name: 'x' }] };
    expect(ensureMeetTask(feita, true)).toBe(feita);
    expect(isMeetTask({ id: 'a', name: 'Conhecer o seu Soulmon' })).toBe(true);
    expect(meetTask(false).name).toBe('Get to know your Soulmon');
  });
});
