// Portão das rotas que gastam DINHEIRO em API de terceiros (Groq, Higgsfield,
// Gemini).
//
// O problema que isto resolve: `/api/chat`, `/api/suggest-tasks` e
// `/api/generate-sprite` aceitavam qualquer requisição, de qualquer origem, sem
// identificação e sem teto. Um `curl` em loop gerava imagens e texto com as
// NOSSAS chaves — exatamente o custo que a monetização existe para cobrir. Pior
// no `generate-sprite`: o prompt vem do cliente, então também era um jeito de
// alguém gerar o que quisesse na nossa conta.
//
// TRÊS travas, porque duas não bastavam:
//
//  1. **Cota por conta e por DIA** (`ai:<bucket>:<saveId>:<dia>`). Disjuntor de
//     loop. Vale de verdade quando `FIREBASE_PROJECT_ID` estiver ligado — aí o
//     saveId é provado por token e ninguém roda em nome de outro.
//  2. **Teto por conta VITALÍCIO** (`ent:<saveId>.aiLifetime.<bucket>`, só
//     `sprite` hoje). Vive no registro que só o servidor escreve. É o único
//     número que casa custo (recorrente enquanto a conta viver) com receita
//     (única, de R$ 29,90). Ver
//     `squad-alpha-runs/soulmon-02/custo-geracao-sprite.md` §3.
//     ⚠️ **Uma única coisa zera este contador, e não é o tempo: o
//     RENASCIMENTO** (decisão do dono **#62**, 22/09/2026). O Rebirth entrega
//     uma árvore NOVA, com formas novas — com o contador intacto, a recompensa
//     de subir a escada inteira virava seis imagens. Quem zera é
//     `resetSpriteLifetimeOnRebirth` (`_entitlements.js`), chamado só por
//     `POST /api/entitlements?action=rebirth-reset`, **uma vez por conta**
//     (`rebirthSpriteResetAt`) e só com `state.rebirth` no save do titular.
//     `aiForms` (o teto por FORMA, item 2b) **não** é zerado: as formas de
//     depois do renascimento são outras.
//     ⚠️ Até 26/08/2026 esta linha dizia que o registro **não tem TTL**, e o
//     argumento era "teto vitalício que expira não é vitalício". O argumento
//     continua certo; o fato mudou. Desde a decisão de retenção (item 3.1 do
//     GUIA-DO-DONO) o `ent:` tem TTL de 5 anos — mas ele é **RENOVADO A CADA
//     ESCRITA**, e todo débito daqui é uma escrita. Para quem joga, o teto
//     segue vitalício: o registro só expira depois de 5 anos de silêncio
//     absoluto, e aí some inteiro (tier pago junto), não só o contador. Quem
//     volta depois disso é, para todos os efeitos, uma conta nova. O
//     raciocínio inteiro está em `_entitlements.js:RETENTION_TTL_SECONDS`.
//     **Não "conserte" isso pondo o contador numa chave `ai:*`**: lá o TTL é
//     de dia/mês e o teto viraria mesmo um teto diário com nome comprido.
//  2b. **Teto por FORMA, vitalício** (`ent:<saveId>.aiForms.<formId>`, mesmo
//     registro e mesmo prazo renovável). Um teto só por CONTA falha na ÚLTIMA forma — e quem o estoura é
//     o jogador que percorreu a árvore inteira, no `mega` do terceiro galho, a
//     uma evolução do `ultra`. Um teto por forma falha LOCALMENTE: a forma que
//     deu problema cai na arte de reserva e as outras dez continuam. É este o
//     disjuntor que importa; o vitalício por conta vira o de segundo nível, e o
//     que ele passa a pegar é bug de cliente, não jogador dedicado.
//     Ver `spec-geracao-incremental.md` §3.4.
//  3. **Teto global**, por DIA para texto e por **MÊS** para imagem
//     (`ai:<bucket>:@all:<dia>` / `ai:<bucket>:@all:<AAAA-MM>`). Enquanto o
//     login não for exigido, o saveId é só um hash de e-mail: um atacante
//     inventa um novo a cada chamada e a cota por conta não segura nada. O teto
//     global não impede o abuso, mas limita o PREJUÍZO.
//
// Por que o global de imagem é MENSAL: `global: 400` por DIA equivalia a
// R$ 1.212/mês (400 × R$ 0,101) contra um orçamento declarado de R$ 200/mês —
// seis vezes. `globalMonth: 800` é exatamente a cota do plano Higgsfield
// Starter (US$ 15 ≈ R$ 81/mês, fixos), o que transforma o orçamento num
// **pré-pago**: ao acabar, o servidor devolve 503 e o cliente cai na arte de
// reserva, que já é um estado desenhado. Pré-pago não estoura.
//
// **FAIL-CLOSED, e isso é a regra.** Contador que não dá para ler RECUSA (503).
// O fail-open do `_auth.js` (`if (!projectId) return { ok: true }`) é o defeito
// que a auditoria achou: variável desligada virou porta aberta. Numa rota que
// queima dinheiro real, a dúvida nega.

import { legacyFormIdOf } from './_branchLegacy.js';
import { VALID_ID, readEntitlement, writeEntitlement, comTravaDoEnt } from './_entitlements.js';
import { authorizeSaveAccess, authStatus } from './_auth.js';
import { kv, kvOrThrow } from './_kv.js';
import { verifiedAdmin, ADMIN_AI_CAP_MULTIPLIER, ADMIN_SPRITE_MONTHLY_CAP } from './_admin.js';
import { verifiedBetaFull } from './_betaFull.js';
import { betaGate } from './_betaAccess.js';
import { takeTokenShared } from './_rateLimit.js';
import { alertAdmin, cruzouLimiar } from './_adminAlert.js';

