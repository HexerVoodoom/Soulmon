import { readJson, readLocal, removeLocal, writeLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';
import { tx } from './i18n';
import type { MailItem } from './mensageiro';

/**
 * AVISO DA COMPRA SEM OK (D-17, pedido do dono 07/12/2026). Os Créditos entram na confirmação do servidor, sem depender do pop-up;
 * se o jogador não tocou em OK (fechou o app, perdeu o pop-up), no próximo boot vira UMA carta local na caixa do correio avisando que
 * os diamantes foram resgatados. Chave = id da compra: uma carta por compra, nenhuma se houve OK. Só aviso (sem anexo, nada a resgatar).
 * shortcut: carta local do aparelho, não do servidor; se o dono quiser a carta em todos os aparelhos, mover para `_mensageiro.js`.
 */
const pendentes = () => readJson<Record<string, number>>(STORAGE_KEYS.COMPRA_SEM_OK, {});
type CartaCompra = { mid: string; at: number; n: number; read?: boolean };
const salvas = () => readJson<CartaCompra[]>(STORAGE_KEYS.CARTAS_LOCAIS, []);
const gravarCartas = (l: CartaCompra[]) => writeLocal(STORAGE_KEYS.CARTAS_LOCAIS, JSON.stringify(l));
export const isCartaLocal = (mid: string) => mid.startsWith('compra:');

/** Servidor confirmou a compra: fica pendente até o OK. */
export function registrarCompra(chave: string, creditos: number): void {
  writeLocal(STORAGE_KEYS.COMPRA_SEM_OK, JSON.stringify({ ...pendentes(), [chave]: creditos }));
}

/** O jogador tocou em OK: sem carta. */
export function compraVista(chave: string): void {
  const p = pendentes();
  delete p[chave];
  writeLocal(STORAGE_KEYS.COMPRA_SEM_OK, JSON.stringify(p));
}

/** Boot: cada compra sem OK vira uma carta (idempotente pelo `mid`). */
export function pendentesViramCartas(agora = Date.now()): void {
  const p = pendentes();
  if (!Object.keys(p).length) return;
  const cartas = salvas();
  for (const [chave, n] of Object.entries(p)) {
    const mid = `compra:${chave}`;
    if (!cartas.some(c => c.mid === mid)) cartas.push({ mid, at: agora, n });
  }
  gravarCartas(cartas);
  writeLocal(STORAGE_KEYS.COMPRA_SEM_OK, '{}');
}

/** As cartas locais no formato da caixa; o texto sai do `tx` na hora (PT/EN e locales extras). Só aviso: sem anexo. */
export const cartasLocais = (): MailItem[] => salvas().map(({ mid, at, n, read }) => {
  const title = tx('Diamantes resgatados', 'Diamonds claimed');
  const body = tx('Sua compra de {n} diamantes foi resgatada automaticamente. Os diamantes já estão na sua conta.', 'Your purchase of {n} diamonds was claimed automatically. The diamonds are already in your account.').replace('{n}', String(n));
  return { mid, at, read, bits: 0, emblems: 0, npc: 'mensageiro', titlePt: title, titleEn: title, bodyPt: body, bodyEn: body };
});

export const marcarCartaLocalLida = (mid: string) => gravarCartas(salvas().map(c => (c.mid === mid ? { ...c, read: true } : c)));
export const apagarCartaLocal = (mid: string) => gravarCartas(salvas().filter(c => c.mid !== mid));

/** D-31: desbloqueio confirmado; o ritual fica pendente até ele abrir (`ritualIniciado`). */
export const ritualPendente = () => writeLocal(STORAGE_KEYS.RITUAL_PENDENTE, '1');
export const ritualIniciado = () => removeLocal(STORAGE_KEYS.RITUAL_PENDENTE);
/** Boot: o app fechou com o pop-up aberto. Quem abre o ritual chama `ritualIniciado` (roda uma vez só). */
export const haRitualPendente = () => readLocal(STORAGE_KEYS.RITUAL_PENDENTE) === '1';
