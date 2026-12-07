import { createContext, useContext } from 'react';

/**
 * UMA caixa aberta por vez no Editar (SPEC-v4, Wireframe C): o lápis do passo (`'passo'`) e o "Excluir?" (`'excluir'`) se excluem; o último
 * aberto vence e fecha o outro. Quem abre (o `CreateModal`) guarda o estado e entrega por contexto, porque o `NivelNoEditar` chega como
 * filho pronto (`edicao.nivel`). Fora do Editar (sem provedor) o `NivelNoEditar` usa o estado dele.
 */
export type CaixaAberta = 'passo' | 'excluir' | null;
export const CaixaAbertaContext = createContext<{ aberta: CaixaAberta; abrir: (c: CaixaAberta) => void } | null>(null);
export const useCaixaAberta = () => useContext(CaixaAbertaContext);
