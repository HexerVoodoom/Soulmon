import { ModalSheet } from './form/FormKit';
import type { Language } from '../utils/i18n';
import { EA_MARCOS, EA_FUNDO_ID, EA_MOLDURA_ID, EA_WIDGET_ID, EA_DECOR_ID } from '../utils/earlyAccess';
import fundo from '../assets/backgrounds/ea-fundo.webp';
import moldura from '../assets/soulmon/molduras/ea-moldura.png';
import widget from '../assets/soulmon/widget-molduras/ea_dezembro.webp';
import farol from '../assets/decor/furn-ea-farol.png';
import natalFundo from '../assets/backgrounds/natal-fundo.webp';
import caixa from '../assets/decor/furn-natal-caixa.png';
import caixas from '../assets/decor/furn-natal-caixas.png';
import guirlanda from '../assets/decor/furn-natal-guirlanda.png';
import arvore from '../assets/decor/furn-natal-arvore.png';
import pisca from '../assets/decor-fx/furn-natal-pisca-aceso.png';
import natalNeve from '../assets/backgrounds/natal-fundo-neve.webp';
import natalMoldura from '../assets/soulmon/molduras/natal-moldura.png';
import arcoMoldura from '../assets/soulmon/molduras/moldura-arco-do-portao.png';
import { ARCO_MOLDURA } from '../utils/janeiroCatalogo';
import { NATAL_ARVORE, NATAL_NEVE, NATAL_PISCA, NATAL_CAIXA, NATAL_CAIXAS, NATAL_GUIRLANDA, NATAL_FUNDO, NATAL_MOLDURA } from '../utils/natalCatalogo';
import { tx } from '../utils/i18n';

/**
 * AVISO DOS PRÊMIOS DO EARLY ACCESS (29/11/2026). Mesmo padrão do Conjunto Fundador: um popup por prêmio, arte + nome + frase,
 * "Equipar" (fundo, moldura, skin de widget; a decoração é colocada pela tela de decoração) e o ✕. Item `earlyAccess` da fila.
 */
const PREMIOS: Record<string, { pt: string; en: string; arte: string }> = {
  [EA_FUNDO_ID]: { pt: 'Fundo Primeira Luz', en: 'First Light Background', arte: fundo },
  [EA_MOLDURA_ID]: { pt: 'Moldura Primeira Luz', en: 'First Light Frame', arte: moldura },
  [EA_WIDGET_ID]: { pt: 'Skin de widget Primeira Luz', en: 'First Light widget skin', arte: widget },
  [EA_DECOR_ID]: { pt: 'Farol Primeira Luz', en: 'First Light Beacon', arte: farol },
};
/** Natal (§P3-NATAL): mesmo popup. */
const NATAL: Record<string, { pt: string; en: string; arte: string }> = Object.fromEntries(
  ([[NATAL_FUNDO, natalFundo], [NATAL_MOLDURA, natalMoldura], [NATAL_CAIXA, caixa], [NATAL_CAIXAS, caixas], [NATAL_GUIRLANDA, guirlanda], [NATAL_ARVORE, arvore], [NATAL_PISCA, pisca], [NATAL_NEVE, natalNeve], [ARCO_MOLDURA, arcoMoldura]] as const)
    .map(([c, arte]) => [c.id, { pt: c.namePt, en: c.nameEn, arte }]),
);
const EQUIPAVEIS: readonly string[] = [EA_FUNDO_ID, EA_MOLDURA_ID, EA_WIDGET_ID, NATAL_FUNDO.id, NATAL_MOLDURA.id, NATAL_NEVE.id, ARCO_MOLDURA.id];

export function EarlyAccessAvisoModal({ language, premio, onClose, onEquip }: {
  language: Language;
  premio: string;
  onClose: () => void;
  onEquip: (premio: string) => void;
}) {
  const pt = language === 'pt-BR';
  const natal = premio in NATAL;
  const p = natal ? NATAL[premio] : PREMIOS[premio];
  const nome = (pt ? p?.pt : p?.en) ?? premio;
  const dias = EA_MARCOS.find(m => m.premio === premio)?.dias ?? 0;
  const arco = premio === ARCO_MOLDURA.id; // moldura do assinante de janeiro: mesma máquina, outro tema
  const frase = arco
    ? tx('Da assinatura de janeiro. Fica com você.', 'From the January membership. It stays with you.')
    : natal
    ? tx('Evento Winterveil: é seu para sempre.', 'Winterveil event: it is yours to keep.')
    : pt ? `Acesso antecipado: ${dias} dias ativos em dezembro.` : `Early access: ${dias} active days in December.`;
  const fundoLargo = premio === EA_FUNDO_ID || premio === NATAL_FUNDO.id || premio === NATAL_NEVE.id;
  const largo = fundoLargo || premio === EA_WIDGET_ID;
  const titulo = arco ? tx('Além dos Portões', 'Beyond the Gates') : natal ? tx('Prêmio Winterveil', 'Winterveil reward') : tx('Prêmio do acesso antecipado', 'Early access reward');
  return (
    <ModalSheet open placement="center" titulo="inline" title={titulo} onClose={onClose} language={language} maxWidth={328}
      footer={EQUIPAVEIS.includes(premio) ? (
        <div className="sm2-forja-resultado-acoes">
          <button type="button" data-ea-equip className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-primary" onClick={() => onEquip(premio)}>{tx('Equipar', 'Equip')}</button>
        </div>
      ) : undefined}>
      <div data-ea-aviso={premio} className="sm2-forja-resultado" role="status">
        <span className="sm2-forja-resultado-arte" aria-hidden="true">
          <img data-ea-arte={premio} src={p?.arte} alt="" draggable={false}
            style={{ width: largo ? 200 : 160, height: largo ? 120 : 160, objectFit: fundoLargo ? 'cover' : 'contain', borderRadius: fundoLargo ? 12 : 0 }} />
        </span>
        <strong data-ea-nome className="sm2-forja-resultado-nome">{nome}</strong>
        <p data-ea-frase className="sm2-forja-resultado-efeito">{frase}</p>
      </div>
    </ModalSheet>
  );
}
