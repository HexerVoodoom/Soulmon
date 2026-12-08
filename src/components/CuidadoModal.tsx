import { useState } from 'react';
import { NpcSequence } from './NpcSequence';
import { sm2Button, sm2Hint } from './form/FormKit';
import { crisisLineText, idiomaSeguranca } from '../utils/chatSafety';
import { CUIDADO_KINDS, cuidadoNao, cuidadoNome, cuidadoOrgulho, cuidadoPergunta, cuidadoSim, type CuidadoKind } from '../utils/cuidado';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/**
 * 🫂 O modal de cuidado (D-101): o Soulmon do jogador no lugar do NPC, só com as falas ditadas pelo DONO.
 * `modo='pergunta'`: Sim → escolha das Special → `onCriar`; Não → fala de apoio (com "Não perguntar por 7 dias" se `checkboxMudo`).
 * `modo='orgulho'`: a fala de quando uma Special é concluída.
 */
export function CuidadoModal({ modo, nick, petName, petArt, language, checkboxMudo, onCriar, onNao, onClose }: {
  modo: 'pergunta' | 'orgulho';
  nick?: string;
  petName: string;
  petArt: string;
  language: Language;
  checkboxMudo: boolean;
  onCriar: (kinds: CuidadoKind[]) => void;
  onNao: (mudo: boolean) => void;
  onClose: () => void;
}) {
  const [passo, setPasso] = useState<'pergunta' | 'escolha' | 'nao' | 'orgulho'>(modo);
  const [escolha, setEscolha] = useState<CuidadoKind[]>([]);
  const [mudo, setMudo] = useState(false);
  const linha = (text: string) => [{ speaker: petName, art: petArt, text }];
  const ok = (fn: () => void) => <button type="button" data-cuidado-ok onClick={fn} style={{ ...sm2Button('primary'), width: '100%' }}>OK</button>;

  if (passo === 'pergunta') return (
    <NpcSequence key="p" lines={linha(cuidadoPergunta(nick))} language={language} closeOnTap={false} smallArt={false} onFinish={onClose}
      action={<>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" data-cuidado-sim onClick={() => setPasso('escolha')} style={{ ...sm2Button('primary'), flex: 1 }}>{tx('Sim', 'Yes')}</button>
          <button type="button" data-cuidado-nao onClick={() => setPasso('nao')} style={{ ...sm2Button('outline'), flex: 1 }}>{tx('Não', 'No')}</button>
        </div>
        <p data-cuidado-crise style={{ ...sm2Hint, margin: '8px 0 0', fontSize: 12 }}>{crisisLineText(idiomaSeguranca(language))}</p>
      </>} />
  );
  if (passo === 'escolha') return (
    <NpcSequence key="e" lines={linha(cuidadoSim())} language={language} closeOnTap={false} onFinish={onClose}
      action={<>
        <div role="group" aria-label={cuidadoSim()} style={{ display: 'grid', gap: 6 }}>
          {CUIDADO_KINDS.map(k => (
            <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, cursor: 'pointer' }}>
              <input type="checkbox" data-cuidado-kind={k} checked={escolha.includes(k)}
                onChange={e => setEscolha(l => (e.target.checked ? [...l, k] : l.filter(x => x !== k)))} />
              {cuidadoNome(k)}
            </label>
          ))}
        </div>
        <button type="button" data-cuidado-confirmar disabled={escolha.length === 0} onClick={() => onCriar(escolha)}
          style={{ ...sm2Button('primary', escolha.length === 0), width: '100%', marginTop: 8 }}>{tx('Confirmar', 'Confirm')}</button>
      </>} />
  );
  if (passo === 'nao') return (
    <NpcSequence key="n" lines={linha(cuidadoNao())} language={language} closeOnTap={false} onFinish={() => onNao(mudo)}
      action={<>
        {checkboxMudo && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, cursor: 'pointer' }}>
            <input type="checkbox" data-cuidado-mudo checked={mudo} onChange={e => setMudo(e.target.checked)} />
            {tx('Não perguntar por 7 dias', "Don't ask for 7 days")}
          </label>
        )}
        {ok(() => onNao(mudo))}
        <p data-cuidado-crise style={{ ...sm2Hint, margin: '8px 0 0', fontSize: 12 }}>{crisisLineText(idiomaSeguranca(language))}</p>
      </>} />
  );
  return <NpcSequence key="o" lines={linha(cuidadoOrgulho())} language={language} closeOnTap={false} onFinish={onClose} action={ok(onClose)} />;
}