/**
 * Tetos. Chat é barato (llama-8b) e acontece o tempo todo; geração de imagem é
 * cara, rara e permanente — por isso só ela tem teto vitalício e janela mensal.
 *
 * - `perAccount`      → por conta, por DIA.
 * - `perAccountLifetime` → por conta, PARA SEMPRE (opcional; só `sprite`).
 * - `global`          → todas as contas, por DIA.
 * - `globalMonth`     → todas as contas, por MÊS (substitui `global` quando existe).
 */
export const AI_LIMITS = {
  // `perAccountByTier` sobrepõe `perAccount` quando o tier da conta está na
  // tabela. PROVISÓRIO #55 (coordenador, QA rodada 2, `03-negocio-r2` §5): a
  // demo tinha a MESMA cota de chat (120/dia) que a conta paga — o custo da
  // cauda do chat era pago igual por quem nunca pagou. Demo 30 / paid 120 até
  // o dono responder; o `perAccount` continua sendo o teto de quem não tem
  // tier conhecido (fail-closed no lado barato).
  // CUSTO ZERO (dono, 11/10/2026, REGISTRO §32): o chat roda só no plano
  // GRATUITO do Groq (gpt-oss-120b: 1.000 RPD / 200K TPD ≈ 105 chamadas/dia de
  // ~1.900 tokens) + Gemini gratuito de reserva (~250 RPD). Teto global 300/dia
  // fica abaixo da soma (~355); por conta 15 (demo) / 20 (pago) — 15 testadores ×
  // 15 = 225 cabe com folga. Se o beta crescer, este é o número a refazer.
  // release/beta-1 (dono, 11/10): global 250 (cabe no Groq ~105 + Gemini ~250
  // gratuitos com folga) e `perMinute` 4 por conta (amortecedor de rajada: o Groq
  // gratuito é 30 RPM para a org inteira; memória do isolate, não exato).
  // 12/11/2026 (dono, beta12 §F 3): 20 mensagens por dia no plano grátis (demo 15 → 20); passado o limite o servidor responde uma fala padrão do Soulmon (`chat.js`), não erro. O teto global (250) não muda.
  chat: { perAccount: 15, perAccountByTier: { demo: 20, paid: 100 }, global: 250, perMinute: 4 },
  // Transcrição (voz → Groq Whisper, direto do Worker desde 19/10/2026): passava sem cota nenhuma (`abuso-e-custo` V4.5).
  transcribe: { perAccount: 10, global: 100, perMinute: 4 },
  suggest: { perAccount: 30, global: 3000 },
  // 6/dia = o maior lote possível (empate triplo = 3) + retentativas do dia.
  //
  // HISTÓRICO (o valor vigente é 15, ver a nota da release/beta-1 abaixo).
  // 26 vitalício: o 20 anterior foi calibrado contra "14 gerações por save", que
  // é a árvore ERRADA. `ultra` exige as TRÊS megas (`dailyReset.ts:86-88`), então
  // o caminho completo percorre as 11 formas distintas que existem
  // (1 rookie + 3 champion + 3 ultimate + 3 mega + 1 ultra, `progression.ts:51-55`),
  // com quedas e re-subidas no meio. 11 × 2 (tentativa + possível refeitura por
  // recusa de conteúdo, que custa DUAS imagens) + 4 de folga = 26.
  // ⇒ 26 × R$ 0,101 = R$ 2,63 por conta, para sempre — 8,8 % de R$ 29,90.
  // O teto de 20 não era caro demais: era CURTO demais, e encurtava no clímax.
  //
  // 3 por forma = 1 tentativa + 1 refeitura por recusa + 1 retentativa. A forma
  // que falhou três vezes fica na arte de reserva; as outras seguem inteiras.
  //
  // ⚠️ release/beta-1 (decisão do dono, 11/10/2026): "o usuário NÃO pode ficar
  // regerando o Soulmon". UMA geração por forma (`perFormLifetime: 1`); o
  // acerto de cache devolve a mesma arte para sempre (nunca regenera). A
  // refeitura automática por RECUSA de conteúdo (não saiu imagem) não conta na
  // forma, só no vitalício. Vitalício 15 = 11 formas + 4 de folga para recusas.
  // Renascer NÃO zera mais nada (ver `resetSpriteLifetimeOnRebirth`). Teto
  // GLOBAL DIÁRIO 100 (Higgsfield; era 40 até 01/12/2026) além do mensal de 800.
  // 30/11/2026 (dono): fim da liberação dos testes iniciais (21/10), voltam os números de produção. Quem passou deles só deixa de
  // gerar mais (a arte em cache continua); a liberação manual de uma forma (`sprite-admin.js`) segue funcionando para essas contas.
  // 14/12/2026 (dono): "desligue todos os bloqueios de geração por conta" — os contadores continuam gravando, só o teto por conta saiu.
  // Ficam os tetos GLOBAIS (dia/mês) e o por ip-hash. Redesenhar forma já desenhada segue exigindo recurso (`generate-sprite.js`).
  sprite: { perAccount: Infinity, perAccountLifetime: Infinity, perFormLifetime: Infinity, globalMonth: 800, globalDay: 100 },
};

const day = (now = new Date()) => now.toISOString().slice(0, 10);
/**
 * BUG-03 (QA beta12): o dia do limite do CHAT é o dia LOCAL do jogador, enviado pelo cliente (`X-Player-Day`, AAAA-MM-DD).
 * Validado: só vale se existe um fuso real (UTC−12…UTC+14) em que `now` cai nesse dia, ou seja, o dia UTC ±1. Fora disso (ou
 * malformado) volta ao dia UTC. Pior caso de quem forja: 3 chaves diárias distintas por dia UTC — o teto global (250) não muda.
 */
