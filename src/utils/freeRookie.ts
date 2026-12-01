import { aiFetch } from './aiClient';
import type { SpriteLibrary } from './spriteLibrary';

/**
 * Rookie grátis por e-mail (Onboarding Velado D6/D20): POST /api/free-rookie.
 * Devolve a imagem, ou `null` quando o servidor devolve fallback / falha (o chamador usa o inicial pronto).
 * Nunca lança.
 */
export async function pedirVagaRookie(): Promise<boolean> {
  try {
    const r = await aiFetch('/api/free-rookie', { action: 'reserve' });
    if (!r.ok) return false;
    return ((await r.json().catch(() => null)) as { slot?: unknown } | null)?.slot === true;
  } catch { return false; }
}

/** O prompt do rookie exclusivo, guardado no save de quem tem vaga: é o que permite desenhar depois (e após reinstalar). */
export interface RookieExclusivo { imagePrompt: string; imagePromptFallback: string }

export function sanitizeRookieExclusivo(raw: unknown): RookieExclusivo | undefined {
  const r = raw as Partial<RookieExclusivo> | null | undefined;
  const ok = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 8000;
  return r && ok(r.imagePrompt) ? { imagePrompt: r.imagePrompt, imagePromptFallback: ok(r.imagePromptFallback) ? r.imagePromptFallback : r.imagePrompt } : undefined;
}

/** A revelação paga troca a criatura: a arte grátis do rookie sai do acervo para não ficar no lugar da paga. */
export function semRookieGratis(lib: SpriteLibrary): SpriteLibrary {
  const { rookie: _s, ...sprites } = lib.sprites;
  const { rookie: _p, ...previousSprites } = lib.previousSprites ?? {};
  const { rookie: _f, ...failures } = lib.failures;
  return {
    ...lib, sprites, failures,
    ...(lib.previousSprites ? { previousSprites } : {}),
    reverted: lib.reverted.filter(id => id !== 'rookie'),
    pendingTune: lib.pendingTune?.formId === 'rookie' ? null : lib.pendingTune,
  };
}

export async function pedirFreeRookie(prompt: string, promptFallback?: string, formId = 'rookie'): Promise<string | null> {
  try {
    const r = await aiFetch('/api/free-rookie', { formId, prompt, promptFallback });
    if (!r.ok) return null;
    const j = (await r.json().catch(() => null)) as { image?: unknown; fallback?: unknown } | null;
    return j && typeof j.image === 'string' && j.image ? j.image : null;
  } catch { return null; }
}
