// Os tipos moram aqui: o tsc do servidor não pode puxar a árvore do app.
export interface ConquistaBase { diasCompletos: number; fendas: number; formas: string[]; campeoes: number; habitos: Record<string, number> }
export interface ConquistaContagem { evolucoes: number; megas: number; elementos: string[] }

export declare const ACHIEVEMENT_IDS: string[];
export declare function sanitizeConquistasPagas(raw: unknown): string[] | undefined;
export declare function sanitizeConquistasNiveisPagas<K extends string = `${string}@${2 | 3}`>(raw: unknown): K[] | undefined;
export declare function sanitizeConquistaBase(raw: unknown): ConquistaBase | undefined;
export declare function sanitizeConquistaContagem(raw: unknown): ConquistaContagem | undefined;