export function playerDayHint(request, now = new Date()) {
  const raw = request?.headers?.get?.('x-player-day');
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const min = new Date(now.getTime() - 12 * 3_600_000).toISOString().slice(0, 10);
  const max = new Date(now.getTime() + 14 * 3_600_000).toISOString().slice(0, 10);
  return raw >= min && raw <= max && !Number.isNaN(Date.parse(`${raw}T00:00:00Z`)) ? raw : null;
}
/** Janela MENSAL — `2026-08`. A virada de mês troca a chave, e o contador
 *  antigo morre sozinho pelo TTL. Nada de "reset" a rodar em lugar nenhum. */
const month = (now = new Date()) => now.toISOString().slice(0, 7);

/** Some um pouco mais de um dia, para o contador diário sumir sozinho do KV. */
const TTL_SECONDS = 60 * 60 * 30;
/** Um mês + folga: a chave do mês precisa sobreviver ao mês inteiro. */
const MONTH_TTL_SECONDS = 60 * 60 * 24 * 40;

/**
 * Mensagens de recusa. Chegam a alguém que **pagou** — então são honestas sobre
 * o que aconteceu e nunca soam como punição (CLAUDE.md: o Soulmon encoraja,
 * nunca cobra). PT-BR + EN, sempre os dois.
 */
export const AI_REFUSAL_MESSAGES = {
  'sprite-lifetime-cap': {
    'pt-BR': 'Seu Soulmon já recebeu toda a arte que esta jornada guardava para ele. As formas que vierem aparecem com a arte de reserva — e ela vale igual.',
    en: 'Your Soulmon has already received all the art this journey held for it. Any forms from here on show up with their reserve art — and it counts just the same.',
  },
  'sprite-form-cap': {
    'pt-BR': 'O Oráculo desenha cada forma uma vez só, e esta já teve a sua vez — ela fica com a arte de reserva. As outras formas do seu caminho continuam abertas, do jeito que sempre estiveram.',
    en: "The Oracle draws each form only once, and this one has had its turn — it keeps its reserve art. Every other form on your path is still open, just as it always was.",
  },
  'ai-daily-limit': {
    'pt-BR': 'Por hoje já desenhamos bastante para o seu Soulmon. Amanhã a gente continua de onde parou.',
    en: "We've drawn plenty for your Soulmon today. Tomorrow we pick up right where we left off.",
  },
  'ai-monthly-budget-reached': {
    'pt-BR': 'O ateliê está descansando até o mês virar. Seu Soulmon segue inteiro com a arte de reserva, sem perder nada do caminho.',
    en: 'The studio is resting until the month turns over. Your Soulmon carries on whole with its reserve art, losing nothing along the way.',
  },
  'ai-daily-budget-reached': {
    'pt-BR': 'O ateliê já rendeu bastante hoje. Amanhã ele abre de novo.',
    en: 'The studio has given plenty today. It opens again tomorrow.',
  },
  'beta-closed': {
    'pt-BR': 'O Soulmon está em teste fechado e esta conta ainda não está na lista. Se você recebeu um convite, entre com o mesmo e-mail do convite.',
    en: 'Soulmon is in a closed test and this account is not on the list yet. If you got an invite, sign in with the same e-mail it was sent to.',
  },
  'ai-rate-limit': {
    'pt-BR': 'Calma, uma coisa de cada vez — tenta de novo em um minutinho.',
    en: 'Easy, one thing at a time — try again in a minute.',
  },
  'sprite-disabled': {
    'pt-BR': 'O ateliê do Oráculo está fechado por enquanto. Seu Soulmon segue com a arte de reserva, sem perder nada.',
    en: "The Oracle's studio is closed for now. Your Soulmon carries on with its reserve art, losing nothing.",
  },
  'ip-sprite-limit': {
    'pt-BR': 'Por hoje já desenhamos bastante a partir desta conexão. Amanhã o ateliê abre de novo.',
    en: "We've drawn plenty from this connection today. The studio opens again tomorrow.",
  },
  'ai-quota-unavailable': {
    'pt-BR': 'Não conseguimos conferir a sua cota agora, e preferimos não arriscar cobrar você duas vezes. Tente de novo daqui a pouco.',
    en: "We couldn't check your quota right now, and we'd rather not risk charging you twice. Please try again in a little while.",
  },
};

/**
 * Uma recusa. O `ok` é anotado como o LITERAL `false` porque o spread
 * condicional da mensagem faz o TS inferir `boolean`, e aí a recusa deixa de
 * casar com o lado negativo da união que `guardAiRequest` devolve.
 * @returns {{ ok: false, status: number, reason: string, message?: object }}
 */
const refuse = (status, reason) => ({
  ok: false,
  status,
  reason,
  ...(AI_REFUSAL_MESSAGES[reason] ? { message: AI_REFUSAL_MESSAGES[reason] } : {}),
});

/**
 * Lê um contador do KV. **Lança** quando o valor existe e não é número — dado
 * ilegível é o mesmo que contador ausente, e contador ausente não libera nada.
 */
async function readCounter(env, key) {
  const raw = await kvOrThrow(env).get(key);
  if (raw === null || raw === undefined) return 0;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new Error(`contador ilegível em ${key}: ${raw}`);
  return n;
}

