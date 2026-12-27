/**
 * A FOLHA CHEIA DO BOSQUE (D-32): a ÚNICA porta do panorama, aberta a partir do Salão da Guilda (Hall). É um
 * diálogo de tela cheia com o `GroveVisor` dentro; fecha por botão, Escape e voltar do sistema.
 *
 * O nível de cada árvore vem do SAVE (`arvores`, pico por estação) somado ao que o plantio do clã mostra agora
 * (`getPlantio`, só a estação de hoje). Se a rede falha, o panorama abre mesmo assim, com o que o save sabe.
 * Carregada sob demanda (`lazy` no `GuildSheet`): panorama e árvores não entram no chunk de entrada.
 */
import { BackCircleButton } from '../ui/BackCircleButton';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBackLayer } from '../../utils/backStack';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { getPlantio, actPlantio, arvoresColhiveis, type PlantioView, type PlantSpecies } from '../../utils/claApi';
import { ESTACOES_BOSQUE, ESTACAO_DA_ESPECIE, nivelDaArvore, registrarPlantio, type BosqueArvores, type EstacaoBosque } from '../../utils/bosqueArvores';
import { guildText } from '../../utils/guildCopy';
import { playerDayIso, type PlayerDayAnchor } from '../../utils/playerDay';
import type { Language } from '../../utils/i18n';
import { Icon } from '../ui/Icon';
import { GroveVisor, type GroveVisorProps } from './GroveVisor';
import { FrutaModal, especieDoFruto } from './FrutaModal';
import { useClaBuilding, type ClaOnReward } from './claUi';
import { fruitRewards } from '../../utils/claCredit';
import '../../styles/lazy/GroveFolha.css';

export type OnPlantio = (v: Pick<PlantioView, 'planted' | 'mature' | 'stage' | 'season' | 'carriedYear'>) => void;

interface GroveFolhaProps {
  saveId: string;
  language: Language;
  guild: GroveVisorProps['guild'];
  mySprite: string;
  tz?: PlayerDayAnchor;
  reducedMotion: boolean;
  arvores: BosqueArvores;
  /** Guarda no save o que o plantio mostrou (idempotente). */
  onPlantio?: OnPlantio;
  /** D-137: a colheita (1 fruto por toque) cai na mochila por aqui; sem isso a cena não oferece colher. */
  onReward?: ClaOnReward;
  onAnnounce?: (msg: string) => void;
  onClose: () => void;
}

export function GroveFolha({ saveId, language, guild, mySprite, tz, reducedMotion, arvores, onPlantio, onReward, onAnnounce, onClose }: GroveFolhaProps) {
  useBackLayer(true, onClose);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);
  const { view, setView, ocupado, agir } = useClaBuilding(() => getPlantio(saveId, tz));

  useEffect(() => { if (view) onPlantio?.(view); }, [view, onPlantio]);

  const niveis = useMemo(() => {
    const hoje = playerDayIso(new Date(), tz); // ISO: o ciclo da estação sai do ano/mês, não de `toDateString`
    const efetivo = view ? registrarPlantio(arvores, view, hoje) : arvores;
    return Object.fromEntries(ESTACOES_BOSQUE.map(e => [e, nivelDaArvore(efetivo, e)])) as Record<EstacaoBosque, number>;
  }, [arvores, view, tz]);

  /** Frutos pendurados em CADA árvore colhível do clã (qualquer estação): 1 por membro da guilda (mín. 1); os de uma árvore somem quando EU já colhi dela na semana, sem texto. */
  const frutos = view && onReward ? arvoresColhiveis(view).map(a => ({ estacao: ESTACAO_DA_ESPECIE[a.species], qtd: Math.max(1, guild.members.length || guild.size), especie: a.species })) : undefined;
  /** O toque no fruto só abre a confirmação; o ganho só abre com o fruto que o servidor entregou. */
  const [confirmar, setConfirmar] = useState<PlantSpecies | null>(null);
  const [ganho, setGanho] = useState<PlantSpecies | null>(null);
  const colher = async (especie: PlantSpecies) => {
    setConfirmar(null);
    const r = await agir(() => actPlantio('claColher', saveId, tz, especie));
    if (!r) return;
    if (r.plantio) setView(r.plantio);
    if (r.fruit) {
      onReward?.(r.fruit.receipt, fruitRewards(r.fruit.id));
      setGanho(especieDoFruto(r.fruit.id));
    }
    onAnnounce?.(guildText(language, 'guild.plantio.ok.colher'));
  };

  const titulo = guildText(language, 'guild.bosque.titulo');
  return createPortal(
    <div ref={dialogRef} className="sm2-grove-folha" role="dialog" aria-modal="true" aria-label={titulo} data-grove-folha>
      <div className="sm2-grove-folha-topo">
        <BackCircleButton overScene data-grove-fechar="" onClick={onClose} language={language === 'pt-BR' ? 'pt-BR' : 'en-US'} />
        <h2 className="sm2-grove-folha-titulo">{titulo}</h2>
      </div>
      <GroveVisor language={language} guild={guild} mySprite={mySprite} niveis={niveis} reducedMotion={reducedMotion} label={guildText(language, 'guild.bosque.panorama.aria')} frutos={frutos} onColher={ocupado ? undefined : setConfirmar} rotuloColher={guildText(language, 'guild.plantio.colher')} />
      {confirmar && <FrutaModal language={language} especie={confirmar} onClose={() => setConfirmar(null)} onColher={() => void colher(confirmar)} />}
      {ganho && <FrutaModal language={language} especie={ganho} onClose={() => setGanho(null)} />}
    </div>,
    document.body,
  );
}

export default GroveFolha;
