import { useEffect, useState } from 'react';
import { ModalSheet, sm2Button, sm2Text } from './form/FormKit';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import { readLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { lerNuvem } from '../utils/cloudSave';
import { restaurarCopia } from '../utils/backupRestore';

import { CLOUD_REGRESSION_EVENT, regressaoPendente, dispensarRegressao } from '../utils/cloudRegression';

/** Avisa que a nuvem tem mais progresso e oferece restaurá-la (mesmo fluxo do "Restaurar backup": guarda o local no anel, troca e recarrega). */
export function CloudRegressionPrompt({ language, reload }: { language: Language; reload?: () => void }) {
  const [open, setOpen] = useState(regressaoPendente);
  const fechar = () => { dispensarRegressao(); setOpen(false); };
  const [working, setWorking] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const abrir = () => setOpen(true);
    window.addEventListener(CLOUD_REGRESSION_EVENT, abrir);
    return () => window.removeEventListener(CLOUD_REGRESSION_EVENT, abrir);
  }, []);

  const restaurar = async () => {
    setWorking(true); setErro(false);
    const leitura = await lerNuvem(readLocal(STORAGE_KEYS.SAVE_ID) ?? '');
    const r = leitura.estado === 'encontrado' ? await restaurarCopia(leitura.state) : 'sem-rede';
    if (r === 'ok') { try { (reload ?? (() => globalThis.location?.reload()))(); } catch { /* sem window */ } return; }
    setWorking(false); setErro(true);
  };

  return (
    <ModalSheet open={open} title={tx('Restaurar progresso?', 'Restore your progress?')} onClose={() => { if (!working) fechar(); }} language={language}>
      <p style={sm2Text}>{tx(
        'Seu save na nuvem tem mais progresso que este aparelho. Restaurar o save da nuvem?',
        'Your cloud save has more progress. Restore it?',
      )}</p>
      {erro && <p role="alert" style={sm2Text}>{tx('Não deu certo. Nada foi alterado.', "Couldn't restore. Nothing was changed.")}</p>}
      <button type="button" disabled={working} onClick={() => { void restaurar(); }} style={{ ...sm2Button('primary', working), width: '100%' }}>
        {working ? tx('Restaurando…', 'Restoring…') : tx('Restaurar', 'Restore')}
      </button>
      <button type="button" disabled={working} onClick={fechar} style={{ ...sm2Button('quiet'), width: '100%' }}>{tx('Agora não', 'Not now')}</button>
    </ModalSheet>
  );
}
