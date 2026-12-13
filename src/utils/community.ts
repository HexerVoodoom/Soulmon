import type { MailGrant, MailItem } from './mensageiro';
import type { DuelSide } from './combate/duel';
import type { FightEvent } from './combate/fight';
// Cliente da API de comunidade (functions/api/community.js): perfil público,
// Tournament (PvP assíncrono) e Biblioteca (diretório + amigos + presentes).
import { authHeaders } from './auth';
import { reagirContaExcluida } from './cloudSave';
import { playerDayKey, type PlayerDayAnchor } from './playerDay';
import {
  sanitizeAchado, sanitizeFeiraEvento, sanitizeFeiraResumo, sanitizeFeiraAttack, sanitizeFeiraClaim, sanitizeFeiraTrail, sanitizeFeiraTrailDone,
  type FeiraEvento, type FeiraResumo, type FeiraAttack, type FeiraClaim, type FeiraTrail, type FeiraTrailDone, type FeiraSolution,
} from './feira';
import { sanitizeFeiraLoja, type FeiraLoja } from './feiraLoja';
import { BUFF_PRECO, rememberClanBuffs, sanitizeBuffsAtivos, type BuffsAtivos } from './guildBuffs';
export type { FeiraEvento, FeiraResumo, FeiraAttack, FeiraClaim, FeiraTrail, FeiraTrailDone, FeiraSolution };
import {
  GUILD_MAX_MEMBERS, GUILD_LEGACY_MAX_MEMBERS, GUILD_PRESENCE_NOMINAL_MAX, GROVE_STAGES, GUILD_GESTURES, TIDE_SIZES, RAID_PHENOMENA, CASA_STAGES,
  type CasaStageId, type GroveStageId, type GuildGesture, type TideSize, type RaidPhenomenon,
} from './guildRules';

const BASE = '/api/community';

// TODA chamada leva o token — inclusive as GET. O servidor autoriza o ATOR de
// `friends`/`gift`/`match`/`trophies`/`gifts` (o `claim=1` das duas últimas é
// destrutivo), e não só o `profile`. Sem o header aqui, essas rotas passam a
// responder 401 no instante em que o FIREBASE_PROJECT_ID for ligado.
async function call<T>(action: string, opts: { method?: 'GET' | 'POST'; params?: Record<string, string>; body?: unknown } = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const qs = new URLSearchParams({ action, ...(opts.params ?? {}) });
  const auth = await authHeaders();
  const res = await fetch(`${BASE}?${qs.toString()}`, {
    method,
    headers: method === 'POST' ? { 'Content-Type': 'application/json', ...auth } : auth,
    body: method === 'POST' ? JSON.stringify(opts.body ?? {}) : undefined,
  });
  /* ⚠️ 200 com corpo que não é JSON é FALHA, não sucesso vazio.
     Até 09/09/2026 esta linha era `await res.json().catch(() => ({}))` e o
     resultado era devolvido como se fosse a resposta: `res.ok` é true, nada
     lança, e o chamador recebe `{}`. Medido na tela do Torneio — `getRank()`
     resolvia com `{}`, `setRank(r.rank)` gravava `undefined`, e como os
     ramos de "vazio" e de "falhou" ambos exigem `rank` verdadeiro, a área do
     ranking ficava **em branco para sempre**, sem explicação, e o efeito
     disparava a requisição DUAS vezes (`!rank` continuava true).
     Não é hipótese de laboratório: 200 com HTML é o que devolve um portal
     cativo de Wi-Fi, um proxy corporativo, uma página de erro de CDN e o
     servidor de desenvolvimento. Todas as ações desta rota respondem por
     `Response.json` (`functions/api/community.js`, o helper `json`), então
     corpo ilegível aqui nunca é resposta legítima. */
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    if (!res.ok) throw new Error(`request failed (${res.status})`);
    throw new Error(`resposta ilegível (${res.status})`);
  }
  // 410 `account-deleted` (QA rodada 2, segurança §1.3): a lápide agora vale
  // em toda rota autorizada por saveId, não só em `/api/save`. Mesma parada
  // que o cloud save: limpa, desloga, portão. E lança, para o chamador não
  // ler o corpo do 410 como resposta.
  if (res.status === 410) {
    const em = (data as { deletedAt?: unknown } | null)?.deletedAt;
    void reagirContaExcluida({ excluidaEm: typeof em === 'number' ? em : undefined });
    throw new Error('account-deleted');
  }
  if (!res.ok) throw new Error((data as { error?: string }).error || `request failed (${res.status})`);
  return data as T;
}

export interface PublicProfileInput {
  id: string;
  name: string;
  stage: string;
  petName?: string;
  /** Foto (id de `assets/avatares/catalogo.json`) e moldura (id de `utils/frames.ts`); o servidor confere contra as listas fechadas. */
  avatarId?: string | null;
  frameId?: string | null;
  /** Linha de arte (D-60, `spriteLineOf`): só um id; o servidor confere contra a lista fechada. */
  artLine?: string | null;
  /** Elemento do Oráculo da criatura (`soulmonMeta.dominantElement`); o servidor confere o formato. */
  element?: string | null;
  /** URL do sprite próprio gerado pelo jogador (validada no servidor e no cliente). */
  spriteUrl?: string | null;
  unlockedStages?: string[];
  pvpEnabled: boolean;
  /** TORC-5: `true` = a pessoa saiu da lista pública do Torneio (Configurações).
   *  Sempre enviado, para o servidor poder RETIRAR o registro público já
   *  existente na hora em que a escolha muda. */
  publicHidden?: boolean;
  attrs?: { power: number; harmony: number; benevolence: number };
  tasksDone?: number;
  /** Nome do especial escolhido (até 20, letras/números/espaço). `''` volta ao padrão; ausente o servidor herda. */
  especialNome?: string;
}

/**
 * O que o servidor RESPONDE ao gravar o perfil — e não é só `ok`.
 *
 * O tipo antigo era `{ ok: true }`, e essa mentira de tipo custava
 * comportamento: `POST profile` aceita `pvpEnabled` do cliente mas tem um gate
 * de Vínculo (`BOND_PVP_MIN_LEVEL`, `functions/api/community.js`), e quando ele
 * barra, o perfil é gravado com `pvpEnabled: false` e a resposta traz o porquê.
 * O comentário do servidor diz para que esses campos existem, na letra: *"para
 * o app poder explicar em vez de sumir com o botão em silêncio"*. Enquanto o
 * tipo não os declarava, ninguém os lia.
 *
 * `pvpEnabled` é o que FOI GRAVADO, que pode divergir do que foi pedido — é o
 * campo a acreditar, porque o servidor é quem decide (o cliente é editável).
 */
export interface ProfilePushResult {
  ok: true;
  /** O estado REAL no servidor depois da gravação. */
  pvpEnabled?: boolean;
  /** O estado REAL do opt-out da lista pública no servidor. */
  publicHidden?: boolean;
  /** Só aparece quando um pedido de LIGAR o PvP foi recusado pelo gate. */
  pvpBlocked?: boolean;
  /** O nível de Vínculo que o servidor apurou. `null` quando não chegou a apurar. */
  bondLevel?: number | null;
  /** O nível exigido, dito pelo servidor — nunca reimplementado aqui. */
  minBondLevel?: number;
  /** Outra conta já usa este apelido: o servidor manteve o anterior. */
  nameTaken?: boolean;
  /** O nome do especial GRAVADO (`''` = padrão) e quando foi aceito; só vêm quando o corpo tinha o campo ou há nome. */
  especialNome?: string;
  especialNomeAt?: number;
  /** Nome recusado (forma, contato ou palavrão): voltou ao padrão. */
  especialNomeRejected?: boolean;
  /** Troca recusada: só uma por semana (medida no servidor). */
  especialNomeLimit?: boolean;
}

/** Reserva o apelido (único, sem diferenciar maiúsculas). Lança `Error('name taken')` quando outra conta já o usa. */
export const reserveNickname = (id: string, name: string) =>
  call<{ ok: true; name: string }>('nickname', { method: 'POST', body: { id, name } });
/** Sugestões de nomes do diretório que começam com o prefixo (no máximo 8; só nomes). */
export const suggestNames = (prefix: string) =>
  call<{ names: string[] }>('names', { params: { prefix } });

export const pushProfile = (p: PublicProfileInput) =>
  call<ProfilePushResult>('profile', { method: 'POST', body: p });

/**
 * O que o diretório devolve de OUTRA pessoa. `rankPoints` e `tasksDone` saíram
 * em 06/09/2026 (WP4.11 / proibição #21): desempenho alheio não trafega, e o
 * corte é no servidor justamente para que uma UI futura não consiga
 * reintroduzi-lo por descuido. O que resta é presença — quem é, que criatura
 * tem, há quanto tempo joga.
 */
export interface DirectoryPlayer {
  id: string; name: string; petName: string; stage: string; element?: string | null;
  avatarId?: string | null; frameId?: string | null; artLine?: string | null; spriteUrl?: string | null;
  unlockedStages: string[]; pvpEnabled: boolean; daysPlaying: number;
  especialNome?: string;
  /** §321 (13/11/2026): nome do clã da pessoa, mostrado embaixo do nome (`ui/PlayerName`). Ausente = sem clã. */
  guildName?: string;
}
/** Vista mínima que a busca do "Convidar amigo" devolve (§351): só o que o convite precisa. */
export type FriendLookupPlayer = Pick<DirectoryPlayer, 'id' | 'name' | 'stage'> & { spriteUrl?: string | null };
/**
 * Diretório (sem `friendOf`): só quem ligou o PvP, como sempre.
 * Com `friendOf` (saveId de quem convida, §351, decisão do dono): a busca por apelido do "Convidar amigo" — acha qualquer
 * jogador VISÍVEL, com PvP ligado ou desligado (a mesma régua das sugestões `names`), sem a própria conta. Exige busca.
 */
