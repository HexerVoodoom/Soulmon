import { useEffect, useId, useState } from 'react';
import { ModalSheet, sm2Button, sm2Hint } from './form/FormKit';
import { tx, type Language } from '../utils/i18n';

type Esc = 0 | 1 | 2;

/**
 * "Foi um dia atípico?" (SPEC-v5 §4.2, §5 e §8): pop-up CENTRAL, Sim e Não com o mesmo peso, depois a escala de 3 níveis
 * (`radiogroup`) e a frase do dono. [Agora não] / Esc / voltar adiam sem gastar uso. O efeito (proteção e pontos) é da virada
 * (`dailyReset.ts`), lido da lista `diaAtipico`; aqui só se responde. `onAnswer` devolve se a proteção do mês foi poupada.
 */
export function DiaAtipicoModal({ language, onAnswer, onClose }: {
  language: Language;
  onAnswer: (sim: boolean, esc: Esc) => { poupou: boolean };
  onClose: () => void;
}) {
  const [sim, setSim] = useState<boolean | null>(null);
  const [esc, setEsc] = useState<Esc | null>(null);
  const [resposta, setResposta] = useState<{ esc: Esc; poupou: boolean } | null>(null);
  const id = useId();
  useEffect(() => { document.getElementById(`${id}-t`)?.focus(); }, [id, sim, resposta]);

  const escala: [Esc, string][] = [
    [0, tx('Nada satisfeito', 'Not satisfied')],
    [1, tx('Mais ou menos satisfeito', 'Somewhat satisfied')],
    [2, tx('Muito satisfeito', 'Very satisfied')],
  ];
  const responder = () => { if (sim !== null && esc !== null) setResposta({ esc, ...onAnswer(sim, esc) }); };

  const titulo = resposta ? null : sim === null
    ? tx('Foi um dia atípico?', 'Was today an unusual day?')
    : tx('Como você se sente com o dia de hoje?', 'How do you feel about today?');
  const frase = !resposta ? null
    : resposta.esc === 2
      ? tx('Tudo bem, imprevistos acontecem. Parece que seu dia foi bom apesar disso, então seu soulmon passará ileso.', "That's okay, surprises happen. It seems your day went well anyway, so your soulmon will be unharmed.")
      : tx('Isso acontece, não se preocupe. Amanhã é um novo dia.', "It happens, don't worry. Tomorrow is a new day.");

  const footer = resposta
    ? <button type="button" data-atipico-ok onClick={onClose} style={sm2Button('primary')}>OK</button>
    : sim === null
      ? <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" data-atipico-sim onClick={() => setSim(true)} style={{ ...sm2Button('outline'), flex: 1, minHeight: 44 }}>{tx('Sim', 'Yes')}</button>
            <button type="button" data-atipico-nao onClick={() => setSim(false)} style={{ ...sm2Button('outline'), flex: 1, minHeight: 44 }}>{tx('Não', 'No')}</button>
          </div>
          <button type="button" data-atipico-agora-nao onClick={onClose} style={sm2Button('outline')}>{tx('Agora não', 'Not now')}</button>
        </div>
      : <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
          <button type="button" data-atipico-responder aria-disabled={esc === null} onClick={responder} style={sm2Button('primary', esc === null)}>{tx('Responder', 'Answer')}</button>
          <button type="button" data-atipico-agora-nao onClick={onClose} style={sm2Button('outline')}>{tx('Agora não', 'Not now')}</button>
        </div>;

  return (
    <ModalSheet open placement="center" titulo="inline" fundoVazio dismissOnBackdrop={false} maxWidth={420} onClose={onClose} language={language}
      title={titulo ?? tx('Dia atípico', 'Unusual day')} footer={footer}>
      <div className="sm2-nova-corpo">
        {(resposta || sim === null) && <p id={`${id}-t`} tabIndex={-1} style={{ margin: 0 }}>
          {frase ?? tx('Às vezes a rotina não cabe no dia. Tudo bem.', "Sometimes the routine just doesn't fit the day. That's okay.")}
        </p>}
        {resposta?.poupou && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Como você tem tido um bom progresso, sua proteção não vai ser gasta hoje.', "Since you've been making good progress, your protection won't be spent today.")}</p>}
        {!resposta && sim !== null && (
          <div id={`${id}-t`} tabIndex={-1} role="radiogroup" aria-label={titulo ?? undefined} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {escala.map(([v, rotulo]) => (
              <button key={v} type="button" role="radio" aria-checked={esc === v} data-atipico-esc={v} onClick={() => setEsc(v)}
                style={{ ...sm2Button(esc === v ? 'primary' : 'outline'), minHeight: 44 }}>{esc === v ? '● ' : '○ '}{rotulo}</button>
            ))}
          </div>
        )}
      </div>
    </ModalSheet>
  );
}
