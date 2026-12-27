/**
 * O PLANTIO DO CLÃ (D-14..D-17, D-38): UMA planta por estação e uma por vez (§P-GROVE-UMA-PLANTA), cuidada por todos — as MESMAS 4 árvores do Bosque:
 * abóbora no outono, pinheiro no inverno, cerejeira e acácia na primavera, cacto e coqueiro no verão (calendário do
 * hemisfério sul — o servidor decide). Girassol e melancia saíram em 18/10/2026 e migram para a espécie da mesma
 * estação (`claApi.ESPECIE_LEGADO`).
 *
 * O Visor: a árvore pintada (os sprites do Bosque, `assets/bosque`) sobre o chão do panorama do Bosque. O estágio do servidor
 * (0 semente .. 3 quase no ponto, 4 madura) escolhe o nível do sprite (`nivelDoPlantio`: broto, pequena, média,
 * completa). A árvore do clã (nível/tier, D-17) aparece como UMA linha de texto — nunca como ranking.
 *
 * Regras de tom: planta "atrasada" é um FATO calmo (`guild.plantio.atrasada`); nada morre, nada é cobrado, e
 * nenhum número por pessoa existe na vista. A barra é o crescimento COLETIVO da planta, sem texto de razão.
 * Os botões mostram só o que a pessoa pode fazer agora: o que já foi feito hoje vira o fato, sem botão.
 */
import { comNomeDoEspecial } from '../../utils/soulProfile/ficha/especialNome';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useGameStateOptional } from '../../contexts/GameStateContext';
import type { SoulXPState } from '../../utils/soulXP';
import { soulCombatant } from '../../utils/soulXP';
import { groveRaidLineup } from '../../utils/groveRaid';
import { playerDayIso } from '../../utils/playerDay';
import { petElementOf } from '../../utils/starterElements';
import type { FichaSkills } from '../../utils/soulProfile/ficha/stageSkillsFor';
import { temaSpriteOf } from '../../utils/temaInimigosArt';
/** §204: a luta do Bosque (BattleStage) só carrega quando o jogador entra nela. */
const GroveRaidFight = lazy(() => import('./GroveRaidFight').then(m => ({ default: m.GroveRaidFight })));
import { getPlantio, actPlantio, arvoresColhiveis, type PlantioAction, type PlantioView, type PlantSpecies } from '../../utils/claApi';
import { fruitRewards } from '../../utils/claCredit';
import portaIcone from '../../assets/soulmon/ui/icone-porta.webp';
import stage0 from '../../assets/soulmon/plantio/plant-stage-0.png';
import stage1 from '../../assets/soulmon/plantio/plant-stage-1.png';
import stage2 from '../../assets/soulmon/plantio/plant-stage-2.png';
import stage3 from '../../assets/soulmon/plantio/plant-stage-3.png';
import { ARVORE_SRC, PANORAMA_SRC } from '../../assets/bosque';
import { LOT_NPC_ART } from '../../assets/soulmon/npcs';
import { NpcSpeech } from '../nav/NpcSpeech';
import { EscolherArvoreModal } from './EscolherArvoreModal';
import { FrutaModal, especieDoFruto } from './FrutaModal';
import { tendGate, tendFalaLilia } from '../../utils/groveTend';
import { ESTACAO_DA_ESPECIE, ESTACOES_BOSQUE, nivelDaArvore, nivelDoPlantio, registrarPlantio, type BosqueArvores, type EstacaoBosque } from '../../utils/bosqueArvores';
import { SPRITES } from './GroveVisor';
import type { GuildKey } from '../../utils/guildCopy';
import { Icon } from '../ui/Icon';
import { EntradaCombate } from '../loading/EntradaCombate';
import { FX_ART } from '../../utils/fxArt';
import { InfoTip, ModalInfo } from '../ui/InfoTip';
import { useClaBuilding, type ClaSalaProps, type ClaT } from './claUi';
import { useRequireAwake } from '../WakeToEnter';

import { sm2Button } from '../form/FormKit';
import '../../styles/lazy/PlantioVisor.css';
import { tx } from '../../utils/i18n';
/** Os 4 estágios do Visor (rodada 5): semente, broto, planta, planta com o fruto. Mesma caixa, base alinhada. */
const PLANT_STAGE_SRC = [stage0, stage1, stage2, stage3] as const;

