// Fundos de dia e de noite (27/12/2026): troca só automática, pelo relógio do aparelho.
// `assets/backgrounds/horario/hora-<id>-<dia|noite>[-portrait]` guarda SÓ o outro horário de cada cenário; sem
// arquivo para a hora atual, vale o original. Prefixo `hora-` (não `bg-`): o prefetch do onboarding não os baixa como essenciais.
// Arte nova ou trocada ali: rodar `node scripts/gen-fundo-horario-cores.mjs`.
import { useSyncExternalStore } from 'react';
import { BG_ART_ALIASES } from './artAliases';
import { PET_BACKGROUNDS, isDarkBackground, type PetBackground } from './backgrounds';
import { FUNDO_HORARIO_CORES } from './fundoHorarioCores';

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

export type TurnoDaArte = 'dia' | 'noite';
/** Arte de dia das 6h às 18h (dono, 27/12/2026). O céu sem cenário segue as faixas de `periodoDoDia`. */
export function turnoDaArte(d = new Date()): TurnoDaArte {
  const h = d.getHours();
  return h >= 6 && h < 18 ? 'dia' : 'noite';
}

/* As telas abertas acompanham a hora. 10 min de resolução é de sobra para uma transição de período, e só re-renderiza quem
   mudou de valor. */
const assinarHora = (f: () => void) => {
  const id = setInterval(f, 600000);
  document.addEventListener('visibilitychange', f);
  return () => { clearInterval(id); document.removeEventListener('visibilitychange', f); };
};
export const usePeriodoDoDia = (): Periodo => useSyncExternalStore(assinarHora, periodoDoDia, periodoDoDia);
export const useTurnoDaArte = (): TurnoDaArte => useSyncExternalStore(assinarHora, turnoDaArte, turnoDaArte);

/** A arte (`background` CSS) e a cor do chão DELA: no tema claro a Home pinta essa cor no pé da cena. */
export type Cena = Pick<PetBackground, 'css' | 'baseColor'>;

/** A arte do outro horário para este turno, ou `undefined` quando vale o original. */
export function varianteDoHorario(id: string, turno: TurnoDaArte, retrato = false): Cena | undefined {
  const nome = `hora-${BG_ART_ALIASES[id]?.from ?? id}-${turno}${retrato ? '-portrait' : ''}`;
  return POR_NOME[nome] ? { css: `url(${POR_NOME[nome]})`, baseColor: FUNDO_HORARIO_CORES[nome] } : undefined;
}

/** O cenário `id` como se vê neste turno; a loja segue lendo `PET_BACKGROUNDS[id]`. */
export function cenaDoHorario(id: string, turno: TurnoDaArte): Cena | undefined {
  return varianteDoHorario(id, turno) ?? PET_BACKGROUNDS[id];
}

/** Artes de DIA claras atrás da cabeça do pet: ali a folha clara do Z fica com contraste abaixo de 2 (medido em 27/12/2026). */
const DIA_CLARO: ReadonlySet<string> = new Set([
  'bg-campina', 'bg-cloud-terrace', 'bg-el-arcano', 'bg-el-eletricidade', 'bg-el-som', 'bg-el-sombra', 'bg-el-tempo', 'bg-mission-aurora',
  'bg-mission-campo', 'bg-mission-chuva', 'bg-mission-coliseum', 'bg-neve-lago-congelado', 'bg-neve-tundra-aurora', 'bg-night', 'bg-synthwave', 'ea-fundo',
]);

/** A cena exibida pede a folha CLARA do Z do sono? Sem variante no ar, vale a regra do original (`isDarkBackground`). */
export function cenaEscura(id: string, turno: TurnoDaArte): boolean {
  if (!varianteDoHorario(id, turno)) return isDarkBackground(id);
  return turno === 'noite' || !DIA_CLARO.has(BG_ART_ALIASES[id]?.from ?? id);
}
