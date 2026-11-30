export declare const RESET_GERAL_ID: string;
export declare const RESET_GERAL_CORTE_MS: number;
export declare function setResetGeral(on: boolean): void;
export declare function rankVale(season: string, rec: unknown, agora?: number): boolean;
export declare function carimbarRank<T>(season: string, rec: T, agora?: number): T;
export declare function grantsDeQuemNasce<T>(grants: T, agora?: number): T;
export declare function temResetGeral(s: unknown): boolean;
export declare function precisaDoResetGeral(s: unknown, nasceuEm: number | undefined, agora?: number): boolean;
export declare function aplicarResetGeral<T extends object>(s: T, nasceuEm: number | undefined, agora?: number): T;
