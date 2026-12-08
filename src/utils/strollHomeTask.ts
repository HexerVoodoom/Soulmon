/**
 * A TAREFA DO STROLL NA LISTA DA HOME (bug do dono, 06/12/2026): escolher o passeio no NPC só aparecia no menu de Missões; a lista de
 * tarefas da Home nunca o via. Aqui o passeio escolhido vira uma tarefa DERIVADA do estado do mapa (`crossings`), de realização única:
 * nunca vai ao save, não entra em `tasks`, não pesa na meta do dia (o passeio paga no próprio "Concluir", `applyStrollNow`) e por
 * isso não pode ser editada nem excluída — só concluída. Função PURA; `now` por parâmetro.
 */
import type { Task } from '../contexts/GameStateContext';
import type { CrossingsState } from '../types/travessias';
import { missionLive } from './travessiasSave';

/** Prefixo do id sintético: o App roteia o toque/segurar por ele (concluir pelo MESMO caminho do NPC; editar não abre nada). */
export const STROLL_TASK_PREFIX = 'stroll:';
export const isStrollTaskId = (id: string): boolean => id.startsWith(STROLL_TASK_PREFIX);

export interface StrollHomeTaskInput {
  crossings: CrossingsState;
  /** Dia do jogador `AAAA-MM-DD`. */
  todayKey: string;
  now: Date;
  isPt: boolean;
  /** Título do passeio escolhido (carregado sob demanda); ausente = só "Passeio"/"Stroll". */
  title?: string | null;
}

export function strollHomeTask({ crossings, todayKey, now, isPt, title }: StrollHomeTaskInput): Task | null {
  const feito = crossings.doneDay === todayKey;
  const viva = missionLive(crossings, todayKey, now.getTime());
  const challenge = crossings.active?.challenge ?? null;
  if (!challenge || (!viva && !feito)) return null;
  const rotulo = isPt ? 'Passeio' : 'Stroll';
  return {
    id: `${STROLL_TASK_PREFIX}${challenge}`,
    name: title ? `${rotulo} · ${title}` : rotulo,
    category: 'corpo',
    emoji: '🚶',
    completed: feito,
    effort: 1,
    status: 'open',
    // O `bornToday` do plano do dia não a vê (fica fora de `tasks`): quem a protege do plano de ontem é o `isStrollTaskId` em DailyRituals (D-85).
    createdAt: now.toISOString(),
  };
}
