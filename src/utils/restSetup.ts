/**
 * O HORÁRIO DE DORMIR é perguntado no ONBOARDING (dono, 25/11/2026), no passo logo depois das dificuldades e forças.
 * Revoga o intersticial obrigatório da Home (D-24): quem já passou do onboarding não vê pergunta nenhuma, mantém o
 * horário salvo (ou o padrão) e edita em Configurações. Mesmos campos de sempre (`rest.window`/`windowConfirmed`).
 *
 * Funções PURAS.
 */
import type { RestWindow } from './restWindow';

export const DEFAULT_SLEEP_WINDOW: RestWindow = { start: '23:00', end: '07:00' };

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Leitura tolerante: campo vazio ou ilegível vale o padrão daquele lado. Nunca tranca o onboarding. */
export function onboardingSleepWindow(start: unknown, end: unknown): RestWindow {
  const ok = (v: unknown, padrao: string) => (typeof v === 'string' && HORA.test(v) ? v : padrao);
  return { start: ok(start, DEFAULT_SLEEP_WINDOW.start), end: ok(end, DEFAULT_SLEEP_WINDOW.end) };
}
