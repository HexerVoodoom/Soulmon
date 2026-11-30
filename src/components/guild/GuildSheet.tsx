/**
 * A GUILDA (`docs/PLANO-GUILDA.md`, fatia A do cliente — 29/09/2026).
 *
 * É a folha que o Salão do Hall abre (e a construção da Arena, até a Feira ter
 * a sua): o cooperativo leve da Fase 4.3 com teto de 12, agora falando com
 * `/api/guild` (`utils/community.ts`) e lendo todo texto de `utils/guildCopy.ts`.
 *
 * O DESENHO DESTA TELA É A FEATURE. O item 4.2 do `docs/PLANO-EVOLUCAO.md`
 * registra que 31,3% relataram efeito psicológico negativo de comparação em
 * ambiente de leaderboard; um grupo que mostrasse quanto cada pessoa fez
 * reinventaria o leaderboard entre amigos, onde a comparação dói mais. Por isso:
 *
 *  - **nenhum número por pessoa, e nenhum número de progresso da semana** — a
 *    barra `progress/target` do CoopPanel saiu (`sanitizeGuildView` a descarta):
 *    uma meta com estado de "não bateu" é o oposto do Bosque, que só cresce;
 *  - presença NOMINAL só com até `GUILD_PRESENCE_NOMINAL_MAX` (4) membros, só do
 *    DIA corrente, **sem ordenar** e **sem estado para quem não veio** (nenhum
 *    ícone, nenhuma cor apagada, nenhum lugar vazio — LV-G2). Com 5 ou mais,
 *    ninguém tem estado; o agregado é UMA frase qualitativa, e só quando há fio
 *    (`threadedToday === true`) — com 0, silêncio, nunca "0" nem `{n}`;
 *  - **sair é um toque**, sem confirmação (LV-G5), e a nota diz só o fato;
 *  - "meta do dia ainda não cumprida" é SILÊNCIO: nada é desenhado (§3, linha
 *    `guild.bosque.fio.ainda`) — a frase de explicação do CoopPanel saiu;
 *  - falha de CARGA nunca vira "sem roda" (QA L1 #16): é uma tela de erro com
 *    "tentar de novo", e sem login (401) é um convite a entrar na conta, sem
 *    formulário morto.
 *
 * SALAS (`PLANO-GUILDA.md` §6): o Salão é UM scroll com seções — Bosque, Roda,
 * Mural. A FEIRA é a sala do lote da Arena (`room="feira"`, fatia B2): o fenômeno da
 * semana (`FeiraVisor`), UM botão de rodada por dia e o resgate. O Bosque tem o visor
 * (`GroveVisor`: cenário do estágio + as criaturas na linha do chão), o nome do
 * estágio, uma faixa `perto` BINÁRIA e o fio; a Roda tem os três gestos fixos e
 * anônimos; o Mural guarda os marcos e as peças de maré. **Vazio é SILÊNCIO**
 * (seção sem nada a dizer não desenha nem título — L6), e NADA tem número por
 * pessoa: o tipo `GuildView` nem tem onde carregar um.
 *
 * Nada da guilda vai para o `GameState`: o ponteiro é do servidor.
 */
import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  getGuild, createGuild, joinGuild, guildGesture, leaveGuild, renameGuild, newGuildCode,
  hitGuildRaid, getGuildFeira, getGuildRewards, claimGuildReward, donateToGuild, setGuildSlot, buyGuildBuff, getGuildWar, seekGuildWar,
  type GuildWar,
  GuildError, type GuildErrorKind, type GuildView, type FeiraEvento, type GuildGoal, type GuildRaid, type GuildRewards, type GuildClaim,
  getGuildWarReplay, type GuildWarReplay as WarReplayData,
} from '../../utils/community';
import { playerDayKey, type PlayerDayAnchor } from '../../utils/playerDay';
import {
  guildText, guildInviteRoom, GUILD_ERROR_KEY, groveStageName,
  guildGestureReceived, tideSizeName, type GuildKey,
} from '../../utils/guildCopy';
import {
  GUILD_NAME_MAX, GUILD_CODE_LENGTH, GUILD_PRESENCE_NOMINAL_MAX, GROVE_STAGES,
  RAID_EMBLEMS, RAID_EMBLEMS_FLOOR, CASA_DOACOES, CASA_BITS_MIN, normalizeGuildCode, type GuildGesture, type CasaStageId,
} from '../../utils/guildRules';
// LÁPIDE (10/11/2026): `GuildLoja` (a Loja do clã, cosméticos da Casa) saiu; entram os Buffs do clã.
import { GuildBuffs } from './GuildBuffs';
import { createPortal } from 'react-dom';
import { BitsAmount } from '../ui/BitsAmount';
import { LoadingComDicas, SeguraMinimo } from '../loading/LoadingComDicas';
import { clearClanBuffs, type BuffId } from '../../utils/guildBuffs';
import { ProcurarCla, PedidosDeEntrada, AceitarPedidos } from './ClaProcurar';
import { GuildInviteSheet } from './GuildInviteSheet';
import { PlayerName } from '../ui/PlayerName';
import { donatableItems } from '../../utils/guildHouse';
import { isMissionAway, msUntilReturn, type GuildMissionState } from '../../utils/guildMission';
import { feiraDesafioStatus, readFeiraDesafio, markFeiraDesafioDone } from '../../utils/feiraDesafio';
import { readFeiraVolta, feiraVoltaDoDia, feiraVoltaPendente, markFeiraVoltaSeen } from '../../utils/feiraVolta';
import { feiraNpcDia } from '../../utils/feiraNpcDia';
import { ALL_SHOP_ITEMS } from '../../utils/shop';
import { DECOR_ART } from '../../utils/decorArt';
import { hasClaimedReceipt, rememberClaimedReceipt, markClaimAttempt, hadClaimAttempt } from '../../utils/guildClaimLocal';
import {
  observeGuildView, readGroveLocal, permanenceBand, formatDayLabel, groveSceneIds, setGuildSheetOpen, trackGuildStageOnce,
} from '../../utils/groveLocal';
import { track } from '../../utils/telemetry';
import { UnlockNudge } from '../UnlockAccountModal';
import { getSpriteForStage } from '../../utils/sprites';
// ⚠️ Todo `name` de ícone tem de estar no inventário de `icon_names` de
// `src/styles/tokens.md`: a fonte é SUBSETADA, e um nome fora dele renderiza um
// <span> VAZIO — sem erro e sem aparecer em teste nenhum.
import { Icon } from '../ui/Icon';
import { CtaButton, CtaTextButton } from '../ui/CtaButton';
import { ConfirmDialog } from '../ConfirmDialog';
import { InfoTip } from '../ui/InfoTip';
import { Field } from '../form/FormKit';
import { usePrefersReducedMotion } from '../ui/Viewport';
/** O panorama (D-32): só nasce aqui, pela porta do Hall, e sob demanda — panorama e árvores fora do chunk de entrada. */
import type { OnPlantio } from './GroveFolha';
import type { BosqueArvores } from '../../utils/bosqueArvores';
const GroveFolha = lazy(() => import('./GroveFolha'));
const GuildWarReplay = lazy(() => import('../GuildWarReplay').then(m => ({ default: m.GuildWarReplay })));
const FeiraEventoSheet = lazy(() => import('./FeiraEventoSheet'));
import { GroveCena } from './GroveCena';
import { GuerraVisor } from './GuerraVisor';
import { FeiraVisor } from './FeiraVisor';
import { nextPlayerDayStart } from '../../utils/feira';
import type { BossFightMe } from './BossFightScreen';
import { FeiraMisterio } from './FeiraMisterio';
import type { FeiraCredit } from '../../utils/feiraCredit';
import { SalaPraca } from './PracaVisor';
import { SalaPlantio } from './PlantioVisor';
import { GroveCasaArvore } from './GroveCasaArvore';
import { useMolduraAtiva } from '../../contexts/UiSkinContext';
import cardBosquePlantio from '../../assets/soulmon/grove-cards/grove-card-plantio.webp';
import cardBosqueArvore from '../../assets/soulmon/grove-cards/grove-card-arvore.webp';
import cardBosqueMural from '../../assets/soulmon/grove-cards/grove-card-mural.webp';
import type { ClaOnReward } from './claUi';
import type { Language } from '../../utils/i18n';
import { emitFeat } from '../../utils/feats';
import { useRequireAwake } from '../WakeToEnter';

import { sm2Button } from '../form/FormKit';
interface GuildSheetProps {
  saveId: string;
  language: Language;
  /** `true` quando a pessoa já cumpriu a própria meta do dia — é o que autoriza
   *  "firmar meu fio": cada um tem a SUA meta, e é assim que uma roda com um
   *  ultra e um rookie não vira injustiça. */
  metaDoDiaCumprida: boolean;
  /** A meta como o servidor a confere (`done` × `heart`, em PESO de esforço). Sem ela, o servidor não confere. */
  fioGoal?: GuildGoal;
  /** Nomes das tarefas de hoje ainda abertas (Lilia os cita ao bloquear aguar/defender). */
  pendentesDoDia?: string[];
  /** A criatura de quem olha, no estágio dela (o App sabe; a folha não deriva estágio nenhum). */
  mySprite?: string | null;
  /** Âncora do DIA DO JOGADOR (`gameState.playerDayTz`); sem ela vale o do aparelho. */
  playerDayTz?: PlayerDayAnchor;
  /** Qual sala abre: o Salão (Bosque/Roda/Mural, o padrão — porta do Hall) ou a Feira (porta da Arena). */
  room?: 'salao' | 'feira' | 'guerra' | 'grove';
  /** O resgate da Feira foi confirmado pelo servidor: soma os Emblemas pelo MESMO caminho do Torneio
   *  e, se veio a Concha da Maré, a põe em `ownedFurniture`. A folha só chama UMA vez por recibo. */
  onClaimed?: (claim: { emblems: number; trophyId: string | null }) => void;
  /** Cenários `bg-guild-*` que o servidor já liberou (ficam com quem sai — G12). */
  onScenes?: (ids: string[]) => void;
  /** Sem conta (401): o tier decide se o convite é o de criar conta (`demo`) e `onUnlock` o abre. */
  accountTier?: 'demo' | 'paid';
  onUnlock?: () => void;
  /** Leva à tela de entrar na conta (Configurações). Sem ele, o 401 fica só com o texto e "tentar de novo". */
  onLogin?: () => void;
  /**
   * A CASA (PR2): a ponte com o save. A folha não lê `GameState`; o App passa a carteira e o inventário e
   * recebe o que mudou. `onSpend` recebe SÓ o que o servidor aceitou; `onSlot` reconcilia o save ao slot que
   * o servidor diz (idempotente — `applyGuildSlot`), inclusive `null` quando a pessoa não tem mais guilda.
   */
  casa?: {
    bits: number;
    ownedFurniture: string[];
    equippedDecor: Record<string, string | undefined>;
    donatedItem: string | null;
    onSpend: (bits: number) => void;
    onSlot: (item: string | null) => void;
  };
  /** A MISSÃO (PR3, ex-Feira): o estado da ida do Soulmon (no save) e o gesto de mandá-lo. */
  missao?: { state: GuildMissionState | null; onSend: () => void; /** Reabre o que a volta achou (guardado em `utils/feiraVolta.ts`). */ onVerAchado?: () => void };
  /** Os PRÉDIOS DO CLÃ (Praça, Plantio, Mistério): a ponte do prêmio com o save. O App credita UMA vez por recibo (`utils/claCredit.ts`). */
  /** FEIRA DO CHEFE: reabrir o evento pela sala (a folha de volta é uma só vez). Só aparece quando o servidor manda `guild.feira`. */
  feira?: { me: BossFightMe; onCredit: (c: FeiraCredit) => void };
  cla?: { onReward: ClaOnReward; /** As 4 árvores do Bosque no save (`bosqueArvores`). */ arvores?: BosqueArvores; /** Guarda o que o plantio mostrou (pico da árvore da estação). */ onPlantio?: OnPlantio };
}