/** Quantas unidades este bucket já gastou VITALICIAMENTE nesta conta. */
function lifetimeUsed(ent, bucket) {
  const n = Number(ent?.aiLifetime?.[bucket] ?? 0);
  if (!Number.isFinite(n) || n < 0) throw new Error('contador vitalício ilegível');
  return n;
}

/**
 * As ONZE formas da árvore + o `bb` (D31: BB exclusivo do pagante que já entra pagando), e só elas
 * (`src/types/progression.ts:51-55`).
 *
 * O `formId` vem do CLIENTE, e o contador por forma mora dentro do registro de
 * entitlement — aceitar texto livre aqui seria deixar o cliente inflar um
 * registro que só o servidor escreve, uma chave por requisição. Conjunto
 * fechado: o pior caso do dicionário são 11 entradas, para sempre.
 */
export const VALID_FORM_ID = /^(?:bb|rookie|(?:ultra|(?:champion|ultimate|mega)-(?:power|harmony|benevolence))(?:@[a-z_]{2,24})?)$/; // `@<elemento>` = forma alternativa (05/11/2026, utils/formasAlternativas.ts)

/**
 * BB exclusivo (§P5-BB-DEMORA): teto de tentativas por dia UTC (`ent.bbDia`), que se renova sozinho; NÃO há teto vitalício de
 * tentativas (falha do provedor não trava a conta). `ent.bbTries` só conta (prova de que houve tentativa). Sobrevivem à exclusão.
 */
export const BB_TRIES_DIA = 3;
/** Depois disto sem entrega, o ritmo cai para 1 por dia (renova; não trava), para não esvaziar o teto global do mês. */
export const BB_TRIES_RAPIDAS = 9;
export const bbRitmoLento = (ent) => Number(ent?.bbTries ?? 0) >= BB_TRIES_RAPIDAS;
const bbTetoDia = (ent) => (bbRitmoLento(ent) ? 1 : BB_TRIES_DIA);
/** Com o desenho ainda em voo, a escolha do genérico só abre depois deste tempo da 1ª tentativa. */
export const BB_ESCOLHA_MS = 180_000;
/** Imagens entregues por conta: a 1ª e UMA reposição, só alcançável com o cache perdido. */
export const BB_ENTREGAS_MAX = 2;
const bbHoje = (ent) => (ent?.bbDia?.d === day() ? Number(ent.bbDia.n) : 0);
const bbEntregas = (ent) => Number(ent?.bbEntregas ?? (ent?.bbDone ? 1 : 0));
/** Pedido em curso (`ent.bbEmVoo`, gravado sob a trava do entitlement): a trava KV não é atômica. Worker morto destrava no prazo. */
export const BB_EM_VOO_MS = 5 * 60_000;

/**
 * A forma `bb` não usa o teto por forma comum (`aiForms.bb` não fecha nada: a rota já provou que não há cache nem trava, então
 * unidade gasta = worker morto, conta antiga ou arte perdida). Fecham: escolha do genérico, entrega e tentativas do dia.
 */
function bbRecusa(ent) {
  const hoje = bbHoje(ent);
  const entregas = bbEntregas(ent);
  if (![hoje, entregas].every(n => Number.isFinite(n) && n >= 0)) throw new Error('contador do bb ilegível');
  if (ent?.bbGenerico) return refuse(409, 'sprite-bb-generic');
  if (entregas >= BB_ENTREGAS_MAX) return refuse(409, 'sprite-form-cap');
  // 202 = o cliente trata como pendente (repete), não como esgotado.
  if (Date.now() - (Number(ent?.bbEmVoo) || 0) < BB_EM_VOO_MS) return refuse(202, 'sprite-bb-pending');
  return hoje < bbTetoDia(ent) ? null : refuse(429, 'sprite-bb-daily');
}

/**
 * A conta completa (a rota prova) fica com o bebê genérico. Fecha a geração do bb nesta conta e concede o Golden Glitchtama NA MESMA
 * escrita (falhou = nada muda). Decide sob a mesma trava da entrega (`fecharBB`): o que chegar primeiro vale. Com a arte entregue
 * guardada não há escolha. Abre depois de uma falha (tentativa terminada ou recusa de cota, `bbFalhou`) ou de 180 s do 1º pedido;
 * com as duas entregas gastas e a arte perdida, abre direto. Repetir devolve o mesmo `dourado` (resposta perdida não perde o item;
 * quem não deixa virar dois é o `save`). `consultar` não grava nada.
 */
export async function escolherBBGenerico(env, saveId, { consultar = false } = {}) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.bbGenerico) return { ok: true, dourado: ent.bbDourado === true };
    if (await kvOrThrow(env).get(`sprite:img:${saveId}:bb`)) return { ok: false, reason: 'bb-delivered' };
    const entregue = bbEntregas(ent) >= BB_ENTREGAS_MAX;
    const tentativas = Number(ent.bbTries) || 0;
    const emVoo = Date.now() - (Number(ent.bbEmVoo) || 0) < BB_EM_VOO_MS;
    const falhou = !!ent.bbFalhou || tentativas - (emVoo ? 1 : 0) >= 1;
    const esperou = Date.now() - (Number(ent.bbDesde) || Date.now()) >= BB_ESCOLHA_MS;
    if (!entregue && !falhou && !esperou) return { ok: false, reason: 'bb-not-yet' };
    const dourado = ent.bbDourado !== 'gasto';
    if (consultar) return { ok: true, dourado, entregue };
    ent.bbGenerico = Date.now();
    if (dourado) ent.bbDourado = true;
    await writeEntitlement(env, saveId, ent);
    return { ok: true, dourado };
  });
}

