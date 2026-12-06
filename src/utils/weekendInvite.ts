/**
 * O CONVITE DO FIM DE SEMANA (06/12/2026, pedido do dono): no 1º sábado em que a pessoa abre o app, UM pop-up pergunta se ela quer
 * criar tarefas para os fins de semana. Só sugere e ajuda: criar tarefa com sábado e domingo marcados em "Quando" ela já podia.
 * Aceitar abre o criar-tarefa com os dois dias já marcados; "Agora não" fecha sem custo. Mostra UMA vez na vida (`grants`).
 * Puro: o `App.tsx` só diz o dia e grava o "visto" ao MOSTRAR (fila central, `docs/FILA-DE-MODAIS.md`).
 */

/** Chave em `GameState.grants` (só `true` sobrevive; ver `sanitizeGrants`). */
export const WEEKEND_INVITE_GRANT = 'weekend-invite';

/** Dias do "Quando" (0 = domingo … 6 = sábado): o convite pré-marca sábado e domingo. */
export const WEEKEND_DAYS: readonly number[] = [0, 6];

/** `iso` = `YYYY-MM-DD` do DIA DO JOGADOR (`playerDayIso`). Sábado? */
export function isSaturdayIso(iso: string): boolean {
  const d = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.getUTCDay() === 6;
}

export interface WeekendInviteInput {
  /** Fez onboarding e tutorial (a fila é inerte antes disso). */
  active: boolean;
  demo: boolean;
  todayIso: string;
  grants?: Record<string, true>;
}

export function shouldShowWeekendInvite({ active, demo, todayIso, grants }: WeekendInviteInput): boolean {
  return active && !demo && isSaturdayIso(todayIso) && !grants?.[WEEKEND_INVITE_GRANT];
}

export function weekendInviteCopy(isPt: boolean) {
  return isPt
    ? {
      title: 'Fim de semana',
      question: 'Hoje é fim de semana. Quer criar tarefas para os fins de semana?',
      hint: 'Elas aparecem só no sábado e no domingo. Dá para mudar os dias depois.',
      yes: 'Criar tarefas',
      later: 'Agora não',
    }
    : {
      title: 'Weekend',
      question: 'Today is the weekend. Want to create tasks for the weekends?',
      hint: 'They show up only on Saturday and Sunday. You can change the days later.',
      yes: 'Create tasks',
      later: 'Not now',
    };
}
