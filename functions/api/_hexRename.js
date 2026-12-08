/**
 * RENOMEAR NA HEXSMITH (11/11/2026): trocar o NOME do Soulmon (lápis) ou o NOME DO ESPECIAL (chama) custa `HEX_RENAME_COST` Bits (do saldo; desde §373 o Bit de Crédito também paga)
 * e é do SERVIDOR (`POST /api/save?id=&action=hexRename { kind, nome, baseRevision? }`): valida, debita e grava numa escrita só.
 * Espelho do cliente em `src/utils/hexsmithRename.ts` (`hexsmithRename.parity.test.js` trava o preço e a regra de forma).
 * O nome passa pela MESMA régua do apelido/especial (`nomeEspecialValido`: forma, contato, palavrão PT/EN) e pela de contato de `_coop.js`.
 */
import { nomeEspecialValido } from './_especialNomeRegra.js';
import { sanitizarNomeDeGuilda } from './_coop.js';

export const HEX_RENAME_COST = 200;
export const HEX_RENAME_KINDS = ['pet', 'especial'];
/** D-95 (08/12/2026): o NOME DO SOULMON sai da conta de Bits. 1ª troca grátis; da 2ª em diante, este tanto de Diamantes (debitado no
 * entitlement por `save.js`). "Restaurar" (volta ao `baseName`) é sempre grátis e não conta. O contador `hexPetRenames` só sobe (`save.js`). */
export const HEX_PET_RENAME_DIAMONDS = 30;

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

/**
 * @param {Record<string, any>} stored  o state gravado
 * @param {unknown} kind
 * @param {unknown} nomeRaw
 * @param {number} now
 * @param {boolean} [restore]  D-95: volta o nome do Soulmon ao `baseName` (grátis, ignora `nomeRaw`)
 * @returns {{ ok: true, already: boolean, state: Record<string, any>, diamonds?: number } | { ok: false, reason: 'invalid' | 'rejected' | 'bits' }}
 */
export function renameOnServer(stored, kind, nomeRaw, now = Date.now(), restore = false) {
  if (!HEX_RENAME_KINDS.includes(/** @type {string} */ (kind))) return { ok: false, reason: 'invalid' };
  if (kind === 'pet') return renamePet(stored, nomeRaw, restore);
  if (typeof nomeRaw !== 'string') return { ok: false, reason: 'invalid' };
  const nome = nomeEspecialValido(nomeRaw);
  if (!nome || sanitizarNomeDeGuilda(nome) !== nome) return { ok: false, reason: 'rejected' };
  const atual = kind === 'pet' ? String(stored.soulmonMeta?.petName ?? '') : String(stored.especialNome ?? '');
  if (atual === nome) return { ok: true, already: true, state: stored };
  const gp = num(stored.gamePoints);
  const paidLeft = num(stored.bitsOrigin?.paidLeft);
  if (gp < HEX_RENAME_COST) return { ok: false, reason: 'bits' };
  /** @type {Record<string, any>} */
  const next = { ...stored, gamePoints: gp - HEX_RENAME_COST };
  if (stored.bitsOrigin && typeof stored.bitsOrigin === 'object') {
    const left = Math.min(Math.max(0, paidLeft - HEX_RENAME_COST), next.gamePoints);
    if (left !== paidLeft) next.bitsOrigin = { ...stored.bitsOrigin, paidLeft: left };
  }
  if (kind === 'pet') next.soulmonMeta = { ...(stored.soulmonMeta ?? {}), petName: nome };
  else { next.especialNome = nome; next.especialNomeAt = now; }
  return { ok: true, already: false, state: next };
}

/**
 * D-95: nome do Soulmon. Grátis na 1ª troca e no restaurar; depois `diamonds` = quanto `save.js` debita antes de gravar.
 * @param {Record<string, any>} stored
 * @param {unknown} nomeRaw
 * @param {boolean} restore
 * @returns {{ ok: true, already: boolean, state: Record<string, any>, diamonds?: number } | { ok: false, reason: 'invalid' | 'rejected' }}
 */
function renamePet(stored, nomeRaw, restore) {
  const atual = String(stored.soulmonMeta?.petName ?? '');
  const feitas = num(stored.hexPetRenames);
  if (restore) {
    const original = String(stored.soulmonMeta?.baseName ?? '');
    if (!original) return { ok: false, reason: 'invalid' };
    if (atual === original || !atual) return { ok: true, already: true, state: stored };
    return { ok: true, already: false, state: { ...stored, soulmonMeta: { ...stored.soulmonMeta, petName: original } } };
  }
  if (typeof nomeRaw !== 'string') return { ok: false, reason: 'invalid' };
  const nome = nomeEspecialValido(nomeRaw);
  if (!nome || sanitizarNomeDeGuilda(nome) !== nome) return { ok: false, reason: 'rejected' };
  if (atual === nome) return { ok: true, already: true, state: stored };
  const state = { ...stored, hexPetRenames: feitas + 1, soulmonMeta: { ...(stored.soulmonMeta ?? {}), petName: nome } };
  return feitas > 0 ? { ok: true, already: false, state, diamonds: HEX_PET_RENAME_DIAMONDS } : { ok: true, already: false, state };
}
