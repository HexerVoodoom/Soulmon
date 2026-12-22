/**
 * O nome do especial que o jogador definiu na Hexsmith (`gameState.especialNome`). Sem ficha de skills (sem perfil do
 * Oráculo, aparelho novo) o combate não tem `StageSkill` para carregar o nome e mostrava "ESPECIAL!": este é o último
 * recurso antes do rótulo genérico. Módulo próprio e minúsculo porque o `combatFx` é um chunk sob demanda e o `App` o
 * escreve no boot. Escrito só pelo `App`, lido só por `specialLabel`.
 */
let nome = '';
export function definirEspecialDoJogador(n: string | null | undefined): void { nome = typeof n === 'string' ? n.trim() : ''; }
export function especialDoJogador(): string { return nome; }
