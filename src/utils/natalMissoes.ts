// EVENTO DE NATAL (§P3-NATAL): regras puras. Janela 15/12/2026 a 05/01/2027 inclusive, dia de Brasília. Espelho: `functions/api/_natal.js`.
const INICIO = '2026-12-15';
const FIM = '2027-01-05';
const DEZEMBRO = /^2026-12-(0[1-9]|[12]\d|3[01])$/;
export const NATAL_META_DIAS = 10;

/** O evento está aberto neste dia (`AAAA-MM-DD`)? */
export function natalAtivo(dayKey: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dayKey) && dayKey >= INICIO && dayKey <= FIM;
}

/** Dias distintos de dezembro/2026 na lista (não precisam ser seguidos). */
export function diasJogadosEmDezembro(dias: string[]): number {
  return new Set(dias.filter(d => DEZEMBRO.test(d))).size;
}

export function fundoNatalLiberado(dias: string[]): boolean {
  return diasJogadosEmDezembro(dias) >= NATAL_META_DIAS;
}
