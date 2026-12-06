export function coletar(fonte: string, nome: string): { viaTx: string[]; catalogo: string[]; naoLiterais: string[]; plural: string[] };
export function chavesDoCodigo(): { viaTx: Set<string>; plural: Set<string>; todas: Set<string>; naoLiterais: string[]; plural: string[] };
export function codigosRegistrados(): string[];
export function errosDaEntrada(chave: string, valor: unknown): string[];
export function validarDicionario(
  texto: string,
  codigo: string,
  opcoes?: { codigos?: string[]; chaves?: { viaTx: Set<string>; plural?: Set<string>; todas: Set<string> } },
): { erros: string[]; avisos: string[]; total: number; cobertas: number };
export function validarRepo(dir?: string): {
  idiomas: Array<{ codigo: string; erros: string[]; avisos: string[]; total: number; cobertas: number }>;
  viaTx: number; catalogo: number; naoLiterais: string[];
};
