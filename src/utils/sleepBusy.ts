/**
 * SONO × ATIVIDADE (S43, dono 06/12/2026) — o sentido INVERSO do "Soulmon dormindo não vai a atividade" (`wakeToEnter.ts`, §329).
 *
 * Com o Soulmon FORA numa atividade (descida idle = `dungeonAway`, missão da Feira = `guildMission`), o botão de dormir recusa e
 * oferece "Dormir quando concluir a atividade": o sono fica AGENDADO e deita quando a atividade acaba. O sono automático da janela
 * de descanso também não deita durante a atividade (deita ao concluir). Módulo PURO; o `App` só delega.
 * shortcut: o agendamento vive em memória (recarregar o app o derruba) e acaba junto com a atividade por QUALQUER motivo
 * (concluir ou retirar), sem distinguir; passeio e foco não entram (não deixam o Soulmon "fora"), upgrade se o dono pedir.
 */
import { isMissionAway, type GuildMissionState } from './guildMission';

export type BusyKind = 'descent' | 'mission';

export interface BusySignals {
  dungeonAway?: unknown;
  guildMission?: GuildMissionState | null;
}

/** Em qual atividade o Soulmon está agora? `null` = em casa. A descida vem primeiro (é a que dura horas). */
export function soulmonBusyKind(s: BusySignals, now: number): BusyKind | null {
  if (s.dungeonAway) return 'descent';
  if (isMissionAway(s.guildMission ?? null, now)) return 'mission';
  return null;
}

/** O sono agendado deve deitar agora? Só quando a atividade acabou. */
export function scheduledSleepDue(scheduled: boolean, busy: BusyKind | null): boolean {
  return scheduled && busy === null;
}

export interface SleepBusyCopy { title: string; question: string; schedule: string; later: string }

export function sleepBusyCopy(isPt: boolean, kind: BusyKind): SleepBusyCopy {
  const onde = isPt
    ? (kind === 'descent' ? 'na descida' : 'na missão da Feira')
    : (kind === 'descent' ? 'on a descent' : 'on a Fair mission');
  return isPt
    ? { title: 'Em atividade', question: `Seu Soulmon está ${onde}. Ele só dorme quando a atividade acabar.`, schedule: 'Dormir quando concluir a atividade', later: 'Agora não' }
    : { title: 'Busy', question: `Your Soulmon is ${onde}. It can only sleep once the activity is over.`, schedule: 'Sleep when the activity ends', later: 'Not now' };
}
