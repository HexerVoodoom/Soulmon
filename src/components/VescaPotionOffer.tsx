import { useState } from 'react';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { ElementIcon as Icon, elName } from './ElementBaseSlots';
import { potionArt } from '../utils/potionArt';
import { limiarDaPocao } from '../utils/elementPotion';
import { FLASK_GIFT, FLASK_KEY, FLASK_PRICE } from '../utils/potionCosts';
import { ITEM_ART } from '../utils/itemArt';
import { lotNpcArt } from '../assets/soulmon/npcs';
import { PocaoCriada } from './PocaoCriada';
import { FlaskBuyButton } from './FlaskBuyButton';
import { areaNpcVoice } from '../utils/areaNpcVoice';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/**
 * Oferta da Vesca (08/11/2026, dono): quando a essência de um elemento BASE chega a `POTION_COSTS.baseOwn`, a cientista pergunta se o
 * jogador quer fazer a poção agora. Recusar é de graça e a poção segue disponível no Laboratório. Quem decide QUANDO abrir é o App
 * (`essenceThresholdCrossings`); aqui só a pergunta. Custo e regra: `utils/elementPotion.ts`.
 */
export interface VescaPotionOfferProps {
  language: Language;
  elementId: string | null;
  /** Todos os elementos na fila agora (16/11/2026): 2+ = UM pop-up em lista, sem spam. Ausente = só `elementId`. */
  elementIds?: readonly string[];
  /** `false` ou texto = não deu para fazer: a tela de "criada" não aparece e o motivo (texto) vai DENTRO do modal (D-46: o toast ficava atrás). */
  onMake: (elementId: string) => boolean | string | void;
  /** Frascos de Alma no inventário (02/12/2026, dono): mostrados no modal; com 0, destaque e a compra. Ausente = não mostra. */
  flasks?: number;
  onBuyFlask?: () => Promise<unknown>;
  onDismiss: () => void;
}

export function VescaPotionOffer({ language, elementId, elementIds, onMake, flasks, onBuyFlask, onDismiss }: VescaPotionOfferProps) {
  const isPt = language === 'pt-BR';
  const [made, setMade] = useState<string | null>(null);
  const [feitas, setFeitas] = useState<readonly string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const fazer = (id: string) => { const r = onMake(id); if (r === false || typeof r === 'string') setErro(typeof r === 'string' ? r : tx('Não deu para fazer a poção agora.', 'Could not brew the potion now.')); else { setErro(null); setMade(id); } };
  if (!elementId) return null;
  const lista = (elementIds && elementIds.length > 1 ? elementIds : [elementId]).filter(i => !feitas.includes(i));
  if (!made && elementIds && elementIds.length > 1 && lista.length === 0) { onDismiss(); return null; }
  const vesca = areaNpcVoice('laboratorio', language).name;
  const el = elName(elementId, isPt);
  const close = () => { setMade(null); onDismiss(); };
  const fecharFeita = () => { const id = made; setMade(null); if (id) setFeitas(f => [...f, id]); if (lista.length <= 1 || !(elementIds && elementIds.length > 1)) onDismiss(); };
  const limiar = limiarDaPocao(elementId) ?? 100;
  // 12/11/2026: depois de fazer, o modalzinho com OK dá lugar à tela cheia "Poção de X criada" (sem caixa; véu, luz, ícone, texto e OK).
  if (made) return <PocaoCriada language={language} elementId={made} onClose={fecharFeita} />;
  const grupo = !!elementIds && elementIds.length > 1;
  return (
    <ModalSheet open moldura="dono" fundoVazio sobreTelas npcArt={lotNpcArt('laboratorio', 'evolucao')} title={vesca} onClose={close} language={language}
      footer={(
        // D-46 (dono, 08/12/2026): empilhados e centrados, CTA em cima (regra D-87, `.sm2-acoes`).
        <div className="sm2-acoes">
          {!grupo && <button type="button" data-vesca-make style={sm2Button('primary')} onClick={() => fazer(elementId)}>
            {tx('Fazer a poção', 'Make the potion')}
          </button>}
          <button type="button" data-vesca-later style={sm2Button('quiet')} onClick={close}>{tx('Depois', 'Later')}</button>
        </div>
      )}>
      <div data-vesca-offer className="sm2-nova-corpo" style={{ display: 'grid', gap: 10, justifyItems: 'center', textAlign: 'center' }}>
        {grupo && (
          <>
            <p style={sm2Text}>{tx('Você já juntou essências para estas poções. Quer fazer alguma agora?', 'You have gathered enough essence for these potions. Shall I brew any now?')}</p>
            <ul data-vesca-lista style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, width: '100%' }}>
              {lista.map(id => (
                <li key={id} data-vesca-item={id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}>
                  <Icon id={id} size={24} /><span style={{ ...sm2Text, flex: 1, textAlign: 'left' }}>{elName(id, isPt)}</span>
                  <button type="button" data-vesca-make={id} style={sm2Button('primary')} onClick={() => fazer(id)}>{tx('Fazer a poção', 'Make the potion')}</button>
                </li>
              ))}
            </ul>
          </>
        )}
        {!grupo && (potionArt(elementId) ? <img src={potionArt(elementId)} alt="" aria-hidden="true" width={64} height={64} draggable={false} data-vesca-potion-art /> : <Icon id={elementId} size={32} />)}
        {!grupo && <p style={sm2Text}>{isPt ? `Você já juntou ${limiar} essências de ${el}. Quer que eu faça a poção agora?` : `You have gathered ${limiar} ${el} essences. Shall I brew the potion now?`}</p>}
        {!grupo && <p style={sm2Hint}>{isPt ? `Gasta ${limiar} essências e 1 Frasco de Alma (Laboratório > Criar poção). Se preferir, faça depois.` : `Costs ${limiar} essences and 1 Soul Flask (Laboratory > Create potion). You can also do it later.`}</p>}
        {erro && <p role="alert" data-vesca-erro style={{ ...sm2Text, color: 'var(--sm2-danger-ink)', fontWeight: 600, margin: 0 }}>{erro}</p>}
        {flasks !== undefined && (
          <div data-vesca-flasks={flasks} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap', ...sm2Text, ...(flasks === 0 ? { color: 'var(--sm2-danger-ink)', fontWeight: 600 } : null) }}>
            <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={28} height={28} draggable={false} />
            <span>{tx('Frascos de Alma', 'Soul Flasks')}: <span className="sm2-num" data-vesca-flask-count>{flasks}</span></span>
            {flasks === 0 && onBuyFlask && <FlaskBuyButton language={language} onBuy={onBuyFlask} />}
          </div>
        )}
      </div>
    </ModalSheet>
  );
}

