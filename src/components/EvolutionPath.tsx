/**
 * EVOLUÇÃO — a árvore, e a criatura como heroína dela.
 * ===================================================
 *
 * REVAMP. Três coisas mudaram de APRESENTAÇÃO (nenhuma regra mudou):
 *
 * 1. **A criatura abre a tela**, dentro do `<Viewport>` — o elemento de marca —
 *    em escala inteira, e a ação dominante da página (o CADEADO de evolução)
 *    mora logo abaixo dela, como um botão de verdade com 44px. O cadeado
 *    continua também no nó ATUAL do grafo, que é o gesto que a regra descreve
 *    ("tocar na criatura atual alterna `evolutionLocked`"); o botão é o mesmo
 *    estado, dito em palavras, para quem não descobre o gesto.
 *
 * 2. **O progresso virou PALAVRA.** Era `3/7 dias` numa barra. Agora é
 *    "Faltam 4 dias completos" / "Pronto para evoluir" — a frase que responde à
 *    única pergunta que o jogador faz nesta tela. A barra ficou como apoio
 *    visual, não como o portador do dado.
 *
 * 3. **Os atributos tinham DOIS desenhos na mesma tela** (PNG pixel-art no
 *    "alinhamento atual" e SVG inline no seletor de galho — o achado do
 *    inventário, `docs/PLANO-DESIGN.md` §4.3). Unificado no SVG inline de
 *    `AlignmentIcons`: é arte nossa, é vetor e RECOLORE, que é justamente o
 *    que o PNG não fazia quando o botão ativo pinta o fundo com a cor do
 *    atributo.
 *
 * PRESERVADO integralmente: a árvore por galho, o tronco rookie compartilhado,
 * o Ultra atrás dos 3 megas, o cadeado `evolutionLocked`, a degeneração com
 * dupla confirmação, o spoiler-guard das formas futuras, o galho previsto e o
 * desempate por ritmo de cuidado, e a situação de cada nó dita em PALAVRAS no
 * `aria-label` (WCAG 1.4.1: cor e posição nunca são o único portador).
 */
import { isDesktopStore, noSalesLine } from '../utils/desktopStore';
import { EvolutionRing } from './EvolutionRing';
import { emphasizeSoulFragment } from './ui/SoulFragmentTerm';
import { EvolveButton, rotuloEvoluir } from './pixel/EvolveButton';
import { Fragment, useState, useMemo, useEffect, useRef, type CSSProperties } from 'react';
import { SoulNode, type SoulNodeVisual } from './evolution/SoulNode';
import { NODE_SIZE, slotDaForma } from './evolution/nodeArt';
import { useMolduraAtiva } from '../contexts/UiSkinContext';
import { FormasAlternativasSheet, nomeDaVariante } from './evolution/FormasAlternativasSheet';
import { altSpriteKey, type FormaAltEquipada, type FormasAlt } from '../utils/formasAlternativas';
import { getSpriteForStage, type StarterId } from '../utils/sprites';
import { inicialNaoEvolui } from '../utils/inicioBB';
import { isBBStage, BB_EVOLVE_MIN_BOND } from '../utils/bbStage';
import { useAdmin } from '../utils/adminFlag';
import { canManualRetry, cardState, displaySprite, emptySpriteLibrary, type SpriteCardState, type SpriteLibrary } from '../utils/spriteLibrary';
import { spriteFailText, spriteText } from '../utils/spriteCopy';
import { pointsToEvolve } from '../utils/spriteTrigger';
import { creatureFormId, type CreatureStage, type LText } from '../utils/oracle';
import { AVAILABLE_BRANCHES, canReachUltra, megasLiberadas, ULTRA_MEGA_IDS, ULTRA_PATIENCE_POINTS } from '../types/progression';
import { gaugeTravadaPelasMegas } from '../utils/evolutionGauge';
import { canSwitchLaterally } from '../utils/trocaLateral';
import { forecastNodeId, stageLevelIndex } from '../utils/evolutionForecast';
import { dailyGaugeCap } from '../utils/evolutionGauge';
import { fragmentBarLabel, fragmentTodayHint, fragmentHowText } from '../utils/soulFragment';
import { SoulFragmentIcon } from './ui/SoulFragmentIcon';
import { ALIGN_TO_ATTR, ATTR_LABEL, ATTR_COLOR, ARVORE_COR, ATTR_INK, ULTRA_COLOR } from '../types/attributes';
import { PowerIcon, HarmonyIcon, BenevolenceIcon } from './AlignmentIcons';
import { EstagioIcone } from './ui/EstagioIcone';
/* A varredura de 400 ms mudou de casa: o dono dela é o dono do visor
   (`ui/Viewport.tsx`), porque a spec pede a MESMA sintonia em dois call-sites
   — esta página e o visor da Home (`CompanionHUD`). Hook duplicado com um
   número que tem gêmeo no CSS é como os dois lados divergem em silêncio. */
import { Viewport, usePrefersReducedMotion, useVarreduraDeSintonia } from './ui/Viewport';
import { auraForElement } from '../utils/attackFxArt';
import { PLACEHOLDER_ART } from '../utils/placeholderArt';
import { HUD_ART } from '../utils/hudArt';
import { RitualDialog } from './ritual/RitualKit';
/* `useIsOnline` já é o dono da leitura de rede neste app (o selo "SEM SINAL").
   O card `OFFLINE` da spec (§2.2) precisa da MESMA resposta — um segundo
   `navigator.onLine` aqui seria a cópia do footgun 9 na sua forma mais boba. */
import { useIsOnline } from './ui/OfflineSeal';
import { Icon } from './ui/Icon';
import { EvoBar } from './evolution/EvoBar';
import cadeadoAberto from '../assets/soulmon/evo/cadeado-B-aberto.png';
import cadeadoFechado from '../assets/soulmon/evo/cadeado-B-fechado.png';
import { InfoTip, ModalInfo } from './ui/InfoTip';
import { playVisorTune } from '../utils/sounds';
import { sm2Button, sm2Hint, sm2Text, SM2_SHADOW_CARD } from './form/FormKit';
import { tx } from '../utils/i18n';

/** Dono (26/12/2026): "Cancelar" é sempre só texto sublinhado, sem arte nem caixa. */
const cancelarTexto: CSSProperties = { ...sm2Button('quiet'), textDecoration: 'underline', textUnderlineOffset: 3 };

type Attr = 'power' | 'harmony' | 'benevolence';
// ALIGN_TO_ATTR mudou para types/attributes.ts quando o EvoTrail da Home
// passou a precisar do mesmo mapa (footgun 9: cópia diverge em silêncio).
const ATTR_ORDER: Attr[] = ['power', 'harmony', 'benevolence'];

/** I11 (02/10/2026): cada caminho tem COR (`ATTR_COLOR` p/ glifo/linha,
 *  `ATTR_INK` p/ texto — fonte única, nenhum token novo) e GLIFO (o desenho
 *  único de `AlignmentIcons`, 20px da escala). Decorativo: o nome vem em texto. */
function AttrGlyph({ attr, size = 20 }: { attr: Attr; size?: 20 | 24 }) {
  const c = ATTR_COLOR[attr];
  const Glyph = attr === 'power' ? PowerIcon : attr === 'harmony' ? HarmonyIcon : BenevolenceIcon;
  return <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}><Glyph size={size} color={c} /></span>;
}

interface EvolutionPathProps {
  /** Id da forma atual ('rookie' | 'champion-power' | ... | 'ultra'). */
  currentStageId: string;
  currentBranch: Attr;
  powerPoints: number;
  harmonyPoints: number;
  benevolencePoints: number;
  /** 🧬 Pontos do gauge de evolução já creditados (`utils/evolutionGauge.ts`). */
  evolutionPoints: number;
  /** Prévia de HOJE (já no teto diário): entra no gauge na próxima virada. */
  todayGauge?: number;
  /** WP4.29 — a forma seguinte está incubando (D-G8c). Com a barra cheia e a
   *  incubação correndo, o toque NÃO evolui: a página tem de dizer por quê,
   *  senão repete o defeito que o `MANUAL_EVOLUTION` já custou uma vez — barra
   *  cheia, nada acontece, lê como defeito. */
  incubating?: boolean;
  /** Só na forma BB: o Vínculo já abriu a evolução (`bbEvolveReady`). O BB não tem gauge. */
  bbPronto?: boolean;
  /** Pontos para encher o gauge do estágio (`gaugeGoalFor`). 0 no topo. */
  gaugeGoal: number;
  /** 🌀 Buff do Glitchtama ativo: instante (ms) em que expira; ausente = sem buff (`utils/glitchtamaBuff.ts`). */
  glitchtamaBuffAte?: number;
  /** 🌟 Buff do Golden Glitchtama ativo: instante (ms) em que expira (`utils/goldenGlitchtama.ts`). */
  goldenBuffAte?: number;
  onDegenerate?: (targetStageId: string) => void;
  /** Troca lateral (mesmo nível, outra forma já desbloqueada): grátis, sem queda. */
  onSwitchForm?: (targetStageId: string, elemento?: string) => void;
  /** As 11 formas ÚNICAS do jogador (utils/oracle.ts). */
  stages: CreatureStage[];
  /** Linha de sprite genérica (fallback visual — ver utils/sprites.ts). */
  eggType?: StarterId;
  /** Modo demo (utils/monetization.ts): personagem pré-pronto escolhido — sobrepõe eggType no sprite. */
  demoCharacterId?: string;
  /** Início BB (D8): o inicial grátis só segue além do rookie assinando — o texto diz isso em vez de "fica como é". */
  evolucaoPaga?: boolean;
  /** Conta paga que ainda está com um inicial (`revelacaoPendente`): o texto convida a revelar em vez de dizer que nada muda. */
  revelacaoPendente?: boolean;
  unlockedEvolutions?: string[];
  /** Evolution padlock: tapping the CURRENT Soulmon toggles it. */
  evolutionLocked?: boolean;
  onToggleEvolutionLock?: () => void;
  /**
   * O JOGADOR dispara a evolução tocando na criatura com a barra cheia
   * (regra 🔒 do CLAUDE.md, `MANUAL_EVOLUTION`). É o mesmo `handleEvolveRequest`
   * do HUD da Home; aqui o visor da forma atual é o gesto (V2). Ausente = o
   * visor só alterna o cadeado.
   */
  onEvolveRequest?: () => void;
  language?: 'pt-BR' | 'en-US';
  /** Ritmo de cuidado — desempata o galho quando os atributos empatam. */
  carePattern?: { emoji: string; namePt: string; nameEn: string } | null;
  /** Galho que a próxima evolução vai seguir, já resolvido. */
  forecastBranch?: Attr;
  /** Acervo de sprites gerados (`utils/spriteLibrary.ts`). Ausente = tudo na
   *  arte de reserva, que é o piso e nunca é erro. */
  spriteLibrary?: SpriteLibrary;
  /** FORMAS ALTERNATIVAS (05/11/2026): o acervo REAL (com as chaves `forma@elemento`); `spriteLibrary` é o do visor. */
  spriteLibraryReal?: SpriteLibrary;
  formasAlt?: FormasAlt;
  formaAltEquipada?: FormaAltEquipada;
  onEquipFormaAlt?: (formId: string, elemento: string) => void;
  /** Elemento dominante do oráculo (`soulmonMeta.dominantElement`): desenha a
   *  aura elemental atrás da criatura, dentro do visor (D9, 15/09/2026 — a
   *  primeira e única chamada da arte de `fx-ataque/`). Ausente = sem aura. */
  dominantElement?: string;
  /** "Sintonizar o Visor" — a adoção do sprite próprio é gesto do JOGADOR. */
  onTuneVisor?: (formId: string) => void;
  /** "Voltar ao traço antigo" — devolve a reserva sem apagar o sprite pago. */
  onRevertVisor?: (formId: string) => void;
  /** O jogador chegou a ver o selo `NOVO` desta forma (X-3). */
  onSeenTune?: (formId: string) => void;
  /** "Tentar de novo" da forma atual. Ausente = o botao nao aparece. */
  onRetrySprite?: (formId: string) => void;
  /**
   * Formas com lote VIVO agora (`useSpriteGeneration().generating`). É o que
   * torna o card `GERANDO` (§2.2) alcançável: sem esta prop ele existia na
   * copy e em `cardState` e não aparecia em runtime — o mesmo defeito X-3 que
   * o selo `NOVO` teve.
   *
   * **202 do servidor não chega aqui como falha**: `spriteRunner` trata
   * `pending` como "outro aparelho está desenhando", sem gravar falha nenhuma
   * — então a forma continua em `RESERVA`, nunca em erro (Invariante nº 1).
   */
  generatingSprites?: readonly string[];
}

