/**
 * QUESTIONÁRIO DA VESCA (01/12/2026) — perguntas, textos e a entrega da poção no save. Os ids são os do servidor
 * (`functions/api/_survey.js`, paridade em `survey.test.js`).
 */
import { tx } from './i18n';
import { potionKey } from './elementPotion';
import { BASE_ELEMENT_IDS } from './elementDex';

export const SURVEY_GRANT = 'pesquisaVesca_2026_12';
/** A abertura automática já aconteceu (vale uma vez; depois só pela porta na Vesca). */
export const SURVEY_AUTO_GRANT = 'pesquisaVescaAuto_2026_12';
export const SURVEY_TEXT_MAX = 500;

export interface SurveyQuestion { id: string; title: string; options: { id: string; label: string }[]; max?: number; solo?: string }

export function surveyQuestions(): SurveyQuestion[] {
  const o = (id: string, label: string) => ({ id, label });
  return [
    { id: 'help', title: tx('O Soulmon está ajudando você a cumprir suas tarefas?', 'Is your Soulmon helping you get your tasks done?'), options: [
      o('a-lot', tx('Muito', 'A lot')), o('a-bit', tx('Um pouco', 'A little', 'survey')), o('barely', tx('Quase nada', 'Barely')), o('hurting', tx('Está atrapalhando', 'It is getting in the way'))] },
    { id: 'liking', title: tx('Quanto você está gostando do app?', 'How much are you enjoying the app?'), options: [
      o('loving', tx('Adorando', 'Loving it')), o('liking', tx('Gostando', 'Liking it')), o('so-so', tx('Mais ou menos', 'So-so')), o('disliking', tx('Não estou gostando', 'Not enjoying it'))] },
    { id: 'favorites', max: 2, title: tx('De quais atividades você mais gosta?', 'Which activities do you like most?'), options: [
      o('tasks', tx('Tarefas e hábitos', 'Tasks and habits')), o('focus', tx('Foco', 'Focus', 'survey')), o('arena', tx('Arena e Torneio', 'Arena and Tournament')),
      o('dungeon', tx('Masmorra e Rift', 'Dungeon and Rift')), o('minigames', tx('Minijogos', 'Minigames')), o('care', tx('Cuidar do Soulmon', 'Caring for your Soulmon')),
      o('collect', tx('Evoluir e colecionar', 'Evolving and collecting'))] },
    { id: 'loss', title: tx('Se o Soulmon deixasse de existir, como você se sentiria?', 'If Soulmon stopped existing, how would you feel?'), options: [
      o('very', tx('Muito desapontado', 'Very disappointed')), o('a-bit', tx('Um pouco', 'Somewhat', 'survey')), o('indifferent', tx('Tanto faz', 'I would not mind'))] },
    { id: 'nps', title: tx('De 0 a 10, quanto você indicaria o Soulmon a um amigo?', 'From 0 to 10, how likely are you to recommend Soulmon to a friend?'),
      options: Array.from({ length: 11 }, (_, i) => o(String(i), String(i))) },
    { id: 'blockers', max: 2, solo: 'nothing', title: tx('O que mais atrapalha?', 'What gets in the way most?'), options: [
      o('nothing', tx('Nada', 'Nothing', 'survey')), o('confusing', tx('Confuso', 'Confusing')), o('bugs', tx('Bugs', 'Bugs', 'survey')), o('slow', tx('Lento', 'Slow', 'survey')),
      o('little-to-do', tx('Falta o que fazer', 'Not enough to do')), o('demanding', tx('Cobra demais', 'Too demanding')), o('price', tx('Preço', 'Price', 'survey'))] },
  ];
}

export type SurveyPicks = Record<string, string[]>;

/** Alterna uma opção respeitando o máximo e a opção exclusiva. */
export function toggleSurveyPick(q: SurveyQuestion, picked: readonly string[], id: string): string[] {
  if (!q.max) return [id];
  if (picked.includes(id)) return picked.filter(p => p !== id);
  if (id === q.solo) return [id];
  const rest = picked.filter(p => p !== q.solo);
  return rest.length >= q.max ? rest : [...rest, id];
}

export const surveyComplete = (picks: SurveyPicks): boolean => surveyQuestions().every(q => (picks[q.id]?.length ?? 0) > 0);

/** O corpo que o servidor aceita: escolha única vira string; múltipla, lista. */
export function surveyAnswers(picks: SurveyPicks, text: string): Record<string, unknown> {
  return { ...Object.fromEntries(surveyQuestions().map(q => [q.id, q.max ? picks[q.id] : picks[q.id]?.[0]])), text: text.trim() };
}

/** Põe a poção do questionário no save, 1x (flag em `grants`). Elemento fora da base = o MESMO objeto. */
export function applySurveyPotion<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, element: string): T {
  if (s.grants?.[SURVEY_GRANT] || !BASE_ELEMENT_IDS.includes(element)) return s;
  const k = potionKey(element);
  return { ...s, grants: { ...(s.grants ?? {}), [SURVEY_GRANT]: true as const }, foodInventory: { ...s.foodInventory, [k]: (s.foodInventory[k] ?? 0) + 1 } };
}
