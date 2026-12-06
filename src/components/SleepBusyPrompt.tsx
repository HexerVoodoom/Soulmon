/** "Seu Soulmon está em atividade": o botão de dormir recusa e oferece agendar o sono para o fim da atividade (S43, `utils/sleepBusy.ts`). */
import { ModalSheet } from './form/FormKit';
import { sleepBusyCopy, type BusyKind } from '../utils/sleepBusy';
import type { Language } from '../utils/i18n';

export interface SleepBusyPromptProps {
  open: boolean;
  language: Language;
  kind: BusyKind;
  onSchedule: () => void;
  onLater: () => void;
}

export function SleepBusyPrompt({ open, language, kind, onSchedule, onLater }: SleepBusyPromptProps) {
  const c = sleepBusyCopy(language === 'pt-BR', kind);
  return (
    <ModalSheet open={open} title={c.title} onClose={onLater} language={language} placement="center" sobreTelas maxWidth={380}
      footer={(
        <div data-sleep-busy-actions style={{ display: 'grid', gap: 8 }}>
          <button type="button" className="sm2-kit-btn sm2-kit-btn-primary" style={{ width: '100%', minHeight: 48 }} data-sleep-busy-schedule onClick={onSchedule}>{c.schedule}</button>
          <button type="button" className="sm2-kit-btn sm2-kit-btn-quiet" style={{ width: '100%', minHeight: 48 }} data-sleep-busy-later onClick={onLater}>{c.later}</button>
        </div>
      )}>
      <p className="sm2-stats-s" style={{ margin: 0 }} data-sleep-busy-question>{c.question}</p>
    </ModalSheet>
  );
}