const card: CSSProperties = {
  backgroundColor: 'var(--sm2-surface)',
  border: '1px solid var(--sm2-line)',
  borderRadius: 12,
  boxShadow: SM2_SHADOW_CARD,
  padding: 16,
};

/**
 * O ANUNCIO da sintonia — visivel so para leitor de tela.
 *
 * Nao ha classe utilitaria para isto no projeto (`index.css` e pre-compilado;
 * classe que nao existe la nao aplica nada — footgun 1), e abrir regra nova no
 * fim do arquivo e justamente o que a sentinela de movimento reduzido proibe.
 * Entao a caixa vem inline, que e a saida que o proprio footgun 1 recomenda.
 *
 * Nao usa `display:none` nem `visibility:hidden`: os dois TIRAM o no da arvore
 * de acessibilidade, e um `aria-live` fora da arvore nunca anuncia nada — e a
 * forma mais comum de um anuncio "existir" no DOM e nao existir no ouvido.
 */
const soParaLeitor: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const sectionLabel: CSSProperties = {
  ...sm2Hint,
  letterSpacing: '.06em',
  textTransform: 'uppercase',
};

/** Conectores da árvore (24/11/2026): branch RETO em CSS, sem imagem — tronco, traço horizontal e 3 descidas (Poder · Harmonia · Benevolência) na cor do ramo.
 *  `split` sai da forma atual; `join` é o espelho vertical (`.sm2-evo-ligacao--join`). Decorativo (aria-hidden). */
function TreeLinks({ mode, currentBranch }: { mode: 'split' | 'join'; currentBranch: Attr }) {
  const vars = { ['--sm2-evo-poder' as string]: ARVORE_COR.power, ['--sm2-evo-harmonia' as string]: ARVORE_COR.harmony, ['--sm2-evo-bene' as string]: ARVORE_COR.benevolence } as CSSProperties;
  // Classes escritas por extenso (o contrato de CSS só enxerga literais, não template strings).
  const descidas = [['sm2-evo-lig__descida--esq', ATTR_ORDER[0]], ['sm2-evo-lig__descida--meio', ATTR_ORDER[1]], ['sm2-evo-lig__descida--dir', ATTR_ORDER[2]]] as const;
  return (
    <div
      aria-hidden="true"
      data-testid={`sm-arvore-ligacao-${mode}`}
      className={mode === 'join' ? 'sm2-evo-ligacao sm2-evo-ligacao--join' : 'sm2-evo-ligacao'}
      style={vars}
    >
      <span className="sm2-evo-lig__tronco" data-conector="tronco" />
      <span className="sm2-evo-lig__barra" data-conector="barra" />
      {descidas.map(([classe, a]) => (
        <span
          key={a}
          data-conector={a === currentBranch ? 'ativo' : 'inativo'}
          data-conector-ramo={a}
          className={`sm2-evo-lig__descida ${classe}`}
          style={{ backgroundColor: ARVORE_COR[a] }}
        />
      ))}
    </div>
  );
}

/** Onde o "?" fica: o centro do nó. */
const centroDoNo = { left: 0, right: 0, top: 0, height: NODE_SIZE };

