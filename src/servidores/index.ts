/**
 * SERVIDORES (dono, 13/12/2026): reskin completa da UI, SÓ visual — nada de regra, ponto ou progresso lê isto.
 * Registro único em `registro.json` (gerado e conferido por `scripts/servidores.mjs`): slot visual → arquivo por servidor.
 * Sem arquivo no servidor escolhido = cai na Soul Flame (o visual de sempre).
 * A escolha NÃO tem campo próprio no save: deriva da skin da Home já persistida (`equippedHomeSkin`), que é o que o servidor substitui.
 */
import registro from './registro.json';

export type ServidorId = 'soul-flame' | 'cotton-candy';
export const SERVIDOR_PADRAO: ServidorId = 'soul-flame';

/** Skin da Home equipada → servidor. Só a Rosa vira Cotton Candy; qualquer outra (ou nenhuma) é Soul Flame. */
export const servidorDaSkin = (equippedHomeSkin: string | null | undefined): ServidorId =>
  equippedHomeSkin === 'rosa' ? 'cotton-candy' : SERVIDOR_PADRAO;

type Slot = { slot: string; soulFlame: string | null; cottonCandy: string | null };
const SLOTS = new Map((registro.slots as Slot[]).map(s => [s.slot, s]));

/** Caminho (relativo à raiz do repo) do asset do slot no servidor; `'css'` = desenhado em CSS; fallback Soul Flame. */
export function assetDoSlot(slot: string, servidor: ServidorId): string | null {
  const s = SLOTS.get(slot);
  if (!s) return null;
  const proprio = servidor === 'cotton-candy' ? s.cottonCandy : s.soulFlame;
  return proprio ?? s.soulFlame;
}
