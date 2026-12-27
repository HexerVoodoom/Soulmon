/**
 * SERVIDORES (dono, 13/12/2026): reskin completa da UI, SÓ visual — nada de regra, ponto ou progresso lê isto.
 * Registro único (só ferramenta e teste; NÃO importar no app, são ~170 KB) em `registro.json` (gerado e conferido por `scripts/servidores.mjs`): slot visual → arquivo por servidor.
 * Sem arquivo no servidor escolhido = cai na Soul Flame (o visual de sempre).
 * A escolha NÃO tem campo próprio no save: deriva da skin da Home já persistida (`equippedHomeSkin`), que é o que o servidor substitui.
 */

export type ServidorId = 'soul-flame' | 'cotton-candy';
export const SERVIDOR_PADRAO: ServidorId = 'soul-flame';

/** Skin da Home equipada → servidor. Só a Rosa vira Cotton Candy; qualquer outra (ou nenhuma) é Soul Flame. */
export const servidorDaSkin = (equippedHomeSkin: string | null | undefined): ServidorId =>
  equippedHomeSkin === 'rosa' ? 'cotton-candy' : SERVIDOR_PADRAO;
