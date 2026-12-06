/**
 * O RESUMO DA JORNADA (spec 15.2): ao encerrar a sessão, o que foi achado (itens e essências) e as recompensas.
 * Só mostra o que o servidor já pagou (os recibos somados na sessão); nada é creditado aqui.
 */
import { ModalSheet, sm2Hint, sm2Text } from '../form/FormKit';
import type { Language } from '../../utils/i18n';
import type { JourneyItem } from '../../utils/focusJourney';
import { journeyItemInfo } from '../../utils/journeyItemInfo';
import { ItemIcon } from './FocusBag';
import { tx } from '../../utils/i18n';

export interface FocusSummaryData { taskName?: string; items: readonly JourneyItem[]; cycles: number; key: boolean }

export function FocusSummary({ language, data, onClose }: { language: Language; data: FocusSummaryData; onClose: () => void }) {
  const isPt = language === 'pt-BR';
  const grupos = [
    { id: 'itens', titulo: tx('Itens encontrados', 'Items found'), lista: data.items.filter(i => i.kind !== 'essence') },
    { id: 'essencias', titulo: tx('Essências', 'Essences'), lista: data.items.filter(i => i.kind === 'essence') },
  ].filter(g => g.lista.length > 0);
  const focos = isPt ? `${data.cycles} ${data.cycles === 1 ? 'foco concluído' : 'focos concluídos'}` : `${data.cycles} ${data.cycles === 1 ? 'focus done' : 'focuses done'}`;
  return (
    <ModalSheet open placement="center" titulo="inline" sobreTelas title={tx('Resumo da jornada', 'Journey summary')} onClose={onClose} language={language} maxWidth={328}
      footer={<button type="button" data-focus-summary-close className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-primary" onClick={onClose}>{tx('Fechar', 'Close')}</button>}>
      <div data-focus-summary style={{ display: 'grid', gap: 10 }}>
        {data.taskName && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Tarefa: ', 'Task: ')}{data.taskName}</p>}
        <p data-focus-summary-cycles style={{ ...sm2Text, margin: 0 }}>{focos}</p>
        {grupos.map(g => <section key={g.id} data-focus-summary-group={g.id} style={{ display: 'grid', gap: 6 }}>
          <h4 style={{ ...sm2Text, fontWeight: 600, margin: 0 }}>{g.titulo}</h4>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
            {g.lista.map(it => <li key={`${it.kind}:${it.id}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ItemIcon item={it} isPt={isPt} size={28} />
              <span style={{ ...sm2Text, flex: 1 }}>{journeyItemInfo(it, isPt).name}</span>
              <span className="sm2-num" style={sm2Text}>×{it.qty}</span>
            </li>)}
          </ul>
        </section>)}
        {data.items.length === 0 && <p data-focus-summary-empty style={{ ...sm2Hint, margin: 0 }}>{tx('Dessa vez nada veio nos baús.', 'No chest finds this time.')}</p>}
        {data.key && <p data-focus-summary-key style={{ ...sm2Text, margin: 0 }}>{tx('Recompensa: a chave do Calabouço.', 'Reward: the Dungeon key.')}</p>}
      </div>
    </ModalSheet>
  );
}