export function listPlayers(search?: string): Promise<{ players: DirectoryPlayer[] }>;
export function listPlayers(search: string, opts: { friendOf: string }): Promise<{ players: FriendLookupPlayer[] }>;
export function listPlayers(search = '', opts?: { friendOf: string }) {
  if (opts?.friendOf) return call<{ players: FriendLookupPlayer[] }>('players', { params: { search, lookup: 'friend', id: opts.friendOf } });
  return call<{ players: DirectoryPlayer[] }>('players', { params: search ? { search } : {} });
}

export interface PlayerDetail extends DirectoryPlayer {
  friends: string[]; wins: number; losses: number;
}
export const getPlayer = (id: string) =>
  call<{ found: boolean; player?: PlayerDetail }>('player', { params: { id } });

/** Formas que o Soulmon de um AMIGO já teve (o servidor lê do save dele; 403 se não for amigo). Só `{stage, spriteUrl, element, date}`. */
export const getFriendForms = (saveId: string, friendPid: string) =>
  call<{ forms: { stage: string; spriteUrl: string | null; element: string | null; date: number }[] }>('forms', { params: { id: saveId, friend: friendPid } });

/** Desgarrados de jogadores (§213): o pool anônimo do servidor (90+ dias sem entrar). Sanear com `sanitizeStrayPool`. */
/** Treino com amigo: a ficha de luta REAL do amigo (o mesmo `DuelSide` que o duelo entrega ao oponente). Só entre amigos; 403/404 = sem ficha (o treino cai no lado comum). */
export const getFriendSide = (saveId: string, friendPid: string) =>
  call<{ side: DuelSide }>('friendSide', { params: { id: saveId, friend: friendPid } });
export const getStrays = () => call<{ strays: unknown }>('strays');
/** Faixa de evoluções (04/11/2026): o feed global curto (sem saveId). Sanear com `sanitizeEvoEvents`. */
export const getEvoFeed = () => call<{ events: unknown }>('evoFeed');
/** O Soulmon DESTA conta está desgarrado? Progresso da recuperação (2 dias completos seguidos). Só o dono lê. */
export const getStrayStatus = (saveId: string) =>
  call<{ stray: boolean; progress: number; needed: number }>('strayStatus', { params: { id: saveId, off: String(-new Date().getTimezoneOffset() * 60_000) } });

export interface Opponent {
  id: string; name: string; petName: string; stage: string; element?: string | null;
  avatarId?: string | null; frameId?: string | null; artLine?: string | null; spriteUrl?: string | null;
  /** Duelo fantasma v3 (PR5): só o level com que cada um luta (já com o teto S1) — a ficha inteira vem em `duelStart`. */
  duel?: { level: number } | null;
  /** Nome do especial que o jogador escolheu (já filtrado no servidor); ausente = nome padrão. */
  especialNome?: string;
  /** D-126: ID da faixa de pontos do oponente (`madeira`..`diamante`); só o id, nunca os pontos. Ausente em servidor antigo. */
  tier?: string;
  /** §321: nome do clã (ausente = sem clã). */
  guildName?: string;
}
/** `reroll` sorteia os 3 de novo; o servidor só aceita UM entre combates (429 `reroll used`). `rerolled` = já usado. */
export const getOpponents = (id: string, reroll = false, exclude: string[] = []) =>
  call<{ opponents: Opponent[]; me?: { duel: { level: number } | null }; matchesLeft: number; rerolled?: boolean; rerollsLeft?: number }>('opponents', { params: reroll ? { id, reroll: '1', ...(exclude.length ? { exclude: exclude.join(',') } : {}) } : { id } });

export interface MatchResult {
  won: boolean;
  /** EMPATE (PR5, §2.4): resultado válido — a partida conta como jogada, mas ninguém ganha pontos nem Honra. */
  draw?: boolean;
  /** `won` + `draw` num campo só: 'win' | 'loss' | 'draw'. */
  outcome?: 'win' | 'loss' | 'draw';
  myScore: number; oppScore: number; points: number; matchesLeft: number;
  opponent: { name: string; petName: string; stage: string; avatarId?: string | null; frameId?: string | null; artLine?: string | null; spriteUrl?: string | null };
  /** A luta do SERVIDOR (autoritativa): os eventos do núcleo e a ficha dos dois lados. */
  duel?: { events: FightEvent[]; me: DuelSide; opp: DuelSide };
  /** Saiu do duelo antes do fim: o servidor fechou como derrota, sem luta. */
  forfeit?: boolean;
  /** PR13: quanto a vitória rendeu em pontos (0 em derrota/empate). Por RANK (pontos da temporada): mais contra quem está acima (até ~2x), menos contra quem está bem abaixo (piso 3), e menos contra o mesmo oponente repetido no dia. */
  gain?: number;
  /** PR13: fator (0..1) que o app aplica à Honra de VITÓRIA (1 = inteira). Derrota e empate: 1 e nada muda. Ausente (servidor antigo) = 1. */
  honorFactor?: number;
  /** Por que a vitória rendeu mais/menos pontos de faixa: oponente acima no ranking (`rank-up`), bem abaixo (`rank-down`), mesmo oponente de novo no dia (`repeat`) ou `null` (normal). Só leitura. */
  gainReason?: 'rank-up' | 'rank-down' | 'repeat' | null;
  /** Pontos da FAIXA (contador que só soma) depois desta partida. Ausente em servidor antigo. */
  lifetime?: number;
}
/** Abre o duelo: gasta a partida do dia e devolve a SEMENTE, sorteada no
 *  servidor só depois disso (o cliente nunca a vê antes de se comprometer), e a FICHA dos dois lados, derivada
 *  dos saves no servidor (o cliente nunca deriva o oponente). */
export const startDuel = (id: string, opponentId: string) =>
  call<{ seed: number; me: DuelSide; opp: DuelSide; matchesLeft: number }>('duelStart', { method: 'POST', body: { id, opponentId } });
/** `taps` = toques dados em cada BALDE de 3 s da luta (o servidor higieniza e põe teto). `forfeit: true` = desistir do duelo aberto (conta como derrota). */
/** `seed` (a do `duelStart`) torna o envio IDEMPOTENTE: se a resposta se perder e o app reenviar, o servidor devolve o mesmo resultado
 *  (`replayed: true`) em vez de gastar outra partida. Campo aditivo: servidor velho o ignora. */
export const playMatch = (id: string, opponentId: string, taps: number[] = [], forfeit = false, seed?: number) =>
  call<MatchResult>('match', { method: 'POST', body: { id, opponentId, taps, ...(forfeit ? { forfeit: true } : {}), ...(typeof seed === 'number' ? { seed } : {}) } });

/** Falha de TRANSPORTE (rede caiu, 5xx, corpo ilegível): o servidor pode não ter visto o envio, ou ter visto e a resposta se perdeu. */
export function isFalhaDeRede(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  const m = err instanceof Error ? err.message : '';
  return /^request failed \(5\d\d\)$/.test(m) || m.startsWith('resposta ilegível');
}
export const MATCH_RETRY_DELAYS_MS = [1000, 3000];
/** `playMatch` com a semente do duelo + novas tentativas com recuo SÓ para falha de rede (erro do servidor é decisão, não se repete). */
export async function playMatchComRetry(
  id: string, opponentId: string, taps: number[], seed: number,
  delays: number[] = MATCH_RETRY_DELAYS_MS,
): Promise<MatchResult> {
  for (let i = 0; ; i++) {
    try {
      return await playMatch(id, opponentId, taps, false, seed);
    } catch (err) {
      if (!isFalhaDeRede(err) || i >= delays.length) throw err;
      await new Promise(r => setTimeout(r, delays[i]));
    }
  }
}

// ── TREINO ("Sparring"), a 2a aba do Torneio (10/11/2026) ─────────────────────────────────────────────────────────
// Luta contra outros jogadores que NÃO ranqueia; vitória rende 1–2 de Honra (o servidor decide e limita a 20/dia). O servidor sorteia
// 5 por faixa de Vínculo e a lista muda a CADA pedido (refresh ilimitado). Contrato aditivo: servidor antigo responde erro e a aba some.
/** Âncora do dia do jogador (o teto de Honra segue o dia DELE, não o UTC). */
type SparTz = { zone?: string; offsetMs?: number };
/**
 * Com a âncora do jogo (`gameState.playerDayTz`, a MESMA dos demais tetos) o Treino manda ela; sem âncora (save que ainda não migrou)
 * cai no aparelho como antes. O servidor ainda prende o fuso da conta (`fixarTzTreino`), então isto é só o primeiro valor.
 */
const diaDoJogador = (tz?: SparTz): { zone?: string; off: number } => {
  if (tz && (tz.zone || Number.isFinite(tz.offsetMs))) {
    const off = Number.isFinite(tz.offsetMs) ? (tz.offsetMs as number) : -new Date().getTimezoneOffset() * 60_000;
    return { ...(tz.zone ? { zone: tz.zone } : {}), off };
  }
  let zone: string | undefined;
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined; } catch { zone = undefined; }
  return { ...(zone ? { zone } : {}), off: -new Date().getTimezoneOffset() * 60_000 };
};
export const getSparOpponents = (id: string, tz?: SparTz) =>
  call<{ opponents: Opponent[]; tickets?: unknown; me?: { duel: { level: number } | null } }>('sparOpponents', { params: (() => { const d = diaDoJogador(tz); return { id, ...(d.zone ? { zone: d.zone } : {}), off: String(d.off) }; })() });
export const startSpar = (id: string, opponentId: string, tz?: SparTz) =>
  call<{ seed: number; me: DuelSide; opp: DuelSide; tickets?: unknown }>('sparStart', { method: 'POST', body: { id, opponentId, ...diaDoJogador(tz) } });