export const PLANTIO_VISOR_HEIGHT = 220;
const H = PLANTIO_VISOR_HEIGHT;
/** Altura da CAIXA do sprite, em px do vidro. Os 5 níveis de uma árvore dividem a mesma caixa (base alinhada, escala relativa
 *  preservada): o broto é pequeno e a completa enche a caixa, sem tabela de alturas por nível. */
/** A completa (nível 4) mede esta altura no vidro; a caixa de cada árvore se ajusta por `SPRITES` (cada folha tem a sua escala). */
const COMPLETA_PX = 180;

interface PlantioVisorProps {
  stage: number;
  species: PlantSpecies;
  planted: boolean;
  mature: boolean;
  reducedMotion: boolean;
  label?: string;
}

export function PlantioVisor({ stage, species, planted, mature, reducedMotion, label }: PlantioVisorProps) {
  const nivel = nivelDoPlantio({ planted, mature, stage });
  const src = nivel > 0 ? PLANT_STAGE_SRC[mature ? 3 : Math.min(3, Math.max(0, Math.floor(stage) || 0))] : null;
  return (
    <span
      className="sm2-viewport-screen sm2-visor sm2-plantio-screen"
      data-plantio-visor
      data-species={species}
      data-stage={planted ? stage : undefined}
      data-nivel={nivel}
      data-reduced-motion={reducedMotion ? 'true' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ height: H, background: `url(${PANORAMA_SRC}) 40% 88% / auto 230% no-repeat`, backgroundColor: '#1d3a2a', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
    >
      {src ? (
        <img
          src={src}
          alt=""
          draggable={false}
          data-plantio-planta
          data-plantio-fruto={mature ? '' : undefined}
          className={mature && !reducedMotion ? 'sm2-casa-glow' : undefined}
          style={{ height: COMPLETA_PX, width: 'auto', display: 'block', imageRendering: 'pixelated', marginBottom: 6, position: 'relative' }}
        />
      ) : (
        <span aria-hidden="true" style={{ width: 96, height: 14, marginBottom: 18, borderRadius: '50%', border: '2px dashed var(--sm2-primary, #6EFFFB)', opacity: 0.7 }} />
      )}
      <span className="sm2-viewport-glass" />
    </span>
  );
}

/** O EFEITINHO DE REGAR (dono, 23/11/2026): o MESMO do banho do Soulmon (gotas `FX_ART['💧']` + `@keyframes shower-drop`, ver
 *  CompanionHUD), só que várias, espalhadas pela cena do Bosque, por `CHUVA_MS`. Movimento reduzido: as gotas ficam paradas. */
export const CHUVA_MS = 1500;
export const AVISO_MS = 2500;
const GOTAS: ReadonlyArray<{ x: number; y: number; d: number }> = [
  { x: 6, y: 6, d: 0 }, { x: 18, y: 22, d: 0.3 }, { x: 30, y: 4, d: 0.12 }, { x: 42, y: 20, d: 0.5 },
  { x: 54, y: 6, d: 0.2 }, { x: 66, y: 24, d: 0.42 }, { x: 78, y: 8, d: 0.08 }, { x: 90, y: 20, d: 0.36 },
  { x: 12, y: 40, d: 0.6 }, { x: 36, y: 38, d: 0.24 }, { x: 60, y: 42, d: 0.7 }, { x: 84, y: 38, d: 0.54 },
];
function ChuvaBosque({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="sm2-grove-chuva" data-plantio-chuva data-reduced-motion={reducedMotion ? 'true' : undefined} aria-hidden="true">
      {GOTAS.map((g, i) => (
        <span key={i} className="sm2-grove-chuva-gota" data-plantio-gota style={{ left: `${g.x}%`, top: `${g.y}%`, '--d': `${g.d}s` } as CSSProperties}>
          <img src={FX_ART['💧']} alt="" width={16} height={16} draggable={false} style={{ objectFit: 'contain', imageRendering: 'pixelated' }} />
        </span>
      ))}
    </div>
  );
}

const ACOES_OK: Record<PlantioAction, GuildKey> = {
  claPlantar: 'guild.plantio.ok.plantar', claRegar: 'guild.plantio.ok.regar',
  claProteger: 'guild.plantio.ok.proteger', claColher: 'guild.plantio.ok.colher', claSortear: 'guild.plantio.cuidar',
};

/** O painel do Plantio: espécie da estação, estágio, "atrasada", Plantar/Regar/Proteger/Colher e a árvore do clã. */
/** Card UNICO do Bosque: a cena (membros do cla + arvorezinha da estacao) no lugar do visor, o icone de entrar e so o CTA do dia. */
export interface PlantioUnico {
  /** Recebe a arvore da estacao (ou null) para desenhar sobre o panorama. */
  cena: (arvore: ReactNode) => ReactNode;
  onEntrar: () => void;
  /** A regra do dia (meta cumprida) e as tarefas que ainda restam: bloqueia o CTA e Lilia explica. */
  metaCumprida: boolean;
  goal?: { done: number; heart: number };
  pendentes?: string[];
}

/** A arvorezinha plantada da estacao, sobre o panorama da cena (nivel 0 = nada). */
function ArvoreNaCena({ stage, species, planted, mature }: { stage: number; species: PlantSpecies; planted: boolean; mature: boolean }) {
  const nivel = nivelDoPlantio({ planted, mature, stage });
  if (nivel <= 0) return null;
  const e = ESTACAO_DA_ESPECIE[species];
  return <img src={ARVORE_SRC[e][nivel]} alt="" draggable={false} data-plantio-planta data-nivel={nivel} className="sm2-grove-cena-arvore" />;
}

export function SalaPlantio({ saveId, language, t, tz, reducedMotion, onReward, onAnnounce, unico, mySprite, guild, arvores }: Omit<ClaSalaProps, 'guild' | 'mySprite'> & { unico?: PlantioUnico; mySprite?: string; /** As árvores do Bosque no save: a luta as desenha. */ arvores?: BosqueArvores; guild?: { bosque?: { stage?: string | null } } }) {
  const { view, setView, status, ocupado, erro, agir, recarregar } = useClaBuilding(() => getPlantio(saveId, tz));
  /* 💤 §329: o Grove entra livre (ver o bosque, colher); CUIDAR (regar ou defender) e LUTAR na defesa levam o Soulmon e perguntam
     com ele dormindo, no toque. Plantar também pergunta. */
  const requireAwake = useRequireAwake();

  /* O aviso "Volte amanhã" (toque no CTA já feito hoje) e a chuva de regar somem sozinhos. */
  const [aviso, setAviso] = useState(false);
  const [chuva, setChuva] = useState(false);
  const timers = useRef<{ aviso?: ReturnType<typeof setTimeout>; chuva?: ReturnType<typeof setTimeout> }>({});
  useEffect(() => () => { clearTimeout(timers.current.aviso); clearTimeout(timers.current.chuva); }, []);
  const mostrarAviso = () => { setAviso(true); clearTimeout(timers.current.aviso); timers.current.aviso = setTimeout(() => setAviso(false), AVISO_MS); };
  const iniciarChuva = () => { setChuva(true); clearTimeout(timers.current.chuva); timers.current.chuva = setTimeout(() => setChuva(false), CHUVA_MS); };

  const [escolhendo, setEscolhendo] = useState(false);
  const [ganho, setGanho] = useState<PlantSpecies | null>(null);
  const fazer = async (acao: PlantioAction, especie?: PlantSpecies) => {
    if (acao === 'claRegar') iniciarChuva();
    const r = await agir(() => actPlantio(acao, saveId, tz, especie));
    if (!r) return false;
    if (r.plantio) setView(r.plantio);
    if (r.fruit) {
      onReward(r.fruit.receipt, fruitRewards(r.fruit.id));
      setGanho(especieDoFruto(r.fruit.id));
    }
    onAnnounce(t(ACOES_OK[acao]));
    return true;
  };

  const gs = useGameStateOptional()?.gameState;
  const estado = useMemo<SoulXPState>(() => (gs ? { evolutionStage: gs.evolutionStage, perfectDays: gs.perfectDays, powerPoints: gs.powerPoints, harmonyPoints: gs.harmonyPoints, benevolencePoints: gs.benevolencePoints, degeneratedByHP: gs.degeneratedByHP, evoStatFloor: gs.evoStatFloor } : { evolutionStage: 'rookie' }), [gs]);
  const [defendendo, setDefendendo] = useState(false);
  /** O nível de cada planta do Bosque (a mesma conta do `GroveFolha`); só visual na luta. */
  const niveis = useMemo(() => {
    if (!arvores && !view) return undefined;
    const ef = view ? registrarPlantio(arvores ?? {}, view, playerDayIso(new Date(), tz)) : (arvores ?? {});
    return Object.fromEntries(ESTACOES_BOSQUE.map(e => [e, nivelDaArvore(ef, e)])) as Record<EstacaoBosque, number>;
  }, [arvores, view, tz]);
  /** A função do dia vem do SERVIDOR na vista (`task`): aguar acontece na hora, defender abre o combate. */
  const [lilia, setLilia] = useState(false);
  const gate = unico ? tendGate({ metaCumprida: unico.metaCumprida, goal: unico.goal, pendentes: unico.pendentes }) : null;
  const bloqueado = !!gate && !gate.liberado;
  const cuidar = async () => {
    if (view?.task === 'water') await fazer('claRegar');
    else if (view?.task === 'protect') setDefendendo(true);
  };

  const v: PlantioView | null = view;
  const especie = v ? t(`guild.plantio.especie.${v.species}` as GuildKey) : '';
  const botaoPlantar = v?.canPlant && (
    <button type="button" data-plantio-plantar disabled={ocupado} aria-disabled={ocupado ? true : undefined} aria-busy={ocupado ? true : undefined} onClick={() => { requireAwake('hall.grove', () => setEscolhendo(true)); }} style={{ ...sm2Button('primary', ocupado, 'sm', { wide: true }), width: '100%' }}>
      <Icon name="add" size={20} />{t(v.upgrade ? 'guild.plantio.melhorar' : 'guild.plantio.plantar')}
    </button>
  );
  return (
    <section className="sm2-guild-sec" aria-label={t('guild.plantio.titulo')} data-guild-room="plantio" aria-busy={status === 'loading' ? true : undefined}>
      {status === 'loading' && <p className="sm2-lib-busy" aria-busy="true"><Icon name="sync" size={24} tone="muted" className="animate-spin" />{t('guild.cla.carregando')}</p>}
      {(status === 'error' || (status === 'ready' && !view)) && (
        <>
          <p role="alert" className="sm2-lib-alert" data-plantio-erro>{t('guild.cla.erro')}</p>
          <button type="button" onClick={() => void recarregar(false)} style={{ ...sm2Button('outline', false, 'sm', { wide: true }), width: '100%' }}><Icon name="refresh" size={20} />{t('guild.erro.tentar')}</button>
        </>
      )}
      {ganho && <FrutaModal language={language} especie={ganho} onClose={() => setGanho(null)} />}
      {v && escolhendo && (
        <EscolherArvoreModal open language={language} t={t} daEstacao={v.seasonSpecies ?? v.species} offer={v.offer} erro={erro} ocupado={ocupado} onClose={() => setEscolhendo(false)}
          onPlantar={sp => { void fazer('claPlantar', sp).then(ok => { if (ok) setEscolhendo(false); }); }} />
      )}
      {v && (
        <>
          {unico ? (
            <div style={{ position: 'relative' }}>
              {unico.cena(<><ArvoreNaCena stage={v.stage} species={v.species} planted={v.planted} mature={v.mature} />{chuva && <ChuvaBosque reducedMotion={reducedMotion} />}</>)}
              {/* Entrar: so o icone, sem caixa em volta (regra do app). */}
              <button type="button" data-guild-bosque-entrar onClick={unico.onEntrar} aria-label={t('guild.bosque.entrar')} className="sm2-grove-cena-entrar">
                <img src={portaIcone} alt="" width={36} height={36} draggable={false} data-grove-porta style={{ objectFit: 'contain' }} />
              </button>
            </div>
          ) : (
            <PlantioVisor stage={v.stage} species={v.species} planted={v.planted} mature={v.mature} reducedMotion={reducedMotion} label={t('guild.plantio.aria', { nome: especie })} />
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <h3 className="sm2-grove-stage" style={{ margin: 0 }} data-plantio-especie>{especie}</h3>
            {unico ? (
              // D-106: o "i" mora na linha do título do modal (canto direito), não no corpo.
              <ModalInfo language={language} label={tx('Como o bosque cresce', 'How the grove grows')}>{t('guild.plantio.regra')}</ModalInfo>
            ) : (
              <InfoTip language={language} label={tx('Como funciona o plantio', 'How the garden works')} align="right" style={{ marginRight: -8 }}>{t('guild.plantio.regra')}</InfoTip>
            )}
          </div>
          {!unico && <p className="sm2-grove-line" style={{ margin: 0 }} data-plantio-estacao>{t(`guild.plantio.estacao.${v.season}` as GuildKey)}</p>}
          {erro && <p role="alert" className="sm2-lib-alert" data-plantio-erro>{t('guild.cla.erro')}</p>}

          {!v.planted ? (
            <>
              {!v.upgrade && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-vazio>{t('guild.plantio.vazio')}</p>}
              {botaoPlantar}
            </>
          ) : (
            <>
              {!unico && <p className="sm2-stats-t" style={{ margin: 0 }} data-plantio-estagio>{t(`guild.plantio.estagio.${Math.min(4, v.stage)}` as GuildKey)}</p>}
              {/* D-136: o crescimento COLETIVO da planta, com rótulo (no card do Bosque ele não aparecia e a barra da seiva do clã era tomada por ele) */}
              <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-barra-rotulo>{t('guild.plantio.crescimento')}</p>
              <div role="progressbar" aria-label={t('guild.plantio.crescimento')} aria-valuemin={0} aria-valuemax={v.totalDays} aria-valuenow={v.progressDays} data-plantio-barra style={{ height: 6, borderRadius: 3, background: 'var(--sm2-line, rgba(255,255,255,0.15))', overflow: 'hidden' }}>
                <div style={{ width: `${v.progress}%`, height: '100%', background: 'var(--sm2-primary, #6EFFFB)' }} />
              </div>
              {!unico && !v.mature && <p className="sm2-lib-s sm2-num" style={{ margin: 0 }} data-plantio-dias>{v.progressDays} / {v.totalDays}</p>}
              {v.delayed && !v.mature && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-atrasada>{t('guild.plantio.atrasada')}</p>}

              {(v.plantedByMe || v.plantedBy) && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-plantada-por>{v.plantedByMe ? t('guild.plantio.plantadaPorVoce') : t('guild.plantio.plantadaPor', { nome: v.plantedBy ?? '' })}</p>}

              {!v.mature && (
                <>
                  {v.underAttack && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-atacada>{t('guild.plantio.atacada')}</p>}
                  {v.wateredToday && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-regado>{t('guild.plantio.regado')}</p>}
                  {v.protectedToday && <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-protegido>{t('guild.plantio.protegido')}</p>}
                  {defendendo && v.task === 'protect' ? (
                    <Defesa t={t} isPt={language === 'pt-BR'} estado={estado} evolutionStage={gs?.evolutionStage} demoCharacterId={gs?.demoCharacterId} skills={comNomeDoEspecial(gs?.soulmonSkills, gs?.especialNome)} petElement={gs ? petElementOf(gs) : undefined} mySprite={mySprite} niveis={niveis} ocupado={ocupado} onVenceu={() => { setDefendendo(false); void fazer('claProteger'); }} />
                  ) : v.task ? (
                    /* BOTÃO ÚNICO: sem a meta do dia fica inativo (o toque mostra Lilia); liberado, diz a função do dia. */
                    <>
                    {lilia && bloqueado && (
                      <div data-plantio-lilia style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                        <img src={LOT_NPC_ART['hall:grove']} alt="" width={64} height={64} draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                        <NpcSpeech name="Lilia" line={tendFalaLilia(language, gate!)} speakerKey="hall:grove:tend" />
                      </div>
                    )}
                    <button type="button" data-plantio-cuidar data-sm2-inativo={bloqueado ? '' : undefined} disabled={ocupado} aria-disabled={ocupado || bloqueado ? true : undefined} aria-busy={ocupado ? true : undefined} onClick={() => { if (bloqueado) { setLilia(true); return; } requireAwake('hall.grove', () => { void cuidar(); }); }} style={{ ...sm2Button('outline', ocupado || bloqueado, 'sm', { wide: true }), width: '100%' }}>
                      <Icon name="eco" size={20} />{t(bloqueado ? 'guild.plantio.tarefas' : v.task === 'water' ? 'guild.plantio.regar' : 'guild.plantio.defender')}
                    </button>
                    </>
                  ) : (
                    /* Ação do dia já feita: o CTA fica desabilitado e, no toque, um aviso curto some sozinho. */
                    <>
                      {aviso && <p role="status" className="sm2-grove-aviso" data-plantio-volte-amanha>{t('guild.plantio.volteAmanha')}</p>}
                      <button type="button" data-plantio-cuidar-feito data-sm2-inativo="" aria-disabled="true" onClick={mostrarAviso} style={{ ...sm2Button('outline', true, 'sm', { wide: true }), width: '100%' }}>
                        <Icon name="eco" size={20} />{t('guild.plantio.volteAmanha')}
                      </button>
                    </>
                  )}
                </>
              )}
              {v.mature && (arvoresColhiveis(v).some(a => a.species === v.species) ? (
                <button type="button" data-plantio-colher disabled={ocupado} aria-disabled={ocupado ? true : undefined} aria-busy={ocupado ? true : undefined} onClick={() => void fazer('claColher', v.species)} style={{ ...sm2Button('primary', ocupado, 'sm', { wide: true }), width: '100%' }}>
                  <Icon name="task_alt" size={20} />{t('guild.plantio.colher')}
                </button>
              ) : (
                <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-colhido>{t('guild.plantio.colhido')}</p>
              ))}

              {botaoPlantar}

              {!unico && v.level !== null && v.tier !== null && (
                <p className="sm2-lib-s" style={{ margin: 0 }} data-plantio-arvore>
                  {t('guild.plantio.arvore')}{' · '}{t('guild.plantio.nivel')} <span className="sm2-num">{v.level}</span>{' · '}{t('guild.plantio.fruto')} <span className="sm2-num">{v.tier}</span>
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}

/**
 * §204 (30/10/2026): proteger o jardim é uma LUTA DE VERDADE contra 3 pragas do Bosque (`groveRaid.ts`), na BattleStage com
 * torcida, anel e esquiva. Aqui fica a prévia (os 3 sprites) e o botão; vencer protege, perder não custa nada.
 */
function Defesa({ t, isPt, estado, evolutionStage, demoCharacterId, skills, petElement, mySprite, niveis, ocupado, onVenceu }: { t: ClaT; isPt: boolean; estado: SoulXPState; evolutionStage?: string; demoCharacterId?: string; skills?: FichaSkills; petElement?: string; mySprite?: string; niveis?: Record<EstacaoBosque, number>; ocupado: boolean; onVenceu: () => void }) {
  const [seed, setSeed] = useState(() => (Math.random() * 2 ** 31) | 0);
  const [perdeu, setPerdeu] = useState(false);
  const [lutando, setLutando] = useState(false);
  const requireAwake = useRequireAwake(); // 💤 §329: lutar na defesa pergunta com o Soulmon dormindo
  const inimigos = useMemo(() => groveRaidLineup(seed), [seed]);
  const combatant = useMemo(() => soulCombatant(estado), [estado]);
  const fim = (won: boolean) => {
    setLutando(false);
    if (won) { onVenceu(); return; }
    setPerdeu(true);
    setSeed((Math.random() * 2 ** 31) | 0);
  };
  return (
    <div data-plantio-defesa style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <ul aria-label={t('guild.plantio.defesa.aria')} style={{ display: 'flex', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
        {inimigos.map((e, i) => (
          <li key={i}><img src={temaSpriteOf(e)} alt="" width={64} height={64} draggable={false} style={{ width: 64, height: 64, imageRendering: 'pixelated' }} /></li>
        ))}
      </ul>
      {perdeu && <p role="status" className="sm2-lib-s" style={{ margin: 0 }} data-plantio-defesa-perdeu>{t('guild.plantio.defesa.perdeu')}</p>}
      <button type="button" data-plantio-lutar disabled={ocupado || lutando} aria-disabled={ocupado || lutando ? true : undefined} onClick={() => { requireAwake('hall.grove', () => setLutando(true)); }} style={{ ...sm2Button('primary', ocupado || lutando, 'sm', { wide: true }), width: '100%' }}>
        <Icon name="swords" size={20} />{t('guild.plantio.defesa.lutar')}
      </button>
      {lutando && (
        <EntradaCombate tela="bosque" language={isPt ? 'pt-BR' : 'en-US'} carregar={() => import('./GroveRaidFight')} onBack={() => setLutando(false)}>
          <GroveRaidFight isPt={isPt} seed={seed} combatant={combatant} skills={skills} petElement={petElement} evolutionStage={evolutionStage} demoCharacterId={demoCharacterId} mySprite={mySprite} niveis={niveis} onResult={fim} />
        </EntradaCombate>
      )}
    </div>
  );
}
