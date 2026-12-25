/** Aviso de save recusado (409 `regression`, Q-01). Fica em módulo porque o ouvinte só existe na tela principal (termos/onboarding retornam antes). */
export const CLOUD_REGRESSION_EVENT = 'soulmon:cloud-regression';

let pendente = false;
export const regressaoPendente = (): boolean => pendente;
export const avisarRegressao = (): void => { pendente = true; window.dispatchEvent(new Event(CLOUD_REGRESSION_EVENT)); };
export const dispensarRegressao = (): void => { pendente = false; };