/** Ticket EXTRA do Treino (+20 partidas sem Honra). O servidor conta e limita (3/dia); quem chama cobra os Bits só se vier `ok`. */
export const buySparTicket = (id: string, tz?: SparTz, phase?: 'reserve' | 'confirm') =>
  call<{ tickets: unknown; reserved?: boolean }>('sparBuyTicket', { method: 'POST', body: { id, ...(phase ? { phase } : {}), ...diaDoJogador(tz) } });
/**
 * A CONFIRMAÇÃO do ticket extra roda DEPOIS de o app já ter cobrado os 30 Bits: uma queda de rede ali perdia o ticket pago
 * (QA rodada 2, R2-C1). A reserva vale 2 min no servidor, então repetir com recuo SÓ para falha de rede é seguro: a confirmação
 * concede uma vez e apaga a reserva (a repetição depois de um sucesso cujo retorno se perdeu volta 409 `no reserve`, nunca concede 2x).
 */
export async function confirmSparTicketComRetry(id: string, tz?: SparTz, delays: number[] = MATCH_RETRY_DELAYS_MS): Promise<{ tickets: unknown; reserved?: boolean }> {
  for (let i = 0; ; i++) {
    try {
      return await buySparTicket(id, tz, 'confirm');
    } catch (err) {
      if (!isFalhaDeRede(err) || i >= delays.length) throw err;
      await new Promise(r => setTimeout(r, delays[i]));
    }
  }
}
export interface SparResult {
  won: boolean; draw?: boolean; outcome?: 'win' | 'loss' | 'draw';
  myScore: number; oppScore: number;
  /** Honra desta partida (0, 1 ou 2): decidida e limitada no servidor. Só o app a soma ao save. */
  honor: number;
  /** O teto do dia foi atingido: a vitória não rendeu (tudo de bom segue, só a Honra de hoje acabou). */
  honorCapped?: boolean;
  forfeit?: boolean;
  /** A partida passou das 20 do ticket grátis: jogou, mas sem Honra (ticket extra). */
  noHonorTicket?: boolean;
  /** Estado dos tickets do dia depois desta partida (`sanitizeTreinoTickets`). */
  tickets?: unknown;
  opponent: MatchResult['opponent'];
  duel?: { events: FightEvent[]; me: DuelSide; opp: DuelSide };
  replayed?: boolean;
}
export const playSpar = (id: string, opponentId: string, taps: number[] = [], forfeit = false, seed?: number, tz?: SparTz) =>
  call<SparResult>('sparMatch', { method: 'POST', body: { id, opponentId, taps, ...(forfeit ? { forfeit: true } : {}), ...(typeof seed === 'number' ? { seed } : {}), ...diaDoJogador(tz) } });
export async function playSparComRetry(id: string, opponentId: string, taps: number[], seed: number, delays: number[] = MATCH_RETRY_DELAYS_MS, tz?: SparTz): Promise<SparResult> {
  for (let i = 0; ; i++) {
    try {
      return await playSpar(id, opponentId, taps, false, seed, tz);
    } catch (err) {
      if (!isFalhaDeRede(err) || i >= delays.length) throw err;
      await new Promise(r => setTimeout(r, delays[i]));
    }
  }
}


export interface RankRow {
  id: string; name: string; petName: string; stage: string;
  avatarId?: string | null; frameId?: string | null; artLine?: string | null; spriteUrl?: string | null;
  /** §321: nome do clã (ausente = sem clã). */
  guildName?: string;
  points: number; wins: number; losses: number;
  /** WP4.13 — pontos LIFETIME, que só somam. É deles que sai a FAIXA; os
   *  `points` acima são da season e caem (derrota, ser sorteado, virada de
   *  mês). Save antigo do servidor pode não trazer: `?? 0`, nunca `points`. */
  lifetime?: number;
}
/** `id` (saveId, autorizado) pede também o PRÓPRIO lugar em `me` e a posição REAL na season em `myPlace` (R8: decide Mestre/Grão-Mestre) — é o que
 *  sobra a quem saiu da lista pública (`publicHidden`), que não aparece em `rank`. */
export const getRank = (season?: string, id?: string) =>
  call<{ season: string; rank: RankRow[]; me?: Partial<RankRow> & { hidden?: boolean }; myPlace?: number }>('rank', { params: { ...(season ? { season } : {}), ...(id ? { id } : {}) } });
export const getSeasonResult = (season: string) =>
  call<{ season: string; top3: RankRow[] }>('seasonResult', { params: { season } });

/** Uma temporada ENCERRADA em que o jogador jogou: colocação final e pontos (servidor: `_seasonHist.js`). */
export interface SeasonHistoryEntry { season: string; place: number; points: number }
/** Histórico do PRÓPRIO jogador (só o dono lê). `last` = a temporada do mês anterior (`null` = não jogou ou o dado já venceu no KV); `best` = a melhor colocação. GM/admin: tudo vazio. */
export interface SeasonHistory {
  seasons: SeasonHistoryEntry[];
  best: { season: string; place: number } | null;
  last: SeasonHistoryEntry | null;
  lastSeason: string;
  /** GM/admin: fora de todo ranking do Torneio — a tela não mostra histórico (nem troféu antigo). */
  excluded?: boolean;
}
export const getSeasonHistory = (id: string) => call<SeasonHistory>('seasonHistory', { params: { id } });

/** §242: ENVIA um convite (a pessoa aceita). `status`: `pending` (aguardando) ou `friends` (convite cruzado, já são amigos). */
export const addFriend = (id: string, friendId: string) =>
  call<{ ok: true; status?: 'pending' | 'friends'; friends: string[] }>('friends', { method: 'POST', body: { id, friendId } });
/** Aceita (ou, com `decline`, recusa) um convite RECEBIDO; `friendId` é o pid de quem convidou. */
export const answerFriendInvite = (id: string, friendId: string, decline = false) =>
  call<{ ok: true; status?: 'friends'; friends: string[] }>('friendAccept', { method: 'POST', body: { id, friendId, ...(decline ? { decline: true } : {}) } });
export interface FriendsState {
  friends: string[];
  incoming: { id: string; name: string; /** §321: nome do clã de quem convidou (ausente = sem clã). */ guildName?: string; at: number }[];
  outgoing: string[];
  /** Pids de quem já recebeu presente DESTA conta hoje (o servidor é a autoridade). */
  sentToday: string[];
  notes: { name: string; bits: number; at: number; unseen: boolean }[];
  unseen: number;
  limit: number;
  /** Teto de Bits que uma conta recebe de presentes por dia do jogador (o excedente não credita). */
  dailyCap?: number;
}
/** O estado social de quem pergunta (só o dono lê): amigos, convites, presentes de hoje e o histórico de quem presenteou. */
/** A âncora do dia do jogador vai ao servidor: o "1 presente por dia" e o teto de recebimento seguem o dia do JOGADOR, não o UTC. */
const tzParams = (tz?: { zone?: string; offsetMs?: number }): Record<string, string> => ({
  ...(tz?.zone ? { zone: tz.zone } : {}),
  ...(typeof tz?.offsetMs === 'number' && Number.isFinite(tz.offsetMs) ? { off: String(tz.offsetMs) } : {}),
});
export const getFriendsState = (id: string, tz?: { zone?: string; offsetMs?: number }) =>
  call<FriendsState>('friendsState', { params: { id, ...tzParams(tz) } });
export const markFriendsSeen = (id: string) => call<{ ok: true }>('friendsSeen', { method: 'POST', body: { id } });
export const removeFriend = (id: string, friendId: string) =>
  call<{ ok: true; friends: string[] }>('friends', { method: 'POST', body: { id, friendId, remove: true } });

/** `credited` = quantos Bits valeram de fato para quem recebeu (teto diário de recebimento); ausente em servidor antigo. */
export const sendGift = (id: string, friendId: string, tz?: { zone?: string; offsetMs?: number }) =>
  call<{ ok: true; credited?: number }>('gift', { method: 'POST', body: { id, friendId, ...(tz?.zone ? { zone: tz.zone } : {}), ...(typeof tz?.offsetMs === 'number' ? { off: tz.offsetMs } : {}) } });
export interface GiftItem { from: string; bits: number; at: number; gid?: string }
export const getGifts = (id: string, claim = false) =>
  call<{ gifts: GiftItem[]; ack?: boolean }>('gifts', { params: { id, ...(claim ? { claim: '1' } : {}) } });

/** `giftsAck` em lotes de 50; falha de rede é engolida (o próximo resgate reenvia). */
export async function enviarGiftsAck(id: string, gids: string[]): Promise<void> {
  for (let i = 0; i < gids.length; i += 50) {
    try { await call<{ ok: true }>('giftsAck', { method: 'POST', body: { id, gids: gids.slice(i, i + 50) } }); } catch { /* o próximo resgate reenvia */ }
  }
}

/** L03-01: resgate com ack. O servidor (modo `ack=1`) NÃO apaga. `confirmar()` NÃO manda o ack: registra os gids creditados
 *  como PENDENTES (`giftsCredited.ts`); o ack sai só depois que um save ok prova o crédito na nuvem (GameStateContext) e os
 *  pendentes são descartados se a nuvem for adotada antes. Gid já confirmado que reaparece (ack perdido) não recredita e
 *  tem o ack reenviado aqui. Servidor antigo (resposta sem `ack`): comportamento antigo, `confirmar` é no-op.
 *  Residual: presente legado sem `gid` (fila pré-L03) tem gid derivado do índice; com D1 o presente descartado volta após o lease de 10 min. */
