/**
 * Página do PET — a ficha viva da criatura, forma a forma.
 *
 * REVAMP: **a criatura é a heroína da tela.** Antes ela aparecia como uma
 * miniatura de 56px empilhada dentro de cartões iguais, sem hierarquia nenhuma;
 * agora a forma ATUAL abre a página dentro do `<Viewport>` — o elemento de
 * marca, a fronteira entre o pixel (dentro) e o vetor (fora) — em escala
 * INTEIRA, e tudo o mais é legenda dela.
 *
 * O que a página mostra (a lógica é a mesma de antes, nada foi inventado):
 * TODAS as formas já desbloqueadas (nunca as futuras), a descrição gerada pelo
 * oráculo e as DUAS habilidades do estágio (básica e especial). A CLASSE do
 * estágio (`classTitle`) continua sendo computada aqui — pelo SIGILO no canto
 * do visor e pelo cache do save — mas **o nome dela nunca é renderizado**
 * (`docs/PLANO-ORACULO.md` §2, decisão 3 do dono, 28/09/2026: "a classe nunca
 * aparece ao jogador; age por trás"). ⚰️ Até a Fase 3 do Oráculo esta página
 * escrevia `· <nome do arquétipo>` ao lado do estágio, na forma atual e nas anteriores,
 * contra a decisão registrada em `docs/ORACULO.md` (rodada 7) e contra a
 * régua de comportamento (`plano-comportamento.md` §6.7: expor a classe é
 * rótulo fixo — "você é um Guardião das Sombras"). A régua viva é
 * `src/components/classeNuncaVisivel.contract.test.tsx`.
 *
 * As skills são recomputadas sob demanda do perfil salvo (SOULMON_PROFILE =
 * OracleInput + seed) pelo pipeline completo — determinístico, mesma
 * identidade = mesmas skills, sem campo novo no save. Saves legados (sem
 * soulProfile) simplesmente não mostram a seção de habilidades.
 */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { CreatureStage, OracleInput } from '../utils/oracle';
import { creatureFormId } from '../utils/oracle';
import { getSpriteForStage } from '../utils/sprites';
import { usePetScaleStyle } from '../hooks/usePetScale';
import { getStageLevel } from '../types/progression';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readJson } from '../utils/safeStorage';
import { FICHA_STAGE_ORDER, type FichaStage } from '../utils/soulProfile/ficha/types';
import type { StageSkills, StageSkill } from '../utils/soulProfile/ficha/skills';
import type { ClassTitle } from '../utils/soulProfile/ficha/classTitle';
import type { CompanheiroVisivel } from '../utils/soulProfile/ficha/companheiro';
import { auraForElement } from '../utils/attackFxArt';
import { sigilArt } from '../utils/sigilArt';
import { ACHIEVEMENT_POINTS_ICON } from '../utils/achievementPointsIcon';
import { ACHIEVEMENT_IDS, ACHIEVEMENT_LABELS, ACHIEVEMENT_HOW, achievementTargetAt, achievementUnit, type AchievementId } from '../utils/achievements';
import { emblemArt } from '../utils/emblemArt';
import { Viewport } from './ui/Viewport';
import { Icon } from './ui/Icon';
import { BitsAmount } from './ui/BitsAmount';
import { PixelIcon } from './ui/PixelIcon';
import { STATUS_ICON_ART } from '../assets/soulmon/icones-ui/interacao';
import { InfoTip, InfoTipSection } from './ui/InfoTip';
import { sm2Hint, sm2Text, SM2_SHADOW_CARD } from './form/FormKit';
import { tx, txEn } from '../utils/i18n';

