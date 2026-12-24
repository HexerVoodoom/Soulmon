// Derive a stable save id from an email so the same email = the same cloud
// save on any device, no manual code copying. Matches the server's VALID_ID
// regex (^[a-zA-Z0-9_-]{8,64}$): we return 32 hex chars.
//
// The salt namespaces the hash to THIS product. The KV still points at the
// namespace inherited from the fork — the BINDING name stopped being a
// constraint on 2026-09-07 (`functions/api/_kv.js` accepts both), but the
// underlying namespace is still shared until the owner splits it in the
// Cloudflare dashboard. With a shared "digiapp:" salt the same email hashed to
// the SAME key in both products; "soulmon:" makes the two derive different
// keys even while the raw storage is shared. Locked, behaviourally, by
// `functions/api/saveId.parity.test.js` — three implementations, three deploy
// cycles, one rule.
import { detectBetaClosed } from './betaClosed';
import { authHeaders } from './auth';
import { registrarRestauracao, registrarStatusDaNuvem } from './loginDiag';
import { isDemoMode, type DemoCarrier } from './demoMode';
import { migrateBranchIds } from './branchMigration';
import { STORAGE_KEYS, RECONCILE_KEYS } from './storageKeys';
import { writeLocal, readLocal, removeLocal, writeFlag } from './safeStorage';
import { preservarConflictBackup, saveTemProgresso, empurrarNoAnel } from './backupRing';
import { resolveLanguage } from './i18n';
import { lerRevisao, gravarRevisao, esquecerRevisao } from './saveRevision';
import { publicarEarlyAccess } from './earlyAccess';
import { publicarNatal } from './natal';
import { limparEstadoLocalDaConta } from './sessionReset';
import { chaveDeOp, confirmarOpId, opIdPendente, respostaDefinitiva } from './pendingOpId';

export { lerRevisao, gravarRevisao, esquecerRevisao };

export async function emailToSaveId(email: string): Promise<string> {
  const norm = email.trim().toLowerCase();
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`soulmon:${norm}`));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// ---------------------------------------------------------------------------
// R-3 — O CAMINHO DE ERRO TIPADO.
//
// `cloudSave` devolvia `boolean`. 401, 403, 409, 412, 413, 5xx e "offline"
// colapsavam todos em `false`, e o único chamador real
// (`GameStateContext.tsx`) nem lia o retorno. O risco medido no preparo da
// fatia 1 (§A.3.3) NÃO é conflito — é **save perdido sem ninguém ver**: o
// servidor recusa o dia inteiro e a única pista é um `console.warn`.
//
// Cada código vira uma CLASSE nomeada, e cada classe carrega — por código, não
// na cabeça de quem chama — as duas decisões que importam: retentar, e avisar.
//
// O 409 aparece aqui como classe de propósito. O `revision` que o produz é da
// FATIA 1 e não está implementado nesta frente; o que está pronto é o caminho
// por onde ele vai chegar.
// ---------------------------------------------------------------------------

export type CloudSaveFailureKind =
  | 'offline'    // a requisição nem saiu (rede, DNS, CORS) — status 0
  | 'auth'       // 401: sem token válido
  | 'identity'   // 403: o token é bom, mas o saveId local não é o do e-mail
  | 'conflict'   // 409: outro aparelho escreveu antes (fatia 1)
  | 'stale'      // 412: pré-condição falhou; o cliente está atrasado
  | 'too-large'  // 413: o save passou do teto do servidor
  | 'deleted'    // 410 `account-deleted`: a conta foi excluída (tombstone de 30 d no servidor)
  | 'regression' // 409 `{error:'regression'}`: o servidor recusou trocar um save COM progresso por um SEM progresso (guarda de 17/11/2026)
  | 'server'     // 5xx: o servidor caiu, o save continua válido
  | 'client';    // 4xx restante: o cliente mandou algo que o servidor recusa

export interface CloudSavePolicy {
  /** Reenviar o MESMO corpo tem chance real de mudar o resultado? */
  retentavel: boolean;
  /** O jogador precisa saber, ou isto se resolve sozinho? */
  avisaJogador: boolean;
}

export const CLOUD_SAVE_POLICY: Record<CloudSaveFailureKind, CloudSavePolicy> = {
  // A rede volta sozinha, e o save local já está persistido. Avisar a cada
  // oscilação de sinal seria ruído que ensina o jogador a ignorar o aviso.
  offline: { retentavel: true, avisaJogador: false },
  // O SDK do Firebase renova o token de hora em hora sozinho; uma retentativa
  // pega a renovação. Se insistir, é sessão morta e só o login conserta.
  auth: { retentavel: true, avisaJogador: true },
  // 403 é o `saveId` local errado (§B.2.2, Classe 1). Reenviar dá 403 de novo,
  // e re-login TAMBÉM não conserta — quem conserta é `reconcileSaveId`.
  identity: { retentavel: false, avisaJogador: true },
  // Retentar um 409 sem reconciliar é o loop que se auto-alimenta (R-1). Quem
  // resolve conflito é a reconciliação da fatia 1, não o backoff.
  conflict: { retentavel: false, avisaJogador: false },
  stale: { retentavel: false, avisaJogador: true },
  // Reenviar os mesmos bytes grandes dá o mesmo 413. Só o jogador pode agir.
  'too-large': { retentavel: false, avisaJogador: true },
  // 410: a conta foi apagada (neste ou em outro aparelho). Reenviar o save
  // recriaria o que a pessoa mandou apagar; o caminho é PARAR — limpar o save
  // local, deslogar e voltar ao portão (`reagirContaExcluida`). Sem retry.
  deleted: { retentavel: false, avisaJogador: true },
  // 409 `regression`: reenviar o MESMO corpo dá o MESMO 409 e a nuvem tem progresso que este estado não tem. Sem retry, sem
  // aviso (o jogador não tem o que fazer); o local fica como está e a leitura de boot/visível decide. Só log, sem conteúdo.
  regression: { retentavel: false, avisaJogador: false },
  server: { retentavel: true, avisaJogador: false },
  client: { retentavel: false, avisaJogador: true },
};

/** `status: 0` é o nosso código para "a requisição não chegou a sair". */
export function classifyCloudSaveStatus(status: number): CloudSaveFailureKind {
  if (status === 0) return 'offline';
  if (status === 401) return 'auth';
  if (status === 403) return 'identity';
  if (status === 409) return 'conflict';
  if (status === 412) return 'stale';
  if (status === 413) return 'too-large';
  if (status === 410) return 'deleted';
  if (status >= 500) return 'server';
  return 'client';
}

export interface CloudSaveFailure extends CloudSavePolicy {
  ok: false;
  kind: CloudSaveFailureKind;
  status: number;
  /** 409: a revisão atual da nuvem, se o servidor mandou (inteiro >= 0). */
  revision?: number;
}
export type CloudSaveOutcome = { ok: true } | CloudSaveFailure;