export async function resgatarPresentes(id: string): Promise<{ gifts: GiftItem[]; confirmar: () => Promise<void> | void }> {
  const res = await call<{ gifts: GiftItem[]; ack?: boolean }>('gifts', { params: { id, claim: '1', ack: '1' } });
  const recebidos = Array.isArray(res.gifts) ? res.gifts : [];
  if (res.ack !== true) return { gifts: recebidos, confirmar: () => {} };
  const { lerCreditados, registrarPendentes } = await import('./giftsCredited');
  const antes = lerCreditados();
  const conf = new Set(antes.confirmados);
  const pend = new Set(antes.pendentes.map(p => p.gid));
  const gidDe = (g: GiftItem) => (typeof g.gid === 'string' && g.gid.length > 0 && g.gid.length <= 100 ? g.gid : null);
  const novos = recebidos.filter(g => { const x = gidDe(g); return !(x && (conf.has(x) || pend.has(x))); });
  const reenviar = recebidos.map(gidDe).filter((x): x is string => !!x && conf.has(x));
  return {
    gifts: novos,
    confirmar: async () => {
      registrarPendentes(novos.map(gidDe).filter((x): x is string => !!x));
      if (reenviar.length) await enviarGiftsAck(id, reenviar);
    },
  };
}

/** Convite de amigo do Natal (§P3-NATAL-CONVITE): meu código e andamento; usar o código de outro (uma vez por conta). */
export const getNatalConvite = (id: string) => call<{ ok: true; codigo: string; validos: number; pendentes: number; meta: number }>('natalConvite', { params: { id } });
export const usarNatalConvite = (id: string, code: string) => call<{ ok: true; desde: string }>('natalConviteUsar', { method: 'POST', body: { id, code } });
/** Indicar amigos (D-72): meu código e quantos indiquei; usar o código de um amigo (vira amigo) ou o promocional SOULMON. */
export const getIndicacao = (id: string) => call<{ ok: true; codigo: string; indicados: number; meta: number }>('indicacao', { params: { id } });
export const usarIndicacao = (id: string, code: string) => call<{ ok: true; promo: boolean; criador?: boolean; nome?: string; amigo?: boolean }>('indicacaoUsar', { method: 'POST', body: { id, code } });

/** O Mensageiro (§241): a fila de cartas e a confirmação do que já está no save. */
export const getMail = (id: string) => call<{ mail: MailItem[] }>('mail', { params: { id } });
/** Caixa de cartas (§246). O servidor é quem decide o resgate: `granted` é só o que saiu AGORA (repetir devolve vazio). */
export const markMailRead = (id: string, mids: string[]) => call<{ ok: true }>('mailRead', { method: 'POST', body: { id, mids } });
export const claimMail = (id: string, target: string[] | 'all') =>
  call<{ ok: true; granted: MailGrant[] }>('mailClaim', { method: 'POST', body: target === 'all' ? { id, all: true } : { id, mids: target } });
/** `force` só com a confirmação do dono: carta com item pendente é recusada sem ele (`blocked`). */
export const deleteMail = (id: string, target: string[] | 'read', force = false) =>
  call<{ ok: true; removed: number; blocked: string[] }>('mailDelete', { method: 'POST', body: target === 'read' ? { id, scope: 'read' } : { id, mids: target, force } });

export const getPendingTrophies = (id: string, claim = false) =>
  call<{ trophies: Array<{ season: string; place: 1 | 2 | 3 }> }>('trophies', { params: { id, ...(claim ? { claim: '1' } : {}) } });

// ── Guilda (`docs/PLANO-GUILDA.md`; rota `/api/guild`, `functions/api/guild.js`) ──
//
// A Guilda é o cooperativo da Fase 4.3 com teto de 12. Este bloco é o ÚNICO
// cliente dela, e existe por três razões escritas em TypeScript:
//
//  1. **O tipo `GuildView` não tem nada que se possa ordenar.** Presença é
//     `apareceuHoje?: boolean` e só existe com ≤ `GUILD_PRESENCE_NOMINAL_MAX`
//     membros; `progress`/`target` (soma semanal, um número) chegam no corpo e
//     são DESCARTADOS aqui — a tela não tem barra da semana (LV-G1/LV-G2). A
//     defesa é dupla de propósito: se o servidor mandar presença com 5+
//     membros, `sanitizeGuildView` corta antes de a UI ver.
//  2. **Erro tem tipo, e cada tipo tem uma frase própria** (`GuildErrorKind` →
//     `GUILD_ERROR_KEY`, em `guildCopy.ts`). Falha de CARGA nunca vira "sem
//     roda": quem tem roda e perde a rede não pode ver um formulário de criar.
//  3. **Nada da guilda vai para o GameState nem para o save.** O ponteiro é
//     `coopOf:<saveId>`, do servidor; `guildNoSave.contract.test.ts` trava.

/** O que a UI sabe de UMA pessoa da roda. Nenhum saveId, nenhum estágio (LV-G10). */
export interface GuildMember {
  /**
   * Id OPACO do membro NESTA guilda (`memberId`, 16 hex — o servidor o deriva de guilda+save; a vista
   * não tem mais `pid`). Serve de chave de lista e de semente do sprite. ⚠️ NUNCA vai para
   * `community?action=player` nem sai do aparelho; `null` quando o servidor não o mandou.
   */
  id: string | null;
  name: string | null;
  /** Sprite próprio do membro (`/api/sprite-image?k=...`, CDN permitido ou id de `artLine`). */
  sprite?: string | null;
  euMesmo: boolean;
  /** SÓ com até `GUILD_PRESENCE_NOMINAL_MAX` membros, e só do dia de quem pergunta. */
  apareceuHoje?: boolean;
}

export interface GuildView {
  id: string;
  name: string;
  weekKey: string;
  /** O código de convite. Só quem já está dentro o recebe. */
  code: string;
  /** Só sobre quem pergunta; os ajustes de anfitrião saem daqui. */
  isHost: boolean;
  /** §203: o clã aparece em "Procurar clã" e recebe pedidos (padrão `true`; servidor antigo = `true`). */
  requestsOpen: boolean;
  size: number;
  full: boolean;
  /** Teto DESTE clã (6; clã antigo, 12). Servidor antigo = ausente. */
  max?: number;
  /** Ordem de chegada — a UI NÃO reordena. */
  members: GuildMember[];
  /** `null` com ≤4 membros ou sem fio hoje. É `true` ou `null`, nunca um número. */
  threadedToday: true | null;
  mine: {
    cameToday: boolean;
    /** O PRÓPRIO fio de hoje (só de quem pergunta). */
    threadToday: boolean;
    /** Já firmou fio em dias distintos o bastante para liberar os cenários do Bosque (G12). */
    groveScenes: boolean;
    /** Os gestos que EU mandei hoje. */
    gesturesSent: GuildGesture[];
  };
  /**
   * O Bosque: estágio e um binário `perto`. NADA de progresso cru, razão, "faltam N"
   * nem coisa por pessoa — o tipo não tem onde carregar isso (LV-G1/LV-G3).
   */
  bosque: {
    stage: GroveStageId | null;
    /** 0 = ainda sem estágio; 1..5 = a ordem de `GROVE_STAGES`. */
    stageIndex: number;
    /** "perto do próximo estágio": binário, sem razão e sem contagem. */
    perto: boolean;
    /** Peças de maré já colhidas (permanentes). Sem número por pessoa. */
    ornaments: Array<{ tide: string; size: TideSize; day: string }>;
  };
  /**
   * Os TIPOS de gesto recebidos hoje de outros membros, em lote: sem quem e sem quantos.
   * ⚠️ Só com 3+ membros: numa roda de 2 o "anônimo" é quem sobrou, então o servidor
   * NÃO manda o tipo (B5, `GESTO_TIPO_MIN_MEMBROS`) — vem vazio e o aviso é `gestureReceived`.
   */
  gestures: GuildGesture[];
  /** Chegou algum gesto hoje (qualquer roda) — `true` ou `false`, nunca um número. */
  gestureReceived: boolean;
  /** A Feira desta semana. `null` = o servidor não a mandou (não se desenha nada). */
  raid: GuildRaid | null;
  /** A Feira do Chefe (só agregado do clã). Ausente com a Feira desligada ou em servidor antigo. */
  feira?: FeiraResumo;
  /** A CASA da guilda (PR2). `null` = o servidor não a mandou (versão antiga): a sala não se desenha. */
  casa: GuildCasa | null;
}

/**
 * A casa como o cliente a conhece: o NÍVEL, `perto`, o progresso do CLÃ até o próximo estágio e os slots de item. **Nunca
 * "faltam N" nem doação por pessoa** — o tipo não tem onde carregar isso (LV-G1). O slot diz
 * QUAL item, nunca quanto a pessoa doou.
 */
export interface GuildCasa {
  nivel: CasaStageId;
  /** 0..5 = a ordem de `CASA_STAGES`. */
  nivelIndex: number;
  perto: boolean;
  /** Seiva do clã dentro do estágio / o que o próximo pede. `null` no último estágio ou em servidor antigo. */
  progresso?: { atual: number; meta: number } | null;
  /** O TOTAL de Bits que o clã já recebeu em doação (W14b): um número do CLÃ, nunca por pessoa. `null` = servidor antigo. */
  bitsTotal: number | null;
  slots: Array<{ memberId: string; item: string; euMesmo: boolean }>;
  /** A Loja do clã (R5/A): itens JÁ do clã (ids do catálogo) e o saldo de Bits do clã. Campo aditivo: ausente = vazio. */
  /** BUFFS DO CLÃ (10/11/2026; substituem a Loja): tesouro, preço e os buffs ativos do clã inteiro. `euPosso` = quem pergunta é o anfitrião. */
  buffs: { saldo: number | null; preco: number; ativos: BuffsAtivos; euPosso: boolean };
  mine: {
    /** O item que EU pus na casa, ou `null`. */
    slot: string | null;
    /** O teto de doação de hoje já foi atingido (só de quem pergunta). */
    capReached: boolean;
  };
}