/** O pedido do bb foi recusado sem gerar (cota, limite por IP, provedor desligado): conta como falha para abrir a escolha. */
export async function marcarBBFalhou(env, saveId) {
  try {
    await comTravaDoEnt(env, saveId, async () => {
      const ent = await readEntitlement(env, saveId);
      if (ent.bbFalhou) return;
      ent.bbFalhou = true;
      await writeEntitlement(env, saveId, ent);
    });
  } catch (err) {
    console.error('aiGuard: falha ao marcar a recusa do bb', err?.message);
  }
}

/** Tira a chave ANTIGA da forma: `formUsed` já somou o valor dela na nova. */
function foldLegacyForm(aiForms, formId) {
  const out = { ...(aiForms || {}) };
  const antigo = legacyFormIdOf(formId);
  if (antigo) delete out[antigo];
  return out;
}

/** Quantas unidades esta FORMA já gastou vitaliciamente nesta conta. */
function formUsed(ent, formId) {
  const n = Number(ent?.aiForms?.[formId] ?? 0);
  if (!Number.isFinite(n) || n < 0) throw new Error('contador por forma ilegível');
  // O contador gravado com o id ANTIGO (antes de 29/09/2026) continua valendo:
  // renomear a forma não pode zerar o teto vitalício. Ver `_branchLegacy.js`.
  const antigo = legacyFormIdOf(formId);
  const m = antigo ? Number(ent?.aiForms?.[antigo] ?? 0) : 0;
  if (!Number.isFinite(m) || m < 0) throw new Error('contador por forma ilegível');
  return n + m;
}

/**
 * Libera (ou não) uma chamada de IA — e, quando libera, **debita**.
 *
 * A ordem é: lê os três contadores → confere os três → só então incrementa.
 * Conferir e incrementar em cascata faria uma requisição recusada no 3º teto
 * já ter consumido os dois primeiros — cota queimada por chamada que não
 * aconteceu.
 *
 * O vitalício é conferido PRIMEIRO porque é o único irreversível: uma conta que
 * já estourou não pode consumir a cota mensal (que é a fatura de todo mundo)
 * batendo na porta que já fechou.
 *
 * @param {'chat'|'suggest'|'sprite'|'transcribe'} bucket
 * @param {string|undefined} saveId  vem do corpo da requisição
 * @param {number} units  quantas gerações esta chamada vai custar (a recusa de
 *   conteúdo refaz o pedido com `promptFallback` e por isso custa 2).
 * @param {{ ok: boolean, email?: string } | null} [preAuth]  autorização já feita pela rota (ver abaixo).
 * @param {{ regenPaid?: boolean, semVitalicio?: boolean, bb?: boolean } | null} [opts]  `regenPaid`: regeração paga em Créditos (sem vitalício nem teto por forma; ver `_spriteRegen.js`).
 * @param {string|null|undefined} formId  a forma da árvore que está sendo
 *   desenhada. Quando vem, o teto POR FORMA (`perFormLifetime`) vale — e é ele
 *   o disjuntor de loop de retentativa numa forma só. Quando NÃO vem, os outros
 *   três tetos continuam valendo inteiros; a conta segue limitada a
 *   `perAccountLifetime`, então omitir `formId` não destrava geração nenhuma a
 *   mais — só perde a granularidade. **O cliente ENVIA hoje**, pelos dois
 *   caminhos que geram sprite: `src/utils/spriteGen.ts` põe `formId` no corpo
 *   do POST (`requestSprite`), alimentado pela geração incremental
 *   (`src/hooks/useSpriteGeneration.ts`) e pela `OraclePage`. Contrato travado
 *   em `src/utils/spriteGen.contract.test.ts`. ⚠️ **Não "simplifique" o ramo
 *   `hasFormCap` abaixo por achar que ele nunca liga** — ele é o disjuntor que
 *   impede um loop de retentativa numa forma só de consumir o vitalício de
 *   26 gerações da conta inteira. (Até 26/08/2026 este JSDoc afirmava o
 *   contrário — que o cliente não mandava o campo. Ficou falso na fatia 2 e
 *   virou a 9ª divergência doc↔código do projeto, a 1ª criada pela própria
 *   squad. Há guard: `src/utils/spriteGen.contract.test.ts`, achado X-8.)
 * @returns {Promise<{ ok: true, release: (motivo: string, opts?: { semProvedor?: boolean }) => Promise<void> } | { ok: false, status: number, reason: string, message?: object }>}
 *   O `release` é o outro lado do par: a unidade sai debitada (a reserva precisa
 *   estar escrita para valer contra concorrência), e o chamador a DEVOLVE quando
 *   a geração não aconteceu. Ver `makeRelease` — recusa de conteúdo não devolve.
 */
