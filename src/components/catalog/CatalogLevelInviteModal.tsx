import { useEffect, useId, useState, type ReactNode } from 'react';
import { ModalSheet, Field, sm2Button, sm2Hint, sm2Label, sm2Text } from '../form/FormKit';
import { catalogLevelDownCopy } from '../../utils/catalogLevel';
import { OBS_MAX, limiteDeItens, type AtributoNivel, type ContagemAtributos } from '../../utils/habitoNivel';
import { ListaDeItens } from '../NivelItens';
import type { CatalogItem } from '../../types/activityCatalog';
import { tx } from '../../utils/i18n';

/**
 * O convite de nível de um hábito (F4 do catálogo + dono, 02/12/2026; SPEC-v4/v5 de `docs/design/habitos/`, PR2). Pop-up CENTRAL (`placement="center"`,
 * título inline, sem moldura "dono", sem fechar no fundo), botões no RODAPÉ em coluna (principal em cima).
 * SUBIR — hábito do CATÁLOGO: UM toque (Wireframe B1): título, nome, "Hoje LVn …" e "Novo LVm …", [Subir para LVm] / [Agora não].
 * Hábito CRIADO pela pessoa (B2): passo 1 = o mesmo convite sem alvo; passo 2 = "Escolha {n} coisa(s) para manter" (lista de 3 com limite
 * 1 no LV2 e até 2 no LV3, x2 dourado) + observação opcional; o primário fica `aria-disabled` até marcar, com o motivo ligado por `aria-describedby`.
 * ✕/Esc = "Agora não" em qualquer passo (adia; o App grava `nivelAdiadoAte`). O convite nunca mostra valor de recompensa (igual em todo nível).
 * Foco inicial no TÍTULO (Enter acidental não aceita); a cada passo o corpo remonta (`key`) e o foco volta ao título.
 * DESCER (A6, textos `leve.*` da COPY-v2): nunca mostra "descer", "Nível 1", nem número de dias; os dois botões têm o mesmo peso.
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
}

const Rodape = ({ children }: { children: ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>{children}</div>;

/** Foco no título do pop-up (`tabIndex=-1`): a cada abertura e a cada passo. Roda DEPOIS do foco inicial do diálogo (efeito do pai vem depois do filho). */
function useFocoNoTitulo(chave: string, ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    const h = document.querySelector<HTMLElement>('[data-popup-titulo]');
    if (!h) return;
    h.tabIndex = -1;
    h.focus();
  }, [chave, ativo]);
}

export function CatalogLevelInviteModal({
  isOpen, direction, itemName, item, nivelAtual = 1, anteriores = {}, language = 'en-US', onAccept, onDecline,
}: CatalogLevelInviteModalProps) {
  const isPt = language === 'pt-BR';
  const [passo, setPasso] = useState<'convite' | 'plano'>('convite');
  const [marcados, setMarcados] = useState<AtributoNivel[]>([]);
  const [obs, setObs] = useState('');
  const motivoId = useId();
  useEffect(() => { if (isOpen) { setPasso('convite'); setObs(''); setMarcados([]); } }, [isOpen, itemName]);
  useFocoNoTitulo(`${direction}-${passo}`, isOpen);
  if (!isOpen) return null;
  const folha = { open: true, placement: 'center' as const, titulo: 'inline' as const, fundoVazio: true, onClose: onDecline, language, maxWidth: 420, dismissOnBackdrop: false };

  if (direction === 'down') {
    const copy = catalogLevelDownCopy(language);
    return (
      <ModalSheet {...folha} title={copy.title}
        footer={<Rodape>
          <button type="button" data-nivel-leve-aceitar onClick={() => onAccept()} style={sm2Button('outline')}>{copy.confirmLabel}</button>
          <button type="button" data-nivel-leve-manter onClick={onDecline} style={sm2Button('outline')}>{copy.declineLabel}</button>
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
  const agoraNao = <button type="button" data-nivel-agora-nao onClick={onDecline} style={sm2Button('outline')}>{tx('Agora não', 'Not now')}</button>;
  const subirPara = isPt ? `Subir para LV${proximo}` : `Move up to LV${proximo}`;
  const lvTag = (n: number) => <span aria-label={isPt ? `Nível ${n}` : `Level ${n}`} style={{ fontWeight: 700 }}>LV{n}</span>;

  if (passo === 'convite') {
    // Catálogo: o 1 toque aceita direto; criado pela pessoa: segue para escolher o que manter.
    const aoSubir = lvProximo ? () => onAccept({}) : () => setPasso('plano');
    return (
      <ModalSheet {...folha} title={tx('Pronto para o próximo passo?', 'Ready for the next step?')}
        footer={<Rodape>
          <button type="button" data-nivel-sim onClick={aoSubir} style={sm2Button('primary')}>{subirPara}</button>
          {agoraNao}
        </Rodape>}>
        <div className="sm2-nova-corpo" key="convite">
          <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
          <p style={{ ...sm2Hint, margin: 0 }}>
            {tx('Você tem vindo com constância. Quer um passo a mais?', 'You have been showing up. Want one more step?')}
          </p>
          {lvProximo && (
            <>
              {lvAtual && <p data-nivel-hoje style={{ ...sm2Hint, margin: 0 }}>{tx('Hoje', 'Today')} {lvTag(nivelAtual)} {t(lvAtual.target)}</p>}
              <p data-nivel-plano style={{ ...sm2Text, margin: 0 }}>{tx('Novo', 'New')} {lvTag(proximo)} <b>{t(lvProximo.target)}</b></p>
            </>
          )}
        </div>
      </ModalSheet>
    );
  }

  const limite = limiteDeItens(proximo);
  const falta = marcados.length === 0; // hábito criado: marcar ao menos 1
  const escolha: EscolhaNivel = { atributos: marcados, obs };
  const instrucao = isPt ? `Escolha ${limite} coisa${limite > 1 ? 's' : ''} para manter` : `Pick ${limite} thing${limite > 1 ? 's' : ''} to keep`;
  return (
    <ModalSheet {...folha} title={`LV${proximo}`}
      footer={<Rodape>
        <button type="button" data-nivel-confirmar aria-disabled={falta || undefined} aria-describedby={falta ? motivoId : undefined}
          onClick={() => { if (falta) { document.getElementById(motivoId)?.focus(); return; } onAccept(escolha); }} style={sm2Button('primary', falta)}>
          {subirPara}
        </button>
        {agoraNao}
      </Rodape>}>
      <div className="sm2-nova-corpo" key="plano">
        <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }}>{itemName}</p>
        <p id={motivoId} tabIndex={-1} data-nivel-limite style={{ ...sm2Hint, margin: 0 }}>{instrucao}</p>
        <ListaDeItens nivel={proximo} marcados={marcados} anteriores={anteriores} isPt={isPt} onChange={setMarcados} />
        <label style={sm2Label} htmlFor="sm-nivel-obs">{tx('Observação (opcional)', 'Note (optional)')}</label>
        <Field id="sm-nivel-obs" type="text" autoComplete="off" maxLength={OBS_MAX} value={obs} onChange={e => setObs(e.target.value)}
          placeholder={tx('Ex.: 15 min em vez de 10', 'E.g. 15 min instead of 10')} />
      </div>
    </ModalSheet>
  );
}
