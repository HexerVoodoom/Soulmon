// Fundos de dia e de noite (27/12/2026): troca só automática, pelo relógio do aparelho.
// `assets/backgrounds/horario/hora-<id>-<dia|noite>[-portrait]` guarda SÓ o outro horário de cada cenário; sem
// arquivo para a hora atual, vale o original. Prefixo `hora-` (não `bg-`): o prefetch do onboarding não os baixa como essenciais.
import { BG_ART_ALIASES } from './artAliases';
import { PET_BACKGROUNDS } from './backgrounds';

export type Periodo = 'dawn' | 'day' | 'dusk' | 'night';

/** Períodos do dia — o ciclo diurno do interior do visor. */
export function periodoDoDia(d = new Date()): Periodo {
  const h = d.getHours();
  if (h >= 5 && h < 11) return 'dawn';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
}

const VARIANTES = import.meta.glob('../assets/backgrounds/horario/*.{png,webp}', { eager: true, import: 'default' }) as Record<string, string>;
const POR_NOME: Record<string, string> = Object.fromEntries(
  Object.entries(VARIANTES).map(([p, url]) => [p.slice(p.lastIndexOf('/') + 1, p.lastIndexOf('.')), url]));

/** URL da arte do outro horário para este período, ou `undefined` quando vale o original. */
export function urlDoHorario(id: string, periodo: Periodo = periodoDoDia(), retrato = false): string | undefined {
  const turno = periodo === 'dawn' || periodo === 'day' ? 'dia' : 'noite';
  return POR_NOME[`hora-${BG_ART_ALIASES[id]?.from ?? id}-${turno}${retrato ? '-portrait' : ''}`];
}

/** `background` CSS (só a arte) do cenário `id` na hora atual; a loja segue lendo `PET_BACKGROUNDS[id].css`. */
export function cenaCss(id: string, periodo?: Periodo): string | undefined {
  const url = urlDoHorario(id, periodo);
  return url ? `url(${url})` : PET_BACKGROUNDS[id]?.css;
}
