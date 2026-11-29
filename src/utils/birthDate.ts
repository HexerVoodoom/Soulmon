/**
 * Data de nascimento digitada ↔ valor salvo. O valor salvo é SEMPRE ISO (`AAAA-MM-DD`); só a exibição e a digitação
 * seguem o idioma: PT `DD/MM/AAAA`, EN `MM/DD/YYYY` (dono, 25/11/2026).
 */
import type { Language } from './i18n';

/** Máscara: só dígitos, as barras entram sozinhas (2/2/4 nos dois idiomas). */
export function maskBirthDate(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

/** Texto completo → ISO; `''` se incompleto, inexistente (31/02) ou com ano fora de 1900..hoje. */
export function parseBirthDate(text: string, language: Language, now: Date = new Date()): string {
  const d = text.replace(/\D/g, '');
  if (d.length !== 8) return '';
  const a = d.slice(0, 2), b = d.slice(2, 4), y = d.slice(4);
  const [dd, mm] = language === 'pt-BR' ? [a, b] : [b, a];
  const year = Number(y), month = Number(mm), day = Number(dd);
  const valid = year >= 1900 && year <= now.getFullYear()
    && month >= 1 && month <= 12
    && day >= 1 && day <= new Date(year, month, 0).getDate();
  return valid ? `${y}-${mm}-${dd}` : '';
}

/** ISO salvo → texto do idioma. Valor que não é ISO → `''`. */
export function formatBirthDate(iso: string, language: Language): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return '';
  const [, y, mm, dd] = m;
  return language === 'pt-BR' ? `${dd}/${mm}/${y}` : `${mm}/${dd}/${y}`;
}
