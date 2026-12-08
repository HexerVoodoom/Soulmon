/**
 * 🫂 CUIDADO COM HUMOR BAIXO + TAREFAS SPECIAL (D-101, spec do DONO de 08/12/2026: `SOULMON-CUIDADO-SPEC.md`).
 *
 * O humor só DISPARA a pergunta; nunca vira pontuação (regra 2 de `utils/mood.ts`). Quem rende Fragmentos e diamantes é CONCLUIR
 * uma tarefa Special, e os diamantes são decididos pelo servidor (`functions/api/_cuidado.js`, 1 ciclo a cada 30 dias).
 * Sem diagnóstico, sem prazo, sem penalidade. Funções PURAS.
 */
import type { MoodEntry } from './mood';
import { tx } from './i18n';

export type CuidadoKind = 'amigo' | 'familia' | 'profissional' | 'bemhoje';
export const CUIDADO_KINDS: readonly CuidadoKind[] = ['amigo', 'familia', 'profissional', 'bemhoje'];

/** Uma tarefa Special aberta. `at` = quando o modal a criou (ms): é a chave do ciclo que o servidor confere. */
export interface CuidadoTask { k: CuidadoKind; at: number }

export interface CuidadoState {
  tasks?: CuidadoTask[];
  /** Fragmentos de Alma esperando a virada (+2 por Special concluída, acima do teto do dia). */
  pend?: number;
  /** Último dia do jogador em que o modal apareceu (no máximo 1 por dia). */
  dia?: string;
  /** Quantas vezes o modal já apareceu: o "Não perguntar por 7 dias" só a partir da 2ª. */
  vezes?: number;
  /** Silenciado até (ms). */
  mudoAte?: number;
}

export const CUIDADO_FRAGMENTOS = 2;
export const CUIDADO_STREAK = 5;
export const CUIDADO_MUDO_MS = 7 * 86_400_000;

/** Leitura tolerante do save (cliente e nuvem). Idempotente. Espelho: `functions/api/_cuidado.js` (`sanitizeCuidado`). */
export function sanitizeCuidado(v: unknown): CuidadoState | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const r = v as Record<string, unknown>;
  const tasks: CuidadoTask[] = [];
  for (const t of Array.isArray(r.tasks) ? r.tasks : []) {
    const k = (t as any)?.k, at = (t as any)?.at;
    if (CUIDADO_KINDS.includes(k) && Number.isFinite(at) && at > 0 && !tasks.some(x => x.k === k)) tasks.push({ k, at: Math.floor(at) });
  }
  const int = (x: unknown, max: number) => (Number.isFinite(x) ? Math.min(max, Math.max(0, Math.floor(x as number))) : 0);
  const out: CuidadoState = {};
  if (tasks.length) out.tasks = tasks;
  if (int(r.pend, 64)) out.pend = int(r.pend, 64);
  if (typeof r.dia === 'string' && r.dia && r.dia.length <= 40) out.dia = r.dia;
  if (int(r.vezes, 9999)) out.vezes = int(r.vezes, 9999);
  if (Number.isFinite(r.mudoAte) && (r.mudoAte as number) > 0) out.mudoAte = Math.floor(r.mudoAte as number);
  return Object.keys(out).length ? out : undefined;
}

/**
 * O modal deve abrir agora? Os 5 últimos REGISTROS são o pior humor (dia sem registro é pulado: `moodLog` só tem dias registrados),
 * o de hoje é o último, ainda não apareceu hoje, não está silenciado e não há Special aberta.
 */
export function deveAbrirCuidado(c: CuidadoState | undefined, log: readonly MoodEntry[] | undefined, hoje: string, nowMs: number): boolean {
  const l = log ?? [];
  if (l.length < CUIDADO_STREAK || l[l.length - 1].date !== hoje) return false;
  if (!l.slice(-CUIDADO_STREAK).every(e => e.mood === 1)) return false;
  if (c?.dia === hoje || (c?.tasks?.length ?? 0) > 0) return false;
  return !(c?.mudoAte && nowMs < c.mudoAte);
}

/** Marca que o modal apareceu hoje. Devolve também se o checkbox de 7 dias aparece (2ª vez em diante). */
export function marcarCuidadoVisto(c: CuidadoState | undefined, hoje: string): CuidadoState {
  return { ...c, dia: hoje, vezes: (c?.vezes ?? 0) + 1 };
}

export function mostraCheckboxMudo(c: CuidadoState | undefined): boolean {
  return (c?.vezes ?? 0) >= 2;
}

/** "Não" com o checkbox marcado: silencia 7 dias. */
export function silenciarCuidado(c: CuidadoState | undefined, nowMs: number): CuidadoState {
  return { ...c, mudoAte: nowMs + CUIDADO_MUDO_MS };
}

/** "Sim" + escolha: cria as Special escolhidas (sem repetir uma já aberta). */
export function criarSpecials(c: CuidadoState | undefined, kinds: readonly CuidadoKind[], nowMs: number): CuidadoState {
  const tasks = [...(c?.tasks ?? [])];
  for (const k of CUIDADO_KINDS) if (kinds.includes(k) && !tasks.some(t => t.k === k)) tasks.push({ k, at: nowMs });
  return { ...c, tasks };
}

/** Concluir: some da lista e deixa +2 Fragmentos para a virada. `task` = a removida (para pedir os diamantes ao servidor). */
export function concluirSpecial(c: CuidadoState | undefined, k: CuidadoKind): { state: CuidadoState; task?: CuidadoTask } {
  const task = c?.tasks?.find(t => t.k === k);
  if (!task) return { state: c ?? {} };
  return { state: { ...c, tasks: c!.tasks!.filter(t => t.k !== k), pend: (c?.pend ?? 0) + CUIDADO_FRAGMENTOS }, task };
}

/* ── Falas ditadas pelo DONO (spec 08/12/2026). Não acrescentar fala aqui sem o DONO. ── */

export function cuidadoPergunta(nick: string | undefined): string {
  const n = nick?.trim();
  return n
    ? tx(`${n}, eu percebi que você não está muito bem. Talvez seja importante procurar a ajuda de um amigo, de um familiar ou de um profissional. Você quer ajuda com isso?`,
      `${n}, I noticed you're not doing very well. It might be important to look for help from a friend, a family member or a professional. Do you want help with that?`)
    : tx('Eu percebi que você não está muito bem. Talvez seja importante procurar a ajuda de um amigo, de um familiar ou de um profissional. Você quer ajuda com isso?',
      "I noticed you're not doing very well. It might be important to look for help from a friend, a family member or a professional. Do you want help with that?");
}
export const cuidadoSim = () => tx('Tudo bem, vou criar as tarefas pra você.', "Okay, I'll create the tasks for you.");
export const cuidadoNao = () => tx('Tudo bem. Espero que você fique bem. Conte comigo.', 'Okay. I hope you feel better. You can count on me.');
export const cuidadoOrgulho = () => tx('Muito bem, estou orgulhoso de você. Conte comigo.', "Well done, I'm proud of you. You can count on me.");

export function cuidadoNome(k: CuidadoKind): string {
  switch (k) {
    case 'amigo': return tx('Conversar com um amigo', 'Talk to a friend');
    case 'familia': return tx('Falar com alguém da família', 'Talk to someone in your family');
    case 'profissional': return tx('Procurar um profissional', 'Reach out to a professional');
    case 'bemhoje': return tx('Fazer algo que te faça bem hoje', 'Do something that makes you feel good today');
  }
}
