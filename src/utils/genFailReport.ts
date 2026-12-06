/**
 * Relato interno de geração demorando (protocolo aprovado 06/12/2026, `docs/design/PROTOCOLO-FALHA-GERACAO.md`).
 * Melhor esforço: nunca lança, nunca atrasa o jogo, nunca mostra nada ao jogador. Só metadado (sem prompt, imagem ou e-mail).
 */
import { aiFetch } from './aiClient';

const ESTAGIO_DE = /^(bb|rookie|ultra|champion|ultimate|mega)/;

function plataforma(): 'exe' | 'android' | 'pwa' {
  const g = globalThis as { Capacitor?: { isNativePlatform?: () => boolean }; electronAPI?: unknown; process?: { versions?: { electron?: string } } };
  if (g.Capacitor?.isNativePlatform?.()) return 'android';
  if (g.electronAPI || g.process?.versions?.electron) return 'exe';
  return 'pwa';
}

function versaoApp(): string {
  const v = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0-dev';
  return /^[0-9A-Za-z.+-]{1,32}$/.test(v) ? v : '0.0.0-dev';
}

/** Corpo do relato (puro, testável): `null` se a forma não tem estágio reconhecível. */
export function corpoDoRelato(formId: string, tipo: string, falhas: number): Record<string, unknown> | null {
  const estagio = ESTAGIO_DE.exec(formId)?.[1];
  if (!estagio) return null;
  return { forma: formId, estagio, tipo, falhas, versaoApp: versaoApp(), plataforma: plataforma() };
}

// Chaves literais (não spread) para `ia.camposEnviados.contract.test.ts` poder verificar a lista; `undefined` some no JSON.
const enviar = (c: Record<string, unknown>) =>
  aiFetch(
    '/api/gen-fail',
    { forma: c.forma, estagio: c.estagio, tipo: c.tipo, falhas: c.falhas, versaoApp: c.versaoApp, plataforma: c.plataforma, ok: c.ok },
    { signal: AbortSignal.timeout?.(15_000) },
  ).then(() => undefined, () => undefined);

/** A forma-destino do cristal está demorando (2ª falha em diante). */
export function relatarFalhaGeracao(formId: string, tipo: string, falhas: number): Promise<void> {
  const corpo = corpoDoRelato(formId, tipo, falhas);
  return corpo ? enviar(corpo) : Promise.resolve();
}

/** A forma chegou: apaga o registro que o painel mostrava. */
export const limparFalhaGeracao = (formId: string): Promise<void> => enviar({ forma: formId, ok: true });