/**
 * Intenção EXPLÍCITA de regressão (`?allowRegression=`): só os gestos que legitimamente trocam um save com progresso por outro
 * menor — restaurar backup (`restore`), renascimento (`rebirth`), reset/exclusão (`reset`). Sem isto o servidor responde
 * 409 `regression` quando o novo estado não tem progresso ou tem totalXP < 50% do gravado.
 */
export type IntencaoRegressao = 'restore' | 'rebirth' | 'reset';
export interface CloudSaveOpts { allowRegression?: IntencaoRegressao }

/** DEMO LOCAL: o save fica só no aparelho. Recusa PARADA — não retentável, não avisa o jogador (não é falha, é a regra). */
const RECUSA_DEMO: CloudSaveFailure = { ok: false, kind: 'client', status: 0, retentavel: false, avisaJogador: false };
const ehDemo = (state: unknown): boolean => isDemoMode(state as DemoCarrier | null | undefined);

function falha(status: number, revision?: number): CloudSaveFailure {
  const kind = classifyCloudSaveStatus(status);
  return { ok: false, kind, status, ...CLOUD_SAVE_POLICY[kind], ...(revision !== undefined ? { revision } : {}) };
}

/** Revisão válida do corpo do servidor: inteiro >= 0; qualquer outra coisa = ausente. */
function revisaoDoCorpo(data: unknown): number | undefined {
  const v = (data as { revision?: unknown } | null)?.revision;
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : undefined;
}