/** Dado não confiável: só o que casa com as listas fechadas passa. */
function sanitizeCasa(raw: unknown): GuildCasa | null {
  if (!raw || typeof raw !== 'object') return null;
  const x = raw as Record<string, unknown>;
  const idx = typeof x.nivelIndex === 'number' && Number.isInteger(x.nivelIndex) ? Math.min(CASA_STAGES.length - 1, Math.max(0, x.nivelIndex)) : null;
  if (idx === null) return null;
  const mine = (x.mine && typeof x.mine === 'object' ? x.mine : {}) as Record<string, unknown>;
  const itemOk = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9_-]{1,39}$/.test(v);
  const slots = (Array.isArray(x.slots) ? x.slots : []).flatMap(o => {
    const r = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    return itemOk(r.item) && typeof r.memberId === 'string' ? [{ memberId: str(r.memberId, 40), item: r.item, euMesmo: r.euMesmo === true }] : [];
  }).slice(0, 12);
  return {
    nivel: CASA_STAGES[idx],
    nivelIndex: idx,
    perto: x.perto === true && idx < CASA_STAGES.length - 1,
    progresso: (() => {
      const { atual, meta } = (x.progresso ?? {}) as { atual?: unknown; meta?: unknown };
      return typeof atual === 'number' && Number.isFinite(atual) && typeof meta === 'number' && Number.isFinite(meta) && meta > 0
        ? { atual: Math.min(meta, Math.max(0, Math.floor(atual))), meta: Math.floor(meta) } : null;
    })(),
    bitsTotal: typeof x.bitsTotal === 'number' && Number.isFinite(x.bitsTotal) && x.bitsTotal >= 0 ? Math.floor(x.bitsTotal) : null,
    slots,
    buffs: (() => {
      const l = (x.buffs && typeof x.buffs === 'object' ? x.buffs : {}) as Record<string, unknown>;
      const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
      return { saldo: n(l.saldo), preco: n(l.preco) ?? BUFF_PRECO, ativos: sanitizeBuffsAtivos(l.ativos), euPosso: l.euPosso === true };
    })(),
    mine: { slot: itemOk(mine.slot) ? mine.slot : null, capReached: mine.capReached === true },
  };
}

/**
 * A FEIRA como o cliente a conhece: o TIPO do fenômeno, três estados e o desfecho da
 * semana que fechou. **Nenhuma folha numérica** — o tipo não tem onde carregar HP,
 * dano nem quem bateu (LV-G1); `ferido` é um booleano do servidor (dano ≥ metade).
 */
export interface GuildRaid {
  weekKey: string;
  phenomenon: RaidPhenomenon;
  state: 'aberta' | 'dissipada';
  ferido: boolean;
  /** Desfecho da semana anterior, só se alguém golpeou; `recuou` nunca aponta ninguém. */
  lastWeek: 'dissipada' | 'recuou' | null;
  /** Já fiz a minha rodada de hoje (só de quem pergunta). */
  hitToday: boolean;
}

export type GuildErrorKind =
  | 'login'         // 401 / 403 forbidden / 400 invalid id: sem conta, sem roda
  | 'invalidCode'   // 404 invalid code
  | 'noGuild'       // 404 no guild: a roda sumiu com a folha aberta
  | 'alreadyIn'     // 409 already in a guild (carrega a vista, quando o servidor a manda)
  | 'full'          // 409 guild full
  | 'collision'     // 409 join collision
  | 'invalidClan'   // 404 invalid clan (o clã do diretório sumiu ou encheu e saiu da lista — §203)
  | 'requestsClosed' // 409 requests closed (o anfitrião desligou "Aceitar pedidos" — §203)
  | 'requestPending' // 409 request pending (já há um pedido em OUTRO clã: um por vez — §203)
  | 'invalidName'   // 400 invalid name
  | 'invalidDay'    // 400 invalid day
  | 'goalNotMet'    // 400 goal not met (o fio: a meta de coração ainda não bateu; NÃO é frase de tela)
  | 'invalidKind'   // 400 invalid kind
  | 'dailyLimit'    // 429 daily limit (o gesto do dia já foi mandado, talvez de outro aparelho)
  | 'notHost'       // 403 not host
  | 'rateLimit'     // 429
  | 'deleted'       // 410 account-deleted (o cloudSave já cuida do portão)
  | 'unavailable'   // 503 / sem rede / fetch caiu
  | 'raidClosed'    // 409 raid closed (a semana já está vencida ou terminou: relê e o estado certo aparece)
  | 'alreadyClaimed' // 409 already claimed (o resgate já foi feito: SILÊNCIO)
  | 'nothingToClaim' // 404 nothing to claim / 400 invalid week (nada a colher: SILÊNCIO)
  | 'server';       // qualquer outro 5xx, 4xx desconhecido ou corpo ilegível

export class GuildError extends Error {
  /** `guild` só no 409 `already in a guild`; `claim` só no 409 `already claimed` (o resgate JÁ feito, para o cliente
   *  que perdeu a resposta do 200 — L3-codigo A1). */
  constructor(
    public readonly kind: GuildErrorKind,
    public readonly status: number,
    public readonly guild?: GuildView | null,
    public readonly claim?: GuildClaim | null,
    /** Corpo cru do erro (só para a Feira do Chefe: o 409 `already claimed` traz o recibo no formato dela). Nunca renderize isto. */
    public readonly raw?: unknown,
  ) {
    super(`guild:${kind}:${status}`);
    this.name = 'GuildError';
  }
}

const str = (v: unknown, max = 200): string => (typeof v === 'string' ? v.slice(0, max) : '');

/**
 * A vista do servidor é DADO NÃO CONFIÁVEL para a UI: aqui ela vira o tipo
 * estreito. Presença some com 5+ membros mesmo que o servidor a mande (LV-G2),
 * e `threadedToday` só passa como `true`.
 */
export function sanitizeGuildView(raw: unknown): GuildView | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const casa = sanitizeCasa(r.casa);
  // Os buffs do clã valem fora da folha da Guilda (efeito local): guarda os da vista mais recente (cada um vence sozinho).
  if (casa) rememberClanBuffs(casa.buffs.ativos);
  const list = Array.isArray(r.members) ? r.members : [];
  const declared = typeof r.size === 'number' && Number.isFinite(r.size) ? Math.floor(r.size) : 0;
  const size = Math.max(list.length, declared);
  const nominal = size <= GUILD_PRESENCE_NOMINAL_MAX && r.presence !== null;
  const feiraResumo = sanitizeFeiraResumo(r.feira);
  const members: GuildMember[] = list.map((m): GuildMember => {
    const o = (m && typeof m === 'object' ? m : {}) as Record<string, unknown>;
    const rawSprite = typeof o.sprite === 'string' && o.sprite.trim() ? o.sprite.trim().slice(0, 500) : null;
    return {
      id: typeof o.id === 'string' ? o.id : null,
      name: typeof o.name === 'string' && o.name.trim() ? o.name.slice(0, 60) : null,
      ...(rawSprite ? { sprite: rawSprite } : {}),
      euMesmo: o.euMesmo === true,
      ...(nominal ? { apareceuHoje: o.apareceuHoje === true } : {}),
    };
  });
  const mine = (r.mine && typeof r.mine === 'object' ? r.mine : {}) as Record<string, unknown>;
  const b = (r.bosque && typeof r.bosque === 'object' ? r.bosque : {}) as Record<string, unknown>;
  const stageIndex = typeof b.stageIndex === 'number' && Number.isInteger(b.stageIndex)
    ? Math.min(GROVE_STAGES.length, Math.max(0, b.stageIndex)) : 0;
  const gestos = (v: unknown): GuildGesture[] =>
    GUILD_GESTURES.filter(k => Array.isArray(v) && v.includes(k));
  const ornaments = (Array.isArray(b.ornaments) ? b.ornaments : []).flatMap(o => {
    const x = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
    return (TIDE_SIZES as readonly unknown[]).includes(x.size) && typeof x.day === 'string'
      ? [{ tide: str(x.tide, 20), size: x.size as TideSize, day: str(x.day, 20) }]
      : [];
  }).slice(0, 60);
  return {
    id: str(r.id, 80),
    name: str(r.name, 60),
    weekKey: str(r.weekKey, 20),
    code: str(r.code, 16),
    isHost: r.isHost === true,
    requestsOpen: r.requestsOpen !== false,
    size,
    full: r.full === true,
    max: r.max === GUILD_LEGACY_MAX_MEMBERS ? GUILD_LEGACY_MAX_MEMBERS : GUILD_MAX_MEMBERS,
    members,
    threadedToday: size > GUILD_PRESENCE_NOMINAL_MAX && r.threadedToday === true ? true : null,
    mine: {
      cameToday: mine.cameToday === true,
      threadToday: mine.threadToday === true,
      groveScenes: mine.groveScenes === true,
      gesturesSent: gestos(mine.gesturesSent),
    },
    bosque: {
      // O índice é a fonte; o id só passa se casar com ele (dado não confiável).
      stage: stageIndex > 0 ? GROVE_STAGES[stageIndex - 1] : null,
      stageIndex,
      // "Perto" do próximo estágio só faz sentido se existir próximo.
      perto: b.perto === true && stageIndex < GROVE_STAGES.length,
      ornaments,
    },
    gestures: gestos(r.gestures),
    gestureReceived: r.gestureReceived === true,
    raid: sanitizeRaid(r.raid),
    ...(feiraResumo ? { feira: feiraResumo } : {}),
    casa,
  };
}