export function EvolutionPath({
  currentStageId,
  currentBranch,
  powerPoints,
  harmonyPoints,
  benevolencePoints,
  evolutionPoints,
  todayGauge = 0,
  incubating = false,
  bbPronto = false,
  gaugeGoal,
  glitchtamaBuffAte,
  goldenBuffAte,
  onDegenerate,
  onSwitchForm,
  stages,
  demoCharacterId,
  evolucaoPaga = false,
  revelacaoPendente = false,
  unlockedEvolutions = [],
  evolutionLocked = false,
  onToggleEvolutionLock,
  onEvolveRequest,
  language = 'en-US',
  forecastBranch,
  spriteLibrary,
  spriteLibraryReal,
  formasAlt,
  formaAltEquipada,
  onEquipFormaAlt,
  dominantElement,
  onTuneVisor,
  onRevertVisor,
  onSeenTune,
  onRetrySprite,
  generatingSprites,
}: EvolutionPathProps) {
  const comArte = useMolduraAtiva();
  const isPt = language === 'pt-BR';
  // PRÉVIA DE FORMA FUTURA = SÓ ADMIN (14/10/2026, pedido do dono): a arte de uma forma
  // só é gerada perto de evoluir, então para o jogador comum a forma futura é "???" sem
  // arte, sem id de arte no DOM e sem o gesto de revelar. A flag vem do servidor
  // (`utils/adminFlag.ts`), nunca do aparelho.
  const isAdmin = useAdmin();
  // Os 5 iniciais não evoluem (um sprite só): a página mostra só a forma deles. Exceção: o BB que vai virar um (Início BB).
  const naoEvolui = inicialNaoEvolui(demoCharacterId, currentStageId);
  /* Forma BB (item 15, 25/11/2026): ela não está na árvore do Oráculo. Aparece pequena ao lado do nó do rookie, que é a PRÓXIMA forma
     (ainda oculta); não há gauge nem galho previsto — quem abre a evolução é o Vínculo (`utils/bbStage.ts`). */
  const ehBB = isBBStage(currentStageId);
  // O BB fica na árvore para sempre (01/12/2026): save com a arte dele ou nascido BB, em qualquer estágio.
  const arteBB = (spriteLibraryReal?.sprites.bb ?? spriteLibrary?.sprites.bb)?.url;
  const temNoBB = ehBB || !!arteBB || unlockedEvolutions.includes('bb');
  // Empate = mais de um atributo no topo. É quando o ritmo de cuidado decide.
  const topAttr = Math.max(powerPoints, harmonyPoints, benevolencePoints);
  const isTie = topAttr > 0
    && [powerPoints, harmonyPoints, benevolencePoints].filter(v => v === topAttr).length > 1;
  const L = (t: LText) => (isPt ? t.pt : t.en);
  const unlockedSet = useMemo(() => new Set(unlockedEvolutions), [unlockedEvolutions]);
  const [confirmDegenerate, setConfirmDegenerate] = useState<{ id: string; name: string; isSecondConfirm: boolean; elemento?: string; lateral?: { evolution: CreatureStage; sprite?: string } } | null>(null);
  // Locked evolutions are hidden behind a "?" (spoiler guard). The user can
  // reveal one (shown darkened) after confirming; this local set resets when
  // they leave the screen (the component unmounts on navigation).
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [confirmReveal, setConfirmReveal] = useState<CreatureStage | null>(null);
  /** O modal da forma tocada (09/11/2026): `degenerar` (forma de nível abaixo), `equipar` (mesmo nível) ou `ver` (nível acima, só leitura). */
  const [opcoes, setOpcoes] = useState<{ evolution: CreatureStage; modo: 'degenerar' | 'equipar' | 'ver' } | null>(null);

  /** Bebê e Rookie não têm formas alternativas: o toque abre só a imagem grande (dono, 01/12/2026). */
  const [zoom, setZoom] = useState<{ nome: string; sprite: string } | null>(null);

  const handleRevealConfirm = () => {
    if (confirmReveal) setRevealed(prev => new Set(prev).add(creatureFormId(confirmReveal)));
    setConfirmReveal(null);
  };

  const rookie = stages.find(s => s.stage === 'rookie');
  const ultra = stages.find(s => s.stage === 'ultra');
  const getBranchPath = (branch: Attr): CreatureStage[] =>
    stages.filter(s => s.branch && ALIGN_TO_ATTR[s.branch] === branch);

  const megaIds = ATTR_ORDER.map(a => `mega-${a}`);
  const areAllMegasUnlocked = megaIds.every(id => unlockedSet.has(id));
  /* WP4.2 (decisão D6) — o Ultra deixou de exigir que o jogador machucasse a
     criatura de propósito. São DOIS caminhos agora, e o cartão tem de mostrar
     a regra única (16/11/2026): as três megas liberadas e depois a barra do Ultra
     (`ULTRA_PATIENCE_DAYS` dias de teto). A regra é de `canReachUltra`, dona da árvore — aqui
     não se decide critério nenhum. */
  const podeChegarAoUltra = canReachUltra({ unlockedEvolutions });

  const caminhos = ATTR_ORDER.map(a => ({ attr: a, path: getBranchPath(a) }));
  const arvoreVazia = caminhos.every(c => c.path.length === 0);

  const formaAtual = stages.find(s => creatureFormId(s) === currentStageId);

  /**
   * A criatura ATUAL: sprite PRÓPRIO só quando ele já foi adotado. Enquanto o
   * jogador não sintoniza (ou depois de ele voltar ao traço antigo),
   * `displaySprite` devolve `null` e a arte de reserva assume — que é o piso do
   * Invariante nº 1, e nunca um erro.
   */
  const acervo = spriteLibrary ?? emptySpriteLibrary();
  /* E2 (QA rodada 2): URL própria que falhou ao carregar (offline, cache do
     provedor fora) cai na reserva em vez de deixar o vidro quebrado. */
  const [spriteQuebrado, setSpriteQuebrado] = useState<string | null>(null);
  const spriteProprioAtual = displaySprite(acervo, currentStageId)?.url;
  const spriteAtual = (spriteProprioAtual && spriteProprioAtual !== spriteQuebrado ? spriteProprioAtual : undefined)
    ?? getSpriteForStage(currentStageId, demoCharacterId);
  const auraElemental = auraForElement(dominantElement);
  // A sintonia: o fade de 120ms vive na classe do `<img>`; a varredura de
  // 400ms precisa de um elemento próprio, que só existe enquanto ela passa.
  const movimentoReduzido = usePrefersReducedMotion();
  const varrendoSintonia = useVarreduraDeSintonia(spriteAtual, movimentoReduzido);

  /* ── O CHIADO CURTO da sintonia (spec §2.3.1) ────────────────────────────
     O terceiro terço da sintonia, ao lado da varredura de 400 ms e do fade de
     120 ms. A spec dizia que "a ocasião A já usa" este som; não usava — não
     existia som de sintonia nenhum no projeto. É a 10ª divergência doc↔código,
     registrada por extenso no JSDoc de `playVisorTune` (`utils/sounds.ts`).

     **Preso ao `varrendoSintonia`, e não à troca de `spriteAtual`.** Não é
     economia de linha: é o que ATA o som à imagem. `useVarreduraDeSintonia` já
     concentra as três regras da sintonia (só na troca, nunca na montagem; uma
     vez só; e nada sob movimento reduzido). Um segundo gatilho lendo o sprite
     por conta própria seria uma quarta cópia dessas regras, divergindo em
     silêncio (footgun 9) — e a primeira coisa a divergir seria justamente o
     caso de acessibilidade abaixo.

     **Movimento reduzido silencia o chiado — de propósito.** A WCAG 2.3.3 é
     sobre movimento, não sobre som, e nada na norma obriga a cortar áudio
     aqui. A decisão é de coerência diegética: este som não é um aviso, é o
     RUÍDO DO APARELHO sintonizando — a trilha sonora da faixa que atravessa a
     tela. Sob `prefers-reduced-motion` a faixa não chega a nascer, e um chiado
     sem a varredura correspondente vira um barulho órfão, sem nada na tela que
     o explique: o usuário que pediu menos movimento receberia MAIS ruído
     inexplicado, não menos. O outro caminho — tocar sempre, argumentando que
     som não é movimento — só faria sentido se o chiado carregasse informação
     que a imagem não carrega. Não carrega: o anúncio para leitor de tela
     ('Visor sintonizado', logo abaixo) é quem faz esse trabalho, e ele
     continua de pé nos dois casos. Nada de acessibilidade se perde no corte.

     O mudo (`STORAGE_KEYS.SOUND_MUTED`) é o outro gate, e mora no `play()` do
     `sounds.ts` — aqui não se pergunta por ele. */
  useEffect(() => {
    if (varrendoSintonia) playVisorTune();
  }, [varrendoSintonia]);
  // "Iminente" é contra `required` (4/5/5/6) — o número que os dois portões de
  // evolução manual leem. Desde 06/09/2026 a BARRA desta página também: a prop
  // se chama `gateDays` e recebe o mesmo `required`. Enquanto ela era alimentada
  // por `daysToEvolve` (o campo morto que o WP4.1 apagou), "iminente" e "faltam
  // N" mediam réguas diferentes na MESMA tela — o cartão dizia que a evolução
  // estava a um dia enquanto a barra dizia que faltavam seis.
  /* O lote vivo e a rede: os dois eram LITERAIS aqui (`[]` e `true`), e por
     isso `GERANDO` e `OFFLINE` — que existem na copy e em `cardState` desde o
     começo — nunca podiam aparecer. Nenhum estado novo foi inventado; o que
     faltava era a entrada verdadeira. */
  const gerando = generatingSprites ?? [];
  const online = useIsOnline();
  const estadoAtual = cardState(acervo, currentStageId, {
    generating: gerando,
    imminent: pointsToEvolve(currentStageId, evolutionPoints, unlockedEvolutions) <= dailyGaugeCap(currentStageId),
    reachable: true,
    online,
    // X-3: o selo `NOVO` existia na copy e em `cardState`, mas era INALCANÇÁVEL
    // em runtime — ninguém passava `unseen`, e nada no save marcava "visto".
    unseen: acervo.tunedUnseen.includes(currentStageId),
  });

  /**
   * O ANÚNCIO DA SINTONIA (§6, literal): "ao concluir, um `aria-live="polite"`
   * único anuncia 'Visor sintonizado' / 'Visor tuned'. (…) troca sem palavra
   * nenhuma é exatamente o que o X4 derrubou."
   *
   * **Por que o gatilho é a TRANSIÇÃO DE ESTADO, e não a troca do sprite.** A
   * varredura pode acompanhar qualquer troca de sprite — inclusive uma
   * evolução, em que o bicho vira outro bicho. Uma faixa de luz ali continua
   * lendo bem; a frase "Visor sintonizado" seria uma MENTIRA. `A_SINTONIZAR →
   * adotado` é o único caminho que o ato de sintonizar produz, e este
   * componente já o calcula — nenhum dono de estado novo foi inventado.
   *
   * Vale para os DOIS caminhos que a spec cita: o clique em "Sintonizar o
   * Visor" e a adoção automática do prazo, que chega aqui pelo mesmo estado.
   *
   * O anúncio nasce da conclusão OBSERVADA: abrir a página com a forma já
   * adotada não anuncia nada. Anúncio em toda montagem vira ruído ambiental, e
   * leitor de tela que vira ruído para de ser ouvido.
   */
  const estadoAnterior = useRef<SpriteCardState | null>(null);
  const [sintonizouAgora, setSintonizouAgora] = useState(false);
  useEffect(() => {
    const adotado = (e: SpriteCardState | null) => e === 'PROPRIO' || e === 'NOVO';
    const antes = estadoAnterior.current;
    estadoAnterior.current = estadoAtual;
    if (antes === 'A_SINTONIZAR' && adotado(estadoAtual)) setSintonizouAgora(true);
    // Sair da adoção (voltar ao traço antigo, ou um sprite novo chegando) apaga
    // a frase: `aria-live` só reanuncia quando o conteúdo MUDA, e uma frase que
    // nunca sai do DOM anunciaria uma vez e ficaria muda para sempre depois.
    else if (!adotado(estadoAtual)) setSintonizouAgora(false);
  }, [estadoAtual]);

  /* Ver o card É ter visto. A marca sai do save aqui, e não num toque: o
     achado é sobre quem NÃO age — exigir um clique para limpar deixaria o selo
     acumulado para sempre em quem só passa os olhos. */
  useEffect(() => {
    if (estadoAtual === 'NOVO') onSeenTune?.(currentStageId);
  }, [estadoAtual, currentStageId, onSeenTune]);


  /**
   * A FALHA DE CREDENCIAL (401 / 403), que ate 84209ded chegava aqui como
   * `error` generico e saia da tela como NADA: arte de reserva e silencio.
   *
   * **Por que isto NAO virou estado novo de `SpriteCardState`.** O enum
   * responde a uma pergunta so — em que estado esta a ARTE desta forma — e a
   * ordem das perguntas em `cardState` e a regra que faz o terminal calar o
   * "estou gerando". Credencial nao e um estado da arte: a arte esta em
   * RESERVA, exatamente como esta quando o lote simplesmente ainda nao rodou.
   * Um `CREDENCIAL_*` teria de ser inserido nessa ordem e, onde entrasse,
   * apagaria informacao verdadeira — antes de `RESERVA_VESPERA` engoliria a
   * vespera (que e quem promove o "Tentar de novo" a botao de texto real);
   * depois dela, nunca apareceria na vespera, que e justamente quando o
   * jogador mais precisa saber por que o traco nao veio. E seriam DOIS
   * estados que se comportam como RESERVA em todo o resto.
   *
   * O MOTIVO e um eixo ORTOGONAL ao estado, e `spriteFailText` ja o modela
   * assim: devolve `null` para tudo que ja tem card proprio ou que nao pede
   * gesto nenhum. Aqui ele so precisava de superficie.
   *
   * O portao e `RESERVA`/`RESERVA_VESPERA` de proposito: fora deles a falha
   * gravada esta VELHA (o sprite chegou, ou o teto fechou a forma) e repetir
   * "entre de novo" seria mentir em cima de um card que ja diz outra coisa.
   * E nenhum dos dois e terminal — a frase do RESERVA_FINAL nao entra aqui.
   */
  const avisoCredencial = (() => {
    if (estadoAtual !== 'RESERVA' && estadoAtual !== 'RESERVA_VESPERA') return null;
    const falha = acervo.failures[currentStageId];
    return falha ? spriteFailText(falha.kind, language) : null;
  })();
  // O botao vale para 401 e 403 (nenhum e terminal), mas continua obedecendo
  // cooldown e teto manual: quem decide e `canManualRetry`, nao esta tela.
  const podeRetentar = avisoCredencial != null && canManualRetry(acervo, currentStageId);

  /**
   * O nó que a página JÁ dizia em texto ("Seguindo para Harmonia"), agora
   * marcado também no grafo. Reapresentação: `forecastBranch` vem pronto de
   * quem chama; aqui só se acha o primeiro nó ainda não alcançado do galho
   * previsto — e só quando o galho exibido É o previsto.
   */
  const forecastStageId = ehBB
    ? 'rookie'
    : forecastBranch
      ? forecastNodeId(currentStageId, getBranchPath(forecastBranch).map(s => creatureFormId(s)))
      : null;

  const handleDegenerateClick = (evolution: CreatureStage, elemento?: string) => {
    setConfirmDegenerate({ id: creatureFormId(evolution), name: evolution.name, isSecondConfirm: false, elemento });
  };

  const handleSwitchClick = (evolution: CreatureStage, elemento: string, sprite?: string) => {
    setConfirmDegenerate({ id: creatureFormId(evolution), name: nomeDaVariante(evolution.name, elemento, isPt), isSecondConfirm: false, lateral: { evolution, sprite }, elemento });
  };
  /** Cancelar, X e Esc na troca voltam à lista de formas, não à árvore. */
  const voltarALista = () => {
    if (confirmDegenerate?.lateral) setOpcoes({ evolution: confirmDegenerate.lateral.evolution, modo: 'equipar' });
    setConfirmDegenerate(null);
  };
  const nomeFormaAtual = nomeDaVariante(
    stages.find(s => creatureFormId(s) === currentStageId)?.name ?? '',
    (formasAlt?.[currentStageId]?.length ? formaAltEquipada?.[currentStageId] ?? formasAlt[currentStageId][0] : undefined) ?? '__atual', isPt);

  /* O elemento escolhido no modal vale DEPOIS da troca: a forma de destino já é a atual, e equipar a forma atual aplica elemento,
     ataque e especial (#651, `trocarFormaCompleta`). Os dois `setState` do App enfileiram em ordem. */
  const equiparDepois = (id: string, elemento?: string) => { if (elemento && elemento !== '__atual') onEquipFormaAlt?.(id, elemento); };

  const handleDegenerateConfirm = () => {
    if (confirmDegenerate?.lateral) {
      onSwitchForm?.(confirmDegenerate.id, confirmDegenerate.elemento);
      setConfirmDegenerate(null);
    } else if (confirmDegenerate?.isSecondConfirm) {
      onDegenerate?.(confirmDegenerate.id);
      equiparDepois(confirmDegenerate.id, confirmDegenerate.elemento);
      setConfirmDegenerate(null);
    } else {
      setConfirmDegenerate({ ...confirmDegenerate!, isSecondConfirm: true });
    }
  };

  // ── O progresso, em PALAVRAS. `Math.max(0, …)` porque `perfectDays` pode
  //    passar do requisito enquanto a evolução está travada — e "faltam -2"
  //    seria um jeito criativo de dizer "pronto". ──
  const faltam = Math.max(0, gaugeGoal - evolutionPoints);
  /* 16/11/2026: no mega, a barra do Ultra só existe com as três megas liberadas — antes disso a página mostra quantas faltam. */
  const ultraTravado = gaugeTravadaPelasMegas(currentStageId, unlockedEvolutions);
  const megasFeitas = megasLiberadas(unlockedEvolutions);
  const prontoParaEvoluir = ehBB ? bbPronto : !naoEvolui && !ultraTravado && faltam === 0;
  const ratio = gaugeGoal > 0
    ? Math.min(1, evolutionPoints / gaugeGoal)
    : 1;
  const ratioComHoje = gaugeGoal > 0
    ? Math.min(1, (evolutionPoints + todayGauge) / gaugeGoal)
    : 1;
  const textoSegurada = tx('Evolução segurada. O caminho continua somando, mas a evolução está segurada. Segurar a forma não protege os corações.', 'Evolution on hold. The path keeps adding up, but evolution is on hold. Holding the form doesn’t shield the hearts.');
  const fraseProgresso = prontoParaEvoluir && incubating
    /* INCUBAÇÃO (D-G8c). Vem ANTES do cadeado porque é o estado mais recente:
       a barra encheu agora e a forma está sendo feita. As três metades que o
       parecer R-N exige estão aqui — leva um tempo · volta quando quiser ·
       nada se perde —, e sem número nem unidade de tempo (R-I). */
    /* 💎 31/10/2026: "incubando" agora é o CRISTAL — o jogador tocou Evoluir e a forma nova está sendo desenhada. */
    ? tx('Seu Soulmon está no cristal, evoluindo. A forma nova está tomando corpo — volte quando quiser, ela espera por você.', 'Your Soulmon is in the crystal, evolving. The new form is taking shape — come back whenever you like, it waits for you.')
    : prontoParaEvoluir
    ? (evolutionLocked
        /* Copy §3.3 (21/09/2026): a linha canônica da §5.7, verbatim. O "mas
           você segurou" que estava aqui punha a pessoa como causa de um MAS —
           o começo do caminho "você travou a evolução dele" (§13 ❌). */
        ? tx('Ele espera. Esperar não tira nada dele.', 'He waits. Waiting takes nothing from him.')
        /* ⚠️ Dizia "Pronto para evoluir na virada do dia" — FALSO desde que
           `MANUAL_EVOLUTION = true` (`types/progression.ts`): a virada NUNCA
           evolui sozinha, e o ramo que fazia isso em `utils/dailyReset.ts` está
           atrás do `!MANUAL_EVOLUTION`, morto. Quem espera a virada não vê
           nada acontecer — e a barra fica cheia, o que faz parecer defeito.
           Copy §3.1: "O padrão está pronto. Ele espera você encostar." — o
           padrão espera, não expira (nunca "não perca"). A 2ª oração continua
           ensinando o gesto: `evolucaoManual.contract.test.ts` exige. */
        : tx('O padrão está pronto. Ele espera você encostar. Toque no seu Soulmon para evoluir.', 'The pattern is ready. It waits for you to touch it. Tap your Soulmon to evolve.'))
    : '';

  /* O TOQUE no visor (V2): com a barra cheia e o cadeado aberto, evolui; nos
     outros casos alterna o cadeado. O rótulo diz qual dos dois vai acontecer
     — "tap to lock" num visor que também evolui era o gesto duplo sem nome. */
  // `!incubating`: com a forma ainda tomando corpo o toque não evolui — e o
  // rótulo abaixo passa a dizer isso, em vez de prometer um gesto que o
  // `handleEvolve` vai recusar em silêncio.
  const evoluiNoToque = prontoParaEvoluir && !incubating && !evolutionLocked && Boolean(onEvolveRequest);
  const acaoDoVisor = evoluiNoToque ? onEvolveRequest : onToggleEvolutionLock;
  const nomeAtual = formaAtual?.name ?? tx('Seu Soulmon', 'Your Soulmon');
  const rotuloDoVisor = `${nomeAtual}, ${tx('forma atual', 'current form')}. ${
    prontoParaEvoluir && incubating
      ? tx('A próxima forma está tomando corpo', 'The next form is taking shape')
      : evoluiNoToque
      ? tx('Pronto — toque para evoluir', 'Ready — tap to evolve')
      : !onToggleEvolutionLock
        ? ''
        : evolutionLocked
          ? tx('Evolução segurada, toque para liberar', 'Evolution on hold, tap to release')
          : tx('Evolução liberada, toque para segurar', 'Evolution unlocked, tap to hold')
  }`.trim().replace(/\.$/, '');
  /* Copy §3.2/§3.3: o gesto tem nome próprio — "Encostar" é dizer "pode ir"
     (§5.7); "Segurar"/"Soltar" são o par do cadeado. Nunca "travar"/"lock" em
     texto de jogador: trancar implica custo, e §5.7 proíbe dizer que mudar de
     forma custa alguma coisa. */
  const tituloDoVisor = evoluiNoToque
    ? tx('Encostar', 'Touch it')
    : evolutionLocked ? tx('Soltar', 'Release') : tx('Segurar', 'Hold');
  /* Rodada 7 (I4/I5): os pontos viram NÚMERO dentro das pílulas dos ramos; o
     que lidera (sozinho, com pontos) ganha brilho na cor dele. Empate = ninguém
     brilha — destacar um seria mentir sobre uma disputa aberta. */
  const pontosDe = (a: Attr) => (a === 'power' ? powerPoints : a === 'harmony' ? harmonyPoints : benevolencePoints);
  const lider: Attr | null = !isTie && topAttr > 0 ? (ATTR_ORDER.find(a => pontosDe(a) === topAttr) ?? null) : null;

  /* ── O ESTADO DA ARTE, forma por forma (§2.2) ──────────────────────────────
     Até aqui a página dizia o estado do sprite só da forma ATUAL. A spec põe o
     estado em CADA card da árvore — é a superfície onde "quem meu bicho vai
     ser" já mora, e a única que fala de falha (o visor não tem estado de erro,
     §2.1).

     `reachable` é a pergunta "esta forma já teve OCASIÃO?", e ela é literal:
     tem sprite, tem falha gravada, está gerando agora, é a atual ou é a
     próxima prevista. Sem isso, toda forma futura viraria `RESERVA` com um
     "Tentar de novo" ao lado — e a UI estaria oferecendo gerar a árvore
     inteira com um toque, que é exatamente a decisão do dono (geração
     incremental) revertida pela tela (§2.2, `DISTANTE` sem botão). */
  const teveOcasiao = (stageId: string, isCurrent: boolean, isForecast: boolean) =>
    isCurrent || isForecast
    || Boolean(acervo.sprites[stageId]) || Boolean(acervo.failures[stageId])
    || gerando.includes(stageId);

  const estadoDoNo = (stageId: string, isCurrent: boolean, isForecast: boolean): SpriteCardState =>
    cardState(acervo, stageId, {
      generating: gerando,
      /* A véspera promove o "Tentar de novo" a botão de texto real, e só na
         forma ATUAL e na próxima prevista — nas outras não há urgência a
         comunicar. Continua saindo de `pointsToEvolve`, que é o dono da conta
         contra `required`; hoje `gateDays` traz o mesmo número, mas quem manda
         é a função, não a prop (§3.1). */
      imminent: (isCurrent || isForecast) && pointsToEvolve(currentStageId, evolutionPoints, unlockedEvolutions) <= dailyGaugeCap(currentStageId),
      reachable: teveOcasiao(stageId, isCurrent, isForecast),
      online,
      unseen: acervo.tunedUnseen.includes(stageId),
    });

  const estadoTexto: CSSProperties = { ...sm2Hint, margin: '4px 0 0', color: 'var(--sm2-ink)', opacity: 0.85 };

  /* D1 (15/09/2026): o pago recebe o rookie gerado e as formas seguintes sob
     demanda. Enquanto uma forma está GERANDO o visor mostra o cristal apagado (rookie) ou
     aceso (as demais); quando a geração parou de vez (`RESERVA_FINAL`) mostra
     o glitch. Só para quem NÃO é personagem pronto — o demo tem a arte da linha
     e ela é a identidade dele. Fora desses dois estados, a reserva continua
     sendo o piso (Invariante nº 1). */
  const placeholderDoNo = (stageId: string, estado: SpriteCardState): string | undefined => {
    if (demoCharacterId) return undefined;
    if (estado === 'GERANDO') return stageId === 'rookie' ? PLACEHOLDER_ART.dormant : PLACEHOLDER_ART.forming;
    if (estado === 'RESERVA_FINAL') return PLACEHOLDER_ART.glitch;
    return undefined;
  };

  /* Os 3 pontos do `GERANDO`, FORA da moldura do nó (§2.2) e quadrados, não
     bolinhas — a regra do marcador de novidade deste projeto. Sob movimento
     reduzido eles ficam estáticos (§6), e a animação reusa o `@keyframes pulse`
     que o `index.css` já tem: nenhuma regra nova de CSS (footgun 1). */
  const pontosPulsando = (
    <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4, marginLeft: 6, verticalAlign: 'middle' }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: 5, height: 5, borderRadius: 2,
            backgroundColor: 'var(--sm2-muted)',
            animation: movimentoReduzido ? undefined : `pulse 1.4s ${i * 0.18}s ease-in-out infinite`,
          }}
        />
      ))}
    </span>
  );

  /**
   * A linha de estado de um nó. `null` é a resposta da maioria — `PROPRIO` não
   * diz nada, porque um card que anuncia normalidade é ruído.
   *
   * O "Tentar de novo" nasce de `canManualRetry` (teto de 3 por forma, cooldown
   * de 60 s, terminais), nunca de "o card está em reserva": botão que sempre
   * falha é pior que botão ausente.
   */
  const linhaDeEstado = (stageId: string, estado: SpriteCardState, hidden: boolean) => {
    // O spoiler-guard esconde o NOME e a ARTE, não o fato de o Oráculo estar
    // trabalhando — a posição do nó já está na tela, então uma frase de estado
    // não entrega nada a mais. A exceção é `DISTANTE`: "Ainda não revelado"
    // embaixo de um card que já diz "???" e "BLOQUEADA" é a mesma coisa dita
    // três vezes.
    if (hidden && estado === 'DISTANTE') return null;
    /* "Tentar de novo" pede DUAS coisas, e a segunda é a que faltava: que algo
       tenha sido TENTADO. `canManualRetry` responde `true` para uma forma
       virgem (não há falha, não há teto, não há cooldown correndo) — e um
       botão de retentativa numa forma que nunca partiu não é retentativa, é o
       "gerar a árvore num toque" que o §2.2 proíbe. */
    const podeRetentarNó = Boolean(onRetrySprite)
      && Boolean(acervo.failures[stageId])
      && canManualRetry(acervo, stageId);
    const testid = `sm-estado-${stageId}`;
    switch (estado) {
      case 'PROPRIO':
        return null;
      case 'NOVO':
        return <p style={estadoTexto} data-testid={testid}>{spriteText('new', language)}</p>;
      case 'A_SINTONIZAR':
        // O BOTÃO mora num lugar só — o card da forma atual, logo abaixo do
        // visor. Aqui é só o mesmo recado, no nó a que ele pertence.
        return <p style={estadoTexto} data-testid={testid}>{spriteText('tuneReady', language)}</p>;
      case 'GERANDO':
        return (
          <p style={estadoTexto} data-testid={testid}>
            {spriteText('drawing', language)}
            {pontosPulsando}
          </p>
        );
      case 'OFFLINE':
        return <p style={estadoTexto} data-testid={testid}>{spriteText('offline', language)}</p>;
      case 'DISTANTE':
        return <p style={estadoTexto} data-testid={testid}>{spriteText('locked', language)}</p>;
      case 'RESERVA_FINAL':
        // Sem botão, de propósito, e o texto diz POR QUÊ: 402/409 indistinguível
        // de escolha de arte é o pagante não saber que falhou (X1).
        return <p style={estadoTexto} data-testid={testid} role="status">{spriteText('final', language)}</p>;
      case 'RESERVA_VESPERA':
        // Sem falha gravada, "ficou com o traço antigo" seria MENTIRA: nada
        // ficou, o lote ainda nem partiu. Card mudo é a resposta certa —
        // reserva não é erro, é o piso (Invariante nº 1).
        if (!acervo.failures[stageId]) return null;
        return (
          <div data-testid={testid}>
            <p style={estadoTexto}>{spriteText('kept', language)}</p>
            {podeRetentarNó && (
              <button
                type="button"
                onClick={() => onRetrySprite?.(stageId)}
                style={{ ...sm2Button('outline'), marginTop: 8, minHeight: 44, minWidth: 200 }}
              >
                {spriteText('retry', language)}
              </button>
            )}
          </div>
        );
      case 'RESERVA':
        // Link DISCRETO (§2.2) — mas com 44 px de alvo real, que é o que o §6
        // cobra "mesmo sendo link de texto".
        return podeRetentarNó ? (
          <button
            type="button"
            data-testid={testid}
            onClick={() => onRetrySprite?.(stageId)}
            style={{
              ...sm2Hint,
              display: 'inline-flex', alignItems: 'center',
              background: 'none', border: 'none', padding: '0 8px',
              minHeight: 44, textDecoration: 'underline', cursor: 'pointer',
              color: 'var(--sm2-primary-ink)',
            }}
          >
            {spriteText('retry', language)}
          </button>
        ) : null;
    }
  };

  /**
   * Um nó da árvore: UM card SIS-03 por forma (canvas Evolução, `EvoArvore`),
   * com o NÓ em SVG por token à esquerda (D-E3) e nome / estágio / tags /
   * linha de estado à direita.
   *
   * NÃO existe regra nova aqui — `isCurrent`, `isReached`, `hidden`,
   * `isPreviousStage` e o galho previsto são exatamente os mesmos cálculos que
   * a página sempre fez; o que mudou é a superfície (coluna com linhas → cards;
   * cristal PNG → anel vetor + vidro circular).
   *
   * O nó da forma ATUAL não é botão (como o wireframe aprovado): o gesto do
   * cadeado mora no VISOR lá em cima (`role=button`) e no botão de 44 — dois
   * alvos para a mesma regra já bastam; um terceiro no card seria ruído de
   * foco. O nó OCULTO continua botão ("Reveal (spoiler)").
   */
  const renderEvolutionCard = (evolution: CreatureStage) => {
    const stageId = creatureFormId(evolution);
    const isCurrent = stageId === currentStageId;
    const isUltra = evolution.stage === 'ultra';
    const ramoAttr: Attr | null = !isUltra && evolution.stage !== 'rookie' && evolution.branch ? ALIGN_TO_ATTR[evolution.branch] : null;
    const isUltraMode = isUltra && !podeChegarAoUltra;
    const isRevealed = isAdmin && revealed.has(stageId);
    // "Reached" (shown) = the current form, an already-unlocked form, the
    // shared rookie trunk, or — for Ultra — once all 3 megas are unlocked.
    // Everything else is a spoiler-hidden future form.
    const isReached =
      isCurrent
      || unlockedSet.has(stageId)
      || (evolution.stage === 'rookie' && !ehBB)
      || (isUltra && podeChegarAoUltra);
    const hidden = !isReached && !isRevealed;
    // A stage the pet already passed through, on the branch it's CURRENTLY
    // on — offer to degenerate back to it.
    // Qualquer forma JÁ liberada de nível ABAIXO, de qualquer galho. O botão vive no
    // card da forma, na aba do galho dela. 09/11/2026 (dono): o rookie (tronco, sem galho) também.
    const isPreviousStage = isReached && !isCurrent && (evolution.stage === 'rookie' || Boolean(evolution.branch))
      && stageLevelIndex(stageId) < stageLevelIndex(currentStageId);
    // Mesmo nível, outra forma JÁ desbloqueada (qualquer galho): troca grátis.
    const isLateralSwitch = canSwitchLaterally({ currentStageId, targetStageId: stageId, unlockedEvolutions });

    const isForecast = !isReached && stageId === forecastStageId;
    const visual: SoulNodeVisual = isCurrent
      ? 'current'
      : isReached ? 'reached'
      : isForecast ? 'forecast'
      : 'locked';
    const estado = estadoDoNo(stageId, isCurrent, isForecast);
    /* 09/11/2026 (dono): tocar numa forma LIBERADA abre o modal. Nível abaixo do atual: "Degenerar para…"; mesmo nível: lista para
       equipar; nível acima (liberada, mas ainda não alcançada nesta vida): só ver. Forma trancada ("?") não abre nada. */
    const modoDoToque: 'degenerar' | 'equipar' | 'ver' | null = hidden || !isReached ? null
      : isPreviousStage ? 'degenerar'
      : (isCurrent || isLateralSwitch) ? 'equipar'
      : stageLevelIndex(stageId) > stageLevelIndex(currentStageId) ? 'ver'
      : null;
    // O Rookie abaixo da forma atual segue abrindo "Degenerar para…": é o único caminho de volta a ele.
    const soImagem = evolution.stage === 'rookie' && modoDoToque !== 'degenerar';
    const abrir = !modoDoToque ? undefined
      : soImagem ? () => { if (arteDoNo) setZoom({ nome: evolution.name, sprite: arteDoNo }); }
      : () => setOpcoes({ evolution, modo: modoDoToque });

    // Situação em PALAVRAS: a cor e a posição do nó não podem ser o único
    // portador da informação (WCAG 1.4.1).
    const situacao = isCurrent
      ? tx('forma atual', 'current form')
      : isReached ? tx('já alcançada', 'already reached')
      : isForecast ? tx('próxima prevista, ainda bloqueada', 'next forecast, still locked')
      : tx('bloqueada', 'locked');
    const nome = hidden ? tx('Evolução oculta', 'Hidden evolution') : evolution.name;
    // V2: o rótulo diz o que o TOQUE faz — e só quando há toque.
    const nodeLabel = hidden && isAdmin
      ? `${nome} — ${situacao}. ${tx('Revelar (spoiler)', 'Reveal (spoiler)')}`
      : `${nome} — ${situacao}${modoDoToque ? `. ${modoDoToque === 'degenerar' ? tx('Degenerar para…', 'Degenerate to…') : evolution.stage === 'rookie' ? tx('Ver imagem', 'See picture') : tx('Ver opções da forma', 'See form options')}` : ''}`;

    /* A arte dentro do vidro do nó (256² a 64):
       · oculto: só a SILHUETA, e só de uma arte que É a forma que vem — o
         sprite PRÓPRIO adotado ou, no demo, a arte da linha (a árvore do demo
         É a linha kaelen/orrin/thalindra; ali a "reserva" é a identidade).
         A arte de reserva por hash de quem ainda não tem sprite NÃO entra:
         mostraria a silhueta de uma criatura que não é a que vem (WP4.21).
         Sem arte verdadeira, vidro vazio;
       · visível: o sprite próprio adotado, senão o placeholder v3 enquanto o
         Oráculo desenha (D-E9), senão a arte de reserva — o piso, nunca erro
         (Invariante nº 1). `displaySprite` é quem sabe a diferença. */
    const spriteProprio = displaySprite(acervo, stageId)?.url;
    const arteVerdadeira = isAdmin
      ? (spriteProprio ?? (demoCharacterId ? getSpriteForStage(stageId, demoCharacterId) : undefined))
      : undefined;
    const arteDoNo = hidden
      ? arteVerdadeira
      : (spriteProprio
         ?? placeholderDoNo(stageId, estado)
         ?? getSpriteForStage(stageId, demoCharacterId)); // a linha vale em TODO nó, senão entra criatura alheia

    /** A etiqueta de estado do nó (D-E10): Rubik 12/600, 24 de altura, pílula
     *  `surface-2` + `muted`; CURRENT em `primary-soft` + `primary-ink`;
     *  ZENITH em `gold-ink`. Uma palavra, caixa alta, nunca uma cor só. */
    const tag = (texto: string, tone: 'muted' | 'current' | 'gold' = 'muted') => (
      <span
        style={{
          fontFamily: 'var(--sm2-font-text)',
          fontSize: 'var(--sm2-text-xs)',
          fontWeight: 700,
          letterSpacing: '.04em',
          lineHeight: 'var(--sm2-leading-body)',
          minHeight: 24,
          padding: '0 8px',
          borderRadius: 999,
          boxSizing: 'border-box',
          display: 'inline-flex',
          alignItems: 'center',
          backgroundColor: tone === 'current' ? 'color-mix(in srgb, var(--sm2-primary-ink) 30%, transparent)' : 'var(--sm2-surface-2)',
          color: tone === 'current' ? 'var(--sm2-ink)' : tone === 'gold' ? 'var(--sm2-gold-ink)' : 'var(--sm2-ink)',
        }}
      >
        {texto}
      </span>
    );

    return (
      <div
        key={stageId}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 0, inlineSize: '100%', maxInlineSize: '100%', boxSizing: 'border-box', textAlign: 'center' }}
        data-testid={`sm-no-${stageId}`}
        data-estagio={evolution.stage}
      >
        <div style={{ position: 'relative' }}>
          <SoulNode
            visual={visual}
            sprite={arteDoNo}
            silhouette={hidden && Boolean(arteVerdadeira)}
            busy={estado === 'GERANDO'}
            ringColor={isUltra ? ULTRA_COLOR : ramoAttr ? ATTR_COLOR[ramoAttr] : undefined}
            glowColor={(isCurrent || isForecast) && ramoAttr ? ARVORE_COR[ramoAttr] : undefined}
            label={nodeLabel}
            title={hidden && isAdmin ? tx('Revelar (spoiler)', 'Reveal (spoiler)') : nome}
            onClick={hidden && isAdmin ? () => setConfirmReveal(evolution) : abrir}
          />
          {hidden && (
            <span aria-hidden="true" data-testid={`sm-no-${stageId}-interrogacao`} style={{ position: 'absolute', zIndex: 2, ...centroDoNo, display: 'grid', placeItems: 'center', pointerEvents: 'none', ...sm2Text, fontWeight: 700, fontSize: 'var(--sm2-text-2xl)', color: 'var(--sm2-ink)', textShadow: '0 0 6px var(--sm2-surface-2)' }}>?</span>
          )}
        </div>
        {ramoAttr && <span aria-hidden="true" data-testid={`sm-tracinho-nome-${stageId}`} className="sm2-evo-tracinho" style={{ blockSize: 'var(--sm2-space-2)', ['--sm2-tracinho' as string]: ARVORE_COR[ramoAttr] } as CSSProperties} />}
        <p style={{ ...sm2Text, fontWeight: 500, margin: 0, fontSize: 'var(--sm2-evo-nome-fs, var(--sm2-text-sm))', color: isReached ? 'var(--sm2-ink)' : 'var(--sm2-ink)', overflowWrap: 'normal', wordBreak: 'keep-all', whiteSpace: 'nowrap', maxWidth: '100%', inlineSize: '100%', boxSizing: 'border-box', minInlineSize: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'safe center', gap: 4 }}>
          <span style={{ flex: 'none', display: 'inline-flex' }}><EstagioIcone forma={stageId} size={16} /></span>
          <span data-testid={`sm-nome-no-${stageId}`} title={hidden ? undefined : evolution.name} style={{ minInlineSize: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '0 1 auto' }}>{hidden ? '???' : evolution.name}</span>
        </p>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
          {isCurrent && tag(tx('ATUAL', 'CURRENT'), 'current')}
          {/* X3: o cadeado do jogador é "ON HOLD", nunca "LOCKED" — a coleção trancada é outra coisa (BLOQUEADA). */}
          {isCurrent && evolutionLocked && tag(tx('SEGURADA', 'ON HOLD'))}
          {isUltraMode && tag(tx('ZÊNITE', 'ZENITH'), 'gold')}
        </div>
        {/* A espiada NÃO persiste (só a sessão), e o card diz isso. */}
        {isRevealed && !isReached && (
          <p style={sm2Hint}>{tx('revelada só nesta sessão', 'revealed this session only')}</p>
        )}
        {/* O estado da ARTE desta forma (§2.2). */}
        {linhaDeEstado(stageId, estado, hidden)}
        {isUltraMode && (
          <InfoTip language={language} label={tx('Como chegar à forma Ultra', 'How to reach the Ultra form')} align="left" style={{ minHeight: 24, justifyContent: 'flex-start' }}>
            {isPt
              ? `Junte ${ULTRA_PATIENCE_POINTS} passos como Mega (qualquer uma, a contagem soma) e libere as ${ULTRA_MEGA_IDS.length} Megas.`
              : `Gather ${ULTRA_PATIENCE_POINTS} steps as a Mega (any of them, they add up) and unlock all ${ULTRA_MEGA_IDS.length} Megas.`}
          </InfoTip>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 24 }}>
      {zoom && (
        <RitualDialog label={zoom.nome} title={zoom.nome} onClose={() => setZoom(null)} zIndex={130} closeLabel={tx('Fechar', 'Close')} closeOnBackdrop>
          <img data-testid="sm-forma-zoom" src={zoom.sprite} alt={zoom.nome} style={{ width: '100%', maxHeight: '55vh', objectFit: 'contain', imageRendering: 'pixelated' }} />
        </RitualDialog>
      )}
      {opcoes && (() => {
        const fid = creatureFormId(opcoes.evolution);
        const real = spriteLibraryReal ?? acervo;
        const lista = formasAlt?.[fid]?.length ? formasAlt[fid] : ['__atual'];
        const itens = lista.map(el => ({
          elemento: el,
          sprite: el === '__atual'
            ? (displaySprite(real, fid)?.url ?? getSpriteForStage(fid, demoCharacterId))
            : (real.sprites[altSpriteKey(fid, el, formasAlt)]?.url),
        }));
        const noAtual = fid === currentStageId;
        return (
          <FormasAlternativasSheet
            isPt={isPt}
            formId={fid}
            nomeDaForma={opcoes.evolution.name}
            nomeDoEstagio={L(opcoes.evolution.stageName)}
            itens={itens}
            formasAlt={formasAlt}
            modo={opcoes.modo}
            equipada={formasAlt?.[fid]?.length ? formaAltEquipada?.[fid] : '__atual'}
            ehAtual={noAtual}
            onEquip={(el) => {
              const evo = opcoes.evolution;
              setOpcoes(null);
              if (opcoes.modo === 'degenerar') handleDegenerateClick(evo, el);
              else if (noAtual) { if (el !== '__atual') onEquipFormaAlt?.(fid, el); }
              else handleSwitchClick(evo, el, itens.find(i => i.elemento === el)?.sprite);
            }}
            onClose={() => setOpcoes(null)}
          />
        );
      })()}

      {/* Degeneração — dupla confirmação preservada, com foco preso e Escape
          (`RitualDialog`, o `.dlg` SIS-06 centrado do canvas `EvoEstados`).
          SEM primário (X8, D-E8), Cancel só texto sublinhado —
          a ação é do jogador, pedida duas vezes; o app nunca cobra. */}
      {confirmDegenerate?.lateral && (
        <RitualDialog
          label={tx('Trocar forma', 'Switch form')}
          cristal={{ title: tx('Trocar forma', 'Switch form') }}
          closeLabel={tx('Fechar', 'Close')}
          onClose={voltarALista}
          zIndex={120}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'start', gap: 'var(--sm2-space-2)' }}>
            {([['atual', currentStageId, nomeFormaAtual, spriteAtual], ['nova', confirmDegenerate.id, confirmDegenerate.name, confirmDegenerate.lateral.sprite]] as const).map(([qual, id, nome, sprite], i) => (
              <Fragment key={qual}>
                {i === 1 && <span style={{ height: NODE_SIZE, display: 'flex', alignItems: 'center' }}><Icon name="arrow_forward" size={24} tone="primary" /></span>}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--sm2-space-2)', minWidth: 0 }}>
                  <span aria-hidden="true"><SoulNode slot={slotDaForma(id)} visual={qual === 'atual' ? 'current' : 'reached'} sprite={sprite} label={nome} /></span>
                  <p data-testid={`sm-troca-${qual}`} style={{ ...sm2Text, fontWeight: 700, margin: 0, textAlign: 'center', maxWidth: '100%', overflowWrap: 'break-word' }}>{nome}</p>
                </div>
              </Fragment>
            ))}
          </div>
          <p style={{ ...sm2Text, margin: 0 }}>
            {isPt
              ? `Trocar para ${confirmDegenerate.name}? Sem custo: você pode voltar quando quiser.`
              : `Switch to ${confirmDegenerate.name}? No cost: you can switch back any time.`}
          </p>
          <div className="sm2-acoes">
            <button type="button" data-forma-trocar-confirmar onClick={handleDegenerateConfirm} style={sm2Button('primary')}>
              {tx('Trocar', 'Switch')}
            </button>
            <button type="button" onClick={voltarALista} style={cancelarTexto}>
              {tx('Cancelar', 'Cancel')}
            </button>
          </div>
        </RitualDialog>
      )}
      {confirmDegenerate && !confirmDegenerate.lateral && (
        <RitualDialog
          label={confirmDegenerate.isSecondConfirm
            ? tx('Aviso final', 'Final warning')
            : tx('Confirmar degeneração', 'Confirm degeneration')}
          onClose={() => setConfirmDegenerate(null)}
          zIndex={120}
        >
          <p style={{ ...sm2Text, fontWeight: 500, margin: 0 }}>
            {confirmDegenerate.isSecondConfirm
              ? tx('Aviso final', 'Final warning')
              : tx('Confirmar degeneração', 'Confirm degeneration')}
          </p>
          <p style={{ ...sm2Text, margin: 0 }}>
            {confirmDegenerate.isSecondConfirm
              ? (isPt
                  ? `Tem certeza absoluta que quer degenerar para ${confirmDegenerate.name}? Essa ação NÃO pode ser desfeita.`
                  : `Are you absolutely sure you want to degenerate to ${confirmDegenerate.name}? This action CANNOT be undone.`)
              : (isPt
                  ? `Quer degenerar para ${confirmDegenerate.name}? Você vai perder o progresso além deste estágio.`
                  : `Do you want to degenerate to ${confirmDegenerate.name}? You will lose all progress beyond this stage.`)}
          </p>
          <div className="sm2-acoes">
            <button type="button" onClick={handleDegenerateConfirm} style={sm2Button('danger')}>
              {confirmDegenerate.isSecondConfirm
                ? tx('Sim, degenerar', 'Yes, degenerate')
                : tx('Confirmar', 'Confirm')}
            </button>
            <button type="button" onClick={() => setConfirmDegenerate(null)} style={cancelarTexto}>
              {tx('Cancelar', 'Cancel')}
            </button>
          </div>
        </RitualDialog>
      )}

      {/* Spoiler-guard das formas futuras — o primário fica aqui, que não
          perde nada. */}
      {isAdmin && confirmReveal && (
        <RitualDialog
          label={tx('Revelar essa evolução?', 'Reveal this evolution?')}
          onClose={() => setConfirmReveal(null)}
          zIndex={120}
        >
          <p style={{ ...sm2Text, fontWeight: 500, margin: 0 }}>{tx('Revelar essa evolução?', 'Reveal this evolution?')}</p>
          <p style={{ ...sm2Text, margin: 0 }}>
            {tx('Evolução futura ainda não desbloqueada — espiar é spoiler. Ela aparece só nesta sessão e se esconde ao sair da tela.', "A future evolution you haven't unlocked yet — peeking is a spoiler. It shows this session only and hides again when you leave the screen.")}
          </p>
          <div className="sm2-acoes">
            <button type="button" onClick={handleRevealConfirm} style={{ ...sm2Button('primary') }}>
              {tx('Sim, revelar', 'Yes, reveal')}
            </button>
            <button type="button" onClick={() => setConfirmReveal(null)} style={cancelarTexto}>
              {tx('Cancelar', 'Cancel')}
            </button>
          </div>
        </RitualDialog>
      )}

      {/* ─────────── A HEROÍNA + A AÇÃO DOMINANTE ─────────── */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 4 }}>
        {/* O VISOR é o gesto (canvas Evolução D-E1/D-E4, regra 🔒 do
            CLAUDE.md: "tocar na criatura ATUAL alterna `evolutionLocked`";
            "destravado: o JOGADOR dispara, tocando na criatura com a barra
            cheia"). Um `<button>` de 200×200 em volta do `Viewport` decorativo
            (`aria-hidden`): o `Viewport` com `label` seria `role="img"`, e
            controle dentro de imagem some da árvore de acessibilidade. O
            rótulo diz o que o TOQUE faz (V2) — travar, destravar ou evoluir. */}
        <button
          type="button"
          data-visor-button
          onClick={acaoDoVisor}
          aria-pressed={evolutionLocked}
          aria-label={rotuloDoVisor}
          title={tituloDoVisor}
          style={{
            display: 'block', padding: 0, border: 'none', background: 'transparent',
            borderRadius: 'var(--sm2-radius-lg)', cursor: 'pointer',
          }}
        >
          <Viewport
            width={64}
            height={64}
            scale={3}
            bare
            screenStyle={{ position: 'relative' }}
          >
            {/* A aura elemental (`fx-ataque/`, 128² a 2× = 256) atrás da
                criatura, opacidade 1 com corte declarado (32 px de cada lado
                ficam fora — Pet D-P3). Só existe com oráculo: no demo
                `auraForElement` devolve `undefined` (X6). */}
            {auraElemental && (
              <img
                src={auraElemental}
                alt=""
                aria-hidden="true"
                data-aura
                style={{ position: 'absolute', left: -32, top: -32, width: 256, height: 256, maxWidth: 'none', imageRendering: 'pixelated' }}
              />
            )}
            {/* O sprite 256² a 128 CENTRADO (0,5× — P2 a, a MESMA escala da
                Home e da Ficha). Era esticado ao vidro (192 = 0,75×). */}
            <img
              src={spriteAtual}
              alt=""
              data-visor-sprite
              style={{ position: 'absolute', left: 32, top: 32, width: 128, height: 128, objectFit: 'contain', imageRendering: 'pixelated' }}
              /* Fade de 120 ms na troca reserva→próprio: reusa o token de
                 movimento que já existe (`--sm2-dur-tap`), e ele já respeita
                 `prefers-reduced-motion` no `index.css`. */
              className="sm-visor-swap"
              key={spriteAtual}
              onError={() => { if (spriteProprioAtual && spriteAtual === spriteProprioAtual) setSpriteQuebrado(spriteProprioAtual); }}
            />
            {/* P7 (beta-2): a FAÍSCA estática da evolução pronta (X2: o quadro 4 do `anim-sparkle-pop`, parado no canto) SAIU — parada, a
                dispersão lia como pixels SOLTOS à direita da criatura. A evolução pronta já tem as suas vozes (a placa, a barra cheia e a
                frase "a próxima forma está tomando corpo"); o FX animado vive na Home. */}
            {/* A varredura de 400 ms que acompanha o fade — o par que a spec
                chama de "sintonia" (§2.1 e §2.3.1). Irmã do
                `.sm2-viewport-glass`: `position:absolute` recortada pela tela e
                `pointer-events:none`, para não roubar o gesto de esfregar o pet.
                `key` no sprite para a animação recomeçar do zero a cada troca. */}
            {varrendoSintonia && (
              <div className="sm-visor-scan" aria-hidden="true" key={`scan-${spriteAtual}`} />
            )}
          </Viewport>
        </button>

        {/* UM anúncio (§6), e num lugar só. Fica logo depois do visor porque é
            o visor que sintonizou, e a ordem de foco do §6 começa pela forma
            atual — a região não é focável e não desloca nada. */}
        {sintonizouAgora && (
          <p style={soParaLeitor} aria-live="polite" data-testid="sm-tune-anuncio">
            {spriteText('tuned', language)}
          </p>
        )}

        {/* O nome da forma, Cinzel 20, fora do vidro (aparelho). */}
        <div className="sm2-evo-namerow">
        <h2
          style={{
            fontFamily: 'var(--sm2-font-display)',
            fontSize: 'var(--sm2-text-lg)',
            fontWeight: 600,
            lineHeight: 'var(--sm2-leading-title)',
            color: 'var(--sm2-ink)',
            margin: 0,
            textAlign: 'center',
          }}
        >
          {formaAtual?.name ?? tx('Seu Soulmon', 'Your Soulmon')}
        </h2>
          {/* "ON HOLD" ao lado do nome (mesma linha, junto do cadeado) — antes era uma placa por cima do sprite. */}
          {evolutionLocked && (
            <span aria-hidden="true" data-onhold-plate className="sm2-evo-segurada">{tx('SEGURADA', 'ON HOLD')}</span>
          )}
          {!naoEvolui && onToggleEvolutionLock && (
            <button
              type="button"
              data-lock-button
              className="sm2-evo-lock"
              onClick={onToggleEvolutionLock}
              aria-pressed={evolutionLocked}
              aria-label={tx('Segurar evolução', 'Evolution hold')}
              title={evolutionLocked ? textoSegurada : tx('Segurar evolução', 'Evolution hold')}
            >
              <img src={evolutionLocked ? cadeadoFechado : cadeadoAberto} alt="" aria-hidden="true" data-lock-art={evolutionLocked ? 'fechado' : 'aberto'} width={28} height={28} className="sm2-evo-lock-img" />
            </button>
          )}
        </div>
        {(formaAtual || ehBB) && (
          <p data-evo-stage-name style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>{formaAtual ? L(formaAtual.stageName) : tx('Bebê', 'Baby')}</p>
        )}
        <p role="status" style={soParaLeitor} data-evo-lock-status>{evolutionLocked ? textoSegurada : ''}</p>

        {/* OFFLINE (D9): a geração de sprite é a única superfície de rede
            desta página, e o card diz que ela espera — sem âmbar, sem
            vermelho; a barra e o cadeado seguem vivos. Só para quem tem
            Oráculo: o demo cai sempre em `getSpriteForStage` e nunca gera. */}
        {!online && !demoCharacterId && (
          <div
            role="status"
            data-testid="sm-evo-offline"
            style={{ ...card, padding: 12, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}
          >
            <Icon name="wifi_off" size={24} tone="muted" />
            <p style={{ ...sm2Text, margin: 0 }}>{spriteText('offline', language)}</p>
          </div>
        )}

        {/* A barra de progresso é APARELHO (D-E2): `.meter` SIS-07 em vetor
            (12px, trilho `surface-2` + fronteira `muted`, fill
            `primary-fill`), `aria-valuemax = gateDays`; a frase 14 centrada. */}
        {!naoEvolui && ultraTravado && (
          <div data-evo-megas-lock style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4, textAlign: 'center' }}>
            <p style={{ ...sm2Text, margin: 0 }}>
              {isPt
                ? `Para abrir o Ultra, libere as ${ULTRA_MEGA_IDS.length} Megas. ${megasFeitas} de ${ULTRA_MEGA_IDS.length} liberadas.`
                : `To open the Ultra, unlock all ${ULTRA_MEGA_IDS.length} Megas. ${megasFeitas} of ${ULTRA_MEGA_IDS.length} unlocked.`}
            </p>
            <p style={{ ...sm2Hint, margin: 0 }}>
              {tx('Os dias com qualquer Mega já contam: troque entre elas sem recomeçar.', 'Days with any Mega already count: switch between them without starting over.')}
            </p>
          </div>
        )}
        {ehBB && (
          <div data-evo-bb style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4, textAlign: 'center' }}>
            <p style={{ ...sm2Text, margin: 0 }}>
              {fraseProgresso || (isPt
                ? `O bebê evolui quando o Vínculo chega ao nível ${BB_EVOLVE_MIN_BOND}.`
                : `The baby evolves when your Bond reaches level ${BB_EVOLVE_MIN_BOND}.`)}
            </p>
            {evoluiNoToque && (
              <EvolveButton
                language={isPt ? 'pt-BR' : 'en-US'}
                onClick={onEvolveRequest}
                reducedMotion={movimentoReduzido}
                style={{ alignSelf: 'center', marginTop: 4 }}
              />
            )}
          </div>
        )}
        {!ehBB && !naoEvolui && <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          <EvoBar
            data-evo-meter
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={gaugeGoal}
            aria-valuenow={Math.min(evolutionPoints, gaugeGoal)}
            aria-label={fragmentBarLabel(false, language)}
          >
            {/* A prévia de hoje: mais clara, atrás do creditado. Entra na virada. */}
            {ratioComHoje > ratio && (
              <div
                data-evo-meter-today
                aria-hidden="true"
                style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.round(ratioComHoje * 100)}%`, background: 'var(--sm2-primary-soft)', borderRadius: 2 }}
              />
            )}
            <div className="sm2-evo-recap-fill" data-evo-meter-fill style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: `${Math.round(ratio * 100)}%`, borderRadius: 2 }} />
          </EvoBar>
          {gaugeGoal > 0 && (
            <p data-evo-gauge-count style={{ ...sm2Hint, margin: 0, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
              <SoulFragmentIcon size={16} />
              <span data-evo-gauge-count-text>
                {`${Math.min(evolutionPoints, gaugeGoal)} / ${gaugeGoal}`}
                {todayGauge > 0 && !prontoParaEvoluir ? fragmentTodayHint(todayGauge, language) : ''}
              </span>
            </p>
          )}
          {fraseProgresso && <p style={{ ...sm2Text, margin: 0, textAlign: 'center' }}>{emphasizeSoulFragment(fraseProgresso)}</p>}
          {/* 🌀 Buff do Glitchtama (10/11/2026): ativo = +10% nos pontos que entram; mostra até quando e que o próximo uso só depois. */}
          {glitchtamaBuffAte !== undefined && (
            <p data-glitchtama-buff style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
              {isPt
                ? `🌀 Glitchtama ativo: +10% de progressão até ${new Date(glitchtamaBuffAte).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}. Novo uso depois disso.`
                : `🌀 Glitchtama active: +10% progress until ${new Date(glitchtamaBuffAte).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}. Next use after that.`}
            </p>
          )}
          {goldenBuffAte !== undefined && (
            <p data-golden-buff style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
              {isPt
                ? `🌟 Golden Glitchtama ativo: +5% de progressão até ${new Date(goldenBuffAte).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}.`
                : `🌟 Golden Glitchtama active: +5% progress until ${new Date(goldenBuffAte).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}.`}
            </p>
          )}
          {/* 💎 31/10/2026 (dono): barra a 100% → o botão Evoluir aparece aqui também (o mesmo gesto do visor e da Home). */}
          {evoluiNoToque && (
            <EvolveButton
              language={isPt ? 'pt-BR' : 'en-US'}
              onClick={onEvolveRequest}
              label={rotuloEvoluir(evolucaoPaga)}
              reducedMotion={movimentoReduzido}
              style={{ alignSelf: 'center', marginTop: 4 }}
            />
          )}
          {gaugeGoal > 0 && (
            <ModalInfo label={tx('Sobre os Fragmentos de Alma', 'About Soul Fragments')} language={isPt ? 'pt-BR' : 'en-US'}>
              <span data-evo-gauge-unlock>{emphasizeSoulFragment(fragmentHowText(language))}</span>
            </ModalInfo>
          )}
        </div>}

        {/* ── A SINTONIA (spec §2.3.1) ──────────────────────────────────────
            A criatura ATUAL é o único objeto do jogo cuja troca sempre teve
            ritual, então quem troca o rosto dela é o JOGADOR. O controle mora
            aqui, no card da forma atual — nenhum modal, nenhum push, nenhum
            toast: o Invariante nº 2 continua valendo e isto nunca interrompe o
            jogo. Os dois botões têm 44px de alvo real e **não** recebem foco
            automático: são alcançáveis, nunca impostos. */}
        {estadoAtual === 'A_SINTONIZAR' && onTuneVisor && (
          <div
            style={{ ...card, width: '100%', textAlign: 'center' }}
            role="status"
            data-testid="sm-tune-card"
          >
            <p style={{ ...sm2Text, margin: 0 }}>{spriteText('tuneReady', language)}</p>
            <button
              type="button"
              onClick={() => onTuneVisor(currentStageId)}
              style={{ ...sm2Button('primary'), marginTop: 12, minHeight: 48, width: '100%', maxWidth: 240 }}
            >
              <Icon name="tune" size={24} tone="inherit" />
              {spriteText('tune', language)}
            </button>
            {/* A troca deixa de ser silenciosa porque é ANUNCIADA ANTES. */}
            <p style={{ ...sm2Hint, marginTop: 8 }}>{spriteText('tuneAuto', language)}</p>
          </div>
        )}

        {/* ── RESERVA-FINAL (§2.2) ─────────────────────────────────────────
            O teto desta forma acabou (409 `form-cap`) ou o da conta inteira
            (402 `lifetime-cap`). **Sem botão**, e o texto diz por quê: um
            "Tentar de novo" aqui é um botão que sempre falha, e um card mudo
            deixa o pagante achando que a arte de reserva foi escolha de
            estilo (X1 — Nielsen 1 e 9).

            É a única superfície da forma ATUAL que fala de teto; a de credencial
            (401/403) fica logo abaixo e NUNCA se sobrepõe a esta, porque
            `avisoCredencial` só existe em `RESERVA`/`RESERVA_VESPERA`. */}
        {estadoAtual === 'RESERVA_FINAL' && (
          <div
            style={{ ...card, width: '100%', textAlign: 'center' }}
            role="status"
            data-testid="sm-sprite-final"
          >
            <p style={{ ...sm2Text, margin: 0 }}>{spriteText('final', language)}</p>
          </div>
        )}

        {/* ── A FALHA DE CREDENCIAL ─────────────────────────────
            A SITUACAO EM PALAVRAS, e so em palavras: nao ha cor, icone nem
            posicao carregando o recado sozinho (WCAG 1.4.1). `role="status"`
            porque a frase pode NASCER com a pagina aberta — e um estado, nao
            um alerta, e nao rouba foco de ninguem.

            O texto NAO diz "ficou com a arte de reserva para sempre": esta e a
            frase do RESERVA_FINAL e aqui ela seria mentira — o teto nao foi
            atingido, quem falhou foi a credencial, e o traco ainda pode vir. */}
        {avisoCredencial && (
          <div
            style={{ ...card, width: '100%', textAlign: 'center' }}
            role="status"
            data-testid="sm-sprite-credencial"
          >
            <p style={{ ...sm2Text, margin: 0 }}>{avisoCredencial}</p>
            {podeRetentar && onRetrySprite && (
              <button
                type="button"
                onClick={() => onRetrySprite(currentStageId)}
                style={{ ...sm2Button('outline', false, 'sm', { wide: true }), marginTop: 12, width: '100%', maxWidth: 200 }}
              >
                <Icon name="refresh" size={24} tone="inherit" />
                {spriteText('retry', language)}
              </button>
            )}
          </div>
        )}

        {/* X-3: o aviso de que o Visor sintonizou SOZINHO. Quem nunca abre esta
            aba acordava com o rosto do bicho trocado sem nada dizendo nada.
            `auto_awesome` FILL 1 em `primary-ink` 20 + a linha 12 `muted`. */}
        {estadoAtual === 'NOVO' && (
          <p
            style={{ ...sm2Hint, margin: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}
            data-testid="sm-tuned-badge"
          >
            <Icon name="auto_awesome" size={20} fill={1} tone="primary" />
            {spriteText('new', language)} · {spriteText('tuned', language)}
          </p>
        )}

        {acervo.reverted.includes(currentStageId) && onTuneVisor && (
          <button
            type="button"
            onClick={() => onTuneVisor(currentStageId)}
            style={{ ...sm2Button('outline', false, 'sm', { wide: true }), width: '100%', maxWidth: 240 }}
          >
            <Icon name="tune" size={24} tone="inherit" />
            {spriteText('tune', language)}
          </button>
        )}
      </section>

      {/* ─────────── Para onde ele está indo (D-E11) ─────────── */}
      {naoEvolui ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-label={tx('Seu Soulmon', 'Your Soulmon')} data-evo-heading data-testid="sm-nao-evolui">
          <p style={sectionLabel}>{tx('Seu Soulmon', 'Your Soulmon')}</p>
          <p style={{ ...sm2Text, margin: 0 }}>
            {evolucaoPaga
              ? isDesktopStore() ? noSalesLine(isPt) : tx('Para evoluir daqui em diante, assine: o seu Soulmon próprio nasce das suas respostas.', 'To evolve from here on, subscribe: your own Soulmon is born from your answers.')
              : revelacaoPendente
                ? tx('Este é um personagem inicial. Revele o seu Soulmon próprio para evoluir.', 'This is a starter character. Reveal your own Soulmon to evolve.')
              : tx('Este Soulmon fica como é. Não há outras formas a esperar — é só cuidar dele.', 'This Soulmon stays as it is. There are no other forms to wait for — just look after them.')}
          </p>
        </section>
      ) : null}

      {/* ─────────── A árvore ─────────── */}
      <section>
        <p style={{ ...sectionLabel, marginBottom: 10 }}>
          {naoEvolui ? tx('Forma', 'Form') : tx('Linhas de evolução', 'Evolution branches')}
        </p>

        {/* UM anúncio por LOTE, no container (§6) — nunca um por card, senão um
            empate triplo dispararia três anúncios. Os pontos de cada nó são
            `aria-hidden`: quem fala é esta região. */}
        <p style={soParaLeitor} aria-live="polite" data-testid="sm-gerando-anuncio">
          {gerando.length > 0 ? spriteText('drawing', language) : ''}
        </p>

        {/* O empate, dito onde os cards estão (§2.2): "Seu ritmo ainda pode
            decidir." Nenhum dos líderes é destacado como "o provável" —
            destacar seria mentir sobre uma disputa que está aberta. */}
        {isTie && !naoEvolui && (
          <p style={{ ...sm2Text, marginBottom: 10 }} data-testid="sm-sprite-empate">
            {spriteText('tie', language)}
          </p>
        )}

        {!naoEvolui && arvoreVazia && !ultra ? (
          // Sem a árvore do oráculo (save antigo ou incompleto) não há o que
          // desenhar. Antes ficava só um vazio enorme abaixo dos botões, e a
          // tela parecia quebrada.
          <div style={{ ...card, textAlign: 'center' }}>
            {/* `pets` e não `account_tree`: o inventário da fonte subsetada tem
                102 nomes e `account_tree` não está nele — nome fora do
                inventário renderiza VAZIO e não dá erro (tokens.md §5). */}
            <Icon name="pets" size={48} tone="muted" />
            <p style={{ ...sm2Text, fontWeight: 500, marginTop: 8 }}>
              {tx('Sua árvore ainda não foi revelada', 'Your tree hasn’t been revealed yet')}
            </p>
            <p style={{ ...sm2Hint, marginTop: 6 }}>
              {tx('Cuide do seu Soulmon e conclua as tarefas do dia — as próximas formas aparecem aqui conforme seu Soulmon evolui.', 'Care for your Soulmon and finish today’s tasks — the next forms show up here as it evolves.')}
            </p>
          </div>
        ) : (
          /* A ÁRVORE (09/11/2026, dono): referência do site do beta. Rookie no topo; abaixo, os TRÊS caminhos lado a lado (Poder, Harmonia,
             Benevolência), cada um com o rótulo (ícone + nome) no INÍCIO dele e uma corrente vertical de nós; os três convergem no Ultra. */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }} role="group" aria-label={tx('Árvore de evolução', 'Evolution tree')} data-testid="sm-arvore">
            {rookie && !temNoBB && <div style={{ display: 'flex', justifyContent: 'center' }}>{renderEvolutionCard(rookie)}</div>}
            {rookie && temNoBB && (
              <div className="sm2-evo-topo" data-testid="sm-topo-bb">
                <div className="sm2-evo-bb" data-testid="sm-no-bb">
                  <button type="button" className="sm2-visor sm2-evo-bb__vidro" style={{ padding: 0, cursor: 'pointer' }} aria-haspopup="dialog" aria-label={ehBB ? tx('Bebê, forma atual', 'Baby, current form') : tx('Bebê, primeira forma', 'Baby, first form')}
                    onClick={() => setZoom({ nome: tx('Bebê', 'Baby'), sprite: (ehBB ? spriteAtual : arteBB) ?? PLACEHOLDER_ART.dormant })}>
                    <img src={ehBB ? spriteAtual : arteBB ?? PLACEHOLDER_ART.dormant} alt="" aria-hidden="true" className="sm2-evo-bb__sprite" />
                  </button>
                  <span className="sm2-evo-bb__nome" aria-hidden="true">{tx('Bebê', 'Baby')}</span>
                </div>
                {renderEvolutionCard(rookie)}
              </div>
            )}
            {!naoEvolui && !arvoreVazia && (
              <>
                <TreeLinks mode="split" currentBranch={currentBranch} />
                <div className="sm2-evo-caminhos" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', alignItems: 'start' }} data-testid="sm-caminhos">
                  {caminhos.map(({ attr, path }) => (
                    <div key={attr} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }} data-testid={`sm-caminho-${attr}`} role="group" aria-label={L(ATTR_LABEL[attr])}>
                      <p
                        style={{
                          ...sm2Text, margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center',
                          fontWeight: lider === attr ? 700 : 600, color: ATTR_INK[attr], fontSize: 'var(--sm2-text-xs)', lineHeight: 1.2,
                        }}
                        data-testid={`sm-caminho-rotulo-${attr}`}
                      >
                        <AttrGlyph attr={attr} />
                        <span>{L(ATTR_LABEL[attr])}</span>
                        <EvolutionRing value={pontosDe(attr)} max={Math.max(...ATTR_ORDER.map(pontosDe))} color={ATTR_COLOR[attr]} label={`${pontosDe(attr)}`} />
                      </p>
                      <span aria-hidden="true" data-testid="sm-caminho-tracinho-valor" className="sm2-evo-tracinho" style={{ blockSize: 'var(--sm2-space-2)', ['--sm2-tracinho' as string]: ARVORE_COR[attr] } as CSSProperties} />
                      {path.map((evo, i) => (
                        <div key={creatureFormId(evo)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                          {i > 0 && <span aria-hidden="true" data-testid="sm-caminho-barra" className="sm2-evo-tracinho" style={{ blockSize: 'var(--sm2-space-3)', ['--sm2-tracinho' as string]: ARVORE_COR[attr] } as CSSProperties} />}
                          {renderEvolutionCard(evo)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <TreeLinks mode="join" currentBranch={currentBranch} />
              </>
            )}
            {!naoEvolui && ultra && <div style={{ display: 'flex', justifyContent: 'center' }}>{renderEvolutionCard(ultra)}</div>}
          </div>
        )}
        {/* Desfazer (movido para baixo da árvore): o sprite próprio fica no save e pode ser sintonizado de
            novo a qualquer momento — re-sintonizar NÃO chama geração, logo não
            toca teto nenhum. Trocar o rosto do bicho sem saída é a versão
            educada do mesmo erro. */}
        {(estadoAtual === 'PROPRIO' || estadoAtual === 'NOVO') && onRevertVisor && (
          <div className="sm2-evo-revert">
            <button
              type="button"
              data-evo-revert
              onClick={() => onRevertVisor(currentStageId)}
              style={{ ...sm2Button('outline', false, 'sm', { wide: true }), width: '100%', maxWidth: 240 }}
            >
              <Icon name="undo" size={24} tone="inherit" />
              {spriteText('revert', language)}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
