/**
 * NÍVEL DO HÁBITO (dono, 02/12/2026): quando a constância é alta, o app convida a dar mais um passo. O nível vai de 1 a 3
 * (`level` da `Activity`; 1 = nada na tela). Cada subida guarda o QUE aumentou (`levelPassos`): nos hábitos do catálogo o passo é o texto do
 * próprio nível; nos criados pela pessoa ela escolhe intensidade, frequência ou duração (pode repetir) e uma observação opcional.
 * "Agora não" adia o convite (`nivelAdiadoAte`, dayKey) por `REPERGUNTAR_DIAS`. Funções PURAS: o relógio entra por parâmetro.
 */
import { dayKeyOf, dayKeyToDate } from './habitRhythm';

export const NIVEL_MAX = 3;
/** Depois de "Agora não", só reperguntar passado este tanto de dias (dono, 02/12/2026). */
export const REPERGUNTAR_DIAS = 10;
export const OBS_MAX = 200;

export type AtributoNivel = 'intensidade' | 'frequencia' | 'duracao';
export const ATRIBUTOS_NIVEL: readonly AtributoNivel[] = ['intensidade', 'frequencia', 'duracao'];

export interface PassoNivel {
  /** O nível ALCANÇADO por este passo (2 ou 3). */
  nivel: 2 | 3;
  /** Ausente em hábito do catálogo (o passo é o texto do nível). */
  atributo?: AtributoNivel;
  obs?: string;
  /** ISO de quando subiu. */
  em: string;
}

export interface ComNivel {
  level?: 1 | 2 | 3;
  levelPassos?: PassoNivel[];
  nivelAdiadoAte?: string;
  catalogLevelSetAt?: string;
}

const DIA_MS = 24 * 60 * 60 * 1000;

/** O nível mostrado (1 quando ausente ou inválido). */
export function nivelDe(a: Pick<ComNivel, 'level'>): 1 | 2 | 3 {
  return a.level === 2 || a.level === 3 ? a.level : 1;
}

export const ehAtributo = (x: unknown): x is AtributoNivel => x === 'intensidade' || x === 'frequencia' || x === 'duracao';

/** Observação limpa: sem espaços nas pontas, no máximo `OBS_MAX`; vazia vira `undefined`. */
export function limpaObs(obs: string | undefined): string | undefined {
  const t = (obs ?? '').trim().slice(0, OBS_MAX);
  return t || undefined;
}

/** O passo que levou ao nível atual (o último com esse nível), se houver. */
export function passoAtual(a: ComNivel): PassoNivel | undefined {
  const n = nivelDe(a);
  return (a.levelPassos ?? []).filter(p => p && p.nivel === n).pop();
}

/** O convite pode aparecer? Não, enquanto o adiamento não passou. */
export function podeReperguntar(a: Pick<ComNivel, 'nivelAdiadoAte'>, now: Date): boolean {
  if (!a.nivelAdiadoAte) return true;
  const ate = dayKeyToDate(a.nivelAdiadoAte).getTime(); // dayKey é texto de data, não ordenável como string
  return Number.isNaN(ate) || ate <= dayKeyToDate(dayKeyOf(now)).getTime();
}

/** "Agora não": o próximo convite só depois de `REPERGUNTAR_DIAS` dias. */
export function adiarConvite(now: Date): { nivelAdiadoAte: string } {
  return { nivelAdiadoAte: dayKeyOf(new Date(dayKeyToDate(dayKeyOf(now)).getTime() + REPERGUNTAR_DIAS * DIA_MS + DIA_MS / 2)) };
}

/** Subir um nível (depois do "Confirmar"). `escolha` só vale em hábito criado pela pessoa. Nunca passa do `NIVEL_MAX`. */
export function subirNivel(a: ComNivel, escolha: { atributo?: AtributoNivel; obs?: string } | undefined, now: Date): Required<Pick<ComNivel, 'level' | 'levelPassos' | 'catalogLevelSetAt'>> & { nivelAdiadoAte: undefined } {
  const novo = Math.min(NIVEL_MAX, nivelDe(a) + 1) as 1 | 2 | 3;
  const passos = (a.levelPassos ?? []).filter(p => p && (p.nivel === 2 || p.nivel === 3));
  const iso = now.toISOString();
  const atributo = escolha?.atributo && ehAtributo(escolha.atributo) ? escolha.atributo : undefined;
  const passo: PassoNivel | null = novo === 1 ? null : { nivel: novo, ...(atributo ? { atributo } : {}), ...(limpaObs(escolha?.obs) ? { obs: limpaObs(escolha?.obs) } : {}), em: iso };
  return { level: novo, levelPassos: passo ? [...passos.filter(p => p.nivel !== novo), passo] : passos, catalogLevelSetAt: iso, nivelAdiadoAte: undefined };
}

/** Edita o atributo/observação do passo do nível atual (botãozinho de editar da tela Editar). */
export function editarPassoAtual(a: ComNivel, escolha: { atributo?: AtributoNivel; obs?: string }, now: Date): PassoNivel[] {
  const n = nivelDe(a);
  if (n === 1) return a.levelPassos ?? [];
  const resto = (a.levelPassos ?? []).filter(p => p && p.nivel !== n);
  const atual = passoAtual(a);
  const atributo = escolha.atributo && ehAtributo(escolha.atributo) ? escolha.atributo : undefined;
  const obs = limpaObs(escolha.obs);
  return [...resto, { nivel: n as 2 | 3, ...(atributo ? { atributo } : {}), ...(obs ? { obs } : {}), em: atual?.em ?? now.toISOString() }];
}

/** Texto do atributo no tooltip: "intensidade aumentada", "frequência aumentada", "duração aumentada". */
export function atributoAumentado(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['intensidade aumentada', 'intensity increased'],
    frequencia: ['frequência aumentada', 'frequency increased'],
    duracao: ['duração aumentada', 'duration increased'],
  };
  return m[attr][pt ? 0 : 1];
}

export function rotuloAtributo(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['Intensidade', 'Intensity'],
    frequencia: ['Frequência', 'Frequency'],
    duracao: ['Duração', 'Duration'],
  };
  return m[attr][pt ? 0 : 1];
}

/** Orientação geral para hábito criado pela pessoa, por atributo (D3). */
export function dicaAtributo(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['Um pouco mais forte: mais carga, mais esforço, mais foco no mesmo tempo.', 'A bit stronger: more load, more effort, more focus in the same time.'],
    frequencia: ['Mais vezes: um dia a mais na semana, ou mais uma vez por dia.', 'More often: one more day a week, or one more time a day.'],
    duracao: ['Mais tempo: alguns minutos a mais a cada vez.', 'Longer: a few more minutes each time.'],
  };
  return m[attr][pt ? 0 : 1];
}

/** O texto do tooltip do nível (D5): o que aumentou + a observação. Hábito do catálogo sem atributo usa o texto do nível (`alvo`). */
export function textoDoNivel(a: ComNivel, pt: boolean, alvo?: string): { linha: string; obs?: string } {
  const p = passoAtual(a);
  const n = nivelDe(a);
  if (p?.atributo) return { linha: pt ? `Esta tarefa está com ${atributoAumentado(p.atributo, true)}.` : `This task has ${atributoAumentado(p.atributo, false)}.`, obs: p.obs };
  return { linha: alvo ? (pt ? `Nível ${n}: ${alvo}.` : `Level ${n}: ${alvo}.`) : (pt ? `Esta tarefa está no nível ${n}.` : `This task is at level ${n}.`), obs: p?.obs };
}
