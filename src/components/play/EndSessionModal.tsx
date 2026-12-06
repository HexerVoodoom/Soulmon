import { ModalSheet } from '../form/FormKit';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/** Acima da Jornada e da sala de descanso (z 210): sem isso o Sim/Não abria ATRÁS e a tela parecia travada (bug do dono, 02/12/2026). */
export const JOURNEY_MODAL_Z = 260;

/**
 * Aviso Sim/Não "Deseja encerrar a sessão?" (15.3, dono, opção A): aparece ao tocar em Encerrar (jornada) ou Concluir a missão (descanso).
 * Sim encerra; Não, o ✕ e o Esc mantêm a sessão como está. Tocar na tarefa da jornada pergunta antes se ela foi concluída (`pergunta="tarefa"`);
 * respondendo sim ela é registrada na hora e só então vem a pergunta de encerrar.
 */
export function EndSessionModal({ language, onYes, onNo, pergunta = 'encerrar' }: { language: Language; onYes: () => void; onNo: () => void; /** `tarefa` = a 1ª pergunta do fluxo 15.3 ("Você concluiu essa tarefa?"). */ pergunta?: 'encerrar' | 'tarefa' }) {
  const isPt = language === 'pt-BR';
  const tarefa = pergunta === 'tarefa';
  const titulo = tarefa ? tx('Você concluiu essa tarefa?', 'Did you finish this task?') : tx('Deseja encerrar a sessão?', 'Do you want to end the session?');
  return (
    <ModalSheet open placement="center" titulo="inline" sobreTelas zIndex={JOURNEY_MODAL_Z} title={titulo} onClose={onNo} language={language} maxWidth={328}
      footer={(
        <div className="sm2-encerrar-acoes">
          <button type="button" data-end-session-no className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-outline" onClick={onNo}>{tx('Não', 'No')}</button>
          <button type="button" data-end-session-yes className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-primary" onClick={onYes}>{tx('Sim', 'Yes')}</button>
        </div>
      )}>
      {tarefa
        ? <p data-task-done-ask className="sm2-encerrar-texto">{tx('Respondendo sim, ela é marcada como feita.', 'Saying yes marks it as done.')}</p>
        : <p data-end-session className="sm2-encerrar-texto">{tx('O que o Soulmon achou pelo caminho já é seu.', 'What your Soulmon found on the way is yours.')}</p>}
    </ModalSheet>
  );
}
