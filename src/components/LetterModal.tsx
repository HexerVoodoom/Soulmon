import { BotaoEspecial } from './ui/BotaoEspecial';
import { CtaTextButton } from './ui/CtaButton';
import { AreaSheet } from './nav/AreaSheet';
import { CartaTutorialWidget } from './CartaTutorialWidget';
import { NPC_LILIA_ART, NPC_MENSAGEIRO_ART } from '../assets/soulmon/npcs';
import { requestGoToBuilding } from '../utils/blockedAction';
import npcHexsmith from '../assets/soulmon/npcs/npc-forja-hexsmith.png';
import { CARTA_ART } from '../assets/soulmon/icones-ui/carta';
import pergaminhoArt from '../assets/soulmon/icones-ui/interacao/recompensa-pergaminho.png';
import { hasPendingReward, isFriendInvite, isGuildInvite, isGuildWar, mailBody, mailTitle, rewardText, type MailItem } from '../utils/mensageiro';
import type { Language } from '../utils/i18n';
import '../styles/lazy/LetterModal.css';
import { tx } from '../utils/i18n';

const CARTA_NPC_ART = { mensageiro: NPC_MENSAGEIRO_ART, hexsmith: npcHexsmith, lilia: NPC_LILIA_ART } as const;

/**
 * A CARTA ABERTA: modal próprio no MESMO molde dos modais de NPC (`AreaSheet`: Papus grande por fora, ✕, Esc, voltar do Android,
 * foco preso e devolvido), com a moldura postal (`moldura="correio"`) e o miolo em papel/envelope/selo (`.sm2-carta`). Só apresenta: resgate, convite e apagar são de quem chama.
 * Rodapé fixo: a ação principal na placa dourada, a outra em texto embaixo.
 */
export function LetterModal({ letter: m, language, busy, onClose, onClaim, onDelete, onAnswerInvite, onJoinGuild, onDeclineGuild, onWatchWar }: {
  letter: MailItem;
  language: Language;
  busy: boolean;
  onClose: () => void;
  onClaim: () => void;
  onDelete: () => void;
  onAnswerInvite?: (decline: boolean) => void;
  onJoinGuild?: () => void;
  onDeclineGuild: () => void;
  onWatchWar?: () => void;
}) {
  const isPt = language === 'pt-BR';
  const titulo = mailTitle(m, isPt);
  const premio = rewardText(m, isPt);
  const amigo = isFriendInvite(m) && !!onAnswerInvite;
  const cla = isGuildInvite(m) && !!onJoinGuild;

  const principal = (attr: string, rotulo: string, onClick: () => void) => (
    <BotaoEspecial {...{ [attr]: true }} disabled={busy} onClick={onClick}>{rotulo}</BotaoEspecial>
  );
  const outra = (attr: string, rotulo: string, onClick: () => void) => (
    <CtaTextButton {...{ [attr]: true }} surface="escuro" width="full" disabled={busy} onClick={onClick}>{rotulo}</CtaTextButton>
  );

  return (
    // Um degrau acima da caixa (110) e abaixo do `ModalSheet` (120) da confirmação de apagar.
    <div data-letter-modal style={{ position: 'fixed', inset: 0, zIndex: 111 }}>
      <AreaSheet
        moldura="correio"
        open
        title={tx('Carta', 'Letter')}
        closeLabel={tx('Fechar carta', 'Close letter')}
        onClose={onClose}
        language={language}
        npcArt={NPC_MENSAGEIRO_ART}
        npcVoice={{ name: 'Papus', line: tx('Entregue em mãos. Pode abrir.', 'Hand delivered. Go ahead, open it.') }}
        footer={(
          <div data-correio-acoes>
            {amigo && (
              <div data-mail-invite data-correio-acoes>
                {principal('data-mail-invite-accept', tx('Aceitar', 'Accept'), () => onAnswerInvite!(false))}
                {outra('data-mail-invite-decline', tx('Recusar', 'Decline'), () => onAnswerInvite!(true))}
              </div>
            )}
            {cla && (
              <div data-mail-guild-invite data-correio-acoes>
                {principal('data-mail-guild-join', tx('Entrar no clã', 'Join clan'), onJoinGuild!)}
                {outra('data-mail-guild-decline', tx('Recusar', 'Decline'), onDeclineGuild)}
              </div>
            )}
            {isGuildWar(m) && onWatchWar && principal('data-mail-war-watch', tx('Assistir batalha', 'Watch Battle'), onWatchWar)}
            {m.kind === 'guild-grove' && principal('data-mail-grove-go', tx('Ir ao Grove', 'Go to the Grove'), () => { onClose(); requestGoToBuilding('hall.grove'); })}
            {hasPendingReward(m) && principal('data-mail-claim', tx('Resgatar', 'Claim'), onClaim)}
            {/* §389: enquanto o convite mostra "Recusar", o "Deletar" some (recusar já tira a carta da caixa). */}
            {!amigo && !cla && outra('data-mail-delete', tx('Deletar', 'Delete'), onDelete)}
          </div>
        )}
      >
        <article data-letter-paper className="sm2-carta" aria-labelledby="sm2-carta-titulo">
          <div className="sm2-carta__aba" aria-hidden="true" />
          <span data-letter-seal className="sm2-carta__lacre" aria-hidden="true">
            {CARTA_ART && <img src={CARTA_ART} alt="" width={40} height={40} draggable={false} />}
          </span>
          <h3 id="sm2-carta-titulo" className="sm2-carta__titulo">{titulo}</h3>
          <p className="sm2-carta__corpo">{mailBody(m, isPt)}</p>
          {m.npc && CARTA_NPC_ART[m.npc] && (
            <img data-mail-npc={m.npc} src={CARTA_NPC_ART[m.npc]} alt="" aria-hidden="true" width={96} height={96} draggable={false}
              style={{ width: 96, height: 96, objectFit: 'contain', imageRendering: 'pixelated', alignSelf: 'flex-end' }} />
          )}
          {m.kind === 'global' && m.tutorial === 'widget' && <CartaTutorialWidget isPt={isPt} />}
          {premio && (
            <div className="sm2-carta__premio">
              <img src={pergaminhoArt} alt="" aria-hidden="true" width={48} height={48} draggable={false} />
              <p data-mail-reward>
                {m.claimedAt ? tx('Resgatado: ', 'Claimed: ') : tx('Na bolsa: ', 'In the bag: ')}<strong>{premio}</strong>
              </p>
            </div>
          )}
        </article>
      </AreaSheet>
    </div>
  );
}