/** `guild_raid` 1/2 (viu dissipada / viu recuou): UMA vez por semana e estado, por execução do app. */
const raidVista = new Set<string>();
/** Só para teste: a memória acima é do módulo. */
export const resetRaidTelemetryForTests = () => raidVista.clear();

type Load =
  | { status: 'loading' }
  | { status: 'error'; kind: GuildErrorKind }
  | { status: 'ready'; guild: GuildView | null; day: string };

type PredioId = 'praca' | 'plantio';

const kindOf = (e: unknown): GuildErrorKind => (e instanceof GuildError ? e.kind : 'server');

export function GuildSheet({ saveId, language, metaDoDiaCumprida, fioGoal, pendentesDoDia, mySprite, playerDayTz, room = 'salao', onClaimed, onScenes, accountTier, onUnlock, onLogin, casa, missao, cla, feira }: GuildSheetProps) {
  /** Cabeçalho ilustrado dos cards do Bosque (spec §13); a pele mínima fica sem. */
  const arteDosCards = useMolduraAtiva();
  const t = useCallback((k: GuildKey, vars?: Record<string, string | number>) => guildText(language, k, vars), [language]);
  /** Saída do clã em DUAS confirmações (dono, 30/10/2026 — revoga o "um toque" do LV-G5: saiu sem querer, era o único
   *  membro e o clã foi apagado com tudo que tinha sido doado). 0 = fechado, 1 = "sair?", 2 = a confirmação final. */
  /* 💤 §329: a Guerra entra livre (ver a guerra); BUSCAR a guerra leva o Soulmon e pergunta com ele dormindo, no toque. */
  const requireAwake = useRequireAwake();
  const [sairEtapa, setSairEtapa] = useState<0 | 1 | 2>(0);
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [aviso, setAviso] = useState<GuildKey | null>(null);
  const [anuncio, setAnuncio] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [ajustes, setAjustes] = useState(false);
  /** §321: a folha "Convidar" (busca de jogadores) aberta; o foco volta ao botão ao fechar. */
  const [convidando, setConvidando] = useState(false);
  const convidarRef = useRef<HTMLButtonElement>(null);
  const [novoNome, setNovoNome] = useState('');
  const [copiado, setCopiado] = useState(false);
  /** Dia (do jogador) em que ESTE aparelho viu cada estágio — só para o Mural. Memória de UI, não do save. */
  const [marcos, setMarcos] = useState<Record<string, string>>({});
  /** O que há para colher (Feira). `null` = ainda não perguntado / falhou em silêncio. */
  const [rewards, setRewards] = useState<GuildRewards | null>(null);
  const [colhido, setColhido] = useState<{ n: number; trophy: boolean } | null>(null);
  const [colherErro, setColherErro] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  /** A guerra da guilda (PR4). `null` = ainda não perguntado / indisponível (a sala só aparece com o estado). */
  const [war, setWar] = useState<GuildWar | null>(null);
  /** O prédio do clã aberto (Praça, Plantio, Mistério): um por vez, e só o aberto fala com o servidor. */
  const [predio, setPredio] = useState<PredioId | null>(null);
  const [panorama, setPanorama] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const vivo = useRef(false);
  const lojaOps = useRef(new Map<string, string>()); // buffId → opId da compra em andamento (idempotência no reenvio)
  const busy = useRef(false);            // trava SÍNCRONA: `disabled` só vale depois do re-render
  const seq = useRef(0);                 // resposta velha nunca sobrescreve a nova
  const tz = useRef(playerDayTz);
  tz.current = playerDayTz;
  const copiadoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rewardsKey = useRef('');
  const [misterioFim, setMisterioFim] = useState<{ kind: 'bits' | 'honra'; n: number } | null>(null);
  // FEIRA DO CHEFE: o evento reaberto pela sala (lido na hora; falha = silêncio, a sala segue com o resumo agregado).
  const [feiraAberto, setFeiraAberto] = useState<FeiraEvento | null>(null);
  const [feiraLendo, setFeiraLendo] = useState(false);
  const claRef = useRef(cla);
  claRef.current = cla;
  const onClaimedRef = useRef(onClaimed);
  onClaimedRef.current = onClaimed;
  const onScenesRef = useRef(onScenes);
  onScenesRef.current = onScenes;
  const foco = useRef<HTMLElement | null | 'raiz'>(null);
  const ajustesId = useId();
  // "ASSISTIR" da sala da Guerra (spec §12): o mesmo replay da carta; só reproduz, nada é contado aqui.
  const [warReplay, setWarReplay] = useState<WarReplayData | null>(null);

  useEffect(() => {
    vivo.current = true;
    // Enquanto a folha está montada, é ELA que consulta ao voltar ao app (o `useGroveWatch` fica quieto).
    setGuildSheetOpen(true);
    return () => {
      vivo.current = false;
      setGuildSheetOpen(false);
      if (copiadoTimer.current) clearTimeout(copiadoTimer.current);
    };
  }, []);

  const carregar = useCallback(async (silencioso: boolean) => {
    const meu = ++seq.current;
    if (!silencioso) setLoad({ status: 'loading' });
    try {
      const guild = await getGuild(saveId, tz.current);
      if (!vivo.current || meu !== seq.current) return;
      setLoad({ status: 'ready', guild, day: playerDayKey(new Date(), tz.current) });
    } catch (e) {
      if (!vivo.current || meu !== seq.current) return;
      // Recarga silenciosa que falha NÃO derruba uma tela boa: fica a que já estava.
      if (!silencioso) setLoad({ status: 'error', kind: kindOf(e) });
    }
  }, [saveId]);

  useEffect(() => { void carregar(false); }, [carregar]);

  // Toda vista que chega passa pela memória do aparelho: é ela que decide se há
  // marco por celebrar (o App a lê) e que datou o estágio para o Mural. Fora do
  // `agir` de propósito — inclui a carga inicial e a recarga silenciosa. Sem
  // roda, a memória acaba (o que foi ganho já está no save).
  useEffect(() => {
    if (load.status !== 'ready') return;
    const obs = observeGuildView(load.guild, load.day);
    setMarcos(load.guild ? (readGroveLocal()?.marks ?? {}) : {});
    trackGuildStageOnce(obs?.firstSeenStage);
    // Cenário do Bosque só com a confirmação do servidor (`mine.groveScenes`) — ficam com quem sai (G12).
    if (load.guild?.mine.groveScenes) onScenesRef.current?.(groveSceneIds(load.guild.bosque.stageIndex));
  }, [load]);

  // A MISSÃO voltou (o App encerrou a ida): relê a vista para mostrar o fenômeno já atualizado.
  const missaoAtiva = !!missao?.state;
  const missaoAntes = useRef(missaoAtiva);
  useEffect(() => {
    if (missaoAntes.current && !missaoAtiva) void carregar(true);
    missaoAntes.current = missaoAtiva;
  }, [missaoAtiva, carregar]);

  // A GUERRA: pergunta ao abrir o lote da Arena (D-107: o Salão não a mostra mais; 2 leituras no servidor). Falha é SILÊNCIO: a sala some.
  const guildaId = load.status === 'ready' ? load.guild?.id ?? null : null;
  useEffect(() => {
    if (!guildaId || room !== 'guerra') { setWar(null); return; }
    let vivoLocal = true;
    getGuildWar(saveId, tz.current).then(w => { if (vivoLocal && vivo.current) setWar(w); }).catch(() => { if (vivoLocal) setWar(null); });
    return () => { vivoLocal = false; };
  }, [guildaId, saveId, room]);

  // A CASA: o save acompanha o slot que o SERVIDOR diz (item em uso na guilda não vale no cenário pessoal).
  // Sem roda, o slot acabou e o item volta. Idempotente — pode rodar a cada vista.
  const casaRef = useRef(casa);
  casaRef.current = casa;
  useEffect(() => {
    if (load.status !== 'ready') return;
    casaRef.current?.onSlot(load.guild ? (load.guild.casa?.mine.slot ?? null) : null);
    if (!load.guild) clearClanBuffs(); // sem clã, nenhum Buff do clã vale
  }, [load]);

  // O RESGATE: pergunta ao abrir (Salão e Feira) e de novo quando o estado da Feira muda (a rodada
  // que dissipa o fenômeno abre o direito da semana corrente). Falha é SILÊNCIO: nada a colher é
  // o estado normal, e uma tela de erro por isso seria ruído.
  // O DIREITO É DA PESSOA, não da roda (L3-conformidade A-1): quem saiu ainda colhe, então "sem roda"
  // também pergunta (`sem-roda`) — a folha, o Salão e a Feira mostram o resgate pendente sem guilda.
  const chaveDaFeira = load.status !== 'ready' ? ''
    : load.guild
      ? `${load.guild.id}|${load.guild.raid?.weekKey ?? ''}|${load.guild.raid?.state ?? ''}|${load.guild.raid?.lastWeek ?? ''}`
      : 'sem-roda';
  useEffect(() => {
    if (!chaveDaFeira || rewardsKey.current === chaveDaFeira) return;
    rewardsKey.current = chaveDaFeira;
    getGuildRewards(saveId, tz.current).then(r => {
      if (!vivo.current) return;
      setRewards(r);
      if (r.scenes.length > 0) onScenesRef.current?.(r.scenes);
      // O MISTÉRIO foi encerrado: a recompensa pendente chega convertida (Bits ou Honra). Credita UMA vez por recibo e avisa na Feira.
      const fim = r.misterio;
      if (fim && room === 'feira' && !hasClaimedReceipt(fim.receipt)) {
        if (fim.kind === 'honra') onClaimedRef.current?.({ emblems: fim.amount, trophyId: null });
        else if (claRef.current) claRef.current.onReward(fim.receipt, [{ kind: 'bits', amount: fim.amount }]);
        else return;
        rememberClaimedReceipt(fim.receipt);
        setMisterioFim({ kind: fim.kind, n: fim.amount });
      }
    }).catch(() => { if (rewardsKey.current === chaveDaFeira) rewardsKey.current = ''; });
  }, [chaveDaFeira, saveId]);

  // Abrir o campo de código leva o foco a ele (o botão que abriu sumiu).
  useEffect(() => { if (entrando) document.getElementById(`${ajustesId}-codigo`)?.focus(); }, [entrando, ajustesId]);

  // Voltar ao app (aba, APK): os fios dos outros e a virada do dia não aparecem
  // sozinhos. Sem timer — só o evento, e só com a página visível.
  useEffect(() => {
    const aoVoltar = () => { if (!document.hidden && !busy.current) void carregar(true); };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => document.removeEventListener('visibilitychange', aoVoltar);
  }, [carregar]);

  // Foco (QA L1 #24b): quando o botão apertado some (criar, sair, firmar o fio),
  // o foco iria para o `<body>` e, dentro de um diálogo modal, o teclado se perde.
  useEffect(() => {
    const alvo = foco.current;
    if (!alvo) return;
    foco.current = null;
    const raiz = rootRef.current;
    if (!raiz) return;
    if (raiz.contains(document.activeElement) && document.activeElement !== raiz) return;
    if (alvo !== 'raiz' && alvo.isConnected && !(alvo as HTMLButtonElement).disabled && raiz.contains(alvo)) alvo.focus();
    else raiz.focus({ preventScroll: true });
  });

  const aplicar = (guild: GuildView | null, anunciar?: GuildKey) => {
    seq.current++;
    setLoad({ status: 'ready', guild, day: playerDayKey(new Date(), tz.current) });
    setAviso(null);
    if (anunciar) setAnuncio(t(anunciar));
  };

  /** Toda ação passa por aqui: um só lugar trava o duplo toque, traduz o erro e cuida do foco. */
  const agir = async (fn: () => Promise<GuildView | null>, opts: { anunciar?: GuildKey; depois?: (guild: GuildView | null) => void } = {}) => {
    if (busy.current) return;
    busy.current = true;
    const abriu = document.activeElement as HTMLElement | null;
    setOcupado(true);
    setAviso(null);
    setAnuncio('');
    try {
      const guild = await fn();
      if (!vivo.current) return;
      aplicar(guild, opts.anunciar);
      opts.depois?.(guild);
    } catch (e) {
      if (!vivo.current) return;
      const kind = kindOf(e);
      if (kind === 'login') {
        setLoad({ status: 'error', kind });
      } else if (kind === 'alreadyIn') {
        // #10: mostra a roda que a pessoa JÁ tem (e, nela, a saída), em vez de um beco.
        if (e instanceof GuildError && e.guild) aplicar(e.guild);
        else void carregar(true);
        setAviso('guild.erro.jaEmOutra');
      } else if (kind === 'noGuild') {
        aplicar(null);
        setAviso('guild.esvaziada.mundo');
      } else if (kind === 'dailyLimit' || kind === 'goalNotMet' || kind === 'raidClosed') {
        // O gesto do dia já saiu (talvez de outro aparelho) ou a meta de coração
        // ainda não bateu: NENHUM dos dois é frase de tela. Relê e o botão certo aparece.
        void carregar(true);
      } else {
        if (kind === 'notHost') void carregar(true);
        setAviso(GUILD_ERROR_KEY[kind]);
      }
    } finally {
      busy.current = false;
      foco.current = abriu ?? 'raiz';
      if (vivo.current) setOcupado(false);
    }
  };

  /**
   * COLHER: uma semana por vez. O crédito é da FOLHA só até o `onClaimed` (o App soma no save):
   *  · rede caindo → NADA é creditado, o cartão fica e dá para tentar de novo;
   *  · 404 `nothing to claim` → SILÊNCIO (o direito some, sem frase);
   *  · 409 `already claimed` → o servidor JÁ gravou. Se este aparelho TENTOU antes e não guardou o
   *    recibo (a resposta do 200 se perdeu na rede), o 409 traz o `claimed` e é ele que credita;
   *    sem tentativa aqui (outro aparelho colheu) ou com recibo já guardado → SILÊNCIO (L3 A1);
   *  · o recibo já creditado por este aparelho NÃO credita de novo (o KV é eventualmente consistente).
   * O crédito acontece mesmo se a folha fechar no meio do pedido (`onClaimed` é do App).
   */
  const colher = async (week: string) => {
    if (busy.current) return;
    busy.current = true;
    setOcupado(true);
    setColherErro(false);
    const abriu = document.activeElement as HTMLElement | null;
    const tirar = () => setRewards(r => (r ? { ...r, pending: r.pending.filter(p => p.week !== week) } : r));
    /** Credita UMA vez por recibo; devolve `true` se creditou (quem chama mostra o fato). */
    const creditar = (c: GuildClaim): boolean => {
      if (hasClaimedReceipt(c.receipt)) return false;
      onClaimedRef.current?.({ emblems: c.emblems, trophyId: c.trophy ? c.trophyId : null });
      rememberClaimedReceipt(c.receipt);
      return true;
    };
    try {
      markClaimAttempt(week);
      const c = await claimGuildReward(saveId, week, tz.current);
      const novo = creditar(c);
      if (!vivo.current) return;
      tirar();
      if (novo) {
        setColhido({ n: c.emblems, trophy: c.trophy });
        setAnuncio(t('guild.feira.colhido', { n: c.emblems }));
      }
    } catch (e) {
      const kind = kindOf(e);
      // A resposta do 200 se perdeu: o direito está gravado e o 409 devolve o resgate — credita por ele.
      const c409 = kind === 'alreadyClaimed' && e instanceof GuildError && e.claim && e.claim.week === week && hadClaimAttempt(week)
        ? e.claim : null;
      const novo = c409 ? creditar(c409) : false;
      if (!vivo.current) return;
      if (kind === 'alreadyClaimed' || kind === 'nothingToClaim') {
        tirar();
        if (novo && c409) {
          setColhido({ n: c409.emblems, trophy: c409.trophy });
          setAnuncio(t('guild.feira.colhido', { n: c409.emblems }));
        }
      } else if (kind === 'login') setLoad({ status: 'error', kind });
      else setColherErro(true);
    } finally {
      busy.current = false;
      foco.current = abriu ?? 'raiz';
      if (vivo.current) setOcupado(false);
    }
  };

  const copiar = async (code: string) => {
    try {
      await navigator.clipboard?.writeText(code);
      if (!navigator.clipboard || !vivo.current) return;
      setCopiado(true);
      setAnuncio(t('guild.codigo.copiado'));
      if (copiadoTimer.current) clearTimeout(copiadoTimer.current);
      copiadoTimer.current = setTimeout(() => { if (vivo.current) setCopiado(false); }, 2000);
    } catch {
      // `clipboard` falha em WebView antigo/contexto não seguro. O código está
      // escrito na tela do lado, então falhar não tira nada de ninguém.
    }
  };

  const compartilhar = async (g: GuildView) => {
    try { await navigator.share({ title: g.name, text: g.code }); } catch { /* cancelou */ }
  };

  const alerta = aviso && <p role="alert" className="sm2-lib-alert">{t(aviso)}</p>;
  const resgate = (
    <ResgateFeira
      t={t}
      pending={rewards?.pending[0] ?? null}
      colhido={colhido}
      erro={colherErro}
      ocupado={ocupado}
      onColher={colher}
    />
  );

  let corpo: React.ReactNode;
  if (load.status === 'loading') {
    corpo = (
      <p className="sm2-lib-busy" aria-busy="true">
        <Icon name="sync" size={24} tone="muted" className="animate-spin" />
        {t('guild.salao.carregando')}
      </p>
    );
  } else if (load.status === 'error') {
    // QA L1 #16: falha de leitura NÃO é "sem roda". Só o aviso e — salvo sem
    // login, onde tentar de novo não muda nada — o botão de tentar de novo.
    // Sem conta (401) NUNCA é beco (QA L3 A1): o texto, o convite (`UnlockNudge` para o demo, o
    // caminho até Entrar para quem tem `onLogin`) e "tentar de novo" — que serve a quem acabou de entrar.
    const semConta = load.kind === 'login';
    const demo = semConta && accountTier === 'demo';
    corpo = (
      <div className="sm2-guild-sec" style={{ gap: 'var(--sm2-space-2)' }}>
        <p role="alert" className="sm2-lib-alert">{t(demo ? 'guild.erro.demo' : GUILD_ERROR_KEY[load.kind])}</p>
        {demo && onUnlock && (
          <div style={{ maxWidth: 280 }} data-guild-unlock>
            <UnlockNudge language={language} reason="shop" onOpen={onUnlock} />
          </div>
        )}
        {semConta && onLogin && (
          <CtaButton onClick={onLogin} data-guild-entrar>
            <Icon name="lock_open" size={20} />
            {t('guild.erro.entrar')}
          </CtaButton>
        )}
        {/* §316c (13/11/2026, dono): ao lado do CTA de Entrar, "Tentar de novo" é só texto (sem ícone: o sublinhado é a affordance); sozinho, segue o contorno de sempre. */}
        {semConta && onLogin ? (
          <CtaTextButton onClick={() => void carregar(false)} data-guild-tentar>{t('guild.erro.tentar')}</CtaTextButton>
        ) : (
          <button type="button" onClick={() => void carregar(false)} data-guild-tentar style={{ ...sm2Button('outline', false, 'sm', { wide: true }), width: '100%' }}>
            <Icon name="refresh" size={20} />
            {t('guild.erro.tentar')}
          </button>
        )}
      </div>
    );
  } else if (!load.guild && room === 'guerra') {
    // D-73: a Guerra é do clã; sem clã a folha da Arena só diz isso (criar/entrar mora no Salão).
    corpo = <p className="sm2-stats-t" data-guerra-semcla>{t('guild.guerra.semcla')}</p>;
  } else if (!load.guild) {
    const semNome = ocupado || !nome.trim();
    const semCodigo = ocupado || codigo.length < GUILD_CODE_LENGTH;
    corpo = (
      <>
        {/* O RESGATE é da pessoa, não da roda: quem saiu ainda colhe (L3-conformidade A-1). */}
        {resgate}
        {room === 'feira' && <p className="sm2-grove-line" data-guild-feira-convite>{t('guild.feira.semroda')}</p>}
        <p className="sm2-stats-t">{t('guild.salao.vazio.corpo')}</p>
        {alerta}
        <div className="sm2-stats-card">
          <label className="sm2-lib-s" style={{ fontWeight: 500 }} htmlFor={`${ajustesId}-nome`}>{t('guild.criar.nome.label')}</label>
          <Field
            id={`${ajustesId}-nome`}
            value={nome}
            maxLength={GUILD_NAME_MAX}
            onChange={e => setNome(e.target.value)}
            placeholder={t('guild.criar.nome.placeholder')}
            aria-describedby={semNome && !ocupado ? `${ajustesId}-nome-dica` : undefined}
          />
          {semNome && !ocupado && <span id={`${ajustesId}-nome-dica`} className="sm2-guild-sr">{t('guild.criar.nome.dica')}</span>}
          <button
            type="button"
            disabled={semNome}
            aria-disabled={semNome ? true : undefined}
            aria-busy={ocupado ? true : undefined}
            onClick={() => void agir(() => createGuild(saveId, nome.trim(), tz.current), { depois: () => track('guild_create') })} style={{ ...sm2Button('primary', semNome, 'sm', { wide: true }), width: '100%' }}>
            <Icon name={ocupado ? 'sync' : 'add'} size={20} className={ocupado ? 'animate-spin' : undefined} />
            {t('guild.criar.botao')}
          </button>
        </div>
        <div className="sm2-stats-card">
          {!entrando ? (
            <button
              type="button"
              onClick={() => setEntrando(true)} style={{ ...sm2Button('outline', false, 'sm', { wide: true }), width: '100%' }}>
              <Icon name="arrow_forward" size={20} />
              {t('guild.entrar.botao.abrir')}
            </button>
          ) : (
            <>
              <label className="sm2-lib-s" style={{ fontWeight: 500 }} htmlFor={`${ajustesId}-codigo`}>{t('guild.entrar.codigo.label')}</label>
              {/* Entra-se por CÓDIGO, nunca por busca: roda achável é raide de
                  estranho. O campo só aceita o alfabeto do código (sem 0/O/1/I). */}
              <Field
                id={`${ajustesId}-codigo`}
                value={codigo}
                maxLength={GUILD_CODE_LENGTH}
                autoCapitalize="characters"
                autoComplete="off"
                inputMode="text"
                onChange={e => setCodigo(normalizeGuildCode(e.target.value))}
                placeholder="ABCD2345"
                style={{ letterSpacing: '0.12em' }}
                aria-describedby={`${ajustesId}-codigo-dica`}
              />
              {/* Por que o botão está inerte com menos caracteres (QA L1 #7): a dica fica escrita, não só no leitor. */}
              <span id={`${ajustesId}-codigo-dica`} className="sm2-lib-s" style={{ margin: 0 }}>
                {t('guild.entrar.codigo.dica', { n: GUILD_CODE_LENGTH })}
              </span>
              <button
                type="button"
                disabled={semCodigo}
                aria-disabled={semCodigo ? true : undefined}
                aria-busy={ocupado ? true : undefined}
                onClick={() => void agir(() => joinGuild(saveId, codigo, tz.current), { depois: g => { if (g) track('guild_join', { size: Math.min(12, Math.max(2, g.size)) }); } })} style={{ ...sm2Button('outline', semCodigo, 'sm', { wide: true }), width: '100%' }}>
                <Icon name={ocupado ? 'sync' : 'arrow_forward'} size={20} className={ocupado ? 'animate-spin' : undefined} />
                {t('guild.entrar.botao')}
              </button>
            </>
          )}
        </div>
        {/* PROCURAR CLÃ (§203): a lista de clãs com vaga e o pedido; o código acima continua valendo. */}
        <ProcurarCla saveId={saveId} t={t} tz={tz.current} onJoined={() => void carregar(true)} />
      </>
    );
  } else {
    const g = load.guild;
    // Presença nominal: só ≤4, só do dia corrente (a vista veio do MESMO dia do
    // jogador que vale agora) e só o que o servidor mandou.
    const nominal = g.size <= GUILD_PRESENCE_NOMINAL_MAX && load.day === playerDayKey(new Date(), tz.current);
    const semNovoNome = ocupado || !novoNome.trim() || novoNome.trim() === g.name;
  const assistirGuerra = () => {
    if (busy.current) return;
    busy.current = true;
    setOcupado(true);
    setAviso(null);
    getGuildWarReplay(saveId)
      .then(r => {
        if (!vivo.current) return;
        if (r) setWarReplay(r);
        else setAviso('guild.guerra.semReplay');
      })
      .catch(e => { if (vivo.current) setAviso(GUILD_ERROR_KEY[kindOf(e)]); })
      .finally(() => { busy.current = false; if (vivo.current) setOcupado(false); });
  };
  const buscarGuerra = () => {
    if (busy.current) return;
    busy.current = true;
    setOcupado(true);
    setAviso(null);
    seekGuildWar(saveId, tz.current)
      .then(r => { if (vivo.current) { setWar(r.war); if (r.state === 'done') { void carregar(true); setAnuncio(t(`guild.guerra.resultado.${r.war.last?.outcome ?? 'draw'}`, { nome: r.war.last?.enemy ?? '' })); } } })
      .catch(e => { if (vivo.current) setAviso(GUILD_ERROR_KEY[kindOf(e)]); })
      .finally(() => { busy.current = false; if (vivo.current) setOcupado(false); });
  };
    // O PRÓPRIO jogador (nunca outro membro: os do clã vêm da arte própria deles, `GroveWalkers`); piso = inicial atual.
    const meuSprite = mySprite || getSpriteForStage('rookie');
    const salaGuerra = war && (
      <>
      <SalaGuerra
        guild={g}
        t={t}
        language={language}
        war={war}
        hoje={load.day}
        ocupado={ocupado}
        mySprite={meuSprite}
        reducedMotion={reducedMotion}
        onBuscar={() => { requireAwake('arena.guerra', buscarGuerra); }}
        onAssistir={assistirGuerra}
      />
      {warReplay && createPortal(
        <Suspense fallback={<LoadingComDicas language={language} />}><GuildWarReplay replay={warReplay} isPt={language === 'pt-BR'} onClose={() => setWarReplay(null)} /><SeguraMinimo /></Suspense>,
        document.body,
      )}
      </>
    );
    const renderPredio = (id: PredioId) => {
      const comum = {
        saveId, language, t, guild: g, tz: tz.current, reducedMotion, mySprite: meuSprite,
        onReward: cla!.onReward, onAnnounce: setAnuncio,
      };
      if (id === 'praca') return <SalaPraca {...comum} itens={casa ? { ownedFurniture: casa.ownedFurniture, equippedDecor: casa.equippedDecor } : undefined} />;
      return <SalaPlantio {...comum} />;
    };
    corpo = room === 'guerra' ? (
      <>
        {alerta}
        {salaGuerra}
      </>
    ) : room === 'grove' ? (
      <>
        {alerta}
        {resgate}
        <GestosRecebidos guild={g} t={t} language={language} />
        {/* W14b: o gesto (fio/gestos) e o PLANTIO do Bosque moram só aqui; o Clan Hall é informativo. O MISTÉRIO é da Feira (dono, 20/10: "o mistério é da feira"). */}
        {/* L5-D2: sem Aceno/Luz/Descanso e sem 'Entrar'/'Fechar' do predio: o jardim abre direto. */}
        {cla && (
          <div className="sm2-stats-card" data-guild-card="plantio">
            {arteDosCards && <img className="sm2-grove-card-art" data-grove-card-art src={cardBosquePlantio} alt="" loading="lazy" decoding="async" />}
            <SalaPlantio
              saveId={saveId} language={language} t={t} tz={tz.current} reducedMotion={reducedMotion}
              onReward={cla.onReward} onAnnounce={setAnuncio} mySprite={meuSprite} guild={g} arvores={cla.arvores}
              unico={{
                onEntrar: () => setPanorama(true), metaCumprida: metaDoDiaCumprida, goal: fioGoal, pendentes: pendentesDoDia,
                cena: arvore => <GroveCena language={language} guild={g} mySprite={meuSprite} reducedMotion={reducedMotion}>{arvore}</GroveCena>,
              }}
            />
            {panorama && (
              <Suspense fallback={null}>
                <GroveFolha saveId={saveId} language={language} guild={g} mySprite={meuSprite} tz={tz.current} reducedMotion={reducedMotion} arvores={cla.arvores ?? {}} onPlantio={cla.onPlantio} onClose={() => setPanorama(false)} />
              </Suspense>
            )}
          </div>
        )}
        {/* A árvore do clã (seiva Fagulha..Aurora) também aqui: a mesma vista `g.casa` da Casa, só ADICIONADA ao Bosque. */}
        {g.casa && (
          <div className="sm2-stats-card" data-guild-card="casa-arvore">
            {arteDosCards && <img className="sm2-grove-card-art" data-grove-card-art src={cardBosqueArvore} alt="" loading="lazy" decoding="async" />}
            <GroveCasaArvore language={language} casa={g.casa} />
          </div>
        )}
        {/* O Mural (dono, 24/11/2026) mora com a árvore, no Grove: mesmos dados, só mudou de lugar. */}
        <div className="sm2-stats-card" data-guild-card="mural">
          {arteDosCards && <img className="sm2-grove-card-art" data-grove-card-art src={cardBosqueMural} alt="" loading="lazy" decoding="async" />}
          <SalaMural guild={g} t={t} language={language} marcos={marcos} />
        </div>
      </>
    ) : room === 'feira' ? (
      <>
        {alerta}
        <SalaFeira
          guild={g}
          tz={tz.current}
          t={t}
          language={language}
          ocupado={ocupado}
          reducedMotion={reducedMotion}
          resgate={resgate}
          resgateAberto={!!(rewards?.pending[0] || colhido)}
          missao={missao}
          misterioFim={misterioFim}
          feira={feira && g.feira ? {
            resumo: g.feira, ocupado: feiraLendo,
            onAbrir: () => {
              if (feiraLendo) return;
              setFeiraLendo(true);
              getGuildFeira(saveId, tz.current).then(e => { if (!vivo.current || !e) return; if ((e.kind === 'boss' && !e.canAttack) || (e.kind === 'trail' && !e.trail.pending)) markFeiraDesafioDone(); setFeiraAberto(e); }).catch(() => { /* silêncio */ }).finally(() => { if (vivo.current) setFeiraLendo(false); });
            },
          } : undefined}
          onRodada={() => void agir(() => hitGuildRaid(saveId, tz.current), {
            anunciar: 'guild.feira.rodada.feita',
            depois: () => track('guild_raid', { outcome: 0 }),
          })}
        />
        {feira && feiraAberto && (
          <Suspense fallback={null}>
            <FeiraEventoSheet
              language={language} saveId={saveId} tz={tz.current} evento={feiraAberto} me={feira.me}
              onClose={() => setFeiraAberto(null)} onCredit={feira.onCredit} onEvento={e => setFeiraAberto(e)}
            />
          </Suspense>
        )}
      </>
    ) : (
      <>
        {alerta}
        {resgate}
        {/* Clan Hall em CARDS, nesta ordem (pedido do dono, 23/11/2026): (1) o CLÃ, (2) os MEMBROS, (3) a porta da ÁRVORE (que mora no Grove), (4) os BUFFS. */}
        <div className="sm2-stats-card" data-guild-card="cla">
          <div className="sm2-guild-hd">
            {/* O nome quebra em qualquer ponto (QA #4) e é o alvo do foco depois de uma ação. */}
            <h2 className="sm2-lib-h2 sm2-guild-name">{g.name}</h2>
            {g.isHost && (
              <button
                type="button"
                className="sm2-lib-act"
                aria-label={t('guild.ajustes.aria')}
                title={t('guild.ajustes.aria')}
                aria-expanded={ajustes}
                aria-controls={ajustesId}
                onClick={() => { setAjustes(a => !a); setNovoNome(g.name); }}
                style={{ width: 'auto', padding: '0 12px', gap: 6, fontSize: 'var(--sm2-text-sm)' }}
              >
                <Icon name="settings" size={24} fill={ajustes ? 1 : 0} tone={ajustes ? 'primary' : 'ink'} />
                <span>{t('guild.ajustes.rotulo')}</span>
              </button>
            )}
          </div>

          {/* D-09: a FICHA do clã, claramente rotulada — nome (acima), quantas pessoas e o nível. É o que já
              existe, só nomeado: não duplica a Roda (que traz os nomes) nem a Casa (que traz a linha do estágio). */}
          <section className="sm2-guild-info" aria-label={t('guild.info.titulo')} data-guild-room="info" data-cla-info>
            <h3 className="sm2-stats-lab" style={{ margin: 0 }}>{t('guild.info.titulo')}</h3>
            <p className="sm2-lib-s" style={{ margin: 0 }} data-cla-info-membros>{t('guild.info.membros')}{': '}<span className="sm2-num">{g.size}</span></p>
            {g.casa && <p className="sm2-lib-s" style={{ margin: 0 }} data-cla-info-nivel>{t('guild.info.nivel', { estagio: casaStageName(t, g.casa.nivel) })}</p>}
          </section>
          {/* §203: os pedidos para entrar — só o anfitrião, e só quando há pedido (vazio = silêncio). */}
          {g.isHost && <AceitarPedidos saveId={saveId} t={t} tz={tz.current} aberto={g.requestsOpen} onGuild={v => aplicar(v)} />}
          {g.isHost && <PedidosDeEntrada saveId={saveId} t={t} tz={tz.current} guildKey={`${g.id}:${g.size}`} onGuild={v => aplicar(v)} />}

          {g.isHost && ajustes && (
            <section id={ajustesId} className="sm2-guild-sec" aria-label={t('guild.ajustes.titulo')}>
              <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.ajustes.somenteAbriu')}</p>
              <label className="sm2-lib-s" style={{ fontWeight: 500 }} htmlFor={`${ajustesId}-renomear`}>{t('guild.ajustes.renomear')}</label>
              <Field
                id={`${ajustesId}-renomear`}
                value={novoNome}
                maxLength={GUILD_NAME_MAX}
                onChange={e => setNovoNome(e.target.value)}
              />
              <button
                type="button"
                disabled={semNovoNome}
                aria-disabled={semNovoNome ? true : undefined}
                onClick={() => void agir(() => renameGuild(saveId, novoNome.trim(), tz.current))} style={{ ...sm2Button('outline', semNovoNome, 'sm', { wide: true }), width: '100%' }}>
                {t('guild.ajustes.renomear.salvar')}
              </button>
              <button
                type="button"
                disabled={ocupado}
                aria-disabled={ocupado ? true : undefined}
                onClick={() => void agir(() => newGuildCode(saveId, tz.current))} style={{ ...sm2Button('outline', ocupado, 'sm', { wide: true }), width: '100%' }}>
                {t('guild.ajustes.codigoNovo')}
              </button>
              <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.ajustes.codigoNovo.nota')}</p>
            </section>
          )}

          <div className="sm2-coop-code">
            <span className="sm2-lib-s">{t('guild.codigo.label')}</span>
            <code className="sm2-coop-cd sm2-num">{g.code}</code>
            <button
              type="button"
              onClick={() => void copiar(g.code)}
              className="sm2-lib-act"
              aria-label={t('guild.aria.codigo.copiar')}
              title={t('guild.codigo.copiar')}
            >
              <Icon name={copiado ? 'check' : 'content_copy'} size={24} fill={copiado ? 1 : 0} tone={copiado ? 'primary' : 'ink'} />
            </button>
            {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
              <button
                type="button"
                onClick={() => void compartilhar(g)}
                className="sm2-lib-act"
                aria-label={t('guild.criar.compartilhar')}
                title={t('guild.criar.compartilhar')}
              >
                <Icon name="share" size={24} tone="ink" />
              </button>
            )}
            {copiado && <span className="sm2-lib-s" aria-hidden="true">{t('guild.codigo.copiado')}</span>}
          </div>

          {/* Tesouro e doação do clã: dado do CLÃ, por isso mora no card do clã (a árvore não está mais aqui). */}
          {g.casa && (
            <SalaCasa
              guild={g}
              t={t}
              ocupado={ocupado}
              casa={casa}
              onDoar={(bits) => void agir(async () => {
                const r = await donateToGuild(saveId, bits, tz.current);
                if (r.accepted > 0) casaRef.current?.onSpend(r.accepted);
                return r.guild;
              }, { anunciar: 'guild.casa.doar.ok' })}
              onSlot={(item) => void agir(async () => {
                const v = await setGuildSlot(saveId, item, tz.current);
                casaRef.current?.onSlot(v?.casa ? v.casa.mine.slot : item);
                return v;
              }, { anunciar: item ? 'guild.casa.slot.ok' : 'guild.casa.slot.volta' })}
              language={language}
            />
          )}
        </div>

        {/* (2) MEMBROS: a lista de quem está no clã, num card só dela, com o convite logo abaixo. */}
        <div className="sm2-stats-card" data-guild-card="membros">
          <SalaRoda guild={g} t={t} nominal={nominal} language={language} />
          {/* §321 (13/11/2026, pedido do dono): CONVIDAR pela busca de jogadores. Botão SIMPLES do kit (não a arte do
              `CtaButton`, decisão do dono), com a MESMA largura dos outros botões da ficha (`width: 100%` inline = largura total,
              alvo de 48 px). Clã cheio = o botão fica, apagado, com o porquê (nunca some em silêncio). */}
          <button
            type="button"
            ref={convidarRef}
            data-guild-convidar
            disabled={g.full}
            aria-disabled={g.full ? true : undefined}
            aria-describedby={g.full ? `${ajustesId}-convidar-cheio` : undefined}
            onClick={() => setConvidando(true)} style={{ ...sm2Button('primary', g.full, 'sm', { wide: true }), width: '100%' }}>
            {t('guild.convidar.botao')}
          </button>
          {g.full && <p id={`${ajustesId}-convidar-cheio`} className="sm2-lib-s" style={{ margin: 0 }} data-guild-convidar-cheio>{t('guild.convidar.cheio')}</p>}
          {g.size <= 1 && <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.criar.codigo.corpo', { n: guildInviteRoom(g.max) })}</p>}

        </div>

        {/* D-57/D-107: o Clan Hall é ADMINISTRATIVO (nome, ficha, membros, código acima; Casa, Prédios e Mural abaixo). O Bosque, a Feira e a Guerra moram nos prédios próprios (Hall e Arena). */}
        {/* (4) BUFFS do clã (comprados pelo anfitrião com o tesouro), num card só deles. */}
        {g.casa && (
        <div className="sm2-stats-card" data-guild-card="buffs">
            <GuildBuffs
              casa={g.casa}
              language={language}
              ocupado={ocupado}
              now={Date.now()}
              onComprar={(buffId: BuffId) => void agir(async () => {
                // O `opId` vale por tentativa: se a rede cair e a pessoa tocar de novo, vai o MESMO (o servidor não cobra duas vezes).
                const opId = lojaOps.current.get(buffId) ?? `op-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
                lojaOps.current.set(buffId, opId);
                try {
                  const v = await buyGuildBuff(saveId, buffId, opId, tz.current);
                  lojaOps.current.delete(buffId);
                  return v;
                } catch (e) {
                  // 409 (saldo mudou) / 403 (não é o anfitrião): não é frase de tela; relê e o estado verdadeiro aparece.
                  if (e instanceof GuildError && (e.status === 409 || e.status === 403)) { lojaOps.current.delete(buffId); return await getGuild(saveId, tz.current); }
                  throw e;
                }
              }, { anunciar: 'guild.buffs.ok' })}
            />
        </div>
        )}

        {MOSTRAR_ITEM_E_PREDIOS && cla && (
        <div className="sm2-stats-card" data-guild-card="predios">
            <SalaPredios t={t} ids={['praca']} aberto={predio} onAbrir={setPredio} render={renderPredio} />
        </div>
        )}

        {/* Saída do clã (LV-G5 revisto em 30/10/2026): sempre ao alcance no rodapé, mas com DUPLA confirmação.
            A 2ª etapa diz o que se perde — com um membro só, o clã e o que foi doado somem para sempre. */}
        <div className="sm2-guild-foot" data-guild-foot>
          <button
            type="button"
            disabled={ocupado}
            aria-disabled={ocupado ? true : undefined}
            onClick={() => setSairEtapa(1)}
            // D1: sair é vermelho (cor e borda), com o ícone de saída antes do texto.
            style={{ ...sm2Button('outline', ocupado, 'sm'), color: 'var(--sm2-danger-ink)', borderColor: 'var(--sm2-danger-ink)', flex: '0 0 auto', maxWidth: '62%' }}
            data-guild-sair
          >
            <Icon name="logout" size={20} />
            {t('guild.sair.botao')}
          </button>
          <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.sair.nota')}</p>
        </div>
        {convidando && (
          <GuildInviteSheet
            saveId={saveId}
            language={language}
            guildName={g.name}
            tz={tz.current}
            onClose={() => { setConvidando(false); requestAnimationFrame(() => convidarRef.current?.focus()); }}
          />
        )}
        <ConfirmDialog
          isOpen={sairEtapa === 1}
          onClose={() => setSairEtapa(0)}
          onConfirm={() => setSairEtapa(2)}
          language={language}
          destructive
          title={language === 'pt-BR' ? 'Sair do clã?' : 'Leave the clan?'}
          message={language === 'pt-BR' ? `Você vai deixar ${g.name}.` : `You are about to leave ${g.name}.`}
          cancelLabel={language === 'pt-BR' ? 'Ficar' : 'Stay'}
          confirmLabel={language === 'pt-BR' ? 'Sair' : 'Leave'}
        />
        <ConfirmDialog
          isOpen={sairEtapa === 2}
          onClose={() => setSairEtapa(0)}
          onConfirm={() => {
            setSairEtapa(0);
            // A faixa de permanência sai da memória do aparelho ANTES de a saída a apagar.
            const local = readGroveLocal();
            const weeks = local ? permanenceBand(local.joinedDay, load.day) : 0;
            void agir(async () => { await leaveGuild(saveId); return null; }, {
              depois: () => track('guild_leave', { size: Math.max(0, Math.min(11, g.size - 1)), weeks }),
            });
          }}
          language={language}
          destructive
          title={language === 'pt-BR' ? 'Tem certeza mesmo?' : 'Are you really sure?'}
          message={g.size <= 1
            ? (language === 'pt-BR'
              ? 'Você é o ÚNICO membro. Ao sair, o clã é apagado para sempre, com tudo o que foi doado a ele. Não dá para desfazer nem voltar.'
              : 'You are the ONLY member. Leaving deletes the clan forever, with everything donated to it. This cannot be undone.')
            : (language === 'pt-BR'
              ? 'Para voltar, vai precisar do código do clã de novo.'
              : 'To come back you will need the clan code again.')}
          cancelLabel={language === 'pt-BR' ? 'Ficar' : 'Stay'}
          confirmLabel={g.size <= 1 ? (language === 'pt-BR' ? 'Apagar e sair' : 'Delete and leave') : (language === 'pt-BR' ? 'Sair do clã' : 'Leave clan')}
        />
      </>
    );
  }

  return (
    <div ref={rootRef} tabIndex={-1} className="sm2-guild" aria-label={t(room === 'feira' ? 'guild.feira.titulo' : room === 'guerra' ? 'guild.guerra.titulo' : room === 'grove' ? 'guild.bosque.titulo' : 'guild.aria.salao')} data-guild-sheet data-guild-room-open={room}>
      {/* Região viva SEMPRE montada (QA L1 BAIXO-3): o texto entra depois, e é
          assim que o leitor de tela anuncia — uma região que nasce preenchida não é lida. */}
      <div role="status" aria-live="polite" className="sm2-guild-sr" data-guild-status>{anuncio}</div>
      {corpo}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SALAS — o Salão é um scroll com seções (`PLANO-GUILDA.md` §6). Cada uma é uma
// função para que a fatia B encaixe o visor, os gestos e o Mural sem reabrir
// esta tela.

type T = (k: GuildKey, vars?: Record<string, string | number>) => string;

/** O que CHEGOU (gestos), em lote, sem quem e sem quantos; nada quando nao veio nenhum. */
function GestosRecebidos({ guild, t, language }: { guild: GuildView; t: T; language: Language }) {
  return (
    <>
      {guild.gestures.length > 0 ? (
        <ul className="sm2-grove-recv" data-guild-recebidos>
          {guild.gestures.map(k => (
            <li key={k}>
              <Icon name={GESTO_ICONE[k]} size={20} tone="primary" />
              <span>{guildGestureReceived(language, k)}</span>
            </li>
          ))}
        </ul>
      ) : guild.gestureReceived && (
        // Roda de 2: o servidor não manda o TIPO (B5) — só o fato de que chegou algo.
        <p className="sm2-grove-recv" data-guild-recebidos>{t('guild.gesto.recebido.agregado')}</p>
      )}
    </>
  );
}

/**
 * A GUERRA 4×4 (PR4): o visor do esquadrão contra silhuetas, o botão de procurar (pareia POR TAMANHO) e o
 * último resultado — como marcas por confronto, nunca números. Perder não custa nada e a casa recebe a seiva.
 */
function SalaGuerra({ guild, t, language, war, hoje, ocupado, mySprite, reducedMotion, onBuscar, onAssistir }: {
  guild: GuildView; t: T; language: Language; war: GuildWar; /** O dia do jogador (a âncora do save). */ hoje: string; ocupado: boolean; mySprite: string; reducedMotion: boolean; onBuscar: () => void; onAssistir: () => void;
}) {
  const isPt = language === 'pt-BR';
  const jaHoje = war.last?.day === hoje;
  const enemyCount = war.waiting?.size ?? war.last?.size ?? Math.min(4, Math.max(2, guild.size));
  const pequena = guild.size < 2;
  const ICONE = { win: 'check_circle', draw: 'do_not_disturb_on', loss: 'radio_button_unchecked' } as const;
  return (
    <section className="sm2-guild-sec" aria-label={t('guild.guerra.titulo')} data-guild-room="guerra">
      <GuerraVisor guild={guild} mySprite={mySprite} enemyCount={enemyCount} reducedMotion={reducedMotion} label={t('guild.aria.guerra')} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <h3 className="sm2-grove-stage" style={{ margin: 0 }}>{t('guild.guerra.titulo')}</h3>
        <InfoTip language={language} label={isPt ? 'Como funciona a guerra' : 'How the war works'} align="right" style={{ marginRight: -8 }}>{t('guild.guerra.regra')}</InfoTip>
      </div>
      {war.last && (
        <>
          <ul className="sm2-grove-recv" data-guerra-duelos style={{ display: 'flex', justifyContent: 'center', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
            {war.last.duels.map((d, i) => (
              <li key={i} aria-label={t(`guild.guerra.duelo.${d}`)} data-guerra-duelo={d}>
                <Icon name={ICONE[d]} size={24} tone={d === 'win' ? 'primary' : 'muted'} fill={d === 'win' ? 1 : 0} />
              </li>
            ))}
          </ul>
          <p className="sm2-stats-t" style={{ margin: 0 }} data-guerra-resultado={war.last.outcome}>
            {t(`guild.guerra.resultado.${war.last.outcome}`, { nome: war.last.enemy })}
          </p>
          <button type="button" data-guerra-assistir disabled={ocupado} onClick={onAssistir} style={{ ...sm2Button('outline', ocupado, 'sm', { wide: true }), width: '100%' }}>
            <Icon name="swords" size={20} />
            {isPt ? 'Assistir combate' : 'Watch Battle'}
          </button>
        </>
      )}
      {war.waiting ? (
        <p className="sm2-lib-s" style={{ margin: 0 }} data-guerra-esperando>{t('guild.guerra.esperando')}</p>
      ) : jaHoje ? (
        <p className="sm2-lib-s" style={{ margin: 0 }} data-guerra-hoje>{t('guild.guerra.hoje')}</p>
      ) : pequena ? (
        <p className="sm2-lib-s" style={{ margin: 0 }} data-guerra-pequena>{t('guild.guerra.pequena')}</p>
      ) : (
        <button type="button" data-guerra-buscar disabled={ocupado} aria-disabled={ocupado ? true : undefined} aria-busy={ocupado ? true : undefined} onClick={onBuscar} style={{ ...sm2Button('primary', ocupado, 'sm', { wide: true }), width: '100%' }}>
          <Icon name={ocupado ? 'sync' : 'swords'} size={20} className={ocupado ? 'animate-spin' : undefined} />
          {t('guild.guerra.buscar')}
        </button>
      )}
    </section>
  );
}

const casaStageName = (t: T, nivel: CasaStageId): string => t(`guild.casa.nivel.${nivel}`);

const PREDIOS: ReadonlyArray<{ id: PredioId; titulo: GuildKey; icone: string }> = [
  { id: 'praca', titulo: 'guild.praca.titulo', icone: 'storefront' },
  { id: 'plantio', titulo: 'guild.plantio.titulo', icone: 'eco' },
];

/**
 * OS PRÉDIOS DO CLÃ: Praça, Plantio e Mistério. Três portas; abrir uma mostra o prédio por baixo e é SÓ então
 * que ele fala com o servidor (três leituras a mais ao abrir o Salão seriam peso à toa). Um aberto por vez;
 * tocar de novo na mesma porta (ou em "Fechar") a fecha.
 */
function SalaPredios({ t, ids, titulo = 'guild.predios.titulo', aberto, onAbrir, render }: {
  t: T; ids: ReadonlyArray<PredioId>; titulo?: GuildKey; aberto: PredioId | null; onAbrir: (id: PredioId | null) => void; render: (id: PredioId) => React.ReactNode;
}) {
  return (
    <section className="sm2-guild-sec" aria-label={t(titulo)} data-guild-room="predios">
      <h3 className="sm2-stats-lab">{t(titulo)}</h3>
      <div role="group" aria-label={t(titulo)} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {PREDIOS.filter(p => ids.includes(p.id)).map(p => (
          <button
            key={p.id}
            type="button"
            data-predio={p.id}
            aria-pressed={aberto === p.id}
            onClick={() => onAbrir(aberto === p.id ? null : p.id)}
            style={{ ...sm2Button(aberto === p.id ? 'primary' : 'outline', false, 'sm', { wide: true }), flex: '1 1 0' }}
          >
            <Icon name={p.icone} size={20} fill={aberto === p.id ? 1 : 0} />
            {t(p.titulo)}
          </button>
        ))}
      </div>
      {aberto && render(aberto)}
      {aberto && (
        <button type="button" data-predio-fechar onClick={() => onAbrir(null)} style={sm2Button('outline', false, 'sm')}>
          <Icon name="close" size={20} />
          {t('guild.predios.fechar')}
        </button>
      )}
    </section>
  );
}

/**
 * A CASA (PR2): o nome do estágio, a linha, `perto` (binário), a doação de Bits e o SEU cantinho.
 * Nada aqui tem número por pessoa: a doação mostra só os botões e a constatação ("a casa recebeu o que
 * você trouxe"); o teto do dia é "é o bastante", nunca contagem. O visor mora no topo do Bosque.
 */
/** L5-D1: 'Place an Item' e 'Clan Buildings' ficam ocultos no Clan Hall (nao apagados). */
const MOSTRAR_ITEM_E_PREDIOS = false;

function SalaCasa({ guild, t, language, ocupado, casa, onDoar, onSlot }: {
  guild: GuildView; t: T; language: Language; ocupado: boolean;
  casa: GuildSheetProps['casa']; onDoar: (bits: number) => void; onSlot: (item: string | null) => void;
}) {
  const c = guild.casa!;
  const isPt = language === 'pt-BR';
  const [lista, setLista] = useState(false);
  const nome = (id: string) => { const it = ALL_SHOP_ITEMS.find(x => x.id === id); return it ? (isPt ? it.namePt : it.nameEn) : id; };
  const bits = casa?.bits ?? 0; // §373: o saldo inteiro doa (o Bit vindo de Crédito também)
  const livres = casa ? donatableItems({ ownedFurniture: casa.ownedFurniture, equippedDecor: casa.equippedDecor as never }) : [];
  const meu = c.mine.slot;
  return (
    <section className="sm2-guild-sec" aria-label={t('guild.casa.titulo')} data-guild-room="casa">
      {/* W14b: "Bring Bits" é a seção de Bits do clã: o TOTAL (um número do clã, nunca por pessoa) e, com carteira, o gesto de trazer. */}
      <p className="sm2-stats-t" style={{ margin: 0 }} data-casa-bits-titulo>{t('guild.casa.doar.titulo')}</p>
      {c.bitsTotal !== null && <p className="sm2-lib-s" style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }} data-casa-bits-total>{t('guild.casa.bits.total')} <BitsAmount value={c.bitsTotal} size={16} /></p>}
      {casa && (
        <>
          {c.mine.capReached ? (
            <p className="sm2-lib-s" style={{ margin: 0 }} data-casa-teto>{t('guild.casa.doar.teto')}</p>
          ) : bits < CASA_BITS_MIN ? (
            <p className="sm2-lib-s" style={{ margin: 0 }} data-casa-sem-bits>{t('guild.casa.doar.semBits')}</p>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              {CASA_DOACOES.map(d => (
                <button
                  key={d}
                  type="button"
                  data-casa-doar={d}
                  disabled={ocupado || bits < d}
                  aria-disabled={ocupado || bits < d ? true : undefined}
                  onClick={() => onDoar(d)} style={{ ...sm2Button('outline', ocupado || bits < d, 'sm', { wide: true }), width: '100%' }}>
                  {t('guild.casa.doar.botao')}
                  <BitsAmount value={d} size={18} />
                </button>
              ))}
            </div>
          )}

          {MOSTRAR_ITEM_E_PREDIOS && <>
          <p className="sm2-stats-t" style={{ margin: 0 }}>{t('guild.casa.slot.titulo')}</p>
          {meu ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} data-casa-meu-slot>
              {DECOR_ART[meu] && <img src={DECOR_ART[meu]} alt="" width={32} height={32} style={{ width: 32, height: 32, imageRendering: 'pixelated' }} />}
              <span className="sm2-lib-s" style={{ flex: 1, minWidth: 0, margin: 0 }}>{nome(meu)}</span>
              <button type="button" data-casa-tirar disabled={ocupado} aria-disabled={ocupado ? true : undefined} onClick={() => onSlot(null)} style={sm2Button('outline', ocupado, 'sm')}>
                <Icon name="undo" size={20} />
                {t('guild.casa.slot.tirar')}
              </button>
            </div>
          ) : (
            <>
              <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.casa.slot.vazio')}</p>
              {livres.length === 0 ? (
                <p className="sm2-lib-s" style={{ margin: 0 }} data-casa-sem-itens>{t('guild.casa.slot.nenhum')}</p>
              ) : !lista ? (
                <button type="button" data-casa-escolher disabled={ocupado} onClick={() => setLista(true)} style={{ ...sm2Button('outline', ocupado, 'sm', { wide: true }), width: '100%' }}>
                  <Icon name="inventory_2" size={20} />
                  {t('guild.casa.slot.escolher')}
                </button>
              ) : (
                <ul className="sm2-grove-list" data-casa-itens>
                  {livres.map(id => (
                    <li key={id}>
                      <button type="button" data-casa-item={id} disabled={ocupado} onClick={() => { setLista(false); onSlot(id); }} style={{ ...sm2Button('outline', ocupado, 'sm', { wide: true }), width: '100%', justifyContent: 'flex-start' }}>
                        {DECOR_ART[id] && <img src={DECOR_ART[id]} alt="" width={24} height={24} style={{ width: 24, height: 24, imageRendering: 'pixelated' }} />}
                        {nome(id)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="sm2-lib-s" style={{ margin: 0 }}>{t('guild.casa.slot.aviso')}</p>
            </>
          )}
          </>}
        </>
      )}
    </section>
  );
}

/** Os três gestos e o que cada um pede ao `Icon`. Todos estão no inventário do subset (`tokens.md`). */
const GESTO_ICONE: Record<GuildGesture, string> = { aceno: 'pan_tool', luz: 'light_mode', descanso: 'bedtime' };

/**
 * RODA: nomes na ORDEM DE CHEGADA (a que o servidor manda — nunca reordenada).
 * ≤4: a marca "no bosque hoje" SÓ em quem veio; quem não veio fica sem marca,
 * sem ícone e sem cor apagada (LV-G2). 5+: só nomes, ninguém tem estado.
 *
 * GESTOS: três fixos, anônimos, para a RODA INTEIRA (nunca uma pessoa escolhida);
 * um de cada por dia — depois de mandado o botão diz "enviado" e não oferece de
 * novo (sem "amanhã pode"). Os recebidos chegam em LOTE: só o tipo, sem quem e
 * sem quantos, e sem nada quando não veio nenhum. Roda de uma pessoa só não tem
 * para quem gesticular: a fileira não é desenhada.
 */
function SalaRoda({ guild, t, nominal, language }: {
  guild: GuildView; t: T; nominal: boolean; language: Language;
}) {
  return (
    <section className="sm2-guild-sec" aria-label={t('guild.aria.roda')} data-guild-room="roda">
      <div className="sm2-guild-secHd">
        <h3 className="sm2-stats-lab">{t('guild.roda.titulo')}</h3>
        <span className="sm2-lib-s sm2-num">{t('guild.roda.contagem', { n: guild.size })}</span>
      </div>
      <ul className="sm2-coop-mem">
        {guild.members.map((m, i) => (
          <li key={m.id ?? `m${i}`}>
            {/* §321: o nome do clã embaixo do nome, como em toda lista de jogadores (aqui é o da própria roda). */}
            <span className="t"><PlayerName name={m.name ?? t('guild.roda.alguem')} guildName={m.name ? guild.name : null} isPt={language === 'pt-BR'} /></span>
            {m.euMesmo && (
              <span className="sm2-guild-you">
                {/* O ponto é enfeite: o leitor de tela lê só "você", não "ponto você". */}
                <span aria-hidden="true">{t('guild.roda.voce')}</span>
                <span className="sm2-guild-sr">{t('guild.roda.voce').replace(/^[·\s]+/, '')}</span>
              </span>
            )}
            {nominal && m.apareceuHoje === true && <span className="sm2-guild-pres">{t('guild.roda.presente')}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * MURAL: o que o bosque já virou — os marcos e as peças de maré colhidas. Só
 * FATOS e DATAS: nenhum número por pessoa, ninguém que chegou ou saiu, nenhum
 * "próximo marco em …". Vazio é SILÊNCIO — sem marco nem peça, nem o título é
 * desenhado. A data do marco é a que ESTE aparelho viu; quando o aparelho não a
 * conhece (a roda já era Copa quando ele chegou), a linha é só o nome.
 */
function SalaMural({ guild, t, language, marcos }: {
  guild: GuildView; t: T; language: Language; marcos: Record<string, string>;
}) {
  const { stageIndex, ornaments } = guild.bosque;
  // Estágio SEM data (este aparelho não o presenciou) é SILÊNCIO: uma palavra solta ao lado de outras
  // com data lê-se como lacuna — e "desde antes de você" seria uma frase nova sobre a ausência (QA L3 B3).
  const estagios = GROVE_STAGES.slice(0, stageIndex).filter((_, i) => !!(marcos[String(i + 1)] && formatDayLabel(marcos[String(i + 1)], language)));
  if (estagios.length === 0 && ornaments.length === 0) return null;
  return (
    <section className="sm2-guild-sec" aria-label={t('guild.aria.mural')} data-guild-room="mural">
      <h3 className="sm2-stats-lab">{t('guild.mural.titulo')}</h3>
      <ul className="sm2-grove-list">
        {estagios.map(id => {
          const i = GROVE_STAGES.indexOf(id);
          const nome = groveStageName(language, id);
          const data = formatDayLabel(marcos[String(i + 1)], language);
          return <li key={id} data-mural-marco={id}>{t('guild.mural.marco', { estagio: nome, data })}</li>;
        })}
        {ornaments.map((o, i) => {
          const data = formatDayLabel(o.day, language);
          return (
            <li key={`${o.tide}-${i}`} data-mural-mare={o.size}>
              <span className="n">{tideSizeName(language, o.size)}</span>
              {data ? <>{' · '}{t('guild.mural.mare', { data })}</> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * FEIRA: o fenômeno da semana e UM botão. O fenômeno é tempo da Malha (uma camada que não
 * assentou), nunca adversário com gente — e a tela NUNCA mostra HP, dano, contagem de rodadas
 * nem quem bateu (LV-G1): o servidor não os manda, e o único sinal do quanto já foi feito é o
 * BOOLEANO `ferido`, que só muda o desenho.
 *
 * "Rodada feita" é SILÊNCIO para quem não a fez: nenhum texto de cobrança ("faltam", "ainda não
 * fez", "volte amanhã"); depois de mandada, o mesmo botão fica desabilitado dizendo o fato
 * (`guild.feira.rodada.feita`). Semana dissipada não tem botão. O resultado da semana que fechou
 * (`lastWeek`) é um fato, nunca um veredito: `recuou` não culpa ninguém.
 */
function SalaFeira({ guild, tz, t, language, ocupado, reducedMotion, resgate, resgateAberto, onRodada, missao, misterioFim, feira }: {
  guild: GuildView; tz?: PlayerDayAnchor; t: T; language: Language; ocupado: boolean; reducedMotion: boolean;
  resgate: React.ReactNode; resgateAberto: boolean; onRodada: () => void;
  /** No Salão (PR3) a rodada é a MISSÃO: mandar o Soulmon, esperar a volta. Sem isto, a Feira antiga (rodada de um toque). */
  missao?: GuildSheetProps['missao'];
  /** O Mistério foi encerrado e a recompensa pendente virou Bits/Honra (dito uma vez, na abertura da Feira). */
  misterioFim?: { kind: 'bits' | 'honra'; n: number } | null;
  /** O mistério da Feira do Chefe (SÓ agregado do clã): resumo da vista + gesto de reabrir a folha. Ausente = Feira desligada. */
  feira?: { resumo: NonNullable<GuildView['feira']>; ocupado: boolean; onAbrir: () => void };
}) {
  const raid = guild.raid;
  /* 💤 §329: a Feira entra livre (ler a sala, colher o prêmio); a RODADA do chefe e MANDAR o Soulmon na missão perguntam com ele
     dormindo, no toque (o sono automático pode chegar com a folha aberta). */
  const requireAwake = useRequireAwake();
  // O DESAFIO DO DIA (dono, 04/11/2026): com a Missão, o inimigo só está na sala no MESMO dia em que o Soulmon voltou com
  // ele; noutro dia sem luta ele "escapou" e a sala volta a pedir a investigação. Sem Missão (Feira antiga) nada muda.
  const desafioSt = missao ? feiraDesafioStatus(readFeiraDesafio(), playerDayKey(new Date(), tz)) : 'open';
  // A VOLTA GUARDADA (`utils/feiraVolta.ts`): conta como "voltou hoje" mesmo que a releitura da vista venha velha, e guarda o que ele achou até ser visto.
  const hojeJogador = playerDayKey(new Date(), tz);
  const [, relerVolta] = useState(0);
  // Toque no CTA desabilitado: "Volte amanhã" (dono, 23/11/2026), some sozinho.
  const [volteAmanha, setVolteAmanha] = useState(false);
  useEffect(() => { if (!volteAmanha) return; const id = setTimeout(() => setVolteAmanha(false), 2500); return () => clearTimeout(id); }, [volteAmanha]);
  const voltaGuardada = missao ? feiraVoltaDoDia(readFeiraVolta(), hojeJogador) : null;
  // Desafio de hoje JÁ cumprido (luta, desafio ou "já bateu hoje" do servidor): a sala não oferece enfrentar de novo nem reabrir o
  // resultado (bug do dono, 16/11/2026: dois botões, "enfrentar" dava erro e "ver o que achou" entrava no combate e cancelava).
  const desafioFeito = !!missao && desafioSt === 'done';
  const voltaPendente = missao && !desafioFeito ? feiraVoltaPendente(voltaGuardada, hojeJogador) : null;
  useEffect(() => { if (desafioFeito) markFeiraVoltaSeen(); }, [desafioFeito]);
  const voltouHoje = !!raid?.hitToday || !!voltaGuardada;
  const desafioAtivo = !!feira && feira.resumo.state !== 'rest' && (desafioSt === 'open' || desafioSt === 'done' || voltouHoje);
  // Relógio da volta ("volta em X min"): só roda enquanto o Soulmon está fora.
  const [agora, setAgora] = useState(() => Date.now());
  const returnAt = missao?.state?.returnAt ?? 0;
  useEffect(() => {
    setAgora(Date.now());
    if (!returnAt) return;
    const id = setInterval(() => setAgora(Date.now()), 20_000);
    return () => clearInterval(id);
  }, [returnAt]);
  // Telemetria de leitura (1 = viu dissipada, 2 = viu recuou): uma vez por semana e estado.
  const semana = raid?.weekKey ?? '';
  const estado = raid?.state;
  const passada = raid?.lastWeek ?? null;
  useEffect(() => {
    if (!raid) return;
    const marca = (chave: string, outcome: 1 | 2) => {
      if (raidVista.has(chave)) return;
      raidVista.add(chave);
      track('guild_raid', { outcome });
    };
    if (estado === 'dissipada') marca(`${semana}:atual:dissipada`, 1);
    else if (passada) marca(`${semana}:passada:${passada}`, passada === 'dissipada' ? 1 : 2);
  }, [raid, semana, estado, passada]);

  // O dia fechado (dono, 16/11/2026): desafio cumprido, ou a volta já vista. A fala do NPC mora no "i" (dono, 23/11/2026).
  const desafioAbertoSala = !!feira && feira.resumo.state !== 'rest' && desafioSt === 'open';
  const encerrado = !!missao && voltouHoje && !voltaPendente && (desafioFeito || (!!voltaGuardada && !desafioAbertoSala));
  const fala = encerrado ? feiraNpcDia(language, voltaGuardada, feira?.resumo, nextPlayerDayStart(new Date(agora), tz).toLocaleTimeString(language === 'pt-BR' ? 'pt-BR' : 'en-US', { hour: '2-digit', minute: '2-digit' })) : null;

  if (!raid) {
    // O servidor não mandou a Feira (versão antiga): nada a desenhar, e nada a explicar.
    return <section className="sm2-guild-sec" aria-label={t('guild.feira.titulo')} data-guild-room="feira">{resgate}</section>;
  }
  const nome = t(`guild.feira.fenomeno.${raid.phenomenon}.nome`);
  const dissipada = raid.state === 'dissipada';
  return (
    <section className="sm2-guild-sec sm2-stats-card" aria-label={t('guild.feira.titulo')} data-guild-room="feira">
      {resgate}
      {misterioFim && <p className="sm2-lib-s" style={{ margin: 0 }} role="status" data-misterio-fim>{t(misterioFim.kind === 'honra' ? 'guild.misterio.fim.honra' : 'guild.misterio.fim.bits', { n: misterioFim.n })}</p>}
      {/* Dissipada é ESTADO (a sala não tem botão): a frase curta fica à vista; o resto do texto mora no "i". */}
      {dissipada && !resgateAberto && (
        <p className="sm2-stats-t" style={{ margin: 0, textAlign: 'center' }} data-feira-cabecalho-vis>{t('guild.feira.dissipado.mundo')}</p>
      )}
      <FeiraVisor raid={raid} reducedMotion={reducedMotion} label={t(dissipada ? 'guild.aria.feira.dissipado' : raid.ferido ? 'guild.aria.feira.ferido' : 'guild.aria.feira', { nome })} />
      {/* I9 (02/10/2026): "não sei como a Feira funciona" — a explicação (e a linha sóbria da
          Honra) saiu da sala e mora atrás do "?" ao lado do nome do fenômeno. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <h3 className="sm2-grove-stage" data-feira-fenomeno style={{ margin: 0 }}>{nome}</h3>
        <InfoTip language={language} label={missao ? (language === 'pt-BR' ? 'Como funciona a missão' : 'How the mission works') : (language === 'pt-BR' ? 'Como funciona a Feira' : 'How the Fair works')} align="right" style={{ marginRight: -8 }}>
          {missao && <span data-missao-regra style={{ display: 'block' }}>{t('guild.missao.regra')}</span>}
          <span data-feira-legenda style={{ display: 'block', marginTop: missao ? 6 : 0 }}>{t('guild.feira.legenda')}</span>
          {!missao && <span data-feira-como style={{ display: 'block', marginTop: 6 }}>{t('guild.feira.como')}</span>}
          <span data-feira-ganho style={{ display: 'block', marginTop: 6 }}>{t('guild.feira.ganho')}</span>
          <span data-feira-cabecalho style={{ display: 'block', marginTop: 6 }}>{t(dissipada ? 'guild.feira.dissipado.mundo' : 'guild.feira.aberta.mundo')}</span>
          {!dissipada && raid.lastWeek && <span data-feira-semana-passada={raid.lastWeek} style={{ display: 'block', marginTop: 6 }}>{t(raid.lastWeek === 'dissipada' ? 'guild.feira.dissipado.mundo' : 'guild.feira.recuou.mundo')}</span>}
          {missao && <span data-missao-historia style={{ display: 'block', marginTop: 6 }}>{t('guild.missao.historia')}</span>}
          {missao && voltouHoje && fala && (<>
            <span data-feira-npc-hoje style={{ display: 'block', marginTop: 6 }}>{fala.hoje}</span>
            <span data-feira-npc-cla style={{ display: 'block', marginTop: 6 }}>{fala.cla}</span>
            <span data-feira-npc-amanha style={{ display: 'block', marginTop: 6 }}>{fala.amanha}</span>
          </>)}
          {missao && voltouHoje && !fala && !desafioAtivo && !voltaPendente && <ProximaAcao t={t} language={language} tz={tz} agora={agora} />}
          <span style={{ display: 'block', marginTop: 6 }}>{t('guild.feira.sobria', { cheio: RAID_EMBLEMS, piso: RAID_EMBLEMS_FLOOR })}</span>
        </InfoTip>
      </div>
      {/* 24/11/2026 (dono): a linha curta do fenômeno em curso volta à vista (#1162 a tinha escondido no "i"). */}
      <p className="sm2-grove-line" data-feira-linha>{t(`guild.feira.fenomeno.${raid.phenomenon}.linha`)}</p>
      {!dissipada && !missao && !desafioAtivo && (
        <button
          type="button"
          data-feira-rodada
          disabled={ocupado || raid.hitToday}
          aria-disabled={ocupado || raid.hitToday ? true : undefined}
          aria-busy={ocupado ? true : undefined}
          aria-label={raid.hitToday ? t('guild.feira.rodada.feita') : t('guild.aria.rodada')}
          onClick={() => { requireAwake('hall.feira', onRodada); }} style={{ ...sm2Button('primary', ocupado || raid.hitToday, 'sm', { wide: true }), width: '100%' }}>
          <Icon name={ocupado ? 'sync' : raid.hitToday ? 'check_circle' : 'arrow_forward'} size={20} className={ocupado ? 'animate-spin' : undefined} />
          {raid.hitToday ? t('guild.feira.rodada.feita') : t('guild.feira.rodada.botao')}
        </button>
      )}
      {feira && (feira.resumo.state === 'rest' || desafioAtivo) && <FeiraMisterio language={language} resumo={feira.resumo} ocupado={feira.ocupado} onAbrir={feira.onAbrir} feito={desafioFeito} />}
      {/* UM card, UMA ação (dono, 27/10/2026): a história do que rola na feira, o gesto de mandar, o "fora" e a volta. */}
      {!dissipada && missao && (() => {
        const fora = isMissionAway(missao.state, agora);
        const hora = missao.state ? new Date(missao.state.returnAt).toLocaleTimeString(language === 'pt-BR' ? 'pt-BR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) : '';
        if (fora) {
          const min = Math.max(1, Math.ceil(msUntilReturn(missao.state, agora) / 60_000));
          return <p className="sm2-stats-t" style={{ margin: 0 }} data-missao-fora>{t('guild.missao.fora', { hora, min })}</p>;
        }
        // Voltou hoje: SÓ o que a vista já pode mostrar (sem número por pessoa). O ganho é o direito ao resgate da semana.
        if (voltouHoje) {
          // O dia fechado (dono, 16/11/2026): desafio cumprido, ou o que a volta trouxe (mercador, Bits, nada) já visto. O mercador conta o
          // que o jogador achou, o que o clã achou (só o agregado) e que amanhã tem mais — só isso.
          return (
          <>
          {voltaPendente && missao.onVerAchado && (
            <button type="button" data-missao-ver-achado onClick={() => { missao.onVerAchado?.(); relerVolta(n => n + 1); }} style={{ ...sm2Button('primary', false, 'sm', { wide: true }), width: '100%' }}>
              <Icon name="search" size={20} />
              {t('guild.missao.verAchado')}
            </button>
          )}
          {!desafioAtivo && !voltaPendente && (
            <div data-missao-feita style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <p className="sm2-stats-t" style={{ margin: 0, textAlign: 'center' }} data-feira-recuou-curto>{t('guild.feira.recuou.curto')}</p>
              <button
                type="button"
                data-missao-mandar
                aria-disabled="true"
                onClick={() => setVolteAmanha(true)}
                style={{ ...sm2Button('primary', false, 'sm', { wide: true }), opacity: 0.5, width: '100%' }}
              >
                <Icon name="search" size={20} />
                {t('guild.missao.investigar')}
              </button>
              {volteAmanha && <p role="status" className="sm2-lib-s" style={{ margin: 0, textAlign: 'center' }} data-feira-volte-amanha>{t('guild.missao.volteAmanha')}</p>}
            </div>
          )}
          </>
          );
        }
        // Passou da hora de voltar mas a volta ainda não foi registrada (app em segundo plano, sem rede, servidor ocupado):
        // NUNCA oferecer "Mandar investigar" agora (era o bug) — ele já voltou, o registro é que espera.
        if (missao.state) return <p className="sm2-stats-t" style={{ margin: 0 }} role="status" data-missao-registrando>{t('guild.missao.registrando')}</p>;
        // UM botão só: o desafio do mistério (FeiraMisterio) tem prioridade sobre "Investigar".
        if (desafioAtivo) return null;
        return (
          <>
            {desafioSt === 'escaped' && <p className="sm2-stats-t" role="status" style={{ margin: 0 }} data-feira-escapou>{t('guild.missao.escapou')}</p>}
            <button
              type="button"
              data-missao-mandar
              disabled={ocupado || !!missao.state}
              aria-disabled={ocupado || missao.state ? true : undefined}
              onClick={() => { requireAwake('missao', missao.onSend); }} style={{ ...sm2Button('primary', ocupado || !!missao.state, 'sm', { wide: true }), width: '100%' }}>
              <Icon name="search" size={20} />
              {t('guild.missao.investigar')}
            </button>
          </>
        );
      })()}
    </section>
  );
}

/**
 * O RESGATE: um cartão sóbrio, sem cerimônia que se feche sozinha nem contagem regressiva. Só
 * aparece com direito pendente (ou logo depois de colher, com o fato). "Colher" é UM gesto; erro de
 * rede não credita e deixa tentar de novo. O texto da semana é o da própria Feira — nunca "você
 * ganhou/perdeu": dissipada e recuou pagam, e `recuou` continua sem culpa.
 */
function ResgateFeira({ t, pending, colhido, erro, ocupado, onColher }: {
  t: T; pending: GuildRewards['pending'][number] | null; colhido: { n: number; trophy: boolean } | null;
  erro: boolean; ocupado: boolean; onColher: (week: string) => void;
}) {
  if (!pending && !colhido) return null;
  return (
    <div className="sm2-stats-card sm-milestone-pop" data-feira-resgate>
      {pending && (
        <>
          <p className="sm2-stats-t" style={{ margin: 0 }}>{t(pending.outcome === 'dissipada' ? 'guild.feira.dissipado.mundo' : 'guild.feira.recuou.mundo')}</p>
          {erro && <p role="alert" className="sm2-lib-alert" data-feira-colher-erro>{t('guild.erro.semRede')}</p>}
          <button
            type="button"
            data-feira-colher
            disabled={ocupado}
            aria-disabled={ocupado ? true : undefined}
            aria-busy={ocupado ? true : undefined}
            onClick={() => onColher(pending.week)} style={{ ...sm2Button('primary', ocupado, 'sm', { wide: true }), width: '100%' }}>
            <Icon name={ocupado ? 'sync' : 'military_tech'} size={20} fill={ocupado ? 0 : 1} className={ocupado ? 'animate-spin' : undefined} />
            {t('guild.feira.colher.botao')}
          </button>
        </>
      )}
      {colhido && (
        <>
          <p className="sm2-stats-t" style={{ margin: 0 }} data-feira-colhido>{t('guild.feira.colhido', { n: colhido.n })}</p>
          {colhido.trophy && <p className="sm2-lib-s" style={{ margin: 0 }} data-feira-concha>{t('guild.concha.chegou')}</p>}
        </>
      )}
    </div>
  );
}

/** Nenhuma ação agora: diz QUANDO a próxima libera (a virada do dia do jogador; tudo da Feira é 1×/dia). */
function ProximaAcao({ t, language, tz, agora }: { t: T; language: Language; tz?: PlayerDayAnchor; agora: number }) {
  const prox = nextPlayerDayStart(new Date(agora), tz);
  const min = Math.max(1, Math.ceil((prox.getTime() - agora) / 60_000));
  const tempo = min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}min` : `${min} min`;
  const hora = prox.toLocaleTimeString(language === 'pt-BR' ? 'pt-BR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  return <p className="sm2-lib-s" style={{ margin: 0 }} data-feira-proxima>{t('guild.missao.proxima', { hora, min: tempo })}</p>;
}