interface PetPageProps {
  stages: CreatureStage[];
  /** Elemento dominante do oráculo — aura elemental atrás da forma atual, dentro do visor (D9). */
  dominantElement?: string;
  /** Conquistas abertas (`utils/achievements.ts`, derivadas do save pelo App). Vazio = sem faixa. */
  achievements?: readonly AchievementId[];
  /** Total de Pontos de Conquista (derivado; sem ranking). Ausente = não mostra a linha. */
  achievementPoints?: number;
  /** Nível alcançado (0 a 3) de cada conquista. */
  achievementLevels?: Partial<Record<AchievementId, number>>;
  /** Contador, próximo alvo e prêmio de cada conquista (`achievementProgress`). */
  achievementProgress?: Record<AchievementId, Progresso>;
  /** Frascos de Alma por pontos (`FlaskRewards`), logo abaixo do total. */
  recompensa?: ReactNode;
  /** Skills já persistidas no save (vêm da nuvem). */
  savedSkills?: Record<FichaStage, StageSkills>;
  /** PR15b: o comportamento gravado por estágio; a derivação local usa o MESMO registro que o save. */
  fichaJornada?: import('../utils/fichaJornada').FichaJornada;
  /** Semente do pet do save: perfil local de outro pet não recalcula nada. */
  petSeed?: number;
  /** Chamado quando a página recomputa as skills a partir do perfil local —
   *  é assim que o cache do save se preenche sozinho, sem tocar nos pontos de
   *  criação/reroll/upgrade. */
  onSkillsComputed?: (skills: Record<FichaStage, StageSkills>) => void;
  /** Classe por estágio (arquétipo real do class-system), mesmo padrão de
   *  cache de `savedSkills`/`onSkillsComputed`. */
  savedClassTitles?: Record<FichaStage, ClassTitle>;
  onClassTitlesComputed?: (titles: Record<FichaStage, ClassTitle>) => void;
  /** O companheiro capturado (`ficha/companheiro.ts`) — visível e nomeado
   *  (decisão 2 do PLANO-ORACULO.md §9). Mesmo padrão de cache. */
  savedCompanheiro?: CompanheiroVisivel;
  onCompanheiroComputed?: (companheiro: CompanheiroVisivel) => void;
  unlockedEvolutions: string[];
  currentStageId: string;
  demoCharacterId?: string;
  petName?: string;
  language?: 'pt-BR' | 'en-US';
  /** minimal-ui F5 — dentro da folha do Laboratório o `<h1>` da tela é o do
   *  `AreaTopBar`; aqui o nome da criatura desce para `<h2>`. Padrão 1. */
  headingLevel?: 1 | 2;
}

const card: CSSProperties = {
  backgroundColor: 'var(--sm2-surface)',
  border: '1px solid var(--sm2-line)',
  borderRadius: 12,
  boxShadow: SM2_SHADOW_CARD,
  padding: 16,
};

/**
 * HIERARQUIA DE HEADING — a tela era navegável só com os olhos.
 *
 * A página do Pet tinha `<h1>`/`<h2>` só no caminho FELIZ: quando nenhuma forma
 * estava revelada, ela renderizava um card sem heading nenhum, e uma tela sem
 * heading é uma tela que leitor de tela não consegue percorrer (não há como
 * pular para "o que ela sabe fazer" nem saber onde a página começa). Os dois
 * estilos abaixo são o par único da página: `h1` = a criatura, `h2` = as
 * seções. A `DreamDex` logo abaixo entra como `<h2>` irmã.
 */
const h1Style: CSSProperties = {
  fontFamily: 'var(--sm2-font-display)',
  fontSize: 'var(--sm2-text-xl)',
  fontWeight: 600,
  lineHeight: 'var(--sm2-leading-title)',
  color: 'var(--sm2-ink)',
  margin: 0,
};

const h2Style: CSSProperties = {
  fontFamily: 'var(--sm2-font-display)',
  fontSize: 'var(--sm2-text-md)',
  fontWeight: 600,
  lineHeight: 'var(--sm2-leading-title)',
  color: 'var(--sm2-ink)',
  margin: 0,
};