/** Dado não confiável: só o que casa com a lista fechada passa; sem tipo válido, sem Feira. */
function sanitizeRaid(raw: unknown): GuildRaid | null {
  if (!raw || typeof raw !== 'object') return null;
  const x = raw as Record<string, unknown>;
  if (!(RAID_PHENOMENA as readonly unknown[]).includes(x.phenomenon)) return null;
  const mine = (x.mine && typeof x.mine === 'object' ? x.mine : {}) as Record<string, unknown>;
  const dissipada = x.state === 'dissipada';
  return {
    weekKey: str(x.weekKey, 20),
    phenomenon: x.phenomenon as RaidPhenomenon,
    state: dissipada ? 'dissipada' : 'aberta',
    // Dissipada não é "ferida": é um estado próprio.
    ferido: !dissipada && x.ferido === true,
    lastWeek: x.lastWeek === 'dissipada' || x.lastWeek === 'recuou' ? x.lastWeek : null,
    hitToday: mine.hitToday === true,
  };
}

function kindOf(status: number, error: string): GuildErrorKind {
  if (status === 401 || error === 'invalid id') return 'login';
  if (status === 410) return 'deleted';
  if (status === 429) return error === 'daily limit' ? 'dailyLimit' : 'rateLimit';
  if (status === 403) return error === 'not host' ? 'notHost' : 'login';
  if (status === 404 && error === 'invalid clan') return 'invalidClan';
  if (status === 409 && error === 'request pending') return 'requestPending';
  if (status === 409 && error === 'requests closed') return 'requestsClosed';
  if (status === 404) return error === 'invalid code' ? 'invalidCode' : error === 'no guild' ? 'noGuild' : error === 'nothing to claim' ? 'nothingToClaim' : 'server';
  if (status === 409) {
    if (error === 'raid closed') return 'raidClosed';
    if (error === 'already claimed') return 'alreadyClaimed';
    if (error === 'guild full') return 'full';
    if (error === 'join collision') return 'collision';
    if (error === 'already in a guild') return 'alreadyIn';
    return 'server';
  }
  if (status === 400) {
    return error === 'invalid name' ? 'invalidName' : error === 'invalid day' ? 'invalidDay' : error === 'invalid week' ? 'nothingToClaim'
      : error === 'goal not met' ? 'goalNotMet' : error === 'invalid kind' ? 'invalidKind' : 'server';
  }
  if (status === 503) return 'unavailable';
  return 'server';
}

const GUILD_BASE = '/api/guild';

export async function guildCall<T>(action: string, opts: { method?: 'GET' | 'POST'; params?: Record<string, string>; body?: Record<string, unknown> } = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const qs = new URLSearchParams({ action, ...(opts.params ?? {}) });
  let res: Response;
  try {
    const auth = await authHeaders();
    res = await fetch(`${GUILD_BASE}?${qs.toString()}`, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json', ...auth } : auth,
      body: method === 'POST' ? JSON.stringify(opts.body ?? {}) : undefined,
    });
  } catch {
    // fetch só rejeita sem resposta: rede caiu, offline, CSP. É "sem conexão".
    throw new GuildError('unavailable', 0);
  }
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    // 200 com corpo ilegível é FALHA (portal cativo, proxy) — ver `call` acima.
    throw new GuildError(res.status >= 500 ? 'unavailable' : 'server', res.status);
  }
  const obj = (data && typeof data === 'object' ? data : {}) as { error?: unknown; deletedAt?: unknown; guild?: unknown; claimed?: unknown };
  if (res.status === 410) {
    void reagirContaExcluida({ excluidaEm: typeof obj.deletedAt === 'number' ? obj.deletedAt : undefined });
    throw new GuildError('deleted', 410);
  }
  if (!res.ok) {
    const kind = kindOf(res.status, typeof obj.error === 'string' ? obj.error : '');
    throw new GuildError(
      kind, res.status,
      kind === 'alreadyIn' ? sanitizeGuildView(obj.guild) : undefined,
      // 409 `already claimed`: o servidor manda `claimed` (a MESMA forma do 200, lida do registro gravado).
      kind === 'alreadyClaimed' ? sanitizeClaim(obj.claimed) : undefined,
      obj,
    );
  }
  return data as T;
}

/** O DIA DO JOGADOR que o servidor valida a ±1 do UTC (`diaDoJogador`, G6 revisto). */
export const dia = (tz: PlayerDayAnchor | undefined) => playerDayKey(new Date(), tz);

const viewOf = (r: { guild?: unknown }) => sanitizeGuildView(r.guild);

/** A roda de quem pergunta, ou `null`. Não ter roda NÃO é erro. */
export const getGuild = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guild', { params: { id, dayKey: dia(tz) } }).then(viewOf);

export const createGuild = (id: string, name: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildCreate', { method: 'POST', body: { id, name, dayKey: dia(tz) } }).then(viewOf);

export const joinGuild = (id: string, code: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildJoin', { method: 'POST', body: { id, code, dayKey: dia(tz) } }).then(viewOf);

// ── PROCURAR CLÃ (REGISTRO §203): diretório de clãs com vaga (e os cheios, §322) + pedido aprovado pelo anfitrião ──
/**
 * Um clã do diretório: id OPACO (`dirId`), nunca o id do clã nem o código.
 * `full` (§322): o clã está cheio — aparece com o selo "Cheia" e sem botão de pedir.
 */
export interface GuildDirectoryClan { dirId: string; name: string; size: number; max: number; full: boolean }
export interface GuildPending { dirId: string; name: string | null }
export interface GuildDirectory { clans: GuildDirectoryClan[]; pending: GuildPending | null }
/** Um pedido visto pelo anfitrião: id opaco por clã + o nome público de quem pediu. */
export interface GuildJoinRequest { requestId: string; name: string | null; at: number }

const OPACO = /^[0-9a-f]{16}$/;
function sanitizePending(raw: unknown): GuildPending | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.dirId !== 'string' || !OPACO.test(r.dirId)) return null;
  return { dirId: r.dirId, name: typeof r.name === 'string' && r.name ? str(r.name, 40) : null };
}
export function sanitizeGuildDirectory(raw: unknown): GuildDirectory {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clans = (Array.isArray(r.clans) ? r.clans : []).flatMap((c): GuildDirectoryClan[] => {
    if (!c || typeof c !== 'object') return [];
    const x = c as Record<string, unknown>;
    const size = Math.floor(Number(x.size)), max = Math.floor(Number(x.max));
    if (typeof x.dirId !== 'string' || !OPACO.test(x.dirId) || typeof x.name !== 'string' || !x.name) return [];
    if (!(size > 0) || !(max > 0) || size > max) return [];
    // Cheio = o servidor disse `full` OU o tamanho chegou ao teto (nunca mostra "pedir" num clã sem vaga).
    return [{ dirId: x.dirId, name: str(x.name, 40), size, max, full: x.full === true || size >= max }];
  }).slice(0, 50);
  // §322: os com vaga primeiro (ordem estável: a do servidor dentro de cada grupo).
  return { clans: [...clans.filter(c => !c.full), ...clans.filter(c => c.full)], pending: sanitizePending(r.pending) };
}
export function sanitizeJoinRequests(raw: unknown): GuildJoinRequest[] {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return (Array.isArray(r.requests) ? r.requests : []).flatMap((q): GuildJoinRequest[] => {
    if (!q || typeof q !== 'object') return [];
    const x = q as Record<string, unknown>;
    if (typeof x.requestId !== 'string' || !OPACO.test(x.requestId)) return [];
    return [{ requestId: x.requestId, name: typeof x.name === 'string' && x.name ? str(x.name, 40) : null, at: Number(x.at) || 0 }];
  }).slice(0, 50);
}

/** Os clãs com vaga e o meu pedido pendente (com clã: lista vazia). */
export const getGuildDirectory = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<unknown>('guildDirectory', { params: { id, dayKey: dia(tz) } }).then(sanitizeGuildDirectory);
/** Pedir para entrar (um pedido por vez; o mesmo clã de novo é idempotente). */
export const requestToJoinGuild = (id: string, dirId: string, tz?: PlayerDayAnchor) =>
  guildCall<{ pending?: unknown }>('guildRequest', { method: 'POST', body: { id, dirId, dayKey: dia(tz) } }).then(r => sanitizePending(r.pending));
