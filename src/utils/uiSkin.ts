import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

/**
 * Interface do app: "pele" visual escolhida pelo jogador (`data-ui` no <html>).
 *
 * - `arte`    = padrão, com as molduras e os botões ilustrados.
 * - `minimal` = modais e botões só em CSS/SVG, sem arte e sem borda.
 *
 * É uma UNIÃO nomeada (não um booleano) de propósito: pode haver uma 3ª pele.
 * Mesmo molde do tema (`ThemeContext` + `data-theme`): o atributo inicial é
 * posto por um script inline em `index.html` antes da 1ª pintura.
 */
export type UiSkin = 'arte' | 'minimal';

export const UI_SKINS: readonly UiSkin[] = ['arte', 'minimal'];

export const DEFAULT_UI_SKIN: UiSkin = 'arte';

/**
 * Mostra a opção "Interface" em Configurações > Aparência? LIGADA desde 29/11/2026 (pedido do dono):
 * o padrão continua sendo a pele de arte; a minimalista é opt-in do jogador.
 */
export const UI_SKIN_OPTION_ENABLED = true;

/** Valor ausente, inválido ou de tipo estranho vira o padrão ('arte'). */
export function parseUiSkin(raw: unknown): UiSkin {
  return typeof raw === 'string' && (UI_SKINS as readonly string[]).includes(raw)
    ? (raw as UiSkin)
    : DEFAULT_UI_SKIN;
}

/** Esta pele desenha as molduras de arte (modais, folhas, telas)? Só a 'arte'; a 'minimal' é a folha lisa em CSS. */
export function molduraDaPele(skin: UiSkin): boolean {
  return skin === 'arte';
}

/**
 * Evento "equipou a skin Rosa da Home": liga minimal + tema claro UMA vez por aparelho.
 * Depois vale a escolha do jogador no menu; re-equipar ou reabrir o app não sobrescreve.
 */
export function aoEquiparHomeSkin(id: string | null, aplicarPadraoRosa: () => void): void {
  if (id !== 'rosa' || readLocal(STORAGE_KEYS.ROSA_PADRAO_APLICADO)) return;
  writeLocal(STORAGE_KEYS.ROSA_PADRAO_APLICADO, '1', { silent: true });
  aplicarPadraoRosa();
}