/**
 * A COMPOSIÇÃO DA HEROÍNA no vidro 192² (`Viewport 64×64×3`) — canvas Pet
 * (`docs/design/wireframes/pet/identidade/`, D-P2/D-P3/D-P4), medidas em CSS px:
 *
 *  · **sprite 256² a 128, centrado** (`left/top 32`) — 0,5× em DPR 1, 1× em
 *    DPR 2, a MESMA escala da Home (DECISÕES §18 P2 a): uma criatura, um
 *    tamanho. Antes ele esticava ao vidro (192 = 0,75×), e três escalas da
 *    mesma arte (Home 0,5×, Ficha 0,75×, anterior 0,19×) liam como três
 *    criaturas.
 *  · **aura 96² a 2× (192 = o vidro inteiro), atrás, a opacidade 1** — o
 *    PNG já traz o alfa; nenhuma opacidade no aparelho (Home F1). A 96² é a
 *    derivada da rodada 2 (`auraForElement(el, 96)`, R2-3, 21/09/2026); sem
 *    ela cai na 128² e o corte de X3 b volta (a 2× o anel mede 256, 32 px de
 *    cada lado fora — `AURA_128`).
 *  · **sigilo de classe 192² a 48 (0,25×)**, canto superior esquerdo a 8 px,
 *    à frente da aura — só quando a classe do estágio traz `sigilo`
 *    (`classTitle.ts`); nunca solto no aparelho (D6).
 */
const HERO: CSSProperties = {
  position: 'absolute', left: 32, top: 32, width: 128, height: 128, imageRendering: 'pixelated',
};
const AURA: CSSProperties = {
  position: 'absolute', left: 0, top: 0, width: 192, height: 192, maxWidth: 'none', imageRendering: 'pixelated',
};
const AURA_128: CSSProperties = {
  // `maxWidth: 'none'`: o preflight (`img { max-width: 100% }`) encolhia a aura
  // para os 192 do vidro — medido no browser (largura 192 em vez de 256).
  ...AURA, left: -32, top: -32, width: 256, height: 256,
};
const SIGIL: CSSProperties = {
  position: 'absolute', left: 8, top: 8, width: 48, height: 48,
};

/**
 * EMBLEMAS DE CONQUISTA — I12 (02/10/2026, pedido do dono): saem do visor
 * (D-P5, "dentro de um box") e viram uma GRADE de emblemas SOLTOS sobre o
 * fundo da folha, maiores: arte 64² a 64 CSS (1× nativo — escala inteira),
 * célula com alvo de toque ≥ 48 e o nome CURTO embaixo. Os nove aparecem
 * sempre; o FECHADO fica em tom apagado por filtro (cinza + escurecido) e por
 * legenda `muted` — NUNCA por opacidade, que reprova o contraste do nome. Sem
 * cadeado e sem "faltam N": posse, nunca dívida (E5/13.7). Tocar abre COMO se
 * ganha (H9), por `aria-pressed`/linha de detalhe — não por hover.
 */
const EMBLEM_SIZE = 64;
const EMBLEM_COLS = 3;

/**
 * Uma habilidade. `basica`/`especial` viram PALAVRA ("Básica · custo baixo") e
 * o poder — quando o motor devolve um — segue como número com `tabular-nums`,
 * porque ali o número É a informação (dois ataques se comparam por ele).
 */
function SkillRow({ skill, isPt }: { skill: StageSkill; isPt: boolean }) {
  const nome = isPt ? skill.nome.pt : skill.nome.en;
  const especial = skill.tipo !== 'basica';
  const tipo = especial ? tx('Especial', 'Special') : tx('Básica', 'Basic');
  const custo = skill.custo === 'baixo' ? tx('custo baixo', 'low cost') : tx('custo alto', 'high cost');
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      {/* 04/10/2026 (decisão do dono): a skill básica usa o raio de status em pixel (`ui-status`). */}
      {especial
        ? <Icon name="auto_awesome" size={24} fill={1} tone="gold" />
        : <PixelIcon src={STATUS_ICON_ART.raio} size={24} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <p style={{ ...sm2Text, fontWeight: 500, margin: 0, flex: 1, minWidth: 0 }}>
            {nome}
            {typeof skill.poder === 'number' && (
              <span className="sm2-num" style={{ ...sm2Hint, marginLeft: 8 }}>
                {isPt ? `poder ${skill.poder}` : `power ${skill.poder}`}
              </span>
            )}
          </p>
        </div>
        <p style={{ ...sm2Hint, marginTop: 2 }}>{`${tipo} · ${custo}`}</p>
      </div>
    </div>
  );
}

