import type { SoulmonArchetype } from '../../src/utils/soulmonCharacter';

export interface Mania { pt: string; en: string }
export const MANIAS: Record<SoulmonArchetype, Mania[]>;
export function maniaById(id: unknown): Mania | null;
