/**
 * Elemental Fusion: o GOLPE FINAL vira a cena do especial do Soulmon (a mesma da Arena, `SpecialCutscene`). É SÓ apresentação:
 * a conta (`applyPlayerSteps`) já decidiu tudo; aqui só se descobre QUAL passo derruba um inimigo e quanto a tela espera antes
 * de mostrá-lo. Nada daqui entra em dano, vida, mana, recompensa, placar nem na ordem dos turnos.
 */
import { SPECIAL_BANNER_MS, SPECIAL_INTRO_MS } from './combatFx';
import type { M3Combat } from './match3Combat';

/** A pausa da lógica: a introdução do especial da Arena (véu escuro + nome). Vale também com movimento reduzido (ele tira só o movimento). */
export const M3_SPECIAL_PAUSE_MS = SPECIAL_INTRO_MS;
/** Quanto a faixa fica montada (a mesma duração da Arena); o que passa de `M3_SPECIAL_PAUSE_MS` corre junto com o golpe. */
export const M3_SPECIAL_BANNER_MS = SPECIAL_BANNER_MS;

/**
 * O golpe do JOGADOR que derruba um inimigo entre `prev` e `next` (o 1º, se um passo derrubar mais de um: UMA cena por golpe final).
 * `null` = ninguém caiu neste passo.
 */
export function finalBlow(prev: M3Combat, next: M3Combat): { target: number; element: string } | null {
  for (const ev of next.log.slice(prev.log.length)) {
    if (ev.by !== 'player' || typeof ev.target !== 'number') continue;
    if ((prev.enemies[ev.target]?.hp ?? 0) > 0 && (next.enemies[ev.target]?.hp ?? 1) <= 0) return { target: ev.target, element: ev.element };
  }
  return null;
}
