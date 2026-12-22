// Os tipos moram aqui: o tsc do servidor não pode puxar a árvore do app.
export interface ConquistaBase { diasCompletos: number; fendas: number; formas: string[]; campeoes: number; habitos: Record<string, number> }
export interface ConquistaContagem { evolucoes: number; megas: number; elementos: string[] }

export declare const ACHIEVEMENT_IDS: string[];
export declare const CONQUISTAS_EXTRAS: string[];
export declare const ACHIEVEMENT_POINTS: Record<string, number>;
export declare const marcoDaFrasco: (n: number) => boolean;
export declare const marcoDePontos: (n: number) => number;
export declare const marcosAlcancados: (pontos: number) => number;
export declare function pontosPagos(s: unknown): number;
export declare function sanitizeConquistasExtrasPagas<K extends string = string>(raw: unknown): K[] | undefined;
export declare function sanitizeConquistasPagas(raw: unknown): string[] | undefined;
export declare function sanitizeConquistasNiveisPagas<K extends string = `${string}@${2 | 3}`>(raw: unknown): K[] | undefined;
export declare function sanitizeConquistaBase(raw: unknown): ConquistaBase | undefined;
export declare function sanitizeConquistaContagem(raw: unknown): ConquistaContagem | undefined;
