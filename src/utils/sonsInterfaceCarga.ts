/** Carga sob demanda do chunk de `sonsInterface.ts` (mesmo padrão de `sfxCombateCarga.ts`: fora do bundle inicial). */
type Modulo = typeof import('./sonsInterface');

let modulo: Modulo | null = null;
let pedido: Promise<void> | null = null;

export const sonsInterfaceProntos = (): Modulo | null => modulo;

/** `aquecer`: renderiza já os sons pesados (os épicos), fora do instante em que precisam tocar. */
export function prepararSonsInterface(aquecer: readonly import('./sonsInterface').NomeSomInterface[] = []): Promise<void> {
  pedido ??= import('./sonsInterface').then(m => { modulo = m; }, () => { pedido = null; });
  if (aquecer.length) void pedido.then(() => aquecer.forEach((n, i) => setTimeout(() => modulo?.canaisDoSom(n), 50 * i)));
  return pedido;
}
