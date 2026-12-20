/**
 * O AVISO DO SONHO (dono, 20/12/2026): antes da tela cheia, um modal curto diz que o Soulmon está sonhando. "Entrar no sonho"
 * abre a cena (`DreamScene`), onde ele acha o item; "Agora não" fecha SEM gastar nada: o item já está creditado e o sonho
 * volta no próximo abrir do app (Esc e o voltar do Android fazem o mesmo). Convite, nunca cobrança.
 */
import { RitualDialog } from './ritual/RitualKit';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { tx } from '../utils/i18n';

export interface DreamInviteProps {
  onEnter: () => void;
  onLater: () => void;
}

export function DreamInvite({ onEnter, onLater }: DreamInviteProps) {
  const title = tx('Seu Soulmon está sonhando', 'Your Soulmon is dreaming');
  return (
    <RitualDialog label={title} onClose={onLater} zIndex={210} maxWidth={340} cristal={{ title }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
        <span aria-hidden="true" style={{ fontSize: 56, lineHeight: 1.1 }}>✨</span>
        <p data-dream-invite style={{ ...sm2Text, margin: 0 }}>{tx('Tem algo brilhando no sonho de hoje. Quer entrar para ver?', 'Something is shimmering in today’s dream. Want to step in and see?')}</p>
        <p style={{ ...sm2Hint, margin: 0 }}>{tx('Ele espera por você.', 'It will wait for you.')}</p>
      </div>
      <div className="sm2-acoes">
        <button type="button" data-dream-invite-enter autoFocus onClick={onEnter} style={sm2Button('primary')}>{tx('Entrar no sonho', 'Enter the dream')}</button>
        <button type="button" data-dream-invite-later onClick={onLater} style={sm2Button('outline')}>{tx('Agora não', 'Not now')}</button>
      </div>
    </RitualDialog>
  );
}

export default DreamInvite;