/** `DD/MM` do carimbo da lápide, no fuso do aparelho. Vazio se não veio. */
function diaMesDaExclusao(excluidaEm?: number): string {
  if (typeof excluidaEm !== 'number' || !Number.isFinite(excluidaEm)) return '';
  const d = new Date(excluidaEm);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

/**
 * Mensagem PT/EN do portão depois de uma conta excluída (adendo 11,
 * 21/09/2026; reescrita na QA rodada 2 para o fluxo real). O servidor limpa a
 * lápide quando o login é POSTERIOR à exclusão (`auth_time` do token >
 * `tombstone.at`), então na prática o segundo login passa — a mensagem diz
 * exatamente isso, em vez de só "foi excluída" sem saída.
 */
export function mensagemContaExcluida(pt: boolean, excluidaEm?: number): string {
  const dia = diaMesDaExclusao(excluidaEm);
  if (pt) {
    return `Esta conta foi excluída${dia ? ` em ${dia}` : ''}. `
      + 'O servidor libera o e-mail no próximo login — tente entrar de novo.';
  }
  return `This account was deleted${dia ? ` on ${dia}` : ''}. `
    + 'The server frees the email on your next sign-in — try signing in again.';
}

/** Idioma do aviso: escolha gravada, senão o do aparelho (`resolveLanguage`). */
function avisoEmPt(): boolean {
  return resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR';
}

/** Grava a mensagem que o portão lê UMA vez depois do reload. */
export function gravarAvisoContaExcluida(excluidaEm?: number): string {
  const m = mensagemContaExcluida(avisoEmPt(), excluidaEm);
  writeLocal(STORAGE_KEYS.ACCOUNT_DELETED_NOTICE, m, { silent: true });
  return m;
}

/**
 * O servidor respondeu 410 `account-deleted`: a conta não existe mais e o
 * aparelho ainda tem o save dela. Continuar sincronizando recriaria no KV o
 * que a pessoa pediu para apagar (e o tombstone recusa mesmo). Aqui se PARA:
 * apaga o save local e a identidade, desloga e volta ao portão — a mensagem
 * fica gravada para o portão mostrar depois do reload. Idempotente; nunca
 * lança; `recarregar` é injetável para teste.
 */
let contaExcluidaTratada = false;
export async function reagirContaExcluida(
  opts: { recarregar?: () => void; excluidaEm?: number } = {},
): Promise<void> {
  if (contaExcluidaTratada) return;
  contaExcluidaTratada = true;
  try {
    gravarAvisoContaExcluida(opts.excluidaEm);
    // Cópia do save local ANTES de apagar (QA rodada 2, segurança §5 / skeptic
    // 1b), limpeza, push, signOut e reload: tudo no dono único `sessionReset`
    // (a cópia é a mesma de `reconcileSaveId` — um único lugar onde o suporte
    // procura "o que se perdeu"). Se a cópia falhar (storage cheio), a limpeza
    // segue: continuar sincronizando recriaria o que a pessoa mandou apagar.
    const { encerrarSessao } = await import('./sessionReset');
    await encerrarSessao({
      motivo: 'account-deleted',
      copiaDeSeguranca: true,
      revogarPush: false,
      recarregar: opts.recarregar ?? undefined,
    });
  } catch { /* nunca lança */ }
}
/** Só para teste. */
export function __resetContaExcluida(): void { contaExcluidaTratada = false; }

/**
 * Envia o save para a nuvem. `ok: true` só quando o SERVIDOR confirmou.
 *
 * O carimbo `soulmon-last-cloud-sync` é o que o app mostra como "sincronizado":
 * gravá-lo sem checar `res.ok` fazia o app afirmar que o progresso estava na
 * nuvem depois de um 401 (token expirado), 403 ou 500 — o jogador trocava de
 * aparelho confiando nisso e perdia tudo. Falhou = não carimba, e quem chama
 * recebe a CLASSE do erro (não mais um `false` mudo) para decidir.
 */
export async function cloudSave(saveId: string, state: unknown, opts: CloudSaveOpts = {}): Promise<CloudSaveOutcome> {
  // DEMO LOCAL (`utils/demoMode.ts`): nada sai do aparelho — nem aqui, que é a porta de TODA gravação.
  if (ehDemo(state)) return RECUSA_DEMO;
  // ADR-004 (correção do gate): POSTs do mesmo `saveId` são SERIALIZADOS. Sem isso o efeito de
  // save podia disparar o POST2 com o POST1 ainda em voo; POST2 saía com a base velha, tomava
  // 409 contra a escrita do PRÓPRIO aparelho e a reconciliação adotava a nuvem por cima de S2.
  // O próximo só lê a base (`lerRevisao`) e envia DEPOIS que o anterior terminou.
  const anterior = filaDePosts.get(saveId) ?? Promise.resolve();
  const minha = anterior.then(() => enviarSerializado(saveId, state, opts));
  filaDePosts.set(saveId, minha);
  void minha.then(() => { if (filaDePosts.get(saveId) === minha) filaDePosts.delete(saveId); });
  return minha;
}

/** Cauda da fila de POSTs por `saveId`. `enviarSerializado` nunca rejeita, então a cadeia não quebra. */
const filaDePosts = new Map<string, Promise<unknown>>();
/**
 * "Envio em dúvida": o último POST deste `saveId` com base N terminou em falha de rede (status 0),
 * então a requisição PODE ter chegado e o 200 se perdido. Limpa em qualquer resposta HTTP.
 * Memória de módulo, de propósito: some no reload (aí a leitura de boot/409 decide como antes).
 */
const enviosEmDuvida = new Map<string, number>();

/** Só para teste: zera fila e dúvidas. */
export function __resetEnviosEmDuvida(): void { filaDePosts.clear(); enviosEmDuvida.clear(); }

async function enviarSerializado(saveId: string, state: unknown, opts: CloudSaveOpts = {}): Promise<CloudSaveOutcome> {
  // ADR-004: com revisão conhecida DESTE saveId, o POST é condicional (`baseRevision`).
  // TRANSIÇÃO: cliente sem revisão gravada (primeiro POST depois da atualização, ou conta
  // adotada de servidor antigo) grava CEGO como sempre e, na resposta, passa a ter revisão.
  const base = lerRevisao(saveId);
  const duvida = enviosEmDuvida.get(saveId);
  const r = await postar(saveId, state, base, opts);
  // Um 409 com `revision === base + 1` depois de um envio em dúvida COM ESSA base é, quase certamente,
  // a escrita do próprio aparelho cujo 200 se perdeu: adota a revisão e reenvia o mesmo corpo UMA vez.
  // RESIDUAL: se OUTRO aparelho escreveu exatamente essa revisão e o nosso envio de fato não chegou,
  // este reenvio sobrescreve como antes da ADR-004 (put cego) — só nesse caso raro.
  if (!r.ok && r.kind === 'conflict' && base !== null && duvida === base && r.revision === base + 1) {
    gravarRevisao(saveId, base + 1);
    return postar(saveId, state, base + 1, opts);
  }
  return r;
}

async function postar(saveId: string, state: unknown, base: number | null, opts: CloudSaveOpts = {}): Promise<CloudSaveOutcome> {
  try {
    const intencao = opts.allowRegression ? `&allowRegression=${opts.allowRegression}` : '';
    const corpoDoPost = JSON.stringify(base === null ? { state } : { state, baseRevision: base });
    const res = await fetch(`/api/save?id=${saveId}${intencao}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: corpoDoPost,
      // Q-03: escondido, o envio sobrevive ao fechamento. shortcut: keepalive só até 64 KB (20 mil chars no pior UTF-8); save maior vai sem ele.
      ...(typeof document !== 'undefined' && document.visibilityState === 'hidden' && corpoDoPost.length < 20_000 ? { keepalive: true } : {}),
    });
    enviosEmDuvida.delete(saveId); // o servidor respondeu: não há mais dúvida
    if (!res.ok) {
      let rev409: number | undefined;
      let regressao = false;
      if (res.status === 409) {
        try {
          const corpo = await res.clone().json();
          rev409 = revisaoDoCorpo(corpo);
          regressao = (corpo as { error?: unknown } | null)?.error === 'regression';
        } catch { /* corpo ilegível */ }
      }
      await detectBetaClosed(res);
      console.warn('cloudSave: servidor recusou o save', {
        status: res.status,
        classe: regressao ? 'regression' : classifyCloudSaveStatus(res.status),
      });
      // 409 de regressão NÃO é conflito de revisão: não dispara reconciliação nem retry (ver CLOUD_SAVE_POLICY).
      if (regressao) return { ok: false, kind: 'regression', status: 409, ...CLOUD_SAVE_POLICY.regression, ...(rev409 !== undefined ? { revision: rev409 } : {}) };
      return falha(res.status, rev409);
    }
    // Revisão nova (tolerante: corpo sem revision = não grava). Resposta atrasada não faz recuar.
    try {
      const corpo: unknown = await res.json();
      const r = revisaoDoCorpo(corpo);
      if (r !== undefined && r >= (lerRevisao(saveId) ?? 0)) gravarRevisao(saveId, r);
      publicarEarlyAccess(saveId, corpo); // prêmios do early access confirmados pelo servidor
      publicarNatal(saveId, corpo);
    } catch { /* corpo vazio ou não-JSON */ }
    // `writeLocal`, não `setItem` cru: com o storage cheio o `setItem` lançava
    // DENTRO deste try e o `catch` devolvia falha — o servidor tinha aceitado
    // o save e o app relatava erro. O carimbo é conveniência; o resultado da
    // gravação na nuvem é o que a função promete.
    writeLocal(STORAGE_KEYS.LAST_CLOUD_SYNC, new Date().toISOString());
    return { ok: true };
  } catch {
    // Local save já persistido; a requisição pode ou não ter chegado. Com base conhecida, fica
    // "em dúvida": um 409 base+1 no próximo envio é lido como escrita própria (ver acima).
    if (base !== null) enviosEmDuvida.set(saveId, base);
    return falha(0);
  }
}

/** Resultado da forja de HEX no servidor (REGISTRO §216). `already` = já era seu (nada cobrado). */
export type HexForgeOutcome =
  | { ok: true; already: boolean }
  | { ok: false; kind: 'offline' | 'saldo' | 'conflict' | 'server' | 'auth' };

/** Q-04 — recusa de CONTA na forja/Feira: 401/403 pede login; 410 (excluída) também dispara a saída de `reagirContaExcluida`. */
function recusaDeConta(kind: CloudSaveFailureKind, corpo?: unknown): boolean {
  if (kind === 'deleted') {
    const em = (corpo as { deletedAt?: unknown } | null | undefined)?.deletedAt;
    void reagirContaExcluida(typeof em === 'number' ? { excluidaEm: em } : {});
  }
  return kind === 'auth' || kind === 'identity' || kind === 'deleted';
}

/**
 * FORJA DE HEX pelo SERVIDOR (REGISTRO §216): o servidor lê o save gravado, confere o saldo, debita e entrega o item numa escrita só.
 * Entra na MESMA fila dos POSTs do save: primeiro sobe o estado local (o saldo que o jogador vê é o que o servidor confere), depois
 * forja com a revisão resultante. Sem rede/sem confirmação = falha, e o cliente NÃO forja localmente.
 */
export async function cloudHexForge(saveId: string, state: unknown, itemId: string): Promise<HexForgeOutcome> {
  if (ehDemo(state)) return { ok: false, kind: 'server' };
  const anterior = filaDePosts.get(saveId) ?? Promise.resolve();
  const minha = anterior.then(async (): Promise<HexForgeOutcome> => {
    const sync = await enviarSerializado(saveId, state);
    if (!sync.ok) return { ok: false, kind: recusaDeConta(sync.kind) ? 'auth' : sync.kind === 'offline' ? 'offline' : sync.kind === 'conflict' ? 'conflict' : 'server' };
    try {
      const base = lerRevisao(saveId);
      const res = await fetch(`/api/save?id=${saveId}&action=hexForge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify(base === null ? { itemId } : { itemId, baseRevision: base }),
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) return { ok: false, kind: recusaDeConta(classifyCloudSaveStatus(res.status), data) ? 'auth' : res.status === 402 ? 'saldo' : res.status === 409 ? 'conflict' : 'server' };
      const r = revisaoDoCorpo(data);
      if (r !== undefined && r >= (lerRevisao(saveId) ?? 0)) gravarRevisao(saveId, r);
      return { ok: true, already: !!(data as { already?: unknown } | null)?.already };
    } catch {
      return { ok: false, kind: 'offline' };
    }
  });
  const cauda = minha.then(() => undefined);
  filaDePosts.set(saveId, cauda);
  void cauda.then(() => { if (filaDePosts.get(saveId) === cauda) filaDePosts.delete(saveId); });
  return minha;
}

