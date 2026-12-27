/**
 * QUESTIONÁRIO DA VESCA, 2ª rodada (27/12/2026) — perguntas, textos e a entrega da poção no save. Os ids são os do servidor
 * (`functions/api/_survey.js`, paridade em `survey.test.js`).
 */
import { tx } from './i18n';
import { potionKey } from './elementPotion';
import { BASE_ELEMENT_IDS } from './elementDex';

export const SURVEY_GRANT = 'pesquisaVesca2_2026_12';
/** A abertura automática já aconteceu (vale uma vez; depois só pela porta na Vesca). */
export const SURVEY_AUTO_GRANT = 'pesquisaVescaAuto2_2026_12';
export const SURVEY_TEXT_MAX = 500;

export interface SurveyQuestion { id: string; title: string; options: { id: string; label: string }[] }

export function surveyQuestions(): SurveyQuestion[] {
  const o = (id: string, label: string) => ({ id, label });
  return [
    { id: 'help', title: tx('O Soulmon está ajudando você a cumprir suas tarefas?', 'Is your Soulmon helping you get your tasks done?'), options: [
      o('a-lot', tx('Muito', 'A lot')), o('a-bit', tx('Um pouco', 'A little', 'survey')), o('barely', tx('Quase nada', 'Barely')), o('hurting', tx('Está atrapalhando', 'It is getting in the way'))] },
    { id: 'extras', title: tx('Você gosta das atividades extras, como arena, masmorra e minijogos?', 'Do you like the extra activities, such as the arena, dungeon and minigames?'), options: [
      o('loving', tx('Adoro', 'Love them')), o('liking', tx('Gosto', 'Like them')), o('so-so', tx('Mais ou menos', 'So-so')), o('disliking', tx('Não gosto', 'Do not like them')),
      o('not-tried', tx('Ainda não experimentei', 'Have not tried them yet'))] },
    { id: 'nps', title: tx('De 0 a 10, quanto você indicaria o Soulmon a um amigo?', 'From 0 to 10, how likely are you to recommend Soulmon to a friend?'),
      options: Array.from({ length: 11 }, (_, i) => o(String(i), String(i))) },
    { id: 'visuals', title: tx('Você gosta dos visuais do Soulmon?', 'Do you like how Soulmon looks?'), options: [
      o('loving', tx('Adoro', 'Love it')), o('liking', tx('Gosto', 'Like it')), o('so-so', tx('Mais ou menos', 'So-so')), o('disliking', tx('Não gosto', 'Do not like it'))] },
  ];
}

export type SurveyPicks = Record<string, string>;

export const surveyComplete = (picks: SurveyPicks): boolean => surveyQuestions().every(q => !!picks[q.id]);

export const surveyAnswers = (picks: SurveyPicks, text: string): Record<string, string> => ({ ...picks, text: text.trim() });

/** Põe a poção do questionário no save, 1x (flag em `grants`). Elemento fora da base = o MESMO objeto. */
export function applySurveyPotion<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, element: string): T {
  if (s.grants?.[SURVEY_GRANT] || !BASE_ELEMENT_IDS.includes(element)) return s;
  const k = potionKey(element);
  return { ...s, grants: { ...(s.grants ?? {}), [SURVEY_GRANT]: true as const }, foodInventory: { ...s.foodInventory, [k]: (s.foodInventory[k] ?? 0) + 1 } };
}
