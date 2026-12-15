/**
 * D-53 (dono, 07/12/2026): a Lilia pergunta QUAL árvore o clã planta. Todas as espécies do Plantio, cada uma com a arte da
 * árvore, o fruto e o que ele rende (a comida de `FRUIT_FOOD` + a decoração de `FRUTO_DECOR`). A da estação vem marcada. Só escolhe: plantar é de quem chama.
 */
import { useState } from 'react';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { NpcSpeech } from '../nav/NpcSpeech';
import { Icon } from '../ui/Icon';
import { escolhaCardStyle } from '../ui/EscolhaLinha';
import { LOT_NPC_ART } from '../../assets/soulmon/npcs';
import { ARVORE_SRC } from '../../assets/bosque';
import { FRUIT_ART } from '../../utils/frutaArt';
import { SHOP_ITEMS } from '../../utils/shop';
import { FRUIT_FOOD } from '../../constants/labels';
import { FRUTO_DECOR } from '../../utils/claCredit';
import { ESTACAO_DA_ESPECIE } from '../../utils/bosqueArvores';
import type { PlantioView } from '../../utils/claApi';
import { PLANT_SPECIES, type PlantSpecies } from '../../utils/plantSpecies';
import type { GuildKey } from '../../utils/guildCopy';
import type { ClaT } from './claUi';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

const decorNome = (sp: PlantSpecies, isPt: boolean) => {
  const it = SHOP_ITEMS.find(i => i.id === FRUTO_DECOR[sp]);
  return it ? (isPt ? it.namePt : it.nameEn) : '';
};

export function EscolherArvoreModal({ open, language, t, daEstacao, offer, ocupado, erro, onClose, onPlantar }: {
  open: boolean;
  language: Language;
  t: ClaT;
  daEstacao: PlantSpecies;
  /** Por espécie: plantar é "Melhorar" e o nível da árvore (do servidor, `PlantioView.offer`). */
  offer?: PlantioView['offer'];
  ocupado: boolean;
  /** Falhou o plantio (rede ou 409): o modal fica aberto com a escolha. */
  erro?: boolean;
  onClose: () => void;
  onPlantar: (sp: PlantSpecies) => void;
}) {
  const [escolha, setEscolha] = useState<PlantSpecies>(daEstacao);
  const isPt = language === 'pt-BR';
  return (
    <ModalSheet open={open} title={tx('Qual árvore plantar?', 'Which tree to plant?')} onClose={onClose} language={language}
      footer={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* CTA em cima (regra do dono). */}
          <button type="button" data-escolher-arvore-plantar disabled={ocupado} aria-busy={ocupado ? true : undefined} onClick={() => onPlantar(escolha)} style={{ ...sm2Button('primary', ocupado, 'md', { wide: true }), width: '100%' }}>
            {offer?.[escolha]?.upgrade ? tx('Melhorar', 'Upgrade') : tx('Plantar', 'Plant')} {t(`guild.plantio.especie.${escolha}` as GuildKey)}
          </button>
          <button type="button" data-escolher-arvore-cancelar disabled={ocupado} onClick={onClose} style={{ ...sm2Button('ghost', ocupado, 'sm', { wide: true }), width: '100%' }}>
            {tx('Agora não', 'Not now')}
          </button>
        </div>
      }>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 12 }}>
        <img src={LOT_NPC_ART['hall:grove']} alt="" width={64} height={64} draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
        <NpcSpeech name="Lilia" line={tx('Qualquer árvore cresce em qualquer estação. Escolham a que o clã quer cuidar.', 'Any tree grows in any season. Pick the one the clan wants to tend.')} speakerKey="hall:grove:plantar" />
      </div>
      {erro && <p role="alert" className="sm2-lib-alert" data-escolher-arvore-erro>{t('guild.cla.erro')}</p>}
      <div role="radiogroup" aria-label={tx('Árvores', 'Trees')} style={{ display: 'grid', gap: 8 }}>
        {PLANT_SPECIES.map(sp => {
          const sel = sp === escolha;
          const estacao = ESTACAO_DA_ESPECIE[sp];
          return (
            <button key={sp} type="button" role="radio" aria-checked={sel} disabled={ocupado} data-escolher-arvore={sp} onClick={() => setEscolha(sp)}
              style={{ ...escolhaCardStyle, display: 'grid', gridTemplateColumns: '64px 1fr 40px', alignItems: 'center', gap: 8, textAlign: 'left', cursor: 'pointer',
                ...(sel ? { background: 'var(--sm2-primary-soft)', borderColor: 'var(--sm2-primary-ink)', borderWidth: 3 } : {}) }}>
              <img src={ARVORE_SRC[estacao][3]} alt="" width={64} height={64} draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* A escolha não depende só da cor: borda grossa + ✓ (retro de design 08/12). */}
                <strong style={{ ...sm2Text, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                  {sel && <Icon name="check_circle" size={20} fill={1} tone="primary" />}
                  {t(`guild.plantio.especie.${sp}` as GuildKey)}
                </strong>
                <span style={{ ...sm2Hint, margin: 0 }}>
                  {tx('Árvore de', 'Tree of')} {t(`guild.plantio.estacao.${estacao}` as GuildKey).toLowerCase()}{sp === daEstacao ? ` · ${tx('desta estação', 'this season')}` : ''}
                </span>
                <span style={{ ...sm2Hint, margin: 0 }} data-escolher-arvore-efeito>
                  {offer?.[sp]
                    ? `${offer[sp]!.upgrade ? `${tx('Nível', 'Level')} ${offer[sp]!.level} · ` : ''}${tx('1 fruto/semana: {f} (+{e} energia); decoração na 1ª: {d}', '1 fruit/week: {f} (+{e} energy); first-time decor: {d}').replace('{f}', (isPt ? FRUIT_FOOD[sp].pt : FRUIT_FOOD[sp].en)).replace('{e}', String(Math.min(3, offer[sp]!.level))).replace('{d}', decorNome(sp, isPt))}`
                    : tx('Madura, dá 1 fruto por semana: {f}, comida da Mochila, e {d} na 1ª', 'Once grown, 1 fruit a week: {f}, food for your bag, plus {d} the first time').replace('{f}', (isPt ? FRUIT_FOOD[sp].pt : FRUIT_FOOD[sp].en)).replace('{d}', decorNome(sp, isPt))}
                </span>
              </span>
              <img src={FRUIT_ART[sp]} alt={tx('Fruto', 'Fruit')} width={40} height={40} draggable={false} style={{ width: 40, height: 40, objectFit: 'contain' }} />
            </button>
          );
        })}
      </div>
    </ModalSheet>
  );
}
