import type { ReactNode } from 'react';
import { sm2Button } from './form/FormKit';
import { AreaSheet } from './nav/AreaSheet';
import { CartaTutorialWidget } from './CartaTutorialWidget';
import { NPC_MENSAGEIRO_ART } from '../assets/soulmon/npcs';
import npcHexsmith from '../assets/soulmon/npcs/npc-forja-hexsmith.png';
import { CARTA_ART } from '../assets/soulmon/icones-ui/carta';
import pergaminhoArt from '../assets/soulmon/icones-ui/interacao/recompensa-pergaminho.png';
import { hasPendingReward, isFriendInvite, isGuildInvite, isGuildWar, mailBody, mailTitle, rewardText, type MailItem } from '../utils/mensageiro';
import type { Language } from '../utils/i18n';

const CARTA_NPC_ART = { mensageiro: NPC_MENSAGEIRO_ART, hexsmith: npcHexsmith } as const;

/**
 * A CARTA ABERTA: modal próprio no MESMO molde dos modais de NPC (`AreaSheet`: Papus grande por fora, ✕, Esc, voltar do Android,
 * foco preso e devolvido), com o miolo em papel/envelope/selo (`.sm2-carta`). Só apresenta: resgate, convite e apagar são de quem chama.
 * Os botões moram no rodapé fixo da folha (tinta do tema, não a do papel).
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

  const botao = (attr: string, variante: 'primary' | 'outline', rotulo: string, onClick: () => void, extra?: { color: string }): ReactNode => (
    <button type="button" {...{ [attr]: true }} disabled={busy} onClick={onClick}
      style={{ ...sm2Button(variante, busy, 'sm', { wide: true }), flex: 1, ...extra }}>{rotulo}</button>
  );

  return (
    // Um degrau acima da caixa (110) e abaixo do `ModalSheet` (120) da confirmação de apagar.
    <div data-letter-modal style={{ position: 'fixed', inset: 0, zIndex: 111 }}>
      <AreaSheet
        fundoVazio
        open
        title={isPt ? 'Carta' : 'Letter'}
        closeLabel={isPt ? 'Fechar carta' : 'Close letter'}
        onClose={onClose}
        language={language}
        npcArt={NPC_MENSAGEIRO_ART}
        npcVoice={{ name: 'Papus', line: isPt ? 'Entregue em mãos. Pode abrir.' : 'Hand delivered. Go ahead, open it.' }}
        footer={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {amigo && (
              <div data-mail-invite style={{ display: 'flex', gap: 8 }}>
                {botao('data-mail-invite-accept', 'primary', isPt ? 'Aceitar' : 'Accept', () => onAnswerInvite!(false))}
                {botao('data-mail-invite-decline', 'outline', isPt ? 'Recusar' : 'Decline', () => onAnswerInvite!(true))}
              </div>
            )}
            {cla && (
              <div data-mail-guild-invite style={{ display: 'flex', gap: 8 }}>
                {botao('data-mail-guild-join', 'primary', isPt ? 'Entrar no clã' : 'Join clan', onJoinGuild!)}
                {botao('data-mail-guild-decline', 'outline', isPt ? 'Recusar' : 'Decline', onDeclineGuild)}
              </div>
            )}
            {isGuildWar(m) && onWatchWar && (
              <div style={{ display: 'flex' }}>{botao('data-mail-war-watch', 'primary', isPt ? 'Assistir batalha' : 'Watch Battle', onWatchWar)}</div>
            )}
            {/* §389: enquanto o convite mostra "Recusar", o "Deletar" some (recusar já tira a carta da caixa). */}
            <div style={{ display: 'flex', gap: 8 }}>
              {!amigo && !cla && botao('data-mail-delete', 'outline', isPt ? 'Deletar' : 'Delete', onDelete, { color: 'var(--sm2-danger-ink)' })}
              {hasPendingReward(m) && botao('data-mail-claim', 'primary', isPt ? 'Resgatar' : 'Claim', onClaim)}
            </div>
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
                {m.claimedAt ? (isPt ? 'Resgatado: ' : 'Claimed: ') : (isPt ? 'Na bolsa: ' : 'In the bag: ')}<strong>{premio}</strong>
              </p>
            </div>
          )}
        </article>
      </AreaSheet>
    </div>
  );
}
