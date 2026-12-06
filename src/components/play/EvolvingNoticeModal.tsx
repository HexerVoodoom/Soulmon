import { ModalSheet } from '../form/FormKit';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/**
 * Aviso de espera da evolução (dono, item 16): abre quando o toque em Evoluir põe o Soulmon no cristal e a forma nova
 * ainda está sendo desenhada. Só informa; fechar não muda nada.
 */
export function EvolvingNoticeModal({ language, onClose }: { language: Language; onClose: () => void }) {
  const isPt = language === 'pt-BR';
  return (
    <ModalSheet open placement="center" titulo="inline" sobreTelas title={tx('Evoluindo', 'Evolving')} onClose={onClose} language={language} maxWidth={328}
      footer={(
        <div className="sm2-encerrar-acoes">
          <button type="button" data-evolving-ok className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-primary" onClick={onClose}>OK</button>
        </div>
      )}>
      <p data-evolving-notice className="sm2-encerrar-texto">
        {tx('O processo de evolução pode levar até 5 minutos. Fique à vontade para voltar daqui um pouco!', 'Evolving can take up to 5 minutes. Feel free to come back in a little while!')}
      </p>
    </ModalSheet>
  );
}