/** Resultado da compra de um item da Hexsmith na FEIRA DE VERDADE (`_feiraLoja.js`). `price` = o que o servidor cobrou (o da oferta). */
export type HexFairOutcome =
  | { ok: true; already: boolean; price: number }
  | { ok: false; kind: 'offline' | 'saldo' | 'conflict' | 'server' | 'gone' | 'auth' };

/**
 * ITEM DA HEXSMITH NA FEIRA DE VERDADE (10/11/2026): a posse de HEX é do servidor (§216), então o item com desconto também é pago e
 * entregue por ele (`POST /api/save?action=hexFair`), contra a OFERTA que ele mesmo sorteou. Mesma fila e mesma disciplina de
 * `cloudHexForge`: sobe o estado local, compra com a revisão resultante, sem rede = não compra (nada é debitado localmente).
 */
export async function cloudHexFair(saveId: string, state: unknown, itemId: string, dayKey: string): Promise<HexFairOutcome> {
  if (ehDemo(state)) return { ok: false, kind: 'server' };
  const anterior = filaDePosts.get(saveId) ?? Promise.resolve();
  const minha = anterior.then(async (): Promise<HexFairOutcome> => {
    const sync = await enviarSerializado(saveId, state);
    if (!sync.ok) return { ok: false, kind: recusaDeConta(sync.kind) ? 'auth' : sync.kind === 'offline' ? 'offline' : sync.kind === 'conflict' ? 'conflict' : 'server' };
    try {
      const base = lerRevisao(saveId);
      const res = await fetch(`/api/save?id=${saveId}&action=hexFair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify(base === null ? { itemId, dayKey } : { itemId, dayKey, baseRevision: base }),
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) return { ok: false, kind: recusaDeConta(classifyCloudSaveStatus(res.status), data) ? 'auth' : res.status === 402 ? 'saldo' : res.status === 404 ? 'gone' : res.status === 409 ? 'conflict' : 'server' };
      const r = revisaoDoCorpo(data);
      if (r !== undefined && r >= (lerRevisao(saveId) ?? 0)) gravarRevisao(saveId, r);
      const d = data as { already?: unknown; price?: unknown } | null;
      return { ok: true, already: !!d?.already, price: typeof d?.price === 'number' && Number.isFinite(d.price) ? Math.max(0, Math.floor(d.price)) : 0 };
    } catch {
      return { ok: false, kind: 'offline' };
    }
  });
  const cauda = minha.then(() => undefined);
  filaDePosts.set(saveId, cauda);
  void cauda.then(() => { if (filaDePosts.get(saveId) === cauda) filaDePosts.delete(saveId); });
  return minha;
}

// ---------------------------------------------------------------------------
// R-2 — ORÇAMENTO DE RETRY POR `saveId`, COM TETO E JANELA.
//
// O erro que este desenho evita está escrito no preparo (§A.3.3, R-2): um teto
// "3 tentativas" POR CHAMADA, com ~14 chamadas de save por dia geradas por
// gesto (§A.2.3), vira 42 requisições autenticadas/dia. Sob 401 ou 5xx
// permanente isso não é retry — é uma tempestade contra o Firebase e contra o
// próprio Pages, gerada pelo jogador que está só jogando.
//
// O orçamento é do SAVE, não da chamada: `CLOUD_SAVE_RETRY_TETO` retentativas
// por `CLOUD_SAVE_RETRY_JANELA_MS`, não importa quantas vezes o debounce
// disparar. Cada chamada nova sempre tenta UMA vez (o estado mudou, é dado
// novo); o que o orçamento raciona é a INSISTÊNCIA sobre a mesma falha.
//
// Sucesso devolve o orçamento: uma queda de rede de 30 s não pode penalizar o
// resto do dia.
// ---------------------------------------------------------------------------

export const CLOUD_SAVE_RETRY_TETO = 3;
export const CLOUD_SAVE_RETRY_JANELA_MS = 10 * 60_000;
/** Backoff da ADR §3. A última entrada é o teto — não volta a encolher. */
export const CLOUD_SAVE_RETRY_BACKOFF_MS = [2000, 8000, 30000];

const orcamentos = new Map<string, { gasto: number; janelaEm: number }>();
/** Última chamada de `cloudSaveComRetry` por `saveId` (ver o comentário lá). */
const ordemDeChamada = new Map<string, number>();

/** Só para teste: zera o estado de módulo entre casos. */
export function __resetRetryBudgets(): void {
  orcamentos.clear();
  ordemDeChamada.clear();
  __resetEnviosEmDuvida();
}

/**
 * Consome uma retentativa do `saveId`. Devolve o atraso a esperar, ou `null`
 * quando o orçamento da janela acabou.
 */
function consumirRetry(saveId: string, agora: number): number | null {
  const atual = orcamentos.get(saveId);
  const vivo = atual && agora - atual.janelaEm < CLOUD_SAVE_RETRY_JANELA_MS
    ? atual
    : { gasto: 0, janelaEm: agora };
  if (vivo.gasto >= CLOUD_SAVE_RETRY_TETO) {
    orcamentos.set(saveId, vivo);
    return null;
  }
  const atraso = CLOUD_SAVE_RETRY_BACKOFF_MS[
    Math.min(vivo.gasto, CLOUD_SAVE_RETRY_BACKOFF_MS.length - 1)
  ];
  orcamentos.set(saveId, { gasto: vivo.gasto + 1, janelaEm: vivo.janelaEm });
  return atraso;
}

export interface CloudSaveRetryOpts {
  /** Injetável para o teste não gastar 40 s de relógio real. */
  esperar?: (ms: number) => Promise<void>;
  agora?: () => number;
}

const esperaReal = (ms: number) => new Promise<void>(r => { setTimeout(r, ms); });

/**
 * `cloudSave` com a política aplicada: retenta o que a tabela diz ser
 * retentável, dentro do orçamento do `saveId`, e devolve o resultado FINAL.
 *
 * ⚠️ **R-1:** esta função nunca toca o estado do jogo. O corpo enviado é o
 * snapshot recebido, e continua o mesmo em toda retentativa. Quem chama também
 * não pode reagir chamando `setGameState` — o efeito de save depende de
 * `[gameState]`, então isso reiniciaria o debounce e reagendaria o POST que
 * falhou, com cada gesto do jogador acelerando o ciclo.
 */
export async function cloudSaveComRetry(
  saveId: string,
  state: unknown,
  opts: CloudSaveRetryOpts = {},
): Promise<CloudSaveOutcome> {
  const esperar = opts.esperar ?? esperaReal;
  const agora = opts.agora ?? Date.now;
  if (ehDemo(state)) return RECUSA_DEMO;

  // QA1: número de ordem desta chamada para o `saveId`. Um retry que acorda
  // DEPOIS de uma chamada mais nova ter começado carrega estado VELHO, e o
  // `put` cego do servidor o poria por cima do novo — a nuvem voltaria no
  // tempo. Superado = para de insistir (a chamada nova é quem manda).
  const minha = (ordemDeChamada.get(saveId) ?? 0) + 1;
  ordemDeChamada.set(saveId, minha);

  let resultado = await cloudSave(saveId, state);
  while (!resultado.ok && resultado.retentavel) {
    const atraso = consumirRetry(saveId, agora());
    if (atraso === null) break;
    await esperar(atraso);
    if (ordemDeChamada.get(saveId) !== minha) break;
    resultado = await cloudSave(saveId, state);
  }
  // Devolve o orçamento: só a falha PERSISTENTE precisa ser racionada.
  if (resultado.ok) orcamentos.delete(saveId);
  return resultado;
}

/** Leitura do save da nuvem que distingue "não existe" de "não sei". */
export type LeituraNuvem =
  | { estado: 'encontrado'; state: unknown; /** revisão do servidor (inteiro >= 0); ausente em servidor antigo */ revision?: number }
  | { estado: 'vazio' }
  /** 410 `account-deleted`. `excluidaEm` é o `deletedAt` (ms) do corpo, se o servidor mandou. */
  | { estado: 'excluida'; excluidaEm?: number }
  | { estado: 'indeterminado' };

/**
 * Contrato do 410 que este cliente espera de `/api/save` (e das rotas com
 * lápide): `{ error: 'account-deleted', deletedAt?: <ms epoch> }`. Sem
 * `deletedAt` a mensagem sai sem a data — nunca quebra.
 */
export async function lerDeletedAt(res: Response): Promise<number | undefined> {
  try {
    const data = await res.clone().json() as { deletedAt?: unknown } | null;
    const v = data?.deletedAt;
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string') {
      const t = Date.parse(v);
      if (Number.isFinite(t)) return t;
    }
  } catch { /* corpo vazio ou não-JSON */ }
  return undefined;
}

export async function lerNuvem(saveId: string): Promise<LeituraNuvem> {
  try {
    const res = await fetch(`/api/save?id=${saveId}`, { headers: await authHeaders() });
    registrarStatusDaNuvem(res.status);
    if (res.status === 410) return { estado: 'excluida', excluidaEm: await lerDeletedAt(res) };
    if (!res.ok) { await detectBetaClosed(res); return { estado: 'indeterminado' }; }
    const data = await res.json();
    if (!data.found) return { estado: 'vazio' };
    const revision = revisaoDoCorpo(data);
    return { estado: 'encontrado', state: data.state, ...(revision !== undefined ? { revision } : {}) };
  } catch {
    registrarStatusDaNuvem(0);
    return { estado: 'indeterminado' };
  }
}

/**
 * Checagem de LOGIN (QA rodada 2, F1/1.2 — FATAL): antes de deixar a pessoa
 * entrar no onboarding com um e-mail cuja conta tem lápide. Sem isto o fluxo
 * era login → onboarding inteiro → POST 410 → wipe + logout → de novo.
 *
 * Se a chave derivada responde 410: grava o aviso do portão (idioma por
 * `resolveLanguage`), encerra a sessão que acabou de nascer e devolve a
 * mensagem. O servidor limpa a lápide quando `auth_time` > `tombstone.at`,
 * então o PRÓXIMO login desse mesmo e-mail passa — o texto diz isso.
 *
 * Qualquer outro estado (vazio, encontrado, indeterminado) devolve `null`: a
 * dúvida de rede não barra o login, quem trata é o fluxo normal.
 */
export async function checarContaExcluidaNoLogin(email: string): Promise<{ mensagem: string; saveId: string } | null> {
  const norm = email.trim().toLowerCase();
  if (!norm) return null;
  const saveId = await emailToSaveId(norm);
  const r = await lerNuvem(saveId);
  if (r.estado !== 'excluida') return null;
  const mensagem = gravarAvisoContaExcluida(r.excluidaEm);
  try {
    const { signOut } = await import('./auth');
    await signOut();
  } catch { /* sem sessão para encerrar */ }
  return { mensagem, saveId };
}

/**
 * Resultado de "esta conta já tem save na nuvem?" para quem vai TROCAR de
 * identidade (login, proteger progresso, fim do onboarding).
 *
 * QA1 (rodada 6): `cloudLoad` devolve `null` tanto para "não tem save" quanto
 * para "não consegui ler" (offline, 5xx, 401). Os call sites tratavam os dois
 * como conta nova, apontavam o aparelho para o `saveId` derivado e o POST
 * seguinte (`put` cego em `save.js`) SOBRESCREVIA o save do outro aparelho com
 * o estado local. Aqui a dúvida tem nome próprio — e quem chama NÃO move
 * identidade nem sobe nada quando ela vem. (`reconcileSaveId` já seguia esta
 * regra; este é o mesmo contrato para os outros caminhos.)
 *
 *  · `existente` — há save: adotar com `adoptCloudSave`.
 *  · `nova`      — o servidor RESPONDEU que não há: aí sim o local sobe.
 *  · `incerta`   — rede/5xx/401 ou lápide (410): não decide nada.
 */
export type ConsultaConta =
  | { estado: 'existente'; state: unknown }
  | { estado: 'nova' }
  | { estado: 'incerta' };

export async function consultarContaNaNuvem(saveId: string): Promise<ConsultaConta> {
  const r = await lerNuvem(saveId);
  if (r.estado === 'encontrado') return { estado: 'existente', state: r.state };
  if (r.estado === 'vazio') return { estado: 'nova' };
  return { estado: 'incerta' };
}

export async function cloudLoad(saveId: string): Promise<unknown | null> {
  const r = await lerNuvem(saveId);
  // GET também recebe o 410: só reage se ESTE aparelho ainda carrega o save
  // dessa conta — carregar o save de outro id (login) não é "minha conta sumiu".
  if (r.estado === 'excluida' && readLocal(STORAGE_KEYS.SAVE_ID) === saveId) {
    void reagirContaExcluida({ excluidaEm: r.excluidaEm });
  }
  return r.estado === 'encontrado' ? r.state : null;
}

// ---------------------------------------------------------------------------
// ADOÇÃO DE SAVE DA NUVEM — o único caminho que SUBSTITUI o save inteiro.
//
// Quatro call sites faziam isto à mão (`App.tsx` no onboarding, no "proteger
// progresso", no restaurar e no login por e-mail), todos com `setItem` cru e na
// ordem errada:
//
//   localStorage.setItem(SAVE_ID, novoId);        // pequeno, sempre passa
//   localStorage.setItem(GAME_STATE, gigante);    // ← lança com storage cheio
//   window.location.reload();                     // ← nunca acontece
//
// ⚠️ Este comentário dizia "origem COMPARTILHADA com o DigiApp". Não é mais:
// o `localStorage` é por ORIGEM, e a URL de produção do Soulmon é própria
// desde a migração. A cota é do app, e só dele. O cuidado abaixo continua
// valendo pelo motivo genérico — storage cheio ou bloqueado acontece (aba
// privada, modo estrito, quota estourada por um save grande demais).
// Com o storage cheio ou bloqueado, o
// `QuotaExceededError` subia numa função async passada como prop: rejeição não
// tratada, sem reload, sem mensagem — o botão parecia não fazer nada. E o dano
// não era só cosmético: a IDENTIDADE já tinha trocado sem o dado. O provider
// seguia com o estado ANTIGO e, no próximo `setGameState`, subia esse estado
// antigo para o `saveId` novo — sobrescrevendo, em silêncio, o save do outro
// aparelho. Perda de save é o moat.
//
// Aqui a ordem é invertida (dado primeiro, identidade depois) e nada lança.
// ---------------------------------------------------------------------------

/** `true` só para objeto simples — array/primitivo viram `{}` e apagam tudo. */
function isPlainState(state: unknown): state is Record<string, unknown> {
  return typeof state === 'object' && state !== null && !Array.isArray(state);
}

/** Guarda o save local em `CONFLICT_BACKUP` se ele tiver progresso de verdade. */
function copiarLocalAntesDeSubstituir(): void {
  const cru = readLocal(STORAGE_KEYS.GAME_STATE);
  if (!cru) return;
  let local: unknown;
  try { local = JSON.parse(cru); } catch { return; }
  if (!saveTemOnboardingConcluido(local)) return;
  preservarConflictBackup();
  writeLocal(RECONCILE_KEYS.CONFLICT_BACKUP, JSON.stringify({
    saveId: readLocal(STORAGE_KEYS.SAVE_ID) ?? '',
    salvoEm: new Date().toISOString(),
    motivo: 'adocao-da-nuvem',
    state: local,
  }), { silent: true });
}

export type AdoptResult = 'ok' | 'invalid' | 'storage';

/**
 * Grava o save vindo da nuvem e só então troca a identidade local.
 * Nunca lança. Quem chama só deve recarregar a página com `'ok'`.
 */
export function adoptCloudSave(
  saveId: string,
  rawState: unknown,
  email?: string,
  opts: { semCopia?: boolean; revision?: number } = {},
): AdoptResult {
  const state = migrateBranchIds(rawState);
  if (!isPlainState(state)) {
    console.warn('[cloudSave] adoção recusada: state da nuvem não é objeto', {
      type: Array.isArray(state) ? 'array' : typeof state,
    });
    return 'invalid';
  }
  let serialized: string;
  try {
    serialized = JSON.stringify(state);
  } catch {
    return 'invalid';
  }
  // CÓPIA DO QUE VAI SER SUBSTITUÍDO (QA1, rodada 6). Só `reconcileSaveId`
  // guardava o progresso local antes de a nuvem vencer; login, "proteger
  // progresso" e fim do onboarding trocavam o save sem rastro. Só copia quando
  // há progresso REAL (um estado novo não pode gastar a cópia anterior) e só
  // quando a identidade muda (reidratar o próprio save não perde nada). Falha
  // na cópia não impede a adoção: com o storage cheio a gravação abaixo também
  // falha e nada é trocado.
  if (!opts.semCopia && readLocal(STORAGE_KEYS.SAVE_ID) !== saveId) {
    copiarLocalAntesDeSubstituir();
  }
  // DADO PRIMEIRO. Se isto falhar, a identidade NÃO troca e o jogador continua
  // no save que ele já tinha, em vez de ficar apontado para um save vazio.
  if (!writeLocal(STORAGE_KEYS.GAME_STATE, serialized)) return 'storage';
  writeLocal(STORAGE_KEYS.SAVE_ID, saveId);
  if (email) writeLocal(STORAGE_KEYS.USER_EMAIL, email.trim().toLowerCase());
  // ADR-004: a revisão só DEPOIS do dado e da identidade (nunca uma revisão sem o dado dela).
  if (opts.revision !== undefined) gravarRevisao(saveId, opts.revision);
  // H3 (02/10/2026): "onboarding concluído" e "tutorial visto" moram em flags
  // LOCAIS, fora do save. Adotar o save num aparelho novo sem religá-las fazia
  // o reload cair no onboarding como conta nova — com o save certo gravado e
  // ignorado. Só marca quando o save mostra uma criatura/uso de verdade: um
  // estado vazio que subiu antes do fim do onboarding não pode pular o ritual.
  if (saveTemOnboardingConcluido(state)) {
    writeFlag(STORAGE_KEYS.ONBOARDING_COMPLETE, true, { silent: true });
    writeFlag(STORAGE_KEYS.TUTORIAL_COMPLETE, true, { silent: true });
  }
  return 'ok';
}

/** O save já passou pelo onboarding? (criatura nascida ou uso registrado) */
export function saveTemOnboardingConcluido(state: unknown): boolean {
  return saveTemProgresso(state); // régua única em backupRing.ts (o logout usa a mesma)
}

export type RestauracaoNoLogin = 'restaurada' | 'sem-save' | 'indeterminado' | 'storage';

/**
 * H3 (02/10/2026) — chamada logo DEPOIS de autenticar, ANTES dos termos e do
 * onboarding. Conta que já tem save na nuvem carrega o save e pula o ritual;
 * só conta sem save segue para os termos. `'indeterminado'` (rede/5xx) NÃO
 * decide nada: o fluxo segue como conta nova e a adoção do fim do onboarding
 * (App.tsx › handleCompleteOnboarding) continua sendo a rede de segurança.
 * Quem recebe `'restaurada'` deve recarregar a página. Nunca lança.
 */
export async function restaurarContaNoLogin(email: string): Promise<RestauracaoNoLogin> {
  const norm = email.trim().toLowerCase();
  if (!norm) { registrarRestauracao('sem-save'); return 'sem-save'; }
  let resultado: RestauracaoNoLogin;
  try {
    const id = await emailToSaveId(norm);
    registrarRestauracao('nao-chamada', id);
    const r = await lerNuvem(id);
    if (r.estado === 'indeterminado' || r.estado === 'excluida') resultado = 'indeterminado';
    else if (r.estado === 'vazio') {
      resultado = 'sem-save';
      // Conta nova passa JÁ para o id do e-mail: comprar no meio do onboarding com o UUID aleatório amarrava o recibo a um id
      // abandonado (`account-mismatch` para sempre, 14/12/2026). Com save local de OUTRA conta não mexe (D-23).
      const dono = readLocal(STORAGE_KEYS.USER_EMAIL)?.trim().toLowerCase();
      if ((!dono || dono === norm) && !writeLocal(STORAGE_KEYS.SAVE_ID, id)) resultado = 'storage';
    } else resultado = adoptCloudSave(id, r.state, norm, { revision: r.revision }) === 'ok' ? 'restaurada' : 'storage';
  } catch {
    resultado = 'indeterminado';
  }
  registrarRestauracao(resultado);
  return resultado;
}

// ---------------------------------------------------------------------------
// B-R1 — RE-DERIVAR O `saveId` NO LOGIN.
//
// ## O 403 que re-login não conserta
//
// Quem nunca logou tem `SAVE_ID = crypto.randomUUID()` (`GameStateContext.tsx`
// e `App.tsx`). Esse UUID passa no `VALID_ID` do servidor
// (`^[a-zA-Z0-9_-]{8,64}$`), então hoje funciona. No instante em que a fatia 1
// ligar o `enforced: true`, o servidor vai comparar `emailToSaveId(email)` com
// o UUID, não vai bater, e vai devolver 403 — e a tabela da ADR manda "não
// retenta; força re-login". Só que **re-login não conserta**: o erro não está
// no token, está no `SAVE_ID` gravado no aparelho. É um beco sem saída.
//
// A decisão do dono é re-derivar no login. Esta função é o único lugar onde
// isso acontece, e ela REUSA `emailToSaveId` acima — não reimplementa. Há
// teste de paridade travando três cópias da derivação (cliente, servidor,
// desktop); uma quarta cópia seria o footgun 9.
//
// ## As três decisões de dado, e o porquê de cada uma
//
// **1. Chave derivada vazia → MIGRA.** O estado local é o único que existe:
// reaponta a identidade e sobe. Ninguém perde nada.
//
// **2. Chave derivada ocupada + estado local → a NUVEM ganha, e o local vai
// para backup.** O critério é assimetria de reversão. Sobrescrever a nuvem
// destrói o progresso de OUTRO aparelho de forma irrecuperável — `save.js` faz
// um `put` cego, sem versão e sem histórico. Já "perder" o estado local é
// recuperável, porque aqui ele é copiado byte a byte antes da troca. É a mesma
// decisão que o app já tinha tomado no caminho "proteger progresso"
// (`App.tsx`: "apagar o save antigo de alguém seria bem pior do que perder o
// progresso local recente") — não é regra nova, é a regra existente aplicada
// ao caminho que faltava.
//
// **3. A chave antiga NUNCA é apagada** — nem no aparelho, nem na nuvem. O
// cliente só para de escrever nela e registra o id anterior. O save sob o UUID
// continua na KV até o TTL de 1 ano (`save.js`), de onde uma recuperação
// manual ainda é possível. Apagar dado de jogador como efeito colateral de uma
// migração de identidade é exatamente o que não tem volta.
//
// **4. Nuvem indeterminada (5xx, offline) NÃO migra.** Tratar "não consegui
// ler" como "não existe save lá" faria o cliente sobrescrever o save do outro
// aparelho assim que a rede voltasse. Dúvida não move dado.
// ---------------------------------------------------------------------------

export type ReconcileResult =
  /** O `SAVE_ID` já era o derivado. Nada foi tocado, nem a rede. */
  | { estado: 'sem-mudanca'; saveId: string }
  /** Chave derivada estava vazia: identidade reapontada e estado local subido. */
  | { estado: 'migrado'; saveId: string; anterior: string }
  /** Chave derivada ocupada: save da nuvem adotado, local guardado em backup. */
  | { estado: 'adotado'; saveId: string; anterior: string }
  /** Não deu para saber o que há na nuvem. Nada foi movido — tenta de novo depois. */
  | { estado: 'indeterminado'; saveId: string }
  /** O storage recusou a gravação. A identidade NÃO trocou. */
  | { estado: 'storage'; saveId: string }
  /** Sem e-mail autenticado: não há de onde derivar. */
  | { estado: 'sem-email' }
  /** A chave derivada tem lápide (410). Nada foi movido; `reagirContaExcluida` já correu. */
  | { estado: 'excluida'; saveId: string; excluidaEm?: number };

/**
 * Realinha o `saveId` local com o e-mail autenticado, sem perder progresso.
 *
 * Idempotente e barata no caso comum: para quem já está logado hoje o
 * `SAVE_ID` já é o derivado, e a função sai antes de tocar a rede.
 *
 * Nunca lança.
 */
export async function reconcileSaveId(
  email: string,
  estadoLocal: unknown,
): Promise<ReconcileResult> {
  const norm = email.trim().toLowerCase();
  if (!norm) return { estado: 'sem-email' };
  // DEMO LOCAL: não migra para conta nenhuma por acidente — nem lê, nem sobe, nem adota.
  if (ehDemo(estadoLocal)) return { estado: 'sem-mudanca', saveId: readLocal(STORAGE_KEYS.SAVE_ID) ?? '' };

  const derivado = await emailToSaveId(norm);
  const atual = readLocal(STORAGE_KEYS.SAVE_ID);

  // Caminho de quem já está logado: sai aqui, sem rede e sem reescrita.
  if (atual === derivado) return { estado: 'sem-mudanca', saveId: derivado };

  const naNuvem = await lerNuvem(derivado);
  if (naNuvem.estado === 'indeterminado') {
    console.warn('[cloudSave] reconciliação adiada: não deu para ler a chave derivada');
    return { estado: 'indeterminado', saveId: derivado };
  }
  // Lápide na chave derivada: esta sessão é ANTERIOR à exclusão (o servidor
  // limpa a lápide quando o login é posterior). Tratar como "vazio" subia o
  // estado local, tomava 410 no POST e entrava no loop wipe+logout (QA rodada
  // 2, skeptic #1). Aqui se para de vez: backup, limpeza, logout e portão.
  if (naNuvem.estado === 'excluida') {
    await reagirContaExcluida({ excluidaEm: naNuvem.excluidaEm });
    return { estado: 'excluida', saveId: derivado, excluidaEm: naNuvem.excluidaEm };
  }

  const anterior = atual ?? '';

  // D-23 (07/12/2026): TROCA DE CONTA (A → B). O local é de A: nunca sobe para B nem se mistura com B — nem pelo
  // "migrar" (B vazia) nem pela guarda de regressão (B sem progresso). O local de A vai para o anel; B vem da nuvem,
  // ou começa do zero (estado da conta limpo, como no logout). Sem cópia no anel, nada é trocado.
  const emailAnterior = readLocal(STORAGE_KEYS.USER_EMAIL)?.trim().toLowerCase();
  if (emailAnterior && emailAnterior !== norm) {
    if (saveTemProgresso(estadoLocal)
      && !empurrarNoAnel({ saveId: anterior, salvoEm: new Date().toISOString(), motivo: 'troca-de-conta', state: estadoLocal })) {
      return { estado: 'storage', saveId: derivado };
    }
    if (naNuvem.estado === 'encontrado') {
      if (adoptCloudSave(derivado, naNuvem.state, norm, { semCopia: true, revision: naNuvem.revision }) !== 'ok') {
        return { estado: 'storage', saveId: derivado };
      }
    } else {
      limparEstadoLocalDaConta();
      if (!writeLocal(STORAGE_KEYS.SAVE_ID, derivado)) return { estado: 'storage', saveId: derivado };
      writeLocal(STORAGE_KEYS.USER_EMAIL, norm);
    }
    writeLocal(RECONCILE_KEYS.PREVIOUS_SAVE_ID, anterior, { silent: true });
    return { estado: 'adotado', saveId: derivado, anterior };
  }

  // GUARDA DE REGRESSÃO (incidente 17/11/2026): a chave derivada tem um save SEM progresso e o local TEM → o LOCAL vence
  // (identidade reapontada, sobe com a revisão da nuvem como base). Adotar o vazio apagava o progresso real. A cópia do
  // local vai para o anel com o motivo, como nos outros caminhos que decidem por cima do que existia.
  if (naNuvem.estado === 'encontrado' && !saveTemProgresso(naNuvem.state) && saveTemProgresso(estadoLocal)) {
    empurrarNoAnel({ saveId: atual ?? '', salvoEm: new Date().toISOString(), motivo: 'nuvem-vazia-local-vence', state: estadoLocal });
    if (!writeLocal(STORAGE_KEYS.SAVE_ID, derivado)) return { estado: 'storage', saveId: derivado };
    writeLocal(STORAGE_KEYS.USER_EMAIL, norm);
    writeLocal(RECONCILE_KEYS.PREVIOUS_SAVE_ID, atual ?? '', { silent: true });
    gravarRevisao(derivado, naNuvem.revision ?? 0);
    await cloudSaveComRetry(derivado, estadoLocal);
    return { estado: 'migrado', saveId: derivado, anterior: atual ?? '' };
  }

  if (naNuvem.estado === 'encontrado') {
    // Conflito. Guarda o local ANTES de qualquer troca — se o backup falhar,
    // não trocamos nada, porque a troca passaria a ser destrutiva de verdade.
    const copia = JSON.stringify({
      saveId: anterior,
      salvoEm: new Date().toISOString(),
      state: estadoLocal,
    });
    preservarConflictBackup();
    if (!writeLocal(RECONCILE_KEYS.CONFLICT_BACKUP, copia)) {
      return { estado: 'storage', saveId: derivado };
    }
    // `adoptCloudSave` grava o DADO e só então troca a identidade, e não lança.
    if (adoptCloudSave(derivado, naNuvem.state, norm, { semCopia: true, revision: naNuvem.revision }) !== 'ok') {
      return { estado: 'storage', saveId: derivado };
    }
    writeLocal(RECONCILE_KEYS.PREVIOUS_SAVE_ID, anterior, { silent: true });
    return { estado: 'adotado', saveId: derivado, anterior };
  }

  // Chave derivada vazia: o estado local é o que vale. Aqui não há dado a
  // mover no aparelho — o `GAME_STATE` já é o certo —, então trocar a
  // identidade primeiro é seguro; o que não pode é trocar e não conseguir.
  if (!writeLocal(STORAGE_KEYS.SAVE_ID, derivado)) {
    return { estado: 'storage', saveId: derivado };
  }
  writeLocal(STORAGE_KEYS.USER_EMAIL, norm);
  writeLocal(RECONCILE_KEYS.PREVIOUS_SAVE_ID, anterior, { silent: true });
  // Sobe o progresso que a pessoa já tinha, sob a chave nova. Com retry: esta
  // é a única escrita do fluxo, e perdê-la por um 5xx deixaria a nuvem vazia
  // sob a identidade nova.
  await cloudSaveComRetry(derivado, estadoLocal);
  return { estado: 'migrado', saveId: derivado, anterior };
}

/** Resultado de renomear na Hexsmith. `nome` = o que o servidor gravou (já normalizado). */
export type HexRenameOutcome =
  | { ok: true; already: boolean; nome: string; hexPetRenames?: number; credits?: number }
  | { ok: false; kind: 'offline' | 'saldo' | 'conflict' | 'rejected' | 'server' };

/**
 * RENOMEAR NA HEXSMITH (11/11/2026): o servidor valida o nome, debita `HEX_RENAME_COST` Bits e grava o nome numa escrita
 * (`POST /api/save?action=hexRename`). Mesma fila e disciplina de `cloudHexForge`: sobe o estado, age com a revisão resultante,
 * sem rede = não troca (nada é debitado localmente).
 */
export async function cloudHexRename(saveId: string, state: unknown, kind: 'pet' | 'especial', nome: string, restore = false): Promise<HexRenameOutcome> {
  if (ehDemo(state)) return { ok: false, kind: 'server' };
  const anterior = filaDePosts.get(saveId) ?? Promise.resolve();
  const minha = anterior.then(async (): Promise<HexRenameOutcome> => {
    const sync = await enviarSerializado(saveId, state);
    if (!sync.ok) return { ok: false, kind: sync.kind === 'offline' ? 'offline' : sync.kind === 'conflict' ? 'conflict' : 'server' };
    try {
      const base = lerRevisao(saveId);
      // D-95: a troca paga em Diamantes é idempotente por opId; o MESMO id é reenviado até resposta definitiva (nunca cobra 2x).
      const chave = chaveDeOp(saveId, 'hexRename', restore ? `${kind}:restore` : `${kind}:${nome}`);
      const opId = opIdPendente(chave);
      const corpo = { kind, nome, opId, ...(restore ? { restore: true } : {}), ...(base === null ? {} : { baseRevision: base }) };
      const res = await fetch(`/api/save?id=${saveId}&action=hexRename`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify(corpo),
      });
      const data: unknown = await res.json().catch(() => null);
      if (res.ok || respostaDefinitiva(res.status, (data as { error?: unknown } | null)?.error)) confirmarOpId(chave, opId);
      if (!res.ok) return { ok: false, kind: res.status === 402 ? 'saldo' : res.status === 409 ? 'conflict' : res.status === 400 ? 'rejected' : 'server' };
      const r = revisaoDoCorpo(data);
      if (r !== undefined && r >= (lerRevisao(saveId) ?? 0)) gravarRevisao(saveId, r);
      const d = data as { already?: unknown; soulmonMeta?: { petName?: unknown }; especialNome?: unknown; hexPetRenames?: unknown; credits?: unknown } | null;
      const gravado = kind === 'pet' ? d?.soulmonMeta?.petName : d?.especialNome;
      return {
        ok: true, already: !!d?.already, nome: typeof gravado === 'string' ? gravado : nome,
        ...(typeof d?.hexPetRenames === 'number' ? { hexPetRenames: d.hexPetRenames } : {}),
        ...(typeof d?.credits === 'number' ? { credits: d.credits } : {}),
      };
    } catch {
      return { ok: false, kind: 'offline' };
    }
  });
  const cauda = minha.then(() => undefined);
  filaDePosts.set(saveId, cauda);
  void cauda.then(() => { if (filaDePosts.get(saveId) === cauda) filaDePosts.delete(saveId); });
  return minha;
}
