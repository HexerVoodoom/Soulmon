/** §P5-BB-DEMORA: o bebê exclusivo está demorando. Duas escolhas gentis; fechar = esperar. Regra em `hooks/useBBExclusivo`. */
import { ModalSheet, sm2Button, sm2Text } from './form/FormKit';
import type { Language } from '../utils/i18n';

export function BBDemorando({ language, ocupado, onEsperar, onGenerico }: {
  language: Language; ocupado: boolean; onEsperar: () => void; onGenerico: () => void;
}) {
  const isPt = language === 'pt-BR';
  return (
    <ModalSheet open moldura="dono" fundoVazio onClose={onEsperar} language={language} maxWidth={420} dismissOnBackdrop={false}
      title={isPt ? 'Está demorando' : 'This is taking a while'}
      footer={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
          <button type="button" onClick={onEsperar} style={sm2Button('primary')}>
            {isPt ? 'Vou esperar' : 'I will wait'}
          </button>
          <button type="button" onClick={onGenerico} disabled={ocupado} aria-busy={ocupado} style={sm2Button('outline')}>
            {isPt ? 'Pegar um bebê genérico' : 'Take a generic baby'}
          </button>
        </div>
      }
    >
      <div className="sm2-nova-corpo">
        <p style={{ ...sm2Text, margin: 0 }}>
          {isPt
            ? 'O cristal ainda está desenhando o seu bebê exclusivo. Se esperar, seguimos tentando sozinhos.'
            : 'The crystal is still drawing your exclusive baby. If you wait, we keep trying on our own.'}
        </p>
        <p style={{ ...sm2Text, margin: 0 }}>
          {isPt
            ? 'Se preferir, um bebê genérico choca agora e fica com você no lugar do exclusivo. Depois de uma tentativa de desenho, vem junto um Golden Glitchtama (+5% de evolução por 30 dias, uma vez por conta).'
            : 'Or a generic baby hatches now and stays with you instead of the exclusive one. After a drawing attempt, it comes with a Golden Glitchtama (+5% evolution for 30 days, once per account).'}
        </p>
      </div>
    </ModalSheet>
  );
}