export async function guardAiRequest(request, env, bucket, saveId, units = 1, formId = null, preAuth = null, opts = null) {
  if (!kv(env)) return refuse(500, 'storage-not-bound');

  const limits = AI_LIMITS[bucket];
  if (!limits) return refuse(500, 'unknown-bucket');

  if (!saveId || !VALID_ID.test(saveId)) {
    return refuse(400, 'missing-save-id');
  }

  // Quando o login estiver ligado, isto amarra a chamada à conta de verdade.
  // `preAuth`: a rota JÁ verificou o token e derivou o saveId do e-mail dele
  // (transcrição) — não reverifica. Só aceito com `ok: true` e `email`.
  /** @type {{ ok: boolean, email?: string }} */
  let auth;
  if (preAuth && preAuth.ok === true && preAuth.email) {
    auth = preAuth;
  } else {
    const a = await authorizeSaveAccess(request, env, saveId);
    if (!a.ok) return { ok: false, status: authStatus(a), reason: a.reason };
    auth = a;
  }

  // Beta fechado (`BETA_CLOSED`, `_betaAccess.js`): depois da autorização
  // (o e-mail vem do token verificado), antes de qualquer contador.
  if (betaGate(env, auth, 'ai')) return refuse(403, 'beta-closed');


  // ADMIN (`_admin.js`): tetos POR CONTA de sprite × ADMIN_AI_CAP_MULTIPLIER.
  // O global (mensal) NÃO muda — é ele que protege a fatura.
  // Também o CHAT do admin usa a cota paga (`perAccountByTier.paid`, B-2 do L1).
  const isAdmin = (bucket === 'sprite' || !!limits.perAccountByTier)
    && (await verifiedAdmin(env, request, saveId)).admin;
  const adminMul = bucket === 'sprite' && isAdmin ? ADMIN_AI_CAP_MULTIPLIER : 1;
  // Sub-teto mensal do admin em sprite (M-1 do L1): chave própria, sem saveId.
  const adminSub = bucket === 'sprite' && isAdmin;
  const adminKey = adminSub ? `ai:sprite:@admin:${month(new Date())}` : null;
  const capLifetime = (limits.perAccountLifetime ?? 0) * adminMul;
  const capForm = (limits.perFormLifetime ?? 0) * adminMul;

  const now = new Date();
  const today = day(now);
  const thisMonth = month(now);
  const usesMonth = typeof limits.globalMonth === 'number';
  const globalKey = usesMonth
    ? `ai:${bucket}:@all:${thisMonth}`
    : `ai:${bucket}:@all:${today}`;
  const globalLimit = usesMonth ? limits.globalMonth : limits.global;
  const globalTtl = usesMonth ? MONTH_TTL_SECONDS : TTL_SECONDS;
  // Só o CHAT usa o dia local do jogador na cota por conta; o global e os demais baldes seguem em UTC.
  const accountDay = bucket === 'chat' ? (playerDayHint(request, now) ?? today) : today;
  const accountKey = `ai:${bucket}:${saveId}:${accountDay}`;
  // Imagem: além do mensal, um teto DIÁRIO global (`globalDay`).
  const dayKey = usesMonth && typeof limits.globalDay === 'number' ? `ai:${bucket}:@all:${today}` : null;
  // REGERAÇÃO PAGA (`_spriteRegen.js`, rodada 5): é um sorteio que o jogador PAGA em Créditos, com cota própria (1 por forma por mês).
  // Por isso NÃO consome o vitalício nem o teto por forma da 1ª geração gratuita (§34) — mas o diário por conta, o global mensal/diário
  // e o limite por ip-hash seguem valendo inteiros, e é isso que protege a fatura do provedor.
  const regenPaga = opts?.regenPaid === true && bucket === 'sprite';
  // `semVitalicio` (só a rota decide): o BB exclusivo da conta completa não conta no vitalício; forma, diário e globais valem.
  const hasLifetime = !regenPaga && opts?.semVitalicio !== true && typeof limits.perAccountLifetime === 'number';
  // Forma só entra na conta se for uma forma que existe. Texto livre recusa —
  // numa rota que queima dinheiro, entrada que não dá para validar não passa.
  if (formId !== null && formId !== undefined) {
    if (typeof formId !== 'string' || !VALID_FORM_ID.test(formId)) {
      return refuse(400, 'invalid-form-id');
    }
  }
  const hasFormCap =
    !regenPaga && typeof limits.perFormLifetime === 'number' && typeof formId === 'string' && formId.length > 0;
  const hasTierCap = !!limits.perAccountByTier;

  // Refeitura por recusa do BB (sem `formId`): conta no MESMO teto diário do bb.
  const extraBB = opts?.bb === true && !formId;
  let ent = null;
  let perAccount = limits.perAccount * adminMul;
  let usedLifetime = 0;
  let usedForm = 0;
  let usedGlobal = 0;
  let usedAccount = 0;
  let usedAdminMonth = 0;
  let usedDay = 0;
  try {
    if (hasLifetime || hasFormCap || hasTierCap) {
      // Uma leitura só do entitlement, reaproveitada pelos três tetos.
      ent = await readEntitlement(env, saveId);
      if (hasLifetime) usedLifetime = lifetimeUsed(ent, bucket);
      if (hasFormCap) usedForm = formUsed(ent, formId);
      if (hasTierCap) {
        const porTier = limits.perAccountByTier[ent?.tier];
        // BETA-FULL: cota de chat da conta paga (sem multiplicador de admin).
        const tierDoLimite = (isAdmin || (await verifiedBetaFull(env, request, saveId)).betaFull) ? 'paid' : ent?.tier;
        const cota = limits.perAccountByTier[tierDoLimite];
        if (typeof cota === 'number') perAccount = cota * adminMul;
        else if (typeof porTier === 'number') perAccount = porTier * adminMul;
      }
    }
    usedGlobal = await readCounter(env, globalKey);
    usedAccount = await readCounter(env, accountKey);
    if (adminKey) usedAdminMonth = await readCounter(env, adminKey);
    if (dayKey) usedDay = await readCounter(env, dayKey);
  } catch (err) {
    // Não deu para saber quanto já foi gasto → não gasta mais. FAIL-CLOSED.
    console.error('aiGuard: contador ilegível, recusando', err?.message);
    return refuse(503, 'ai-quota-unavailable');
  }

  if (hasLifetime && usedLifetime + units > capLifetime) {
    return refuse(402, 'sprite-lifetime-cap');
  }
  // Depois do vitalício (que é o irreversível) e ANTES do diário: a forma que
  // já esgotou não pode queimar a cota do dia das formas que ainda podem sair.
  //
  // 409 e não 402 de propósito. O contrato do 402 (custo-geracao-sprite.md §5) é
  // "para para sempre NESTA CONTA". Aqui o que acabou é UMA forma; a conta
  // continua inteira. Reusar o 402 ensinaria o cliente a desligar a árvore toda
  // por causa de um galho — que é exatamente a punição no clímax que este teto
  // existe para evitar.
  const ehBB = hasFormCap && formId === 'bb'; // sem multiplicador de admin
  if (ehBB) {
    let recusa;
    try { recusa = bbRecusa(ent); } catch (err) {
      console.error('aiGuard: contador ilegível, recusando', err?.message);
      return refuse(503, 'ai-quota-unavailable');
    }
    if (recusa) return recusa;
  } else if (hasFormCap && usedForm + units > capForm) {
    return refuse(409, 'sprite-form-cap');
  }
  if (usedAccount + units > perAccount) {
    return refuse(429, 'ai-daily-limit');
  }
  // Sub-teto do admin: mesma família/mensagem do teto global mensal.
  if (adminKey && usedAdminMonth + units > ADMIN_SPRITE_MONTHLY_CAP) {
    return refuse(503, 'ai-monthly-budget-reached');
  }
  if (usedGlobal + units > globalLimit) {
    return refuse(503, usesMonth ? 'ai-monthly-budget-reached' : 'ai-daily-budget-reached');
  }
  if (dayKey && usedDay + units > limits.globalDay) {
    return refuse(503, 'ai-daily-budget-reached');
  }

  try {
    if (hasLifetime || hasFormCap || extraBB) {
      // Os dois contadores vitalícios vivem no MESMO registro e vão numa
      // escrita só: dois `put` aqui abririam uma janela em que a conta debitou
      // e a forma não (ou o contrário). Sob a trava da conta (§381) o registro é
      // RELIDO e os dois tetos reconferidos: entre a primeira leitura e aqui outro
      // escritor (gasto, compra, outra geração) pode ter gravado.
      const recusa = await comTravaDoEnt(env, saveId, async () => {
        const atual = await readEntitlement(env, saveId);
        const vida = hasLifetime ? lifetimeUsed(atual, bucket) : 0;
        const forma = hasFormCap ? formUsed(atual, formId) : 0;
        if (hasLifetime && vida + units > capLifetime) return refuse(402, 'sprite-lifetime-cap');
        const recusaBB = ehBB ? bbRecusa(atual) : extraBB && bbHoje(atual) >= bbTetoDia(atual) ? refuse(429, 'sprite-bb-daily') : null;
        if (recusaBB) return recusaBB;
        if (!ehBB && hasFormCap && forma + units > capForm) return refuse(409, 'sprite-form-cap');
        if (ehBB || extraBB) { atual.bbTries = (Number(atual.bbTries) || 0) + 1; atual.bbDia = { d: day(), n: bbHoje(atual) + 1 }; }
        if (ehBB) { atual.bbEmVoo = Date.now(); atual.bbDesde = Number(atual.bbDesde) || Date.now(); }
        if (hasLifetime) atual.aiLifetime = { ...(atual.aiLifetime || {}), [bucket]: vida + units };
        if (hasFormCap) atual.aiForms = { ...foldLegacyForm(atual.aiForms, formId), [formId]: ehBB ? 1 : forma + units };
        await writeEntitlement(env, saveId, atual);
        return null;
      });
      if (recusa) return recusa;
    }
    await kvOrThrow(env).put(globalKey, String(usedGlobal + units), { expirationTtl: globalTtl });
    await kvOrThrow(env).put(accountKey, String(usedAccount + units), { expirationTtl: TTL_SECONDS });
    if (adminKey) await kvOrThrow(env).put(adminKey, String(usedAdminMonth + units), { expirationTtl: MONTH_TTL_SECONDS });
    if (dayKey) await kvOrThrow(env).put(dayKey, String(usedDay + units), { expirationTtl: TTL_SECONDS });
  } catch (err) {
    // Débito que não gravou é chamada sem teto. Recusa.
    console.error('aiGuard: falha ao debitar cota, recusando', err?.message);
    return refuse(503, 'ai-quota-unavailable');
  }

  // Alerta ao dono (push FCM, 1×/tipo/dia) quando um teto global cruza 80 %.
  if (cruzouLimiar(usedGlobal, usedGlobal + units, globalLimit)) {
    await alertAdmin(env, `${bucket}-${usesMonth ? 'mes' : 'dia'}-80`, `${usedGlobal + units}/${globalLimit}`);
  }
  if (dayKey && cruzouLimiar(usedDay, usedDay + units, limits.globalDay)) {
    await alertAdmin(env, `${bucket}-dia-80`, `${usedDay + units}/${limits.globalDay}`);
  }

  return { ok: true, release: makeRelease(env, { bb: opts?.bb === true, saveId, bucket, units, formId, hasLifetime, hasFormCap, globalKey, globalTtl, accountKey, adminKey, dayKey }) };
}

