import { useEffect, useState } from 'react';
import { ModalSheet, Chip, Field, sm2Button, sm2Hint, sm2Label, sm2Text } from '../form/FormKit';
import { catalogLevelDownCopy } from '../../utils/catalogLevel';
import { ATRIBUTOS_NIVEL, OBS_MAX, dicaAtributo, rotuloAtributo, type AtributoNivel } from '../../utils/habitoNivel';
import type { CatalogItem } from '../../types/activityCatalog';

/**
 * O convite de nível de um hábito (F4 do catálogo + dono, 02/12/2026). Usa o `ModalSheet` padrão do app (antes era um `RitualDialog` solto).
 * SUBIR tem dois passos NO MESMO pop-up (não fecha): 1) o convite; 2) o plano — o hábito e como avançar. Hábito do catálogo: o texto do
 * próximo nível já está pronto (`levels[n].target`). Hábito criado pela pessoa: orientação geral + escolher o que aumentar (intensidade,
 * frequência ou duração; pode repetir em níveis seguintes) + observação opcional. "Agora não" adia (o App grava `nivelAdiadoAte`).
 * DESCER (A6): nunca mostra "descer" nem "Nível 1", e os dois botões têm o mesmo peso.
 */
export interface EscolhaNivel { atributo?: AtributoNivel; obs?: string }

interface CatalogLevelInviteModalProps {
  isOpen: boolean;
  direction: 'up' | 'down';
  itemName: string;
  /** O item do catálogo, quando o hábito veio dele (traz o texto de cada nível). */
  item?: CatalogItem;
  /** O nível de hoje (1–3). */
  nivelAtual?: 1 | 2 | 3;
  language?: 'pt-BR' | 'en-US';
  onAccept: (escolha?: EscolhaNivel) => void;
  onDecline: () => void;
  /** Hábito criado pela pessoa: depois de confirmar, abre a edição do hábito. */
  onEditar?: () => void;
}

export function CatalogLevelInviteModal({
  isOpen, direction, itemName, item, nivelAtual = 1, language = 'en-US', onAccept, onDecline, onEditar,
}: CatalogLevelInviteModalProps) {
  const isPt = language === 'pt-BR';
  const [passo, setPasso] = useState<'convite' | 'plano'>('convite');
  const [atributo, setAtributo] = useState<AtributoNivel>('intensidade');
  const [obs, setObs] = useState('');
  useEffect(() => { if (isOpen) { setPasso('convite'); setObs(''); setAtributo('intensidade'); } }, [isOpen, itemName]);
  if (!isOpen) return null;

  if (direction === 'down') {
    const copy = catalogLevelDownCopy(language);
    return (
      <ModalSheet open title={copy.title} onClose={onDecline} language={language} placement="center" maxWidth={360} dismissOnBackdrop={false}>
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
        <p style={{ ...sm2Hint, margin: 0 }}>{copy.body}</p>
        <button type="button" onClick={() => onAccept()} style={{ ...sm2Button('outline'), width: '100%' }}>{copy.confirmLabel}</button>
        <button type="button" onClick={onDecline} style={{ ...sm2Button('outline'), width: '100%' }}>{copy.declineLabel}</button>
      </ModalSheet>
    );
  }

  const proximo = Math.min(3, nivelAtual + 1) as 1 | 2 | 3;
  const comNiveis = item && item.levels.length > 1 ? item : undefined;
  const lvAtual = comNiveis?.levels[nivelAtual - 1];
  const lvProximo = comNiveis?.levels[proximo - 1];
  const t = (x: { pt: string; en: string } | undefined) => (x ? (isPt ? x.pt : x.en) : '');

  if (passo === 'convite') {
    const title = isPt ? 'Pronto para o próximo passo?' : 'Ready for the next step?';
    return (
      <ModalSheet open title={title} onClose={onDecline} language={language} placement="center" maxWidth={360} dismissOnBackdrop={false}>
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
        <p style={{ ...sm2Hint, margin: 0 }}>
          {isPt ? 'Sua constância está ótima. Quer dar mais um passo?' : 'Your consistency has been great. Want to take one more step?'}
        </p>
        <button type="button" data-nivel-sim onClick={() => setPasso('plano')} style={{ ...sm2Button('primary'), width: '100%' }}>{isPt ? 'Sim' : 'Yes'}</button>
        <button type="button" data-nivel-agora-nao onClick={onDecline} style={{ ...sm2Button('outline'), width: '100%' }}>{isPt ? 'Agora não' : 'Not now'}</button>
      </ModalSheet>
    );
  }

  const title = isPt ? `Nível ${proximo}` : `Level ${proximo}`;
  const escolha: EscolhaNivel = lvProximo ? {} : { atributo, obs };
  return (
    <ModalSheet open title={title} onClose={onDecline} language={language} placement="center" maxWidth={360} dismissOnBackdrop={false}>
      <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
      {lvProximo ? (
        <>
          {lvAtual && <p style={{ ...sm2Hint, margin: 0 }}>{isPt ? 'Hoje: ' : 'Today: '}{t(lvAtual.target)}</p>}
          <p data-nivel-plano style={{ ...sm2Text, margin: 0 }}>{isPt ? 'Próximo passo: ' : 'Next step: '}<b>{t(lvProximo.target)}</b></p>
        </>
      ) : (
        <>
          <p style={{ ...sm2Hint, margin: 0 }}>
            {isPt ? 'Um passo de cada vez: escolha UMA coisa para aumentar um pouco. Você pode repetir a mesma nos próximos níveis.' : 'One step at a time: pick ONE thing to raise a little. You can pick the same one again at later levels.'}
          </p>
          <div role="group" aria-label={isPt ? 'O que aumentar' : 'What to raise'} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ATRIBUTOS_NIVEL.map(a => (
              <Chip key={a} selected={atributo === a} onToggle={() => setAtributo(a)}>{rotuloAtributo(a, isPt)}</Chip>
            ))}
          </div>
          <p data-nivel-dica style={{ ...sm2Hint, margin: 0 }}>{dicaAtributo(atributo, isPt)}</p>
          <label style={sm2Label} htmlFor="sm-nivel-obs">{isPt ? 'Observação (opcional)' : 'Note (optional)'}</label>
          <Field id="sm-nivel-obs" type="text" autoComplete="off" maxLength={OBS_MAX} value={obs} onChange={e => setObs(e.target.value)}
            placeholder={isPt ? 'Ex.: 15 min em vez de 10' : 'E.g. 15 min instead of 10'} />
        </>
      )}
      <button type="button" data-nivel-confirmar onClick={() => onAccept(escolha)} style={{ ...sm2Button('primary'), width: '100%' }}>
        {isPt ? `Subir para o nível ${proximo}` : `Go to level ${proximo}`}
      </button>
      {!lvProximo && onEditar && (
        <button type="button" data-nivel-editar onClick={() => { onAccept(escolha); onEditar(); }} style={{ ...sm2Button('outline'), width: '100%' }}>
          {isPt ? 'Subir e ajustar o hábito' : 'Go up and adjust the habit'}
        </button>
      )}
      <button type="button" data-nivel-agora-nao onClick={onDecline} style={{ ...sm2Button('outline'), width: '100%' }}>{isPt ? 'Agora não' : 'Not now'}</button>
    </ModalSheet>
  );
}
