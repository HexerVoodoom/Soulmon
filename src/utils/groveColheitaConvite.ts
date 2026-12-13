/**
 * O CONVITE DA LILIA PARA COLHER (D-137, pedido do dono): quando há fruto para a pessoa colher no Grove, a Lilia aparece num modal da
 * fila central (`groveColheita`) e a convida a ir colher. No máximo UMA vez por dia do jogador e nunca sem fruto: o fato vem do servidor
 * (`bosqueColhivel`: árvore madura e `canHarvest`, que some para quem já colheu na semana). O "visto" do dia é local (aparelho).
 */
import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

/** Valor guardado: `<saveId>|<dia do jogador>` — outro jogador no mesmo aparelho (ou outro dia) volta a ser convidado. */
const chave = (saveId: string, dia: string) => `${saveId}|${dia}`;

export interface GroveColheitaConviteInput {
  /** Fez onboarding e tutorial (a fila é inerte antes disso). */
  active: boolean;
  demo: boolean;
  /** Há fruto colhível AGORA para esta pessoa (`bosqueColhivel`). */
  colhivel: boolean;
  /** Valor lido de `GROVE_COLHEITA_CONVITE` (null = nunca). */
  visto: string | null;
  saveId: string;
  /** `playerDayIso` do dia do jogador. */
  dia: string;
}

export const shouldShowGroveColheitaConvite = ({ active, demo, colhivel, visto, saveId, dia }: GroveColheitaConviteInput): boolean =>
  active && !demo && colhivel && visto !== chave(saveId, dia);

export const lerGroveColheitaConvite = (): string | null => readLocal(STORAGE_KEYS.GROVE_COLHEITA_CONVITE);

/** Grava o "visto" do dia ao MOSTRAR (fechar ou aceitar não reabre hoje). */
export const marcarGroveColheitaConvite = (saveId: string, dia: string): void => {
  writeLocal(STORAGE_KEYS.GROVE_COLHEITA_CONVITE, chave(saveId, dia), { silent: true });
};

export function groveColheitaConviteCopy(isPt: boolean) {
  return isPt
    ? {
      title: 'Os frutos amadureceram',
      line: 'Os frutos do bosque estão maduros. Vem colher o seu!',
      yes: 'Ir colher',
      later: 'Agora não',
    }
    : {
      title: 'The fruit is ripe',
      line: 'The grove fruit is ripe. Come pick yours!',
      yes: 'Go pick',
      later: 'Not now',
    };
}
