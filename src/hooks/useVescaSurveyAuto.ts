/**
 * Abertura automática da pesquisa da Vesca (01/12/2026, dono): uma vez por rodada, para toda conta com save na nuvem (o servidor confirma), quando o app já abriu.
 * Quem decide a hora na tela é a fila de apresentação (`vescaSurvey`); a marca de "já abriu" é do App, ao MOSTRAR.
 */
import { useEffect, useState } from 'react';
import { surveyCall } from '../utils/entitlements';

/** `true` = há pesquisa a abrir. Pergunta ao servidor uma vez por abertura, só enquanto `active`. */
export function useVescaSurveyAuto(active: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!active) return;
    let alive = true;
    void surveyCall('survey').then(r => { if (alive) setReady(r.ok === true && r.eligible === true && !r.done && r.hasSave !== false); });
    return () => { alive = false; };
  }, [active]);
  return active && ready;
}
