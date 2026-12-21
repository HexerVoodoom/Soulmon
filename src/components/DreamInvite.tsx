/**
 * O AVISO DO SONHO (dono, 20/12/2026): antes da tela cheia, um modal curto diz que o Soulmon está sonhando e mostra o OBJETO que o sonho da noite deixou
 * (arte, ou o emoji do sonho enquanto a arte não chega). "Entrar no sonho" abre a cena (`DreamScene`), onde ele acha o objeto; "Agora não" fecha SEM
 * gastar nada: o item já está creditado e o sonho volta no próximo abrir do app (Esc e o voltar do Android fazem o mesmo). Convite, nunca cobrança.
 */
import { RitualDialog } from './ritual/RitualKit';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { MiniGlass } from './ui/MiniGlass';
import { DREAM_ITEM_ART } from '../utils/dreamItemArt';
import { dreamItemName } from '../utils/dreamItems';
import type { Dream } from '../utils/restWindow';
import { tx, getTxLanguage } from '../utils/i18n';

export interface DreamInviteProps {
  /** O sonho da noite; `null` = ainda sem item, mostra um brilho genérico. */
  dream?: Dream | null;
  onEnter: () => void;
  onLater: () => void;
}

export function DreamInvite({ dream = null, onEnter, onLater }: DreamInviteProps) {
  const title = tx('Seu Soulmon está sonhando', 'Your Soulmon is dreaming');
  const art = dream ? DREAM_ITEM_ART[dream.id] : undefined;
  return (
    <RitualDialog label={title} onClose={onLater} zIndex={210} maxWidth={340} cristal={{ title }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
        <MiniGlass size={96}>
          {art
            ? <img data-dream-invite-art src={art} alt="" width={72} height={72} draggable={false} style={{ display: 'block', imageRendering: 'pixelated' }} />
            : <span aria-hidden="true" data-dream-invite-emoji style={{ fontSize: 'var(--sm2-text-2xl)', lineHeight: 1 }}>{dream?.emoji ?? '✨'}</span>}
        </MiniGlass>
        {dream && <p data-dream-invite-item style={{ ...sm2Text, margin: 0, fontWeight: 700 }}>{dreamItemName(dream, getTxLanguage() === 'pt-BR')}</p>}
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