/**
 * Devolve a unidade RESERVADA quando a geração não aconteceu (achado **X-1** do
 * gate da fatia 2).
 *
 * Por que o débito continua vindo ANTES da chamada: o KV não tem transação, e
 * conferir-agora-debitar-depois abriria a janela em que duas requisições
 * simultâneas passam pelo mesmo teto. A reserva tem de ser escrita para valer
 * como reserva. O que faltava era o outro lado do par — a CONFIRMAÇÃO: sem ela,
 * três 500 transitórios do provedor queimavam 3 das 26 gerações vitalícias e
 * fechavam uma das 11 formas para sempre (`perFormLifetime: 3`), por uma imagem
 * que nunca existiu e sem botão de recuperar.
 *
 * Regras desta devolução, todas deliberadas:
 *
 *  - **Recusa de conteúdo NÃO devolve.** O provedor foi chamado e cobrou; o teto
 *    por forma existe justamente para limitar o loop de recusa. Quem decide é o
 *    chamador — aqui só existe o mecanismo.
 *  - **Idempotente.** Chamar duas vezes devolve uma vez só. Um `release` que
 *    roda em dois caminhos de erro sobrepostos creditaria de graça.
 *  - **Nunca abaixo de zero.** Relê o contador atual em vez de restaurar o valor
 *    lido na reserva: entre a reserva e a devolução, outra requisição pode ter
 *    debitado, e reescrever o valor antigo apagaria o débito dela.
 *  - **Falha em silêncio, com log.** Devolução que não gravou deixa a unidade
 *    queimada — é ruim, mas é o lado seguro: o erro que a causou já está a
 *    caminho do cliente, e estourar aqui trocaria um 500 informativo por um
 *    genérico.
 */
