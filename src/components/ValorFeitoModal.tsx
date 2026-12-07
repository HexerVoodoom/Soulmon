import { useEffect, useId, useState } from 'react';
import { ModalSheet, Field, sm2Button, sm2Hint, sm2Label } from './form/FormKit';
import { VALOR_MAX } from '../utils/habitRhythm';
import type { MetaNivel } from '../types/activityCatalog';
import { tx, type Language } from '../utils/i18n';

/**
 * "Quanto você fez?" (SPEC-v5 §3b, PR3b): abre pelo "Ajustar" do toast do check. Pop-up CENTRAL, campo numérico já na meta, -/+ e
 * [Salvar]; [Manter a meta] fecha sem mudar. O valor só alimenta a oferta de voltar de nível: nunca pontos nem cobrança.
 */
export function ValorFeitoModal({ valor, meta: m, language, onSave, onClose }: {
  language: Language; valor: number; meta: MetaNivel;
  onSave: (v: number) => void; onClose: () => void;
}) {
  const meta = m.valor;
  const unidade = m.tipo === 'passos' ? tx('passos', 'steps') : m.tipo === 'min' ? 'min' : m.unidade ? (language === 'pt-BR' ? m.unidade.pt : m.unidade.en) : '';
  // Passos sem leitura: o check gravou a própria meta (o contador não leu nada).
  const semLeitura = m.tipo === 'passos' && valor === m.valor;
  const [texto, setTexto] = useState(String(valor));
  const id = useId();
  useEffect(() => { document.getElementById(`${id}-v`)?.focus(); }, [id]);
  const n = /^\d+$/.test(texto.trim()) ? Math.min(VALOR_MAX, Number(texto.trim())) : null;
  const alto = n !== null && n > meta * 5;
  const passo = (d: number) => setTexto(String(Math.max(0, Math.min(VALOR_MAX, (n ?? 0) + d))));
  const salvar = () => { if (n !== null) onSave(n); };
  const passoDe = m.tipo === 'passos' ? 500 : 1;
  return (
    <ModalSheet open placement="center" titulo="inline" fundoVazio dismissOnBackdrop={false} maxWidth={420} onClose={onClose} language={language}
      title={tx('Quanto você fez?', 'How much did you do?')}
      footer={<div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
        <button type="button" data-valor-salvar aria-disabled={n === null} aria-describedby={n === null ? `${id}-m` : undefined}
          onClick={salvar} style={sm2Button('primary', n === null)}>{tx('Salvar', 'Save')}</button>
        <button type="button" data-valor-manter onClick={onClose} style={sm2Button('outline')}>{tx('Manter a meta', 'Keep the goal')}</button>
      </div>}>
      <div className="sm2-nova-corpo">
        {semLeitura && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Sem leitura de passos agora. Digite o que fez.', 'No step reading right now. Enter what you did.')}</p>}
        <label htmlFor={`${id}-v`} style={sm2Label}>{tx('Quanto você fez?', 'How much did you do?')}{unidade ? ` (${unidade})` : ''}</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" aria-label={tx('diminuir', 'decrease')} onClick={() => passo(-passoDe)} style={{ ...sm2Button('outline'), minWidth: 44, minHeight: 44 }}>−</button>
          <Field id={`${id}-v`} inputMode="numeric" autoComplete="off" value={texto} onChange={e => setTexto(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') salvar(); }} style={{ flex: 1, textAlign: 'center' }} />
          <button type="button" aria-label={tx('aumentar', 'increase')} onClick={() => passo(passoDe)} style={{ ...sm2Button('outline'), minWidth: 44, minHeight: 44 }}>+</button>
        </div>
        {n === null && <p id={`${id}-m`} role="alert" style={{ ...sm2Hint, margin: 0 }}>{tx('Digite um número.', 'Enter a number.')}</p>}
        {alto && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Esse número parece alto. Confira.', 'That number looks high. Please check.')}</p>}
        <p style={{ ...sm2Hint, margin: 0 }}>{tx('Pode ser menos ou mais que a meta. O dia conta do mesmo jeito.', 'It can be less or more than the goal. The day counts either way.')}</p>
      </div>
    </ModalSheet>
  );
}
