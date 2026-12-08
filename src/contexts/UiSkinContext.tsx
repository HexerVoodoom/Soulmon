import { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useMemo, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readLocal, writeLocal } from '../utils/safeStorage';
import { DEFAULT_UI_SKIN, molduraDaPele, parseUiSkin, type UiSkin } from '../utils/uiSkin';

interface UiSkinContextValue {
  skin: UiSkin;
  setSkin: (skin: UiSkin) => void;
}

const UiSkinContext = createContext<UiSkinContextValue | null>(null);

/**
 * O `data-ui` inicial já é setado por um script inline em `index.html` (antes
 * da 1ª pintura, sem flash). Este provider assume o controle depois que o
 * React monta e mantém o atributo sincronizado — mesmo molde do `ThemeProvider`.
 * Storage indisponível ou valor inválido => 'arte'.
 */
export function UiSkinProvider({ children }: { children: ReactNode }) {
  const [skin, setSkinState] = useState<UiSkin>(() => parseUiSkin(readLocal(STORAGE_KEYS.UI_SKIN)));

  useEffect(() => {
    document.documentElement.dataset.ui = skin;
  }, [skin]);

  const setSkin = useCallback((next: UiSkin) => {
    // Preferência cosmética: falhar volta ao padrão na próxima sessão.
    writeLocal(STORAGE_KEYS.UI_SKIN, next, { silent: true });
    setSkinState(next);
  }, []);

  const value = useMemo(() => ({ skin, setSkin }), [skin, setSkin]);
  return <UiSkinContext.Provider value={value}>{children}</UiSkinContext.Provider>;
}

export function useUiSkin(): UiSkinContextValue {
  const ctx = useContext(UiSkinContext);
  if (!ctx) throw new Error('useUiSkin must be used within a UiSkinProvider');
  return ctx;
}

/** Como `useUiSkin`, mas devolve `null` fora do provider (linhas de Ajustes montadas em árvores soltas/testes). */
export function useUiSkinOpcional(): UiSkinContextValue | null {
  return useContext(UiSkinContext);
}

/**
 * A moldura de arte dos modais/telas vale nesta pele? `true` na 'arte'; `false` na 'minimal' (folha lisa, sem arte e sem borda).
 * Diferente de `useUiSkin`, NÃO lança fora do provider (testes e árvores soltas): lá vale 'arte'. Reativo à troca de pele.
 * As constantes `MOLDURA_*` seguem de interruptor mestre: se uma for `false`, vale `false` nas duas peles.
 */
export function useMolduraAtiva(): boolean {
  const ctx = useContext(UiSkinContext);
  return molduraDaPele(ctx ? ctx.skin : DEFAULT_UI_SKIN);
}

/**
 * Minigame (dono, 08/12/2026): dentro do jogo os botões MANTÊM a arte mesmo com a pele minimal. Enquanto `ativo`, o `<html>` vai para
 * `data-ui="arte"` (o CSS da arte é escopado por `html:not([data-ui="minimal"])`) e volta ao valor anterior ao sair. A preferência salva não muda.
 */
export function useArteNoMinigame(ativo = true): void {
  useLayoutEffect(() => {
    if (!ativo) return;
    const html = document.documentElement;
    const antes = html.dataset.ui;
    html.dataset.ui = 'arte';
    return () => { if (antes === undefined) delete html.dataset.ui; else html.dataset.ui = antes; };
  }, [ativo]);
}
