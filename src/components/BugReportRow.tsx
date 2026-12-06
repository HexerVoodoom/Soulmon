import { lazy, Suspense, useState } from 'react';
import { ActionRow } from './form/FormKit';
import type { FeedbackStatus } from './FeedbackModal';
import { sendFeedback, type FeedbackType } from '../utils/feedbackClient';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

// O modal só existe depois do primeiro toque: fica fora do chunk de Configurações.
const FeedbackModal = lazy(() => import('./FeedbackModal').then(m => ({ default: m.FeedbackModal })));

/** O besouro em CONTORNO (Material `bug_report`; SVG inline: fora do subset da fonte). */
const besouro = (
  <svg width={24} height={24} viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" data-bug-outline style={{ flex: 'none' }}>
    <path d="M480-120q-65 0-120.5-32T272-240H160v-80h84q-3-20-3.5-40t-.5-40h-80v-80h80q0-20 .5-40t3.5-40h-84v-80h112q14-23 31.5-43t40.5-35l-64-66 56-56 86 86q28-9 57-9t57 9l88-86 56 56-66 66q23 15 41.5 34.5T688-640h112v80h-84q3 20 3.5 40t.5 40h80v80h-80q0 20-.5 40t-3.5 40h84v80H688q-32 56-87.5 88T480-120Zm0-80q66 0 113-47t47-113v-160q0-66-47-113t-113-47q-66 0-113 47t-47 113v160q0 66 47 113t113 47Zm-80-120h160v-80H400v80Zm0-160h160v-80H400v80Zm80 40Z" />
  </svg>
);

/**
 * REPORTAR BUG, em Configurações › Ajuda (dono, 29/11/2026: o besouro saiu da Home e veio para cá). Abre o `FeedbackModal`
 * com "Bug" marcado e envia por `/api/feedback`, sem abrir o app de e-mail. O rascunho mora aqui: falha de envio mantém o texto.
 */
export function BugReportRow({ language }: { language: Language }) {
  const isPt = language === 'pt-BR';
  const [open, setOpen] = useState(false);
  const [jaAbriu, setJaAbriu] = useState(false);
  const [type, setType] = useState<FeedbackType>('bug');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FeedbackStatus>('idle');

  const close = () => {
    setOpen(false);
    if (status === 'sent') { setMessage(''); setType('bug'); setStatus('idle'); }
  };
  const send = async () => {
    if (status === 'sending' || !message.trim()) return;
    setStatus('sending');
    const r = await sendFeedback(type, message, language);
    if (r.ok) setStatus('sent');
    else setStatus(r.reason === 'rate' ? 'error-rate' : r.reason === 'network' ? 'error-network' : 'error-server');
  };

  return (
    <>
      <ActionRow
        icon={besouro}
        label={tx('Reportar bug', 'Report a bug')}
        hint={tx('Escreva o que aconteceu e envie por aqui, sem dados da sua conta.', 'Write what happened and send it from here, with no account data.')}
        onClick={() => { setJaAbriu(true); setOpen(true); }}
        opensDialog="bug-report"
      />
      {jaAbriu && (
        <Suspense fallback={null}>
          <FeedbackModal
            open={open}
            onClose={close}
            language={language}
            type={type}
            onType={setType}
            message={message}
            onMessage={m => { setMessage(m); if (status !== 'sending') setStatus('idle'); }}
            status={status}
            onSend={send}
          />
        </Suspense>
      )}
    </>
  );
}
