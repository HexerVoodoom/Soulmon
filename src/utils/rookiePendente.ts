/**
 * Vaga do rookie grátis cuja leitura falhou de vez no fim do onboarding: os dados da leitura ficam SÓ neste aparelho,
 * por no máximo `ROOKIE_PENDENTE_PRAZO_MS`, para as próximas aberturas tentarem de novo. O logout apaga (prefixo `soulmon-`).
 */
import { readJson, writeJson, removeLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';
import type { DadosLeitura } from './leituraOraculo';
import type { RookieExclusivo } from './freeRookie';

export const ROOKIE_PENDENTE_PRAZO_MS = 7 * 24 * 60 * 60 * 1000;

export function guardarRookiePendente(dados: DadosLeitura, agora = Date.now()): void {
  writeJson(STORAGE_KEYS.ROOKIE_PENDENTE, { dados, ate: agora + ROOKIE_PENDENTE_PRAZO_MS }, { silent: true });
}

export function apagarRookiePendente(): void { removeLocal(STORAGE_KEYS.ROOKIE_PENDENTE, { silent: true }); }

/** Vencido ou ilegível é apagado na própria leitura. */
export function lerRookiePendente(agora = Date.now()): DadosLeitura | null {
  const p = readJson<{ dados?: DadosLeitura; ate?: unknown } | null>(STORAGE_KEYS.ROOKIE_PENDENTE, null);
  if (p?.dados && typeof p.ate === 'number' && agora < p.ate && p.ate - agora <= ROOKIE_PENDENTE_PRAZO_MS) return p.dados;
  apagarRookiePendente();
  return null;
}

/** O prompt do rookie, ou `undefined` se a leitura falhar (o registro fica até o prazo). Nunca lança. */
export async function rookieDaLeitura(dados: DadosLeitura): Promise<RookieExclusivo | undefined> {
  try {
    const { lerOraculo } = await import('./leituraOraculo');
    const st = (await lerOraculo(dados)).r.creature.stages.find(x => x.stage === 'rookie');
    return st?.imagePrompt ? { imagePrompt: st.imagePrompt, imagePromptFallback: st.imagePromptFallback } : undefined;
  } catch (err) {
    console.error('rookie exclusivo: retomada falhou', err);
    return undefined;
  }
}
