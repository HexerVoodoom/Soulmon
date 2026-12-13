/**
 * O CONVITE DA LILIA PARA COLHER (`utils/groveColheitaConvite.ts`): intersticial `groveColheita` da fila central. Modal de NPC no padrão da
 * casa (`ModalSheet moldura="dono"` + `npcArt`: busto grande acima, fala na caixa de diálogo). CTA "Colher" e "Agora não" como TEXTO
 * (sem botão ao redor). Fechar pelo ✕/voltar do Android = "Agora não".
 */
import type { Language } from '../utils/i18n';
import { groveColheitaConviteCopy } from '../utils/groveColheitaConvite';
import { LOT_NPC_ART } from '../assets/soulmon/npcs';
import { ModalSheet, sm2Button } from './form/FormKit';
import { NpcSpeech } from './nav/NpcSpeech';

export interface GroveColheitaConviteModalProps {
  language: Language;
  onAccept: () => void;
  onDecline: () => void;
}

export function GroveColheitaConviteModal({ language, onAccept, onDecline }: GroveColheitaConviteModalProps) {
  const copy = groveColheitaConviteCopy(language === 'pt-BR');
  return (
    <ModalSheet open moldura="dono" fundoVazio sobreTelas npcArt={LOT_NPC_ART['hall:grove']} title={copy.title} onClose={onDecline} language={language}
      footer={(
        <div className="sm2-acoes">
          <button type="button" data-grove-colheita="accept" onClick={onAccept} style={sm2Button('primary')}>{copy.yes}</button>
          <button
            type="button" data-grove-colheita="decline" onClick={onDecline}
            style={{ background: 'none', border: 0, padding: '8px 12px', minHeight: 44, font: 'inherit', color: 'var(--sm2-muted, inherit)', textDecoration: 'underline', cursor: 'pointer' }}
          >{copy.later}</button>
        </div>
      )}>
      <div data-grove-colheita-lilia="" style={{ display: 'grid', justifyItems: 'center' }}>
        <NpcSpeech name="Lilia" line={copy.line} />
      </div>
    </ModalSheet>
  );
}

export default GroveColheitaConviteModal;