function makeRelease(env, ctx) {
  let devolvida = false;
  // `semProvedor`: nada foi chamado (limite por IP, provedor não configurado), então a tentativa do bb também volta.
  return async function release(motivo, { semProvedor = false } = {}) {
    if (devolvida) return;
    devolvida = true;
    const { bb, saveId, bucket, units, formId, hasLifetime, hasFormCap, globalKey, globalTtl, accountKey, adminKey, dayKey } = ctx;
    // BB com o provedor chamado: os tetos GLOBAIS (dia e mês) ficam debitados, porque agora ele se repete todo dia.
    const globalFica = bb && !semProvedor;
    const menos = (n) => Math.max(0, n - units);
    try {
      if (hasLifetime || hasFormCap) {
        // Mesma escrita única da reserva, pelo mesmo motivo: dois `put` abririam
        // a janela em que a conta devolveu e a forma não.
        await comTravaDoEnt(env, saveId, async () => {
          const ent = await readEntitlement(env, saveId);
          if (hasLifetime) ent.aiLifetime = { ...(ent.aiLifetime || {}), [bucket]: menos(lifetimeUsed(ent, bucket)) };
          if (hasFormCap) ent.aiForms = { ...foldLegacyForm(ent.aiForms, formId), [formId]: menos(formUsed(ent, formId)) };
          if (semProvedor && hasFormCap && formId === 'bb') {
            ent.bbTries = Math.max(0, (Number(ent.bbTries) || 0) - 1);
            if (ent.bbDia) ent.bbDia = { ...ent.bbDia, n: Math.max(0, (Number(ent.bbDia.n) || 0) - 1) };
          }
          await writeEntitlement(env, saveId, ent);
        });
      }
      const [g, a] = [await readCounter(env, globalKey), await readCounter(env, accountKey)];
      if (!globalFica) await kvOrThrow(env).put(globalKey, String(menos(g)), { expirationTtl: globalTtl });
      await kvOrThrow(env).put(accountKey, String(menos(a)), { expirationTtl: TTL_SECONDS });
      if (adminKey && !globalFica) await kvOrThrow(env).put(adminKey, String(menos(await readCounter(env, adminKey))), { expirationTtl: MONTH_TTL_SECONDS });
      if (dayKey && !globalFica) await kvOrThrow(env).put(dayKey, String(menos(await readCounter(env, dayKey))), { expirationTtl: TTL_SECONDS });
      console.warn(`aiGuard: ${units} unidade(s) devolvida(s) em ${bucket}/${formId ?? '-'} — ${motivo}`);
    } catch (err) {
      console.error('aiGuard: falha ao devolver cota reservada', err?.message);
    }
  };
}

/**
 * Fim de um pedido do BB: `entregue` marca `bbDone` (e, com `gerada`, conta a entrega; lança se não gravar); senão devolve só a
 * unidade da FORMA (diário, global, vitalício e tentativas do bb ficam como estão). Entrega para quem já escolheu o genérico
 * devolve `false` sem gravar o cache: `aoEntregar` roda sob a mesma trava da escolha (`escolherBBGenerico`).
 */
export async function fecharBB(env, saveId, entregue, gerada = false, /** @type {null | (() => Promise<void>)} */ aoEntregar = null) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (entregue && ent.bbGenerico) {
      delete ent.bbEmVoo;
      await writeEntitlement(env, saveId, ent);
      return false;
    }
    if (aoEntregar) await aoEntregar();
    if (entregue && !gerada && ent.bbDone && !ent.bbEmVoo) return true;
    if (gerada) ent.bbEntregas = bbEntregas(ent) + 1;
    delete ent.bbEmVoo;
    if (entregue) ent.bbDone = true;
    else ent.aiForms = { ...(ent.aiForms || {}), bb: 0 };
    await writeEntitlement(env, saveId, ent);
    return true;
  });
}

/**
 * Rajada por conta (`perMinute`, isolate + binding nativo — amortecedor, o diário é o
 * teto). Chamado pela ROTA antes de `guardAiRequest` (chat, transcrição), para o
 * portão continuar testável em laço sem relógio.
 * @returns {Promise<null | { ok: false, status: number, reason: string, message?: object }>}
 */
export async function perMinuteGate(bucket, saveId, env) {
  const lim = AI_LIMITS[bucket]?.perMinute;
  if (!lim || !saveId) return null;
  const t = await takeTokenShared(env, `ai-min-${bucket}`, saveId, { limit: lim, windowMs: 60_000 });
  return t.ok ? null : refuse(429, 'ai-rate-limit');
}
