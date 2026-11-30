import type { AchievementLevelKey, ConquistaBase, ConquistaContagem } from '../../src/utils/achievements';

export declare const ACHIEVEMENT_IDS: string[];
export declare function sanitizeConquistasPagas(raw: unknown): string[] | undefined;
export declare function sanitizeConquistasNiveisPagas(raw: unknown): AchievementLevelKey[] | undefined;
export declare function sanitizeConquistaBase(raw: unknown): ConquistaBase | undefined;
export declare function sanitizeConquistaContagem(raw: unknown): ConquistaContagem | undefined;
