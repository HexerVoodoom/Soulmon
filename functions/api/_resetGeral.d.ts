export declare const RESET_GERAL_ID: string;
export declare const RESET_GERAL_CORTE_MS: number;
export declare function setResetGeral(on: boolean): void;
export declare function temResetGeral(s: unknown): boolean;
export declare function precisaDoResetGeral(s: unknown, nasceuEm: number | undefined, agora?: number): boolean;
export declare function aplicarResetGeral<T extends object>(s: T, nasceuEm: number | undefined, agora?: number): T;
