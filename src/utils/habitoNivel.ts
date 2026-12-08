/**
 * NÍVEL DO HÁBITO (dono, 02/12/2026): quando a constância é alta, o app convida a dar mais um passo. O nível vai de 1 a 3
 * (`level` da `Activity`; 1 = nada na tela). Cada subida guarda o QUE aumentou (`levelPassos`): nos hábitos do catálogo o passo é o texto do
 * próprio nível; nos criados pela pessoa ela marca numa lista de 4 (intensidade, frequência, duração, quantidade): UM item ao ir para o nível 2 e até DOIS
 * ao ir para o nível 3 (pode repetir o do nível 2: vira "x2"), mais uma observação opcional.
 * "Agora não" adia o convite (`nivelAdiadoAte`, dayKey) por `REPERGUNTAR_DIAS`. Funções PURAS: o relógio entra por parâmetro.
 */
import { dayKeyOf, dayKeyToDate } from './habitRhythm';
import type { MetaNivel } from '../types/activityCatalog';

export const NIVEL_MAX = 3;
/** Depois de "Agora não", só reperguntar passado este tanto de dias (dono, 02/12/2026). */
export const REPERGUNTAR_DIAS = 10;
export const OBS_MAX = 200;

export type AtributoNivel = 'intensidade' | 'frequencia' | 'duracao' | 'quantidade';
export const ATRIBUTOS_NIVEL: readonly AtributoNivel[] = ['intensidade', 'frequencia', 'duracao', 'quantidade'];

export interface PassoNivel {
  /** O nível ALCANÇADO por este passo (2 ou 3). */
  nivel: 2 | 3;
  /** O que aumentou neste passo (1 item no nível 2, até 2 no nível 3). Ausente em hábito do catálogo (o passo é o texto do nível). */
  atributos?: AtributoNivel[];
  /** Forma antiga (um só item), lida como `atributos: [atributo]`. */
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
  catalogId?: string;
}

export type ContagemAtributos = Partial<Record<AtributoNivel, number>>;

const DIA_MS = 24 * 60 * 60 * 1000;

/** O nível mostrado (1 quando ausente ou inválido). */
export function nivelDe(a: Pick<ComNivel, 'level'>): 1 | 2 | 3 {
  return a.level === 2 || a.level === 3 ? a.level : 1;
}

export const ehAtributo = (x: unknown): x is AtributoNivel => x === 'intensidade' || x === 'frequencia' || x === 'duracao' || x === 'quantidade';

/** Quantos itens a pessoa marca ao ALCANÇAR `nivel`: 1 para o nível 2, 2 para o nível 3. */
export const limiteDeItens = (nivel: 2 | 3): 1 | 2 => (nivel === 2 ? 1 : 2);

/** Os itens do passo (aceita a forma antiga de um só). */
export function atributosDoPasso(p: Pick<PassoNivel, 'atributos' | 'atributo'> | undefined): AtributoNivel[] {
  if (!p) return [];
  const lista = Array.isArray(p.atributos) ? p.atributos : p.atributo ? [p.atributo] : [];
  return lista.filter(ehAtributo);
}

/** Itens válidos, sem repetir, no máximo `limiteDeItens(nivel)`. */
export function limpaAtributos(lista: unknown, nivel: 2 | 3): AtributoNivel[] {
  const arr = Array.isArray(lista) ? lista : [];
  return Array.from(new Set(arr.filter(ehAtributo))).slice(0, limiteDeItens(nivel));
}

/** Quantas vezes cada item foi aumentado nos passos ANTES de `ateNivel` (padrão: todos os que a tarefa já cumpriu). */
export function contagemAtributos(a: ComNivel, ateNivel: number = NIVEL_MAX + 1): ContagemAtributos {
  const c: ContagemAtributos = {};
  const limite = ateNivel > NIVEL_MAX ? nivelDe(a) + 1 : ateNivel; // sem `ateNivel`: todos os passos já cumpridos
  for (const p of a.levelPassos ?? []) {
    if (!p || p.nivel >= limite) continue;
    for (const x of atributosDoPasso(p)) c[x] = (c[x] ?? 0) + 1;
  }
  return c;
}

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

export interface EscolhaDeNivel { atributos?: AtributoNivel[]; obs?: string }

/** Subir um nível (depois do "Confirmar"). `escolha` só vale em hábito criado pela pessoa. Nunca passa do `NIVEL_MAX`. */
export function subirNivel(a: ComNivel, escolha: EscolhaDeNivel | undefined, now: Date): Required<Pick<ComNivel, 'level' | 'levelPassos' | 'catalogLevelSetAt'>> & { nivelAdiadoAte: undefined } {
  const novo = Math.min(NIVEL_MAX, nivelDe(a) + 1) as 1 | 2 | 3;
  const passos = (a.levelPassos ?? []).filter(p => p && (p.nivel === 2 || p.nivel === 3));
  const iso = now.toISOString();
  const obs = limpaObs(escolha?.obs);
  const itens = novo === 1 ? [] : limpaAtributos(escolha?.atributos, novo);
  const passo: PassoNivel | null = novo === 1 ? null : { nivel: novo, ...(itens.length ? { atributos: itens } : {}), ...(obs ? { obs } : {}), em: iso };
  return { level: novo, levelPassos: passo ? [...passos.filter(p => p.nivel !== novo), passo] : passos, catalogLevelSetAt: iso, nivelAdiadoAte: undefined };
}

