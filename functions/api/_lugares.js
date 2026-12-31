// OS LUGARES DE ALÉM DOS PORTÕES (§ALEM-DOS-PORTOES): quando cada um abre, igual para todos. O app lê isto em `/api/config`
// (campo `lugares`), então mudar uma data é um deploy do servidor, sem APK. `null` = fechado, sem data.
// Espelho embutido (offline): `src/utils/lugares.ts` (paridade em `lugares.parity.test.js`). Instantes = 00:00 de Brasília.
export const LUGARES_ABERTURA = {
  'mar-suspenso': '2027-01-01T03:00:00Z',
  'campina-de-vidro': '2027-01-15T03:00:00Z',
  'floresta-que-anda': null,
  'ceu-lento': null,
};

/** Fim da entrega das cartas dos lugares (a VISITA não acaba nunca; só o anúncio para). */
const CARTAS_ATE = Date.UTC(2027, 2, 1, 3, 0);

/** Janela da carta do lugar, presa à data de abertura: sem data, a carta fica pronta e desligada. */
export function janelaDaCarta(id) {
  const abre = LUGARES_ABERTURA[id];
  return { ativa: abre !== null, desde: abre ? Date.parse(abre) : CARTAS_ATE, ate: CARTAS_ATE };
}
