const ACENTOS: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ö', u: 'ü', c: 'ç', n: 'ñ', A: 'Å', E: 'É', O: 'Ö', U: 'Ü' };

/** Pseudo-idioma: acentua (mostra o que passou por `tx`), preserva `{n}` e alonga ~30%, com espaços para quebrar linha. */
export function pseudo(en: string): string {
  const acentuado = en.replace(/\{[^}]*\}|[aeioucnAEOU]/g, t => ACENTOS[t] ?? t);
  const sobra = Math.max(1, Math.round(en.length * 0.3) - 3); // 3 = colchetes e o espaço
  return `[${acentuado} ${'~~~~ '.repeat(Math.ceil(sobra / 5)).slice(0, sobra).trim()}]`;
}