export type FlaskIntroStatus = 'pending' | 'given' | 'already' | 'failed';

/** Apresentação da Vesca no 1º toque em "Criar poção" (30/11/2026, dono). Quem pede o presente é o App; aqui só a fala. */
export function VescaFlaskIntro({ language, status, onClose }: { language: Language; status: FlaskIntroStatus; onClose: () => void }) {
  const isPt = language === 'pt-BR';
  const presente: Record<FlaskIntroStatus, string> = {
    pending: tx('Separando seus frascos…', 'Getting your flasks…'),
    given: isPt ? `Tome: ${FLASK_GIFT} Frascos de Alma, de presente. Já estão com você.` : `Here: ${FLASK_GIFT} Soul Flasks, a gift. They are yours now.`,
    already: tx('Os frascos de presente desta conta já foram entregues.', "This account's gift flasks were already delivered."),
    failed: tx('Não consegui entregar os frascos agora. Toque em "Criar poção" de novo para tentar.', 'I could not hand over the flasks now. Tap "Create Potion" again to retry.'),
  };
  return (
    <ModalSheet open moldura="dono" fundoVazio sobreTelas npcArt={lotNpcArt('laboratorio', 'evolucao')} title={areaNpcVoice('laboratorio', language).name} onClose={onClose} language={language}
      footer={<div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" data-vesca-intro-ok style={sm2Button('primary')} onClick={onClose}>OK</button></div>}>
      <div data-vesca-intro={status} className="sm2-nova-corpo" style={{ display: 'grid', gap: 10, justifyItems: 'center', textAlign: 'center' }}>
        <p style={sm2Text}>{tx('Cada poção pede essências do elemento e 1 Frasco de Alma.', 'Each potion takes essences of its element and 1 Soul Flask.')}</p>
        <p style={sm2Text}>{tx('Ao usar a poção, uma forma nova do estágio atual é desenhada na hora.', 'When you use the potion, a new form of the current stage is drawn right away.')}</p>
        <p style={sm2Hint}>{isPt ? `Cada frasco novo custa ${FLASK_PRICE} Diamantes.` : `Each new flask costs ${FLASK_PRICE} Diamonds.`}</p>
        <p role="status" style={sm2Text}>{presente[status]}</p>
        <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={96} height={96} draggable={false} data-vesca-intro-flask style={{ objectFit: 'contain' }} />
      </div>
    </ModalSheet>
  );
}