/** Cancelar o meu pedido (idempotente). */
export const cancelGuildRequest = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<unknown>('guildRequestCancel', { method: 'POST', body: { id, dayKey: dia(tz) } }).then(() => undefined);
/** A fila de pedidos do MEU clã (só o anfitrião; os outros recebem 403). */
export const getGuildJoinRequests = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<unknown>('guildRequests', { params: { id, dayKey: dia(tz) } }).then(sanitizeJoinRequests);
/** "Aceitar pedidos" do anfitrião: `false` tira o clã da lista e recusa pedido novo (os pendentes ficam). */
export const setGuildRequestsOpen = (id: string, open: boolean, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildRequestsOpen', { method: 'POST', body: { id, open, dayKey: dia(tz) } }).then(viewOf);
/** Aceitar (`approve: true`) ou recusar um pedido. Devolve a vista do clã (já com quem entrou). */
export const decideGuildRequest = (id: string, requestId: string, approve: boolean, tz?: PlayerDayAnchor) =>
  guildCall<{ guild?: unknown; result?: unknown }>('guildRequestDecide', { method: 'POST', body: { id, requestId, approve, dayKey: dia(tz) } })
    .then(r => ({ guild: viewOf(r), result: (r.result === 'approved' || r.result === 'declined' ? r.result : 'gone') as 'approved' | 'declined' | 'gone' }));

/** "Firmar meu fio" (no servidor: `guildCheckin`, idempotente por dia). */
export const guildCheckin = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildCheckin', { method: 'POST', body: { id, dayKey: dia(tz) } }).then(viewOf);

/**
 * A meta do dia, como o servidor a confere (`metaDoFioCumprida`): `done` e as duas
 * réguas (`heart` = a que protege o coração, `full` = o dia completo) — todas em
 * PESO DE ESFORÇO, nunca em contagem de itens. O cliente as calcula no App
 * (`heartGoalFor`/`dailyGoalFor`); aqui só trafegam. O fio vale a de CORAÇÃO (G1).
 */
export interface GuildGoal { done: number; heart: number; full: number }

/** "Firmar meu fio" (`guildThread kind:'fio'`): idempotente por dia e por pessoa, e o texto nunca leva nome. */
export const guildThread = (id: string, goal?: GuildGoal, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildThread', { method: 'POST', body: { id, dayKey: dia(tz), kind: 'fio', ...(goal ? { goal } : {}) } }).then(viewOf);

/** Um dos três gestos fixos, anônimos, para a roda inteira. Um de cada por dia; sem texto, sem destinatário, sem push. */
export const guildGesture = (id: string, kind: GuildGesture, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildGesture', { method: 'POST', body: { id, dayKey: dia(tz), kind } }).then(viewOf);

/** Sair. Um toque, sem confirmação de ninguém e sem penalidade nenhuma. */
export const leaveGuild = (id: string) =>
  guildCall<{ ok: true }>('guildLeave', { method: 'POST', body: { id } });

/**
 * Convidar alguém para o clã (§321, o "Convidar" do Salão): o servidor manda ao convidado uma carta do Papus com o nome e o
 * código do clã. `to` é o pid público (da busca de jogadores). O resultado é um ESTADO da linha, não uma exceção:
 * cada um tem a sua frase na folha de convite.
 */
export type GuildInviteResult = 'sent' | 'member' | 'inGuild' | 'full' | 'notFound' | 'rate' | 'offline' | 'login' | 'error';
export async function inviteToGuild(id: string, to: string, tz?: PlayerDayAnchor): Promise<GuildInviteResult> {
  try {
    await guildCall<{ invited: true }>('guildInvite', { method: 'POST', body: { id, to, dayKey: dia(tz) } });
    return 'sent';
  } catch (e) {
    if (!(e instanceof GuildError)) return 'error';
    const erro = (e.raw && typeof e.raw === 'object' ? (e.raw as { error?: unknown }).error : '') ?? '';
    if (e.kind === 'unavailable') return 'offline';
    if (e.kind === 'login' || e.kind === 'deleted') return 'login';
    if (e.kind === 'rateLimit') return 'rate';
    if (e.kind === 'full') return 'full';
    if (e.kind === 'alreadyIn') return 'inGuild';
    if (erro === 'already member') return 'member';
    if (erro === 'player not found') return 'notFound';
    return 'error';
  }
}

export const renameGuild = (id: string, name: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildRename', { method: 'POST', body: { id, name, dayKey: dia(tz) } }).then(viewOf);

export const newGuildCode = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildNewCode', { method: 'POST', body: { id, dayKey: dia(tz) } }).then(viewOf);

/**
 * A rodada do dia ("a roda vai até ele"). O servidor sorteia o dano e NUNCA o devolve:
 * a resposta é só `landed` e a vista nova. Um por dia do jogador; 429 `dailyLimit` (talvez de
 * outro aparelho) e 409 `raidClosed` são estados, não frases — a folha relê em silêncio.
 */
export const hitGuildRaid = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ landed?: boolean; guild: unknown }>('guildRaidHit', { method: 'POST', body: { id, dayKey: dia(tz) } }).then(viewOf);

/**
 * A MESMA rodada, mas devolvendo também o `evento` da Feira do Chefe (`docs/PLANO-FEIRA-CHEFE.md`): é o que a VOLTA da
 * Missão mostra. `evento` é `null` com a Feira desligada ou em servidor antigo (campo ausente) — e aí tudo se comporta
 * exatamente como antes.
 */
export const hitGuildRaidEvento = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ landed?: boolean; guild: unknown; evento?: unknown; feiraLoja?: unknown; achado?: unknown }>('guildRaidHit', { method: 'POST', body: { id, dayKey: dia(tz) } })
    .then(r => ({ guild: viewOf(r), evento: sanitizeFeiraEvento(r.evento), feiraLoja: sanitizeFeiraLoja(r.feiraLoja), achado: sanitizeAchado(r.achado) }));

// ── A FEIRA: O CHEFE E O DESAFIO (client; servidor em `functions/api/_feira.js`) ─────────────────────────────────────
// Desligada no servidor = 404 `not available` em toda rota: aqui isso é "a Feira não existe" (`null`), nunca um erro.
// Só agregado do clã e o que é DA PRÓPRIA pessoa (LV-G1): os sanitizadores não têm onde carregar dado por membro.

const feiraAusente = (e: unknown): boolean => e instanceof GuildError && e.status === 404 && e.kind === 'server';

/** O evento de hoje (bastidor: reabrir a folha). `null` = Feira desligada/servidor antigo/sem roda. */
export const getGuildFeira = (id: string, tz?: PlayerDayAnchor): Promise<FeiraEvento | null> =>
  guildCall<{ evento?: unknown }>('guildFeira', { params: { id, dayKey: dia(tz) } })
    .then(r => sanitizeFeiraEvento(r.evento))
    .catch(e => { if (feiraAusente(e) || (e instanceof GuildError && e.kind === 'noGuild')) return null; throw e; });

/** D-49: torcer pelos summons do clã contra o chefe (1x/dia, anônima). 404 `not available` → `null`; 409 sem chefe sobe como `GuildError`. */
export const cheerGuildFeira = (id: string, tz?: PlayerDayAnchor): Promise<FeiraEvento | null> =>
  guildCall<{ evento?: unknown }>('guildFeiraCheer', { method: 'POST', body: { id, dayKey: dia(tz) } })
    .then(r => sanitizeFeiraEvento(r.evento))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });

/**
 * O ataque do dia. 404 `not available` → `null`. 429 `dailyLimit` (já bateu hoje) e 409 `raidClosed`/`server` (chefe já caiu / sem chefe)
 * sobem como `GuildError` para a folha dizer com calma.
 */
/** `taps` = toques de torcida por balde de 3 s (o servidor higieniza e põe na janela de quem ataca); ausente = sem torcida. */
export const attackGuildFeira = (id: string, tz?: PlayerDayAnchor, taps?: number[]): Promise<FeiraAttack | null> =>
  guildCall<unknown>('guildFeiraAttack', { method: 'POST', body: { id, dayKey: dia(tz), ...(taps ? { taps } : {}) } })
    .then(r => sanitizeFeiraAttack(r))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });

/**
 * O resgate do abate (idempotente no servidor). O 409 `already claimed` traz o MESMO recibo: devolvemos o resgate dele
 * (a resposta do 200 pode ter se perdido) — quem credita decide pelo recibo, UMA vez.
 */
export const claimGuildFeira = (id: string, k?: number, tz?: PlayerDayAnchor): Promise<FeiraClaim | null> =>
  guildCall<{ claimed?: unknown }>('guildFeiraClaim', { method: 'POST', body: { id, dayKey: dia(tz), ...(k !== undefined ? { k } : {}) } })
    .then(r => { const c = sanitizeFeiraClaim(r.claimed); if (!c) throw new GuildError('server', 200); return c; })
    .catch(e => {
      if (e instanceof GuildError && e.kind === 'alreadyClaimed') {
        const c = sanitizeFeiraClaim((e.raw as { claimed?: unknown } | undefined)?.claimed);
        if (c) return c;
        return null;
      }
      if (feiraAusente(e) || (e instanceof GuildError && e.kind === 'nothingToClaim')) return null;
      throw e;
    });

/** Começa o Desafio de hoje: o servidor gera a instância e o relógio do piso de tempo. */
export const startGuildFeiraTrail = (id: string, tz?: PlayerDayAnchor, k?: number): Promise<FeiraTrail | null> =>
  guildCall<{ trail?: unknown }>('guildFeiraTrailStart', { method: 'POST', body: { id, dayKey: dia(tz), ...(k !== undefined ? { k } : {}) } })
    .then(r => sanitizeFeiraTrail(r.trail))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });

/** Entrega a solução. 400 (errada / rápida demais), 409 (já cumprido / não começou), 429 (limite do dia): `GuildError`. */
export const doneGuildFeiraTrail = (id: string, solution: FeiraSolution, tz?: PlayerDayAnchor, k?: number): Promise<FeiraTrailDone | null> =>
  guildCall<unknown>('guildFeiraTrailDone', { method: 'POST', body: { id, dayKey: dia(tz), ...solution, ...(k !== undefined ? { k } : {}) } })
    .then(r => sanitizeFeiraTrailDone(r))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });

/**
 * Doar Bits à CASA. O servidor decide quanto cabe no teto do dia e devolve `accepted`: o chamador
 * desconta SÓ isso da carteira (nunca o pedido). 429 `dailyLimit` = o teto de hoje já foi atingido.
 */
export const donateToGuild = (id: string, bits: number, tz?: PlayerDayAnchor) =>
  guildCall<{ accepted?: number; guild: unknown }>('guildDonate', { method: 'POST', body: { id, dayKey: dia(tz), bits } })
    .then(r => ({ accepted: typeof r.accepted === 'number' && r.accepted > 0 ? Math.floor(r.accepted) : 0, guild: viewOf(r) }));

// LÁPIDE (10/11/2026): `buyGuildShopItem` (a Loja do clã) saiu; os Buffs do clã a substituem (`buyGuildBuff`).

/**
 * Compra um BUFF do clã com o tesouro (só o anfitrião). Manda SÓ `buffId` + `opId` (nunca preço); repetir o MESMO `opId` não cobra de
 * novo. 409 = saldo curto (o chamador relê); 403 = não é o anfitrião.
 */
