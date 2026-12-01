/**
 * Pesquisa da Vesca (01/12/2026): a porta no menu do Centro de Evolução e o modal. O servidor decide 1x por conta e o elemento
 * (`functions/api/_survey.js`); aqui a poção entra no save e só então vai a confirmação (`survey-ack`).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { ElementIcon, elName } from './ElementBaseSlots';
import { useGameState } from '../contexts/GameStateContext';
import { surveyCall, type SurveyReply } from '../utils/entitlements';
import { isDemoMode } from '../utils/demoMode';
import { BASE_ELEMENT_IDS } from '../utils/elementDex';
import { areaNpcVoice } from '../utils/areaNpcVoice';
import { SURVEY_GRANT, SURVEY_TEXT_MAX, applySurveyPotion, surveyAnswers, surveyComplete, surveyQuestions, toggleSurveyPick, type SurveyPicks } from '../utils/vescaSurvey';
import { tx, type Language } from '../utils/i18n';

/** `onAutoClose` = abertura automática (fila do App): sem porta, o modal já nasce aberto. */
export function VescaSurveyDoor({ language, onAutoClose }: { language: Language; onAutoClose?: () => void }) {
  const auto = !!onAutoClose;
  const { gameState, setGameState } = useGameState();
  const demo = isDemoMode(gameState);
  const [status, setStatus] = useState<SurveyReply | null>(null);
  const [open, setOpen] = useState(auto);
  const close = () => { setOpen(false); onAutoClose?.(); };
  const [picks, setPicks] = useState<SurveyPicks>({});
  const [text, setText] = useState('');
  const [element, setElement] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => { setStatus(null); void surveyCall('survey').then(setStatus); }, []);
  useEffect(() => { if (!demo) load(); }, [demo, load]);

  const pending = status?.ok === true && status.done && !status.delivered ? status.element : undefined;
  const inSave = !!gameState.grants?.[SURVEY_GRANT];
  const acked = useRef(false);
  useEffect(() => {
    if (!pending) return;
    if (!inSave) { setGameState(prev => applySurveyPotion(prev, pending)); return; }
    if (acked.current) return;
    acked.current = true; // se falhar, a próxima visita confirma
    void surveyCall('survey-ack', {});
  }, [pending, inSave, setGameState]);

  const done = status?.ok === true && status.done;
  // Só beta (o servidor decide) vê algo; respondida, a porta some. A abertura automática que não tem o que mostrar devolve a vez à fila.
  const eligible = status?.ok === true && status.eligible === true;
  const useless = auto && !!status && (!eligible || (done && !open) || (status.ok === true && status.hasSave === false));
  useEffect(() => { if (useless) onAutoClose?.(); }, [useless, onAutoClose]);
  if (demo || status?.ok !== true || !eligible || (done && !open)) return null;
  if (!done && status.hasSave === false) {
    return auto ? null : <p data-survey="no-save" style={sm2Hint}>{tx('A pesquisa da Vesca pede uma conta com o jogo salvo na nuvem.', "Vesca's survey needs an account with your game saved to the cloud.")}</p>;
  }

  const isPt = language === 'pt-BR';
  const ready = surveyComplete(picks) && !!element;
  const send = async () => {
    if (!ready || sending) return;
    setSending(true);
    setError('');
    const r = await surveyCall('survey-submit', { answers: surveyAnswers(picks, text), element, lang: language });
    setSending(false);
    if (r.ok === true) { setStatus(r); return; }
    setError(r.reason === 'no-save'
      ? tx('Seu jogo ainda não está salvo na nuvem. Tente de novo em instantes.', 'Your game is not saved to the cloud yet. Try again in a moment.')
      : tx('Não consegui enviar. Suas respostas continuam aqui; tente de novo.', 'Could not send. Your answers are still here; try again.'));
  };

  return (
    <>
      {!done && !auto && <button type="button" data-survey="open" style={sm2Button('quiet', false, 'lg')} onClick={() => setOpen(true)}>{tx('Pesquisa da Vesca (ganhe uma poção)', "Vesca's survey (get a potion)")}</button>}
      {open && (
        <ModalSheet open moldura="dono" fundoVazio sobreTelas dismissOnBackdrop={false} title={areaNpcVoice('laboratorio', language).name} onClose={close} language={language}
          footer={(
            <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
              {error && <p role="alert" style={sm2Text}>{error}</p>}
              {done
                ? <button type="button" data-survey-ok style={sm2Button('primary')} onClick={close}>OK</button>
                : <button type="button" data-survey-send disabled={!ready || sending} style={sm2Button('primary', !ready || sending)} onClick={() => void send()}>
                    {sending ? tx('Enviando…', 'Sending…') : tx('Enviar e receber a poção', 'Send and get the potion')}
                  </button>}
            </div>
          )}>
          {done ? (
            <p data-survey="thanks" role="status" className="sm2-nova-corpo" style={{ ...sm2Text, textAlign: 'center' }}>
              {tx('Obrigada! A Poção de {el} é sua.', 'Thank you! The {el} Potion is yours.').replace('{el}', elName(status.element ?? '', isPt))}
            </p>
          ) : (
            <form className="sm2-nova-corpo sm2-survey" onSubmit={e => e.preventDefault()}>
              <p style={sm2Text}>{tx('Responda as perguntas e escolha uma poção de presente. Vale uma vez por conta.', 'Answer the questions and pick a potion as a gift. Once per account.')}</p>
              {surveyQuestions().map((q, n) => {
                const picked = picks[q.id] ?? [];
                return (
                  <fieldset key={q.id} data-survey-q={q.id}>
                    <legend style={sm2Text}>{n + 1}. {q.title}{q.max ? ` ${tx('(até 2)', '(up to 2)')}` : ''}</legend>
                    <div className={q.id === 'nps' ? 'sm2-survey-scale' : 'sm2-survey-options'}>
                      {q.options.map(o => (
                        <label key={o.id} style={sm2Text}>
                          <input type={q.max ? 'checkbox' : 'radio'} name={`survey-${q.id}`} value={o.id} checked={picked.includes(o.id)}
                            disabled={!!q.max && picked.length >= q.max && !picked.includes(o.id) && o.id !== q.solo}
                            onChange={() => setPicks(p => ({ ...p, [q.id]: toggleSurveyPick(q, p[q.id] ?? [], o.id) }))} />
                          <span>{o.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <label className="sm2-survey-text">
                <span style={sm2Text}>7. {tx('Quer contar mais alguma coisa? (opcional)', 'Anything else you want to tell us? (optional)')}</span>
                <textarea value={text} maxLength={SURVEY_TEXT_MAX} rows={4} onChange={e => setText(e.target.value)} aria-describedby="survey-text-hint" />
                <span id="survey-text-hint" style={sm2Hint}>{tx('Não escreva dados pessoais.', 'Do not include personal data.')} {text.length}/{SURVEY_TEXT_MAX}</span>
              </label>
              <fieldset data-survey-q="element">
                <legend style={sm2Text}>{tx('Escolha a sua poção', 'Pick your potion')}</legend>
                <div className="sm2-survey-options">
                  {BASE_ELEMENT_IDS.map(id => (
                    <label key={id} style={sm2Text}>
                      <input type="radio" name="survey-element" value={id} checked={element === id} onChange={() => setElement(id)} />
                      <ElementIcon id={id} size={20} /><span>{elName(id, isPt)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>
          )}
        </ModalSheet>
      )}
    </>
  );
}
