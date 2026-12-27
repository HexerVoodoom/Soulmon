/**
 * O nome do especial que o jogador definiu na Hexsmith (`gameState.especialNome`). Sem ficha de skills (sem perfil do
 * Oráculo, aparelho novo) o combate não tem `StageSkill` para carregar o nome e mostrava "ESPECIAL!": este é o último
 * recurso antes do rótulo genérico. Módulo próprio e minúsculo porque o `combatFx` é um chunk sob demanda e o `App` o
 * escreve no boot. Escrito só pelo `App`, lido só por `specialLabel`.
 *
 * Leva também a `StageSkill` especial da forma atual (e a família da Coroa): tela que não recebe `skills` (Elemental Fusion,
 * boss do clã) mostra o nome da SKILL, como a Arena, e não "ESPECIAL!".
 */
import type { SpecialFamily } from './combate/specials';
import type { LexNome } from './soulProfile/ficha/nomeEspecial';

export type SkillDoEspecial = { nome: { pt: string; en: string }; familia?: SpecialFamily; lex?: LexNome };

let nome = '';
let skill: SkillDoEspecial | undefined;
let familia: SpecialFamily | undefined;
export function definirEspecialDoJogador(n: string | null | undefined, s?: SkillDoEspecial, f?: SpecialFamily): void {
  nome = typeof n === 'string' ? n.trim() : '';
  skill = s;
  familia = f;
}
export function especialDoJogador(): string { return nome; }
export function skillDoJogador(): { skill?: SkillDoEspecial; familia?: SpecialFamily } { return { skill, familia }; }
