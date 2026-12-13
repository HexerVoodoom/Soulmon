/**
 * O CONVITE DA LILIA PARA COLHER (`utils/groveColheitaConvite.ts`): intersticial `groveColheita` da fila central. Busto da Lilia + fala
 * curta; "Ir colher" em cima, "Agora não" embaixo (sem X e sem Esc: as saídas SÃO os botões).
 */
import type { Language } from '../utils/i18n';
import { groveColheitaConviteCopy } from '../utils/groveColheitaConvite';
import { LOT_NPC_ART } from '../assets/soulmon/npcs';
import { sm2Button } from './form/FormKit';
import { NpcSpeech } from './nav/NpcSpeech';
import { RitualDialog } from './ritual/RitualKit';

export interface GroveColheitaConviteModalProps {
  language: Language;
  onAccept: () => void;
  onDecline: () => void;
}

const noop = () => {};

export function GroveColheitaConviteModal({ language, onAccept, onDecline }: GroveColheitaConviteModalProps) {
  const copy = groveColheitaConviteCopy(language === 'pt-BR');
  return (
    <RitualDialog label={copy.title} onClose={noop} maxWidth={360} cristal={{ title: copy.title }}>
      <div data-grove-colheita-lilia="" style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <img src={LOT_NPC_ART['hall:grove']} alt="" width={72} height={72} draggable={false} style={{ width: 72, height: 72, objectFit: 'contain' }} />
        <NpcSpeech name="Lilia" line={copy.line} />
      </div>
      <div className="sm2-acoes">
        <button type="button" data-grove-colheita="accept" onClick={onAccept} style={sm2Button('primary')}>{copy.yes}</button>
        <button type="button" data-grove-colheita="decline" onClick={onDecline} style={sm2Button('outline')}>{copy.later}</button>
      </div>
    </RitualDialog>
  );
}

export default GroveColheitaConviteModal;
