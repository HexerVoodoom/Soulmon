/**
 * O CONVITE DO FIM DE SEMANA (`utils/weekendInvite.ts`): intersticial `weekendInvite` da fila central. Pop-up no centro, duas saídas
 * do MESMO tamanho empilhadas (D-87: "Sim" em cima) ("Agora não" sem culpa); sem X e sem Esc: as saídas SÃO os botões (voltar do Android não decide por ninguém).
 */
import type { Language } from '../utils/i18n';
import { useState } from 'react';
import { WEEKEND_SUGGESTIONS, weekendInviteCopy, weekendMoreCopy } from '../utils/weekendInvite';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { RitualDialog } from './ritual/RitualKit';

export interface WeekendInviteModalProps {
  language: Language;
  /** Título sugerido (chip escolhido), se houver. */
  onAccept: (title?: string) => void;
  /** "Criar outra?" depois de salvar uma tarefa do convite. */
  mode?: 'invite' | 'more';
  onDecline: () => void;
}

const noop = () => {};

export function WeekendInviteModal({ language, onAccept, onDecline, mode = 'invite' }: WeekendInviteModalProps) {
  const isPt = language === 'pt-BR';
  const copy = mode === 'more' ? weekendMoreCopy(isPt) : weekendInviteCopy(isPt);
  const [pick, setPick] = useState<string | undefined>();
  return (
    <RitualDialog label={copy.title} onClose={noop} maxWidth={360} cristal={{ title: copy.title }}>
      <p data-weekend-invite-question="" style={{ ...sm2Text, margin: 0 }}>{copy.question}</p>
      <p style={{ ...sm2Hint, margin: 0 }}>{copy.hint}</p>
      <div data-weekend-chips="" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: '28vh', overflowY: 'auto' }}>
        {WEEKEND_SUGGESTIONS.map(x => {
          const t = isPt ? x.pt : x.en;
          const on = pick === t;
          return <button key={x.en} type="button" aria-pressed={on} onClick={() => setPick(on ? undefined : t)}
            style={{ ...sm2Text, margin: 0, minHeight: 32, padding: '2px 10px', borderRadius: 999, cursor: 'pointer', border: '1px solid var(--sm2-primary-ink)', background: on ? 'var(--sm2-primary-ink)' : 'transparent', color: on ? 'var(--sm2-bg)' : 'var(--sm2-primary-ink)', fontWeight: 600 }}>{t}</button>;
        })}
      </div>
      <div className="sm2-acoes">
        <button type="button" data-weekend-invite="accept" onClick={() => onAccept(pick)} style={sm2Button('primary')}>{copy.yes}</button>
        <button type="button" data-weekend-invite="decline" onClick={onDecline} style={sm2Button('outline')}>{copy.later}</button>
      </div>
    </RitualDialog>
  );
}

export default WeekendInviteModal;
