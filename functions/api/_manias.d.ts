// Sem import de src/: o tsc do servidor puxaria o cliente inteiro.
export interface Mania { pt: string; en: string }
export declare const MANIAS: Record<string, Mania[]>;
export declare function maniaById(id: unknown): Mania | null;