/** Edita os itens/observação do passo do nível atual (botãozinho de editar da tela Editar). */
export function editarPassoAtual(a: ComNivel, escolha: EscolhaDeNivel, now: Date): PassoNivel[] {
  const n = nivelDe(a);
  if (n === 1) return a.levelPassos ?? [];
  const resto = (a.levelPassos ?? []).filter(p => p && p.nivel !== n);
  const atual = passoAtual(a);
  const itens = limpaAtributos(escolha.atributos, n as 2 | 3);
  const obs = limpaObs(escolha.obs);
  return [...resto, { nivel: n as 2 | 3, ...(itens.length ? { atributos: itens } : {}), ...(obs ? { obs } : {}), em: atual?.em ?? now.toISOString() }];
}

export function rotuloAtributo(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['Intensidade', 'Intensity'],
    frequencia: ['Frequência', 'Frequency'],
    duracao: ['Duração', 'Duration'],
    quantidade: ['Quantidade', 'Amount'],
  };
  return m[attr][pt ? 0 : 1];
}

/** "intensidade aumentada" / "intensity increased". */
export function atributoAumentado(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['intensidade aumentada', 'intensity increased'],
    frequencia: ['frequência aumentada', 'frequency increased'],
    duracao: ['duração aumentada', 'duration increased'],
    quantidade: ['quantidade aumentada', 'amount increased'],
  };
  return m[attr][pt ? 0 : 1];
}

/** "Aumentar a intensidade" / "Increase intensity" (a linha da lista). */
export function acaoAtributo(attr: AtributoNivel, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['Aumentar a intensidade', 'Increase intensity'],
    frequencia: ['Aumentar a frequência', 'Increase frequency'],
    duracao: ['Aumentar a duração', 'Increase duration'],
    quantidade: ['Aumentar a quantidade', 'Increase amount'],
  };
  return m[attr][pt ? 0 : 1];
}

/** Exemplo da observação opcional, conforme o item marcado por último (D-45); nada marcado = exemplo de duração. */
export function exemploObs(attr: AtributoNivel | undefined, pt: boolean): string {
  const m: Record<AtributoNivel, [string, string]> = {
    intensidade: ['Ex.: corrida em vez de caminhada', 'E.g. running instead of walking'],
    frequencia: ['Ex.: 5 dias por semana em vez de 3', 'E.g. 5 days a week instead of 3'],
    duracao: ['Ex.: 15 min em vez de 10', 'E.g. 15 min instead of 10'],
    quantidade: ['Ex.: 20 páginas em vez de 10', 'E.g. 20 pages instead of 10'],
  };
  return m[attr ?? 'duracao'][pt ? 0 : 1];
}

export interface ItemDoNivel { atributo: AtributoNivel; texto: string; /** 2 ou mais: o "x2" dourado. */ x: number }

/** O texto do tooltip do nível (D5): os itens aumentados (com o "x2") + a observação. Hábito do catálogo sem itens usa o texto do nível (`alvo`). */
export function textoDoNivel(a: ComNivel, pt: boolean, alvo?: string): { itens: ItemDoNivel[]; linha: string; obs?: string } {
  const n = nivelDe(a);
  const c = contagemAtributos(a);
  const itens: ItemDoNivel[] = ATRIBUTOS_NIVEL.filter(x => (c[x] ?? 0) > 0).map(x => ({ atributo: x, texto: atributoAumentado(x, pt), x: c[x] ?? 0 }));
  const obs = passoAtual(a)?.obs;
  if (itens.length) return { itens, linha: pt ? 'Esta tarefa está com:' : 'This task has:', obs };
  return { itens, linha: alvo ? `LV${n}: ${alvo}.` : (pt ? `Esta tarefa está no nível ${n}.` : `This task is at level ${n}.`), obs };
}

/** "LV2 · 5.000 passos" (SPEC-v5 §2/§8 `nivel.meta`); sem meta, só "LV2". */
export function textoMetaNivel(n: number, meta: MetaNivel | undefined, pt: boolean): string {
  if (!meta) return `LV${n}`;
  const un = meta.tipo === 'passos' ? (pt ? 'passos' : 'steps') : meta.tipo === 'min' ? 'min'
    : meta.tipo === 'campos' ? (pt ? 'campos' : 'fields') : meta.unidade ? (pt ? meta.unidade.pt : meta.unidade.en) : '';
  return `LV${n} · ${meta.valor.toLocaleString(pt ? 'pt-BR' : 'en-US')}${un ? ` ${un}` : ''}`;
}
