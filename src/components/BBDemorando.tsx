/** §P5-BB-DEMORA: o bebê exclusivo está demorando. Duas escolhas gentis; fechar = esperar. Regra em `hooks/useBBExclusivo`. */
import { ModalSheet, sm2Button, sm2Text } from './form/FormKit';
import type { Language } from '../utils/i18n';

export function BBDemorando({ language, ocupado, dourado, entregue, onEsperar, onGenerico }: {
  language: Language; ocupado: boolean; dourado: boolean; entregue: boolean; onEsperar: () => void; onGenerico: () => void;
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
          {entregue
            ? (isPt
              ? 'A arte do seu bebê exclusivo se perdeu e não dá para desenhar outra sozinho. O suporte pode liberar uma nova.'
              : 'Your exclusive baby art was lost and it cannot be drawn again on its own. Support can unlock a new one.')
            : isPt
              ? 'O cristal ainda está desenhando o seu bebê exclusivo. Se esperar, seguimos tentando sozinhos.'
              : 'The crystal is still drawing your exclusive baby. If you wait, we keep trying on our own.'}
        </p>
        <p style={{ ...sm2Text, margin: 0 }}>
          {dourado
            ? (isPt
              ? 'Pedimos desculpas pelo transtorno e podemos te oferecer um Golden Glitchtama como compensação (+5% de evolução por 30 dias).'
              : 'We are sorry for the trouble, and we can offer you a Golden Glitchtama to make up for it (+5% evolution for 30 days).') + ' '
            : ''}
          {isPt
            ? 'Se preferir, um bebê genérico choca agora e fica com você no lugar do exclusivo.'
            : 'If you like, a generic baby hatches now and stays with you instead of the exclusive one.'}
        </p>
      </div>
    </ModalSheet>
  );
}