export const buyGuildBuff = (id: string, buffId: string, opId: string, tz?: PlayerDayAnchor) =>
  guildCall<{ repeated?: boolean; guild: unknown }>('guildBuffBuy', { method: 'POST', body: { id, dayKey: dia(tz), buffId, opId } }).then(viewOf);

/** Põe (ou tira, com `null`) o item do SEU slot na casa. Um item por pessoa. */
export const setGuildSlot = (id: string, item: string | null, tz?: PlayerDayAnchor) =>
  guildCall<{ guild: unknown }>('guildSlot', { method: 'POST', body: { id, dayKey: dia(tz), item } }).then(viewOf);

/**
 * A GUERRA de guilda 4×4 (PR4): o estado como o cliente o conhece. Só o desfecho por confronto e o nome (já higienizado)
 * da guilda rival — nunca saveId, estágio, HP nem dano de ninguém (o tipo não tem onde carregar).
 */
export type WarOutcome = 'win' | 'draw' | 'loss';
export interface GuildWar {
  /** Entrou na fila do tamanho `size` (esperando uma guilda do MESMO tamanho). */
  waiting: { size: number } | null;
  last: { day: string; outcome: WarOutcome; duels: WarOutcome[]; size: number; enemy: string } | null;
}
export type WarSeekState = 'small' | 'already' | 'waiting' | 'done';

export function sanitizeWar(raw: unknown): GuildWar {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const ok = (v: unknown): v is WarOutcome => v === 'win' || v === 'draw' || v === 'loss';
  const w = (r.waiting && typeof r.waiting === 'object' ? r.waiting : null) as Record<string, unknown> | null;
  const l = (r.last && typeof r.last === 'object' ? r.last : null) as Record<string, unknown> | null;
  return {
    waiting: w && typeof w.size === 'number' && Number.isInteger(w.size) && w.size >= 2 && w.size <= 4 ? { size: w.size } : null,
    last: l && ok(l.outcome) && typeof l.day === 'string'
      ? {
        day: str(l.day, 20), outcome: l.outcome,
        duels: (Array.isArray(l.duels) ? l.duels : []).filter(ok).slice(0, 4),
        size: typeof l.size === 'number' ? Math.min(4, Math.max(0, Math.floor(l.size))) : 0,
        enemy: str(l.enemy, 24),
      }
      : null,
  };
}

/** O estado da guerra da SUA guilda (2 leituras no servidor; não vem na vista principal). */
export const getGuildWar = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ war: unknown }>('guildWar', { params: { id, dayKey: dia(tz) } }).then(r => sanitizeWar(r.war));

/** Procurar uma guilda rival do MESMO tamanho. O servidor monta os esquadrões, pareia e resolve; o corpo não decide nada. */
export const seekGuildWar = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ state?: unknown; war: unknown }>('guildWarSeek', { method: 'POST', body: { id, dayKey: dia(tz) } }).then(r => ({
    state: (['small', 'already', 'waiting', 'done'] as const).find(x => x === r.state) ?? 'waiting',
    war: sanitizeWar(r.war),
  }));

/** O replay da guerra de clã (22/11/2026): a semente e as duas fichas de cada confronto, como o servidor gravou. */
export interface GuildWarReplay { enemy: string; duels: Array<{ seed: number; me: DuelSide; opp: DuelSide }> }
export const getGuildWarReplay = (id: string): Promise<GuildWarReplay | null> =>
  guildCall<{ replay?: unknown }>('guildWarReplay', { params: { id } }).then(r => {
    const x = r.replay as { enemy?: unknown; duels?: unknown } | null | undefined;
    if (!x || !Array.isArray(x.duels)) return null;
    const duels = x.duels.filter((d): d is GuildWarReplay['duels'][number] => !!d && typeof d === 'object' && Number.isFinite((d as { seed?: unknown }).seed) && !!(d as { me?: unknown }).me && !!(d as { opp?: unknown }).opp).slice(0, 4);
    return duels.length ? { enemy: typeof x.enemy === 'string' ? x.enemy.slice(0, 24) : '', duels } : null;
  });

/** O que há para colher: semanas com direito (`pending`), os cenários já liberados e a peça da maré. */
export interface GuildRewards {
  pending: Array<{ week: string; outcome: 'dissipada' | 'recuou'; emblems: number }>;
  scenes: string[];
  trophyOwned: boolean;
  trophyId: string | null;
  /** O MISTÉRIO foi encerrado: a recompensa pendente virou Bits ou Honra (recibo determinístico; o cliente credita UMA vez por recibo). */
  misterio: { kind: 'bits' | 'honra'; amount: number; receipt: string } | null;
}

export interface GuildClaim {
  week: string;
  outcome: 'dissipada' | 'recuou';
  emblems: number;
  trophy: boolean;
  trophyId: string | null;
  /** Determinístico por (conta, semana): o cliente credita UMA vez por recibo. */
  receipt: string;
}

const intIn = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isInteger(v) ? Math.min(max, Math.max(min, v)) : min);

function sanitizeMisterioFim(raw: unknown): GuildRewards['misterio'] {
  const m = (raw && typeof raw === 'object' ? raw : null) as Record<string, unknown> | null;
  if (!m || (m.kind !== 'bits' && m.kind !== 'honra') || typeof m.receipt !== 'string' || !m.receipt) return null;
  const amount = intIn(m.amount, 0, 1000);
  return amount > 0 ? { kind: m.kind, amount, receipt: m.receipt.slice(0, 80) } : null;
}

export function sanitizeRewards(raw: unknown): GuildRewards {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pending = (Array.isArray(r.pending) ? r.pending : []).flatMap(p => {
    const x = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
    if (typeof x.week !== 'string' || (x.outcome !== 'dissipada' && x.outcome !== 'recuou')) return [];
    return [{ week: x.week.slice(0, 20), outcome: x.outcome as 'dissipada' | 'recuou', emblems: intIn(x.emblems, 0, 20) }];
  }).slice(0, 4);
  const scenes = (Array.isArray(r.scenes) ? r.scenes : []).filter((s): s is string => typeof s === 'string' && /^bg-guild-[a-z-]{1,20}$/.test(s)).slice(0, 8);
  return { pending, scenes, trophyOwned: r.trophyOwned === true, trophyId: typeof r.trophyId === 'string' ? r.trophyId.slice(0, 40) : null, misterio: sanitizeMisterioFim(r.misterio) };
}

/** Resgates pendentes. Sem guilda, ainda devolve os cenários já liberados (ficam com quem sai). */
export const getGuildRewards = (id: string, tz?: PlayerDayAnchor) =>
  guildCall<{ rewards?: unknown }>('guildRewards', { params: { id, dayKey: dia(tz) } }).then(r => sanitizeRewards(r.rewards));

/**
 * O `claimed` do servidor (200 e 409) vira o tipo estreito, ou `null` se faltar o recibo.
 * `week` é conferida contra a semana pedida quando o chamador a informa (o 409 pode vir sem ela).
 */
export function sanitizeClaim(raw: unknown, week?: string): GuildClaim | null {
  const c = (raw && typeof raw === 'object' ? raw : null) as Record<string, unknown> | null;
  if (!c || typeof c.receipt !== 'string' || !c.receipt || typeof c.week !== 'string' || (week !== undefined && c.week !== week)) return null;
  return {
    week: c.week.slice(0, 20),
    outcome: c.outcome === 'dissipada' ? 'dissipada' : 'recuou',
    emblems: intIn(c.emblems, 0, 20),
    trophy: c.trophy === true,
    trophyId: typeof c.trophyId === 'string' ? c.trophyId.slice(0, 40) : null,
    receipt: c.receipt.slice(0, 80),
  };
}

/**
 * Colher UMA semana. 404 `nothingToClaim` vira erro tipado (SILÊNCIO). 409 `alreadyClaimed` também, MAS
 * traz `error.claim`: se a resposta do 200 se perdeu na rede, o direito já foi gravado e é o 409 que
 * devolve o recibo — a folha credita por ele (uma vez por recibo).
 */
export const claimGuildReward = (id: string, week: string, tz?: PlayerDayAnchor): Promise<GuildClaim> =>
  guildCall<{ claimed?: unknown }>('guildClaim', { method: 'POST', body: { id, dayKey: dia(tz), week } }).then(r => {
    const c = sanitizeClaim(r.claimed, week);
    if (!c) throw new GuildError('server', 200);
    return c;
  });

// ── A FEIRA DE VERDADE (rara; servidor em `functions/api/_feiraLoja.js`) ───────────────────────────────────────────
/** A loja de hoje (reabrir a folha). `null` = sem feira, Feira desligada ou servidor antigo. */
export const getGuildFeiraLoja = (id: string, tz?: PlayerDayAnchor): Promise<FeiraLoja | null> =>
  guildCall<{ loja?: unknown }>('guildFeiraLoja', { params: { id, dayKey: dia(tz) } })
    .then(r => sanitizeFeiraLoja(r.loja))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });

/** Compra de um item do Mercado: o SERVIDOR confere a oferta, o limite de 1 e devolve o PREÇO; o cliente debita esse preço. */
export const buyGuildFeiraLoja = (id: string, itemId: string, tz?: PlayerDayAnchor): Promise<{ price: number } | null> =>
  guildCall<{ ok?: boolean; price?: unknown }>('guildFeiraLojaBuy', { method: 'POST', body: { id, dayKey: dia(tz), itemId } })
    .then(r => (r.ok === true && typeof r.price === 'number' && Number.isFinite(r.price) && r.price >= 1 ? { price: Math.floor(r.price) } : null))
    .catch(e => { if (feiraAusente(e)) return null; throw e; });
