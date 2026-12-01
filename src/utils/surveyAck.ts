/**
 * Pesquisa da Vesca: o `survey-ack` só sai depois que um save com a poção SUBIU à nuvem (o `GameStateContext` chama
 * `confirmarSurveyAck` no sucesso do POST, como em `giftsCredited`). A marca persiste: ack que falha sai no próximo save.
 */
import { writeLocal, removeLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export const marcarSurveyAckPendente = (): void => { writeLocal(STORAGE_KEYS.SURVEY_ACK_PENDENTE, '1', { silent: true }); };

export async function confirmarSurveyAck(): Promise<void> {
  const { surveyCall } = await import('./entitlements');
  if ((await surveyCall('survey-ack', {})).ok === true) removeLocal(STORAGE_KEYS.SURVEY_ACK_PENDENTE, { silent: true });
}
