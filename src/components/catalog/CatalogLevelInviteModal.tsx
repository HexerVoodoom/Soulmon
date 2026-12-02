import { useEffect, useState, type ReactNode } from 'react';
import { ModalSheet, Field, sm2Button, sm2Hint, sm2Label, sm2Text } from '../form/FormKit';
import { catalogLevelDownCopy } from '../../utils/catalogLevel';
import { OBS_MAX, limiteDeItens, type AtributoNivel, type ContagemAtributos } from '../../utils/habitoNivel';
import { ListaDeItens } from '../NivelItens';
import type { CatalogItem } from '../../types/activityCatalog';

/**
 * O convite de nível de um hábito (F4 do catálogo + dono, 02/12/2026). No padrão dos modais do app: `ModalSheet` com a moldura do dono
 * (`moldura="dono" fundoVazio`), corpo em `.sm2-nova-corpo` e os botões no RODAPÉ em coluna (gap 8; principal em cima), como `BBDemorando`.
 * SUBIR tem dois passos NO MESMO pop-up (não fecha): 1) o convite; 2) o plano. Hábito do catálogo: o texto do próximo nível já está pronto
 * (`levels[n].target`). Hábito criado pela pessoa: uma LISTA de 3 itens (um por linha, com descrição curta e caixa de seleção) com limite:
 * UM item para o LV2, até DOIS para o LV3 (item já aumentado volta com o "x2" dourado), mais observação opcional. "Agora não" adia
 * (o App grava `nivelAdiadoAte`). DESCER (A6): nunca mostra "descer" nem "Nível 1", e os dois botões têm o mesmo peso.
 */
export interface EscolhaNivel { atributos?: AtributoNivel[]; obs?: string }

interface CatalogLevelInviteModalProps {
  isOpen: boolean;
  direction: 'up' | 'down';
  itemName: string;
  /** O item do catálogo, quando o hábito veio dele (traz o texto de cada nível). */
  item?: CatalogItem;
  /** O nível de hoje (1–3). */
  nivelAtual?: 1 | 2 | 3;
  /** Quantas vezes cada item já foi aumentado (o "x2" da lista). */
  anteriores?: ContagemAtributos;
  language?: 'pt-BR' | 'en-US';
  onAccept: (escolha?: EscolhaNivel) => void;
  onDecline: () => void;
  /** Hábito criado pela pessoa: depois de confirmar, abre a edição do hábito. */
  onEditar?: () => void;
}

const Rodape = ({ children }: { children: ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>{children}</div>;

export function CatalogLevelInviteModal({
  isOpen, direction, itemName, item, nivelAtual = 1, anteriores = {}, language = 'en-US', onAccept, onDecline, onEditar,
}: CatalogLevelInviteModalProps) {
  const isPt = language === 'pt-BR';
  const [passo, setPasso] = useState<'convite' | 'plano'>('convite');
  const [marcados, setMarcados] = useState<AtributoNivel[]>([]);
  const [obs, setObs] = useState('');
  useEffect(() => { if (isOpen) { setPasso('convite'); setObs(''); setMarcados([]); } }, [isOpen, itemName]);
  if (!isOpen) return null;
  const folha = { open: true, moldura: 'dono' as const, fundoVazio: true, onClose: onDecline, language, maxWidth: 420, dismissOnBackdrop: false };

  if (direction === 'down') {
    const copy = catalogLevelDownCopy(language);
    return (
      <ModalSheet {...folha} title={copy.title}
        footer={<Rodape>
          <button type="button" onClick={() => onAccept()} style={sm2Button('outline')}>{copy.confirmLabel}</button>
          <button type="button" onClick={onDecline} style={sm2Button('outline')}>{copy.declineLabel}</button>
        </Rodape>}>
        <div className="sm2-nova-corpo">
          <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
          <p style={{ ...sm2Hint, margin: 0 }}>{copy.body}</p>
        </div>
      </ModalSheet>
    );
  }

  const proximo = Math.min(3, nivelAtual + 1) as 2 | 3;
  const comNiveis = item && item.levels.length > 1 ? item : undefined;
  const lvAtual = comNiveis?.levels[nivelAtual - 1];
  const lvProximo = comNiveis?.levels[proximo - 1];
  const t = (x: { pt: string; en: string } | undefined) => (x ? (isPt ? x.pt : x.en) : '');
  const agoraNao = <button type="button" data-nivel-agora-nao onClick={onDecline} style={sm2Button('outline')}>{isPt ? 'Agora não' : 'Not now'}</button>;

  if (passo === 'convite') {
    return (
      <ModalSheet {...folha} title={isPt ? 'Pronto para o próximo passo?' : 'Ready for the next step?'}
        footer={<Rodape>
          <button type="button" data-nivel-sim onClick={() => setPasso('plano')} style={sm2Button('primary')}>{isPt ? 'Sim' : 'Yes'}</button>
          {agoraNao}
        </Rodape>}>
        <div className="sm2-nova-corpo">
          <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
          <p style={{ ...sm2Hint, margin: 0 }}>
            {isPt ? 'Sua constância está ótima. Quer dar mais um passo?' : 'Your consistency has been great. Want to take one more step?'}
          </p>
        </div>
      </ModalSheet>
    );
  }

  const escolha: EscolhaNivel = lvProximo ? {} : { atributos: marcados, obs };
  const falta = !lvProximo && marcados.length === 0; // hábito criado: marcar ao menos 1
  const limite = limiteDeItens(proximo);
  return (
    <ModalSheet {...folha} title={`LV${proximo}`}
      footer={<Rodape>
        <button type="button" data-nivel-confirmar disabled={falta} onClick={() => onAccept(escolha)} style={sm2Button('primary', falta)}>
          {isPt ? `Subir para LV${proximo}` : `Go to LV${proximo}`}
        </button>
        {!lvProximo && onEditar && (
          <button type="button" data-nivel-editar disabled={falta} onClick={() => { onAccept(escolha); onEditar(); }} style={sm2Button('outline', falta)}>
            {isPt ? 'Subir e ajustar o hábito' : 'Go up and adjust the habit'}
          </button>
        )}
        {agoraNao}
      </Rodape>}>
      <div className="sm2-nova-corpo">
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
        {lvProximo ? (
          <>
            {lvAtual && <p style={{ ...sm2Hint, margin: 0 }}>{isPt ? 'Hoje: ' : 'Today: '}{t(lvAtual.target)}</p>}
            <p data-nivel-plano style={{ ...sm2Text, margin: 0 }}>{isPt ? 'Próximo passo: ' : 'Next step: '}<b>{t(lvProximo.target)}</b></p>
          </>
        ) : (
          <>
            <p data-nivel-limite style={{ ...sm2Hint, margin: 0 }}>
              {limite === 1 ? (isPt ? 'Escolha 1' : 'Pick 1') : (isPt ? 'Escolha até 2' : 'Pick up to 2')}
            </p>
            <ListaDeItens nivel={proximo} marcados={marcados} anteriores={anteriores} isPt={isPt} onChange={setMarcados} />
            <label style={sm2Label} htmlFor="sm-nivel-obs">{isPt ? 'Observação (opcional)' : 'Note (optional)'}</label>
            <Field id="sm-nivel-obs" type="text" autoComplete="off" maxLength={OBS_MAX} value={obs} onChange={e => setObs(e.target.value)}
              placeholder={isPt ? 'Ex.: 15 min em vez de 10' : 'E.g. 15 min instead of 10'} />
          </>
        )}
      </div>
    </ModalSheet>
  );
}