type Progresso = { nivel: number; agora: number; meta: number | null; bits: number; pontos: number };
/** Nível atual, barra até o próximo e o que ele paga. Tom de posse: "agora / alvo", nunca "faltam N". */
function EmblemaDetalhe({ id, p, isPt }: { id: AchievementId; p?: Progresso; isPt: boolean }) {
  const L = (t: { pt: string; en: string }) => (isPt ? t.pt : txEn(t.en));
  return (
    <>
      <p style={{ ...sm2Text, margin: 0 }}><strong>{L(ACHIEVEMENT_LABELS[id])}</strong>{p && p.nivel > 0 && <span data-emblem-nivel>{` · ${tx('Nível', 'Level')} ${ROMANO[p.nivel]}`}</span>}</p>
      <p style={{ ...sm2Hint, margin: 0 }}>{L(ACHIEVEMENT_HOW[id])}</p>
      {p && p.nivel < 3 && (p.meta === null
        ? <p style={{ ...sm2Hint, margin: 0 }}>{tx('Nível {n} ainda não disponível.', 'Level {n} not available yet.').replace('{n}', ROMANO[p.nivel + 1])}</p>
        : (
          <>
            <div role="progressbar" aria-label={`${tx('Nível', 'Level')} ${ROMANO[p.nivel + 1]}`} aria-valuemin={0} aria-valuemax={p.meta} aria-valuenow={Math.min(p.agora, p.meta)}
              style={{ height: 12, borderRadius: 'var(--sm2-radius-sm)', overflow: 'hidden', background: 'var(--sm2-surface-2)', border: '1px solid var(--sm2-muted)', boxSizing: 'border-box' }}>
              <div style={{ width: `${Math.min(100, p.agora * 100 / p.meta)}%`, height: '100%', background: 'var(--sm2-primary-fill)' }} />
            </div>
            <p data-emblem-meta style={{ ...sm2Hint, margin: 0 }}><span className="sm2-num">{Math.min(p.agora, p.meta)} / {p.meta}</span> {L(achievementUnit(id))}</p>
            <p data-emblem-premio style={{ ...sm2Text, margin: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span>{`${tx('Nível', 'Level')} ${ROMANO[p.nivel + 1]}:`}</span>
              <BitsAmount value={p.bits} size={20} />
              <img src={ACHIEVEMENT_POINTS_ICON} alt="" aria-hidden="true" width={20} height={20} style={{ imageRendering: 'pixelated' }} />
              <span className="sm2-num">{p.pontos}</span><span>{tx('Pontos', 'Points')}</span>
            </p>
          </>
        ))}
      {/* A decoração do nível 3 ainda não tem arte: só se promete onde o nível 3 existe. */}
      {achievementTargetAt(id, 3) !== null && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Decoração exclusiva no nível 3: recompensa em breve.', 'Exclusive decoration at level 3: reward coming soon.')}</p>}
    </>
  );
}
const ROMANO = ['', 'I', 'II', 'III'];

export function PetPage({
  stages,
  dominantElement, achievements = [], achievementPoints, achievementLevels, achievementProgress, recompensa, unlockedEvolutions, currentStageId, demoCharacterId, petName,
  savedSkills, fichaJornada, petSeed, onSkillsComputed, savedClassTitles, onClassTitlesComputed,
  savedCompanheiro, onCompanheiroComputed, language = 'pt-BR', headingLevel = 1,
}: PetPageProps) {
  const isPt = language === 'pt-BR';
  const H = headingLevel === 2 ? 'h2' : 'h1';
  const L = (t: { pt: string; en: string }) => (isPt ? t.pt : txEn(t.en));

  const [emblemaSel, setEmblemaSel] = useState<AchievementId | null>(null);
  const abertos = ACHIEVEMENT_IDS.filter(id => achievements.includes(id));
  const rotuloConquistas = isPt
    ? `Conquistas · ${abertos.length} de ${ACHIEVEMENT_IDS.length}`
    : `Achievements · ${abertos.length} of ${ACHIEVEMENT_IDS.length}`;
  const [skills, setSkills] = useState<Record<FichaStage, StageSkills> | null>(savedSkills ?? null);
  const [classTitles, setClassTitles] = useState<Record<FichaStage, ClassTitle> | null>(savedClassTitles ?? null);
  const [companheiro, setCompanheiro] = useState<CompanheiroVisivel | null>(savedCompanheiro ?? null);
  useEffect(() => {
    let vivo = true;
    (async () => {
      // try/catch obrigatório: um perfil salvo corrompido faria isto virar
      // unhandled rejection e a seção de skills sumiria sem sinal nenhum.
      // A página tem que ficar de pé mostrando as formas — as skills são o
      // extra, não o conteúdo principal.
      try {
        const saved = readJson<(OracleInput & { seed: number }) | null>(STORAGE_KEYS.SOULMON_PROFILE, null);
        if (!saved?.soulProfile) return;
        // Importa só o que a página precisa (ficha → skills). Puxar o barril
        // `soulProfile` inteiro arrastava a astronomy-engine e o pool de 2.000
        // criaturas do bestiário — ~144 KB gzip e ~18 ms de linhagem — para
        // renderizar duas skills que custam 0,06 ms e dependem só da ficha.
        const [{ buildFichaESkills }, { identityKey, perfilEhDoPet }] = await Promise.all([
          import('../utils/soulProfile/ficha/fromInput'),
          import('../utils/soulProfile/identity'),
        ]);
        if (!perfilEhDoPet(saved, petSeed)) return;
        const { fichaByStage, stageSkills, dominantElement } = buildFichaESkills(saved, identityKey(saved), fichaJornada);
        if (!vivo) return;
        setSkills(stageSkills);
        // guarda no save: o perfil do oráculo vive só no localStorage e não
        // sobe para a nuvem, então sem este cache um aparelho novo (ou um save
        // restaurado) mostrava as formas e perdia as habilidades em silêncio.
        onSkillsComputed?.(stageSkills);

        // O companheiro (Fase 3, decisão 2): a MESMA captura do pipeline
        // (`selectCompanion` sobre a ficha mega, semente = identidade), reduzida
        // ao nome PT+EN. Síncrono e barato; falhar aqui não tira nada da tela.
        try {
          const [{ selectCompanion }, { companheiroVisivel }] = await Promise.all([
            import('../utils/soulProfile/ficha/capture'),
            import('../utils/soulProfile/ficha/companheiro'),
          ]);
          const visivel = companheiroVisivel(selectCompanion(fichaByStage.mega, identityKey(saved)));
          if (!vivo) return;
          if (visivel) {
            setCompanheiro(visivel);
            onCompanheiroComputed?.(visivel);
          }
        } catch {
          // sem companheiro é melhor que sem página
        }

        // Poder REAL via `calcularSkill` do motor — puxa o registro completo
        // do class-system, por isso vem DEPOIS e não bloqueia a primeira
        // pintura da tela. Se falhar (import, ficha degenerada), a página
        // segue com o par qualitativo que já está na tela.
        try {
          const { withRealPowerAllStages } = await import('../utils/soulProfile/ficha/realSkillPower');
          const comPoder = await withRealPowerAllStages(fichaByStage, stageSkills);
          if (!vivo) return;
          setSkills(comPoder as Record<FichaStage, StageSkills>);
          onSkillsComputed?.(comPoder as Record<FichaStage, StageSkills>);
        } catch {
          // fica com o par qualitativo — nunca some skill nenhuma por causa disto
        }

        // Classe por estágio — mesmo motor, mesma ficha, mesmo cuidado: falhar
        // aqui nunca pode tirar formas/skills da tela.
        try {
          const { computeClassTitlesAllStages } = await import('../utils/soulProfile/ficha/classTitle');
          const titulos = await computeClassTitlesAllStages(fichaByStage, dominantElement);
          if (!vivo) return;
          setClassTitles(titulos as Record<FichaStage, ClassTitle>);
          onClassTitlesComputed?.(titulos as Record<FichaStage, ClassTitle>);
        } catch {
          // sem classe é melhor que sem página
        }
      } catch {
        // segue com o que veio do save (se veio) — as formas continuam na tela
      }
    })();
    return () => { vivo = false; };
    }, [onSkillsComputed, onClassTitlesComputed, onCompanheiroComputed, fichaJornada, petSeed]);

  // Só as formas JÁ desbloqueadas, em ordem de estágio — nunca as futuras.
  const formas = useMemo(() => {
    const unlocked = new Set(unlockedEvolutions);
    return stages
      .filter(s => unlocked.has(creatureFormId(s)))
      .sort((a, b) =>
        FICHA_STAGE_ORDER.indexOf(getStageLevel(creatureFormId(a)) as FichaStage) -
        FICHA_STAGE_ORDER.indexOf(getStageLevel(creatureFormId(b)) as FichaStage));
  }, [stages, unlockedEvolutions]);

  // A heroína: a forma ATUAL. Se o save aponta para uma forma que não está na
  // lista desbloqueada (save antigo), cai na última alcançada — a tela nunca
  // fica sem protagonista.
  const atual = formas.find(f => creatureFormId(f) === currentStageId) ?? formas[formas.length - 1] ?? null;
  const heroSrc = atual ? getSpriteForStage(creatureFormId(atual), demoCharacterId) : undefined;
  const heroScale = usePetScaleStyle(currentStageId, heroSrc);

  const nome = petName ?? tx('Seu Soulmon', 'Your Soulmon');
  const classeAtual = atual ? classTitles?.[getStageLevel(creatureFormId(atual)) as FichaStage] : undefined;
  /** A aura 96² (R2-3) quando existe; senão a 128² com o corte declarado. */
  const aura = auraForElement(dominantElement, 96);
  const auraStyle = aura && aura === auraForElement(dominantElement, 128) ? AURA_128 : AURA;
  const skillsAtuais = atual ? skills?.[getStageLevel(creatureFormId(atual)) as FichaStage] : undefined;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 24 }}>

      {/* R8-i (04/10/2026): UM "i" por tela, no canto superior direito — habilidades e conquistas. */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: -24 }}>
        <InfoTip language={language} label={tx('Como funciona esta tela', 'How this screen works')} align="right" style={{ minHeight: 24 }}>
          {skillsAtuais && (
            <InfoTipSection title={tx('Habilidades', 'Skills')}>
              {[skillsAtuais.basica, skillsAtuais.especial].map((sk, i) => (
                <span key={i} style={{ display: 'block', marginBottom: i === 0 ? 4 : 0 }}>
                  <em>{isPt ? sk.nome.pt : sk.nome.en}:</em> {isPt ? sk.descricao.pt : sk.descricao.en}
                </span>
              ))}
            </InfoTipSection>
          )}
          <InfoTipSection title={tx('Conquistas', 'Achievements')} last>
            {tx('Toque num emblema para ver como ganhá-lo. Os apagados ainda não foram abertos — não há pressa e nada se perde.', 'Tap an emblem to see how to earn it. The dimmed ones are not open yet — take your time, and nothing is ever lost.')}
          </InfoTipSection>
        </InfoTip>
      </div>

      {/* ─────────── A HEROÍNA ─────────── */}
      {atual ? (
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Viewport
            width={64}
            height={64}
            scale={3}
            bare
            label={isPt ? `${nome}, forma atual` : `${nome}, current form`}
            screenStyle={{ position: 'relative' }}
          >
            {aura && <img src={aura} alt="" aria-hidden="true" data-aura style={auraStyle} />}
            <img src={heroSrc!} alt="" data-hero style={{ ...HERO, ...heroScale }} />
            {classeAtual?.sigilo && sigilArt(classeAtual.sigilo) && (
              <img src={sigilArt(classeAtual.sigilo)} alt="" aria-hidden="true" data-sigil={classeAtual.sigilo} style={SIGIL} />
            )}
          </Viewport>

          {/* Emblemas de CONQUISTA (I12): grade solta, sem box. Ver o bloco
              `EMBLEM_SIZE`. A contagem de POSSE é a linha quieta (E5/13.7). */}
          <section
            aria-label={rotuloConquistas}
            data-emblem-grid
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%', maxWidth: 420 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <p className="sm2-num" data-achievements-count style={{ ...sm2Hint, textAlign: 'center' }}>{rotuloConquistas}</p>
            </div>
            {achievementPoints !== undefined && (
              <p data-achievement-points style={{ ...sm2Hint, display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
                <img src={ACHIEVEMENT_POINTS_ICON} alt="" aria-hidden="true" width={20} height={20} style={{ imageRendering: 'pixelated' }} />
                <span className="sm2-num">{achievementPoints}</span>
                <span>{tx('Pontos de Conquista', 'Achievement Points')}</span>
              </p>
            )}
            {recompensa}
            <ul
              style={{
                listStyle: 'none', margin: 0, padding: 0, width: '100%',
                display: 'grid', gridTemplateColumns: `repeat(${EMBLEM_COLS}, minmax(0, 1fr))`, gap: 8,
              }}
            >
              {ACHIEVEMENT_IDS.map((id, i) => {
                const aberto = achievements.includes(id);
                const nomeCompleto = L(ACHIEVEMENT_LABELS[id]);
                const curto = nomeCompleto.split(' — ')[0];
                const arte = emblemArt(id);
                const sel = emblemaSel === id;
                return (
                  <li key={id} style={{ display: 'flex', order: 2 * Math.floor(i / EMBLEM_COLS) }}>
                    <button
                      type="button"
                      data-emblem-cell={id}
                      data-locked={aberto ? undefined : 'true'}
                      aria-pressed={sel}
                      aria-label={`${nomeCompleto} — ${aberto ? `${tx('Nível', 'Level')} ${ROMANO[achievementLevels?.[id] ?? 1]}` : tx('ainda fechada', 'not open yet')}`}
                      onClick={() => setEmblemaSel(sel ? null : id)}
                      style={{
                        flex: 1, minWidth: 0, minHeight: 48, padding: '8px 4px', boxSizing: 'border-box',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                        background: 'transparent', cursor: 'pointer', borderRadius: 'var(--sm2-radius-md)',
                        border: `1px solid ${sel ? 'var(--sm2-primary-ink)' : 'transparent'}`,
                      }}
                    >
                      {arte ? (
                        <img
                          src={arte}
                          alt=""
                          aria-hidden="true"
                          width={EMBLEM_SIZE}
                          height={EMBLEM_SIZE}
                          data-emblem={aberto ? id : undefined}
                          style={{
                            imageRendering: 'pixelated', display: 'block',
                            filter: aberto ? undefined : 'grayscale(1) brightness(0.55)',
                          }}
                        />
                      ) : (
                        /* Sem arte própria ainda (`EMBLEMAS_SEM_ARTE`): o ícone dos Pontos de Conquista segura o lugar. */
                        <span aria-hidden="true" style={{ width: EMBLEM_SIZE, height: EMBLEM_SIZE, display: 'grid', placeItems: 'center' }}>
                          <img src={ACHIEVEMENT_POINTS_ICON} alt="" width={40} height={40} style={{ imageRendering: 'pixelated', filter: aberto ? undefined : 'grayscale(1) brightness(0.55)' }} />
                        </span>
                      )}
                      <span
                        style={{
                          ...sm2Hint, textAlign: 'center', lineHeight: 'var(--sm2-leading-body)',
                          color: aberto ? 'var(--sm2-ink)' : 'var(--sm2-muted)', fontWeight: aberto ? 600 : 400,
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {curto}
                      </span>
                      {(achievementLevels?.[id] ?? 0) > 0 && (
                        <span data-emblem-level className="sm2-num" style={sm2Hint}>{`${tx('Nível', 'Level')} ${ROMANO[achievementLevels![id]!]}`}</span>
                      )}
                    </button>
                  </li>
                );
              })}
              {/* Detalhe do emblema tocado, logo abaixo da fileira dele (`order`): são 36, no fim da grade ninguém veria. */}
              <li data-emblem-how aria-live="polite"
                style={{ gridColumn: '1 / -1', display: 'grid', gap: 6, textAlign: 'center', order: emblemaSel ? 2 * Math.floor(ACHIEVEMENT_IDS.indexOf(emblemaSel) / EMBLEM_COLS) + 1 : 999 }}>
                {emblemaSel && <EmblemaDetalhe id={emblemaSel} p={achievementProgress?.[emblemaSel]} isPt={isPt} />}
              </li>
            </ul>
          </section>

          <div style={{ textAlign: 'center', maxWidth: 420 }}>
            <H style={h1Style}>{atual.name}</H>
            {/* Só o estágio: uma palavra nomeada, nenhum número — e nunca a
                classe (decisão 3 do plano do Oráculo; ver o cabeçalho). */}
            <p style={{ ...sm2Hint, marginTop: 4 }}>
              {L(atual.stageName)}
            </p>
            <p style={{ ...sm2Text, marginTop: 12 }}>{L(atual.description)}</p>
          </div>
        </section>
      ) : (
        <section style={{ ...card, textAlign: 'center' }}>
          <Icon name="egg" size={48} tone="muted" />
          {/* O ESTADO VAZIO também tem `<h1>`: sem ele esta tela ficava sem
              heading nenhum, e é justamente o estado em que a pessoa mais
              precisa saber onde está. */}
          <H style={{ ...h1Style, fontSize: 'var(--sm2-text-lg)', marginTop: 8 }}>
            {tx('Seu Soulmon', 'Your Soulmon')}
          </H>
          <p style={{ ...sm2Text, marginTop: 8 }}>
            {tx('Nenhuma forma revelada ainda.', 'No form revealed yet.')}
          </p>
          <p style={{ ...sm2Hint, marginTop: 4 }}>
            {tx('Cuide do seu Soulmon: a primeira forma aparece aqui assim que seu Soulmon evoluir.', 'Care for your Soulmon: the first form shows up here as soon as it evolves.')}
          </p>
        </section>
      )}

      {/* ─────────── O que ela sabe fazer ─────────── */}
      {skillsAtuais && (
        <section style={card}>
          <h2 style={{ ...h2Style, marginBottom: 14 }}>
            {tx('O que seu Soulmon sabe fazer', 'What they can do')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <SkillRow skill={skillsAtuais.basica} isPt={isPt} />
            <SkillRow skill={skillsAtuais.especial} isPt={isPt} />
          </div>
        </section>
      )}

      {/* ─────────── O companheiro ─────────── */}
      {/* Decisão 2 (PLANO-ORACULO.md §9): visível e NOMEADO. Só o nome e uma
          linha de mundo — nada de poder, afinidade ou família do class-system
          (ficha invisível, decisão 3). Voz do mundo: descreve a criatura
          (L1/L2), nunca a pessoa; "companheiro/companion", nunca "parceiro"
          (vocabulário canônico §12). Na Ficha, e não na Home: é a tela que já
          recomputa a ficha e já cacheia o que dela se mostra — nenhum campo
          novo no HUD, nenhuma arte nova. */}
      {companheiro && (
        <section style={card} data-companheiro={companheiro.id}>
          <h2 style={{ ...h2Style, marginBottom: 8 }}>
            {tx('Quem anda junto', 'Who walks alongside')}
          </h2>
          <p style={{ ...sm2Text, fontWeight: 500, margin: 0 }}>{L(companheiro.nome)}</p>
          <p style={{ ...sm2Hint, marginTop: 4 }}>
            {tx('Assentou perto do seu Soulmon e ficou. Não foi escolhido — veio por afinidade.', 'It settled near your Soulmon and stayed. Not chosen — it came by affinity.')}
          </p>
        </section>
      )}
    </div>
  );
}
