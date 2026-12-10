// ---------------------------------------------------------------------------
// MOTOR DOS 170 USUÁRIOS SIMULADOS (BACKLOG-BETA3 M11) — densidade populacional, sem custo de API.
//
// REGRAS DO DONO (não reverter):
//   • parecem jogadores reais para quem joga. A flag `simulated: true` existe SÓ no servidor — no perfil KV
//     (`profile:<id>`) e no `metadata` do ranking (`sim`). `stripSimulated` tira o campo de TODA resposta de rota
//     (`community.js` e `rankings.js` passam por ela): o cliente nunca o recebe;
//   • NUNCA levam prêmio: `payablePlacements` (`_rankings.js`) pula `sim`/`simulated` e também o id `sim_NNNN`, e o
//     fechamento do Endless Rift (`_riftPayout.js`) usa a mesma régua; `closeSeason` não dá troféu a eles; presente
//     para um simulado é aceito SEM efeito (nada é gravado nem debitado — ver `community.js`, action `gift`).
//
// ATIVAÇÃO — `SIMULADOS_ON=1` (var do Worker, ligada pelo DONO; sem ela o motor é no-op e nenhuma rota muda). Não há
// cron: a execução é PREGUIÇOSA. As rotas de ranking/diretório/torneio/arena chamam `ensureSimuladosDia(env)`:
//   1. trava `sim:dia:<YYYY-MM-DD>` (UTC) — `{ state, next }`. Ausente = grava `running/0` e começa;
//   2. a cada chamada processa UM LOTE pequeno (`CHUNK` simulados E estimativa <`OPS_BUDGET` operações de KV, p/ caber
//      nos 50 subrequests por request) e avança `next` SÓ pelo que deu certo (falha não marca lote como feito);
//      trava com token aleatório (grava, relê, só segue se ainda é o dele); último lote grava `done`;
//      as rotas chamam via `agendarSimuladosDia` = `context.waitUntil`, nunca no caminho síncrono;
//   3. cada passo é IDEMPOTENTE (perfil só regrava se mudou; ranking só guarda o MELHOR score; reserva de apelido
//      repete sem efeito) — duas chamadas concorrentes no mesmo lote só duplicam trabalho, nunca dado;
//   4. NUNCA lança: falha do motor vira `{ status: 'skipped' }` e a rota segue.
//
// DETERMINISMO — PRNG semeado com hash(id do simulado + dia): o mesmo dia produz sempre o mesmo resultado.
// O estado do simulado (level, estágio, Vínculo, scores) é função PURA de (perfil, dia).
//
// EVOLUÇÃO (dono, 05/11/2026): a régua é o gauge real (`FORM_REQUIREMENTS`, travado em teste), no caminho da permanência
// para o Ultra, com pontos/dia = % da faixa × teto do estágio. Faixa FIXA no perfil: A 100%, B 70%, C 33%. Até o Ultra: 74/107/225 dias.
// O simulado nunca cai de estágio (decisão do dono), e a ordem do dia começa num ponto derivado da data (sem isso,
// em dia de pouco tráfego, o fim da lista nunca rodaria).
//
// PLACARES (dono, 05/11/2026): por jogo, só uma parte fixa dos simulados pontua (`PLACAR_SIMS_MAX`), deixando espaço a
// jogadores reais. O Torneio (`rank:`) continua com todos, para manter o top 50 populado.
//
// O QUE O MOTOR ESCREVE (todo o resto do jogo lê pelos caminhos normais — não há `if (simulado)` espalhado):
//   • `<id>` (o SAVE: só o que o duelo/Vínculo derivam — `evolutionStage`, `perfectDays`, `totalXP`, pontos), com
//     `metadata.f` = 1ª gravação (o teto S1 do duelo: 1 level por dia de "conta");
//   • `profile:<id>` público (pvpEnabled, publicHidden=false → entra no diretório/oponentes) + `pid:<pid>`;
//   • `nick:*` / `nickof:<id>` (apelido único, mesma régua do jogador);
//   • `rank:<season>:<id>` (placar do Torneio) quando ausente;
//   • scores de `_rankings.js` (`submitScore`), semanais e mensais por jogo.
// ---------------------------------------------------------------------------

import { foeFamilyOf } from './_foeFamilies.js';
import { indexarPontos } from './_rankIndex.js';
import { rankVale, carimbarRank } from './_resetGeral.js';
import { kv, kvOrThrow } from './_kv.js';
import { flagOn } from './_killSwitch.js';
import { getProfile, putProfile, indexPublicId, claimNick } from './_profile.js';
import { xpForLevel } from './_bond.js';
import { fichaStageOf } from './_duel.js';
import { artLineOrNull, spriteUrlOrNull } from './_artLine.js';
import { RANKED_GAMES, TIER_CUTS, MAX_SCORE_BY_GAME, submitScore } from './_rankings.js';
import { SIMULADOS, SIM_EPOCH, SIM_ANCORA_DIA } from './_simulados.data.js';
import { enfileirarForma, passoFormas } from './_simFormas.js';
import { temNomeProibido } from './_nomeProibido.js';

const DAY_MS = 86_400_000;
/**
 * Teto de simulados por invocação E orçamento de operações de KV por invocação. Pages Functions (plano free) aceita
 * 50 subrequests por request, e o POST de score ainda gasta as dele: o lote para ao estimar passar de `OPS_BUDGET`
 * (<40, com folga), mas sempre faz ao menos um simulado (senão o dia nunca andaria).
 */
export const CHUNK = 3;
export const OPS_BUDGET = 34;
/** Estimativa conservadora de operações de KV de um simulado no dia (perfil, nick, rank, + 5 por score gravado). */
export function custoEstimado(p, day) {
  let n = 12;
  for (const { game } of scoresDoDia(p, day)) n += 5 * (game === 'endless-rift' ? 1 : 2);
  return n;
}
/** Quantas vezes um simulado pode falhar antes de ser pulado (não trava o dia inteiro por um perfil ruim). */
const MAX_FALHAS = 3;
/** Lease da trava: depois disso outro worker assume (o dono morreu). */
const LEASE_MS = 30_000;
const LOCK_TTL = { expirationTtl: 86400 * 3 };
const PROFILE_REFRESH_MS = 30 * DAY_MS;

export const SIM_ID_RE = /^sim_\d{4}$/;
export const isSimuladoId = (id) => typeof id === 'string' && SIM_ID_RE.test(id);

export const lockKeyDia = (day) => `sim:dia:${day}`;
export const spriteKeyOf = (id) => `sim:sprite:${id}`;

// ── PRNG determinístico ──────────────────────────────────────────────────────
function hash32(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
/** mulberry32 semeado por hash(chave). */
export function prngOf(key) {
  let a = hash32(key);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Tempo ────────────────────────────────────────────────────────────────────
export const dayKeyOf = (now = new Date()) => new Date(now).toISOString().slice(0, 10);
const dayStart = (day) => Date.parse(`${day}T00:00:00Z`);
/** Dias desde o dia-zero (nunca negativo). */
export const dayIndexOf = (day) => Math.max(0, Math.floor((dayStart(day) - dayStart(SIM_EPOCH)) / DAY_MS));

// ── Estado do simulado no dia (função pura) ──────────────────────────────────
const STAGE_FIRST_LEVEL = { rookie: 1, champion: 7, ultimate: 14, mega: 22, ultra: 31 };
const PATH_SUFFIX = { poder: 'power', harmonia: 'harmony', benevolencia: 'benevolence' };
const MAX_LEVEL = 40;
const FREQ_P = { casual: 0.3, regular: 0.6, assiduo: 0.9 };

export function stageForLevel(level) {
  if (level <= 6) return 'rookie';
  if (level <= 13) return 'champion';
  if (level <= 21) return 'ultimate';
  if (level <= 30) return 'mega';
  return 'ultra';
}

/** Fração de tarefas por faixa fixa do perfil. */
export const FAIXA_P = Object.freeze({ A: 1, B: 0.7, C: 0.33 });
const ESTAGIOS = ['rookie', 'champion', 'ultimate', 'mega', 'ultra'];
/** Espelho de `FORM_REQUIREMENTS` (`src/types/progression.ts`; o servidor não importa de `src/`): meta diária e gauge. Mega = caminho da permanência. */
export const GAUGE_SIM = Object.freeze({
  rookie: { teto: 4, meta: 55 }, champion: { teto: 5, meta: 135 }, ultimate: { teto: 5, meta: 200 }, mega: { teto: 6, meta: 270 },
});

/** Level e estágio pela faixa: parte da âncora e avança, sem nunca regredir. Função pura. */
export function progressoDoDia(p, day) {
  const taxa = FAIXA_P[p.faixa];
  let dias = Math.max(0, Math.floor((dayStart(day) - dayStart(SIM_ANCORA_DIA)) / DAY_MS));
  let i = ESTAGIOS.indexOf(p.ancora.estagio);
  let pontos = p.ancora.pontos;
  while (i < 4) {
    const { teto, meta } = GAUGE_SIM[ESTAGIOS[i]];
    const faltam = Math.ceil(Math.max(0, meta - pontos) / (taxa * teto));
    if (dias < faltam) {
      const estagio = ESTAGIOS[i];
      const atual = Math.min(meta, pontos + dias * taxa * teto);
      const span = STAGE_FIRST_LEVEL[ESTAGIOS[i + 1]] - STAGE_FIRST_LEVEL[estagio];
      return { level: Math.min(STAGE_FIRST_LEVEL[estagio] + span - 1, STAGE_FIRST_LEVEL[estagio] + Math.floor((atual / meta) * span)), stage: estagio };
    }
    dias -= faltam; pontos = 0; i++;
  }
  return { level: Math.min(MAX_LEVEL, STAGE_FIRST_LEVEL.ultra + Math.floor(pontos + dias * taxa)), stage: 'ultra' };
}

/** Teto de SUBIDA dos simulados. 'ultra' = sem teto: seguem a curva por faixa (REGISTRO §282, revoga o teto Champion do §235, a pedido do dono: oponentes com estágio variado). O sprite é reaproveitado (`sim:sprite:<id>`); a geração de forma nova só roda com `SIMULADOS_FORMAS_ON`. Rollback: voltar a 'champion'. */
export const SIM_FORMA_MAX = 'ultra';

/** Level, estágio e Vínculo do simulado no dia. */
export function estadoDoDia(p, day) {
  const curva = progressoDoDia(p, day);
  const teto = Math.max(ESTAGIOS.indexOf(SIM_FORMA_MAX), ESTAGIOS.indexOf(p.ancora.estagio));
  const acima = ESTAGIOS.indexOf(curva.stage) > teto;
  const stage = acima ? ESTAGIOS[teto] : curva.stage;
  const level = acima ? STAGE_FIRST_LEVEL[ESTAGIOS[teto + 1]] - 1 : curva.level;
  const bond = Math.max(5, p.bond0 + Math.floor((level - 1) * 0.8));
  const evolutionStage = stage === 'rookie' || stage === 'ultra' ? stage : `${stage}-${PATH_SUFFIX[p.line]}`;
  return { level, stage, bond, evolutionStage };
}

/**
 * A ESCOLA do golpe do simulado (só a FORMA visual: corpo a corpo x à distância). Antes ele não tinha escola e o cliente caía na tabela do
 * elemento (~85% à distância). Agora é um sorteio fixo por id: metade corpo a corpo (`combate_fisico`), metade à distância; com o acabamento
 * corte/splash do elemento no cliente, as 4 combinações ficam perto de 25% cada. SÓ visual (a família do especial vem de `foeFamilyOf`).
 */
export function escolaDoSimulado(id) {
  return ['combate_fisico', 'combate_fisico', 'combate_fisico', 'longo_alcance', 'conjuracao', 'benca'][hash32(`forma|${id}`) % 6];
}

/** % dos simulados cujo golpe à distância é MAGIA (ranged + splash); o resto é Ranged Slash (corte). Dono, 11/11/2026. Só visual. Espelho: `RANGED_MAGIA_PCT` (`golpeImpacto.ts`). */
export const SIM_MAGIA_PCT = 80;
/** Este simulado conjura Magic (true) ou dispara Ranged Slash (false) quando o golpe dele é à distância. Sorteio fixo por id. */
export function simulaMagia(id) {
  return hash32(`magia|${id}`) % 100 < SIM_MAGIA_PCT;
}

/** O save mínimo que o duelo e o Vínculo derivam (`_soulXP.js`: level = f(evolutionStage, perfectDays)). */
export function saveDoSimulado(p, day) {
  const e = estadoDoDia(p, day);
  const perfectDays = Math.max(0, e.level - STAGE_FIRST_LEVEL[e.stage]);
  const peso = (alvo) => (p.line === alvo ? 40 + e.level * 6 : 10 + e.level * 2);
  return {
    evolutionStage: e.evolutionStage,
    perfectDays,
    totalXP: xpForLevel(e.bond),
    powerPoints: peso('poder'),
    harmonyPoints: peso('harmonia'),
    benevolencePoints: peso('benevolencia'),
    demoCharacterId: artLineOrNull(p.artLine) ?? undefined,
    // REGISTRO 182: o golpe BÁSICO do duelo usa o elemento do simulado (`elementoDoBasico` lê `elementoDominante.id` da ficha do estágio). Só isso: sem escola/especial, a luta não muda.
    // O ELEMENTO DO SPRITE (= o do prompt com que a arte foi gerada): `petElementDeSave` lê daqui; vale para o básico E o especial.
    simMagia: simulaMagia(p.id),
    soulmonMeta: { dominantElement: p.element },
    soulmonSkills: { [fichaStageOf(e.evolutionStage)]: {
      elementoDominante: { id: p.element },
      basica: { escolaId: escolaDoSimulado(p.id), elementoId: p.element },
      especial: { escolaId: escolaDoSimulado(p.id), elementoId: p.element, familia: foeFamilyOf(e.stage, `sim|${p.id}|${e.stage}`) },
    } },
  };
}

/** Por jogo, quantos simulados pontuam: sobra lugar a jogadores reais no top 50 (`TOP_MAX`). */
export const PLACAR_SIMS_MAX = 15;
const eleitos = new Map();
/** Os simulados que pontuam neste jogo: sorteio fixo por hash(jogo + id), independente da skill, para não ocupar só o topo. */
export function eleitosDoJogo(game) {
  if (!eleitos.has(game)) {
    const ordem = SIMULADOS.filter((s) => s.prefs[game]).map((s) => ({ h: hash32(`placar|${game}|${s.id}`), id: s.id })).sort((a, b) => a.h - b.h);
    eleitos.set(game, new Set(ordem.slice(0, PLACAR_SIMS_MAX).map((x) => x.id)));
  }
  return eleitos.get(game);
}

/** Hoje o simulado joga? (frequência) */
export function jogaHoje(p, day) {
  return prngOf(`${p.id}|${day}|joga`)() < FREQ_P[p.frequency];
}

/**
 * Scores do dia: `[{ game, score }]` — só dos jogos que ele joga e se jogou hoje. Função pura de (perfil, dia).
 * Escala pelo corte mais alto de `TIER_CUTS` (`ceil`): habilidade e competitividade do jogo puxam para o topo,
 * o ruído do dia a dia (0,75–1,10) mantém o placar vivo. O Endless Rift (camada) fica em ~45% do teto da descida.
 * Elemental Fusion: o placar gravado é o BRUTO; a exibição passa por `escalaFake` (`RANK_FAKE_TETO`, REGISTRO §473 adendo).
 */
export function scoresDoDia(p, day) {
  if (!jogaHoje(p, day)) return [];
  const out = [];
  for (const [game, compRaw] of Object.entries(p.prefs)) {
    const comp = compRaw ?? 0;
    if (!RANKED_GAMES.includes(game) || !eleitosDoJogo(game).has(p.id)) continue;
    const rng = prngOf(`${p.id}|${day}|${game}`);
    if (rng() > 0.35 + comp * 0.6) continue; // nem todo dia ele joga todo jogo que gosta
    const cuts = TIER_CUTS[game];
    const topo = cuts[cuts.length - 1] * (game === 'endless-rift' ? 0.45 : 1);
    const forca = Math.min(1, p.skill * 0.6 + comp * 0.4);
    let score = Math.round(topo * (0.04 + 0.96 * Math.pow(forca, 1.3) * (0.75 + 0.35 * rng())));
    const teto = MAX_SCORE_BY_GAME[game];
    if (teto !== undefined) score = Math.min(score, teto);
    if (score >= 1) out.push({ game, score });
  }
  return out;
}

// ── Escrita (idempotente) ────────────────────────────────────────────────────
const pidDeterministico = (id) => {
  const h = (s) => hash32(s).toString(16).padStart(8, '0');
  return `${h(`sim-pid-a|${id}`)}${h(`sim-pid-b|${id}`)}${h(`sim-pid-c|${id}`)}`; // 24 hex, sem relação com o saveId
};

async function reservarApelido(env, p) {
  const candidatos = [p.nick, ...[2, 3, 4, 5, 6, 7, 8, 9].map(n => `${p.nick}${n}`), `${p.nick}_${p.id.slice(-4)}`];
  for (const nome of candidatos) {
    if (await claimNick(env, p.id, nome)) return nome;
  }
  return null;
}

/**
 * O sprite VIVO de um simulado: lê `sim:sprite:<id>` direto do KV, sem esperar o motor reescrever o perfil.
 * Por quê (27/10/2026): o perfil só ganha `spriteUrl` quando `upsertSimulado` roda (trava diária `sim:dia:*`), então
 * sprite publicado no meio do dia ficava invisível até o dia seguinte e o Torneio mostrava `artLine`/roster. As rotas
 * de oponente/partida usam isto para que preview e duelo leiam a MESMA fonte. Só vale para `sim_NNNN`; devolve `null`
 * (nunca lança) para qualquer outro id ou chave ausente/inválida — aí vale o `spriteUrl` do perfil, como antes.
 */
export async function spriteVivoDoSimulado(env, saveId) {
  if (typeof saveId !== 'string' || !/^sim_\d{4}$/.test(saveId)) return null;
  try {
    return spriteUrlOrNull(await kvOrThrow(env).get(spriteKeyOf(saveId)));
  } catch {
    return null;
  }
}

/** Um jogador viu este simulado: pede a arte da forma atual se faltar. No-op com `SIMULADOS_FORMAS_ON` desligada; nunca lança. */
export async function formaVista(env, saveId, now = new Date()) {
  if (!isSimuladoId(saveId)) return;
  const p = SIMULADOS.find((s) => s.id === saveId);
  if (p) await enfileirarForma(env, p.id, estadoDoDia(p, dayKeyOf(now)).evolutionStage, now);
}

/**
 * O nome do Soulmon de um simulado vem do dado ESTÁTICO (`SIMULADOS`), não do perfil em KV: renomear no
 * `_simulados.data.js` vale na hora para quem já tem perfil em produção, sem migração em lote (mesmo espírito de
 * `spriteVivoDoSimulado`). Só atua em perfil `simulated === true` de id conhecido; qualquer outro devolve `p.petName`.
 */
const PET_POR_ID = new Map(SIMULADOS.map((s) => [s.id, s.petName]));
export function petNameDoSimulado(p) {
  if (p && p.simulated === true && typeof p.id === 'string' && PET_POR_ID.has(p.id)) return PET_POR_ID.get(p.id);
  return p?.petName;
}

/** Cria/atualiza save + perfil + índices do simulado. Só grava o que mudou (poupa subrequests). */
export async function upsertSimulado(env, p, day, now = new Date()) {
  const store = kvOrThrow(env);
  const prev = await getProfile(env, p.id).catch(() => null);
  const spriteRaw = await store.get(spriteKeyOf(p.id)).catch(() => null);
  const spriteUrl = spriteUrlOrNull(spriteRaw);
  const e = estadoDoDia(p, day);
  // element/artLine entram na assinatura: revisar o elemento no dado (09/11/2026, docs/reviews/2026-11-09-simulados-elemento.md) reescreve save+perfil no próximo tique, sem migração em lote e sem mexer em id/apelido/pontos.
  const sig = `${e.level}|${e.bond}|${spriteUrl ?? ''}|${p.element}|${p.artLine}|${p.petName}`;
  const criadoEm = dayStart(SIM_EPOCH) - p.daysPlaying * DAY_MS;
  // `createdAt` do simulado segue o dado (`daysPlaying`): perfil gravado com conta mais velha que o dado diz é corrigido uma vez.
  const idadeCoerente = prev?.simulated !== true || prev.createdAt === criadoEm;
  // Apelido vetado já gravado em produção: não é preservado; `claimNick` solta a reserva antiga ao reservar a nova.
  const manterNome = prev?.simulated === true && !!prev.name && !temNomeProibido(prev.name);
  if (idadeCoerente && manterNome && prev.simSig === sig && now.getTime() - Number(prev.simAt || 0) < PROFILE_REFRESH_MS) {
    return { wrote: false, name: prev.name };
  }
  const name = manterNome ? prev.name : (await reservarApelido(env, p)) ?? p.nick;
  const pid = prev?.pid || pidDeterministico(p.id);
  const lifetimeBase = Math.round(p.skill * p.skill * 1300 + e.level * 6);
  const peso = (alvo) => (p.line === alvo ? 40 + e.level * 6 : 10 + e.level * 2);
  // ids reais com linha de arte (`champion-harmony`), não o estágio cru; ultra não tem ramo.
  const unlocked = ['rookie', 'champion', 'ultimate', 'mega', 'ultra']
    .filter((s) => STAGE_FIRST_LEVEL[s] <= e.level)
    .map((s) => (s === 'rookie' || s === 'ultra' ? s : `${s}-${PATH_SUFFIX[p.line]}`));
  const perfil = {
    ...(prev || {}),
    id: p.id,
    pid,
    name,
    petName: p.petName,
    stage: e.evolutionStage,
    avatarId: null,
    frameId: null,
    artLine: artLineOrNull(p.artLine),
    element: p.element,
    ...(spriteUrl ? { spriteUrl } : {}),
    unlockedStages: unlocked,
    pvpEnabled: true,
    publicHidden: false,
    attrs: { power: peso('poder'), harmony: peso('harmonia'), benevolence: peso('benevolencia') },
    tasksDone: Math.round(e.level * 9 + p.daysPlaying * 0.4),
    friends: prev?.friends || [],
    createdAt: prev?.simulated === true ? criadoEm : prev?.createdAt || criadoEm,
    updatedAt: now.getTime(),
    // O duelo só soma (`settleMatch`): nunca recuar o que o Torneio já creditou.
    lifetimePoints: Math.max(Number(prev?.lifetimePoints) || 0, lifetimeBase),
    simulated: true, // SÓ servidor — `stripSimulated` garante que nunca sai
    simSig: sig,
    simAt: now.getTime(),
  };
  await store.put(p.id, JSON.stringify(saveDoSimulado(p, day)), { expirationTtl: 86400 * 400, metadata: { f: criadoEm } });
  await putProfile(env, p.id, perfil);
  await indexPublicId(env, p.id, pid);
  return { wrote: true, name };
}

/** Pontos-base do simulado na season: pelo PODER (level), não pela habilidade escondida (dono, 11/11/2026: quem está no topo do
 *  ranking tem que ser o mais forte — o rank ordenava por `skill`, e o level vem de outra curva, então o topo lutava como fraco).
 *  Cada level vale 10 e o desempate (0–4) nunca cruza dois levels: a ordem do rank = a ordem de poder. */
export function pontosBaseDaSeason(p, level, season) {
  const rng = prngOf(`${p.id}|${season}|rank`);
  return Math.round(level * 10 + rng() * 4);
}
/** A fórmula antiga (por `skill`), só para migrar linhas já gravadas sem perder o que as partidas reais somaram/tiraram. */
const pontosBaseAntigos = (p, season) => Math.round(p.skill * 380 + prngOf(`${p.id}|${season}|rank`)() * 60);

/** Placar do Torneio da season corrente. Linha ausente = nasce por poder. Linha sem `simV: 2` (gravada pela fórmula por skill) é
 *  MIGRADA uma vez: troca a base antiga pela nova e mantém a diferença (`points − base antiga`) que os duelos reais deixaram. */
async function garantirRankDaSeason(env, p, now, level) {
  const store = kvOrThrow(env);
  const season = new Date(now).toISOString().slice(0, 7);
  const key = `rank:${season}:${p.id}`;
  const nova = pontosBaseDaSeason(p, level, season);
  const atual = await store.get(key);
  let velha = null;
  try { velha = atual ? JSON.parse(atual) : null; } catch { /* tratada abaixo */ }
  if (atual && !(velha && !rankVale(season, velha, now))) {
    let rec = null;
    try { rec = JSON.parse(atual); } catch { /* linha ilegível: deixa como está */ }
    if (!rec || typeof rec !== 'object' || rec.simV === 2) return;
    const points = Math.max(0, nova + (Number(rec.points) || 0) - pontosBaseAntigos(p, season));
    await store.put(key, JSON.stringify({ ...rec, points, simV: 2 }), { expirationTtl: 86400 * 120, metadata: { pts: points } });
    await indexarPontos(env, season, p.id, points);
    return;
  }
  const rng = prngOf(`${p.id}|${season}|rank`);
  rng(); // o 1º sorteio é o desempate dos pontos (mesma ordem de consumo de antes: jogos/vitórias seguem iguais)
  const points = nova;
  const jogos = 3 + Math.floor(p.skill * 14 + rng() * 6);
  const wins = Math.round(jogos * (0.3 + p.skill * 0.5));
  await store.put(key, JSON.stringify(carimbarRank(season, { points, wins, losses: Math.max(0, jogos - wins), day: SIM_EPOCH, matchesToday: 0, simV: 2 }, now)), { expirationTtl: 86400 * 120, metadata: { pts: points } });
  await indexarPontos(env, season, p.id, points); // índice ordenado da season (REGISTRO §23)
}

/** Escreve os scores do dia do simulado nos rankings (`submitScore`: só o MELHOR vale no período). */
async function escreverScores(env, p, day, now) {
  const quando = new Date(dayStart(day) + 12 * 3600_000);
  void now;
  let n = 0;
  for (const { game, score } of scoresDoDia(p, day)) {
    const periodos = game === 'endless-rift' ? ['monthly'] : ['weekly', 'monthly'];
    for (const period of periodos) {
      await submitScore(env, { game, period, saveId: p.id, score, now: quando });
      n++;
    }
  }
  return n;
}

async function processarSimulado(env, p, day, now) {
  await upsertSimulado(env, p, day, now);
  await garantirRankDaSeason(env, p, now, estadoDoDia(p, day).level);
  await escreverScores(env, p, day, now);
}

const randomToken = () => {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
};

/**
 * Agenda `ensureSimuladosDia` FORA do caminho síncrono da resposta (`context.waitUntil` das Pages Functions).
 * Sem `waitUntil` (testes, dev) cai no `await` para o comportamento continuar determinístico. Nunca lança.
 */
export async function agendarSimuladosDia(context, now) {
  let origin = '';
  try { origin = new URL(context?.request?.url).origin; } catch { /* sem request (testes): segue sem referência de imagem */ }
  const p = ensureSimuladosDia(context?.env, now).then((r) => passoFormas(context?.env, { now, origin }).then(() => r));
  if (typeof context?.waitUntil === 'function') { context.waitUntil(p); return; }
  await p;
}

// ── Orquestração preguiçosa ──────────────────────────────────────────────────
/** Onde a lista começa neste dia. Sem rotação, dia de pouco tráfego nunca alcançaria os últimos perfis. */
export const inicioDoDia = (day) => hash32(`inicio|${day}`) % SIMULADOS.length;

/** WeakMap por store: o cache em memória não vaza entre ambientes (testes) nem entre namespaces. */
const concluidos = new WeakMap();

/**
 * Garante o dia dos simulados (ver cabeçalho). Seguro de chamar em TODA requisição: depois do dia concluído custa 0
 * operações (cache em memória) e, num worker novo, 1 `get`. Nunca lança.
 * @returns {Promise<{ status: 'off'|'already'|'progress'|'done'|'skipped', day?: string, next?: number }>}
 */
export async function ensureSimuladosDia(env, now = new Date()) {
  try {
    if (!flagOn(env?.SIMULADOS_ON) || !kv(env)) return { status: 'off' };
    const store = kvOrThrow(env);
    const day = dayKeyOf(now);
    let set = concluidos.get(store);
    if (!set) { set = new Set(); concluidos.set(store, set); }
    if (set.has(day)) return { status: 'already', day };

    const lerLock = async () => { try { return JSON.parse((await store.get(lockKeyDia(day))) || 'null'); } catch { return null; } };
    const lock = await lerLock();
    if (lock?.state === 'done') { set.add(day); return { status: 'already', day }; }
    // Trava com token: grava o MEU token, relê, e só prossegue se ainda é o meu (CAS best-effort — o KV é
    // eventualmente consistente, então a idempotência dos passos continua sendo a garantia de verdade).
    if (lock?.owner && Number(lock.leaseUntil) > now.getTime()) return { status: 'progress', day, next: Number(lock.next) || 0 };
    const tok = randomToken();
    const base = lock || { state: 'running', next: 0, fails: 0 };
    await store.put(lockKeyDia(day), JSON.stringify({ ...base, state: 'running', owner: tok, leaseUntil: now.getTime() + LEASE_MS, at: now.getTime() }), LOCK_TTL);
    const relido = await lerLock();
    if (relido?.owner !== tok) return { status: 'progress', day, next: Number(relido?.next) || 0 };

    let next = Math.max(0, Math.floor(Number(relido.next) || 0));
    let fails = Math.max(0, Math.floor(Number(relido.fails) || 0));
    let ops = 0;
    let feitos = 0;
    while (next < SIMULADOS.length && feitos < CHUNK) {
      const p = SIMULADOS[(inicioDoDia(day) + next) % SIMULADOS.length];
      const custo = custoEstimado(p, day);
      if (feitos > 0 && ops + custo > OPS_BUDGET) break;
      try {
        await processarSimulado(env, p, day, now);
      } catch {
        // Falha NÃO avança: o lote para aqui e o mesmo simulado é tentado de novo na próxima invocação;
        // só depois de MAX_FALHAS tentativas ele é pulado (para não travar o dia).
        fails += 1;
        if (fails >= MAX_FALHAS) { next += 1; fails = 0; }
        break;
      }
      ops += custo; feitos += 1; next += 1; fails = 0;
    }
    const acabou = next >= SIMULADOS.length;
    // Só solta a trava se ainda for minha (outro worker pode ter assumido depois do lease).
    const atual = await lerLock();
    if (atual?.owner === tok || !atual) {
      await store.put(lockKeyDia(day), JSON.stringify({ state: acabou ? 'done' : 'running', next, fails, owner: null, leaseUntil: 0, at: now.getTime() }), LOCK_TTL);
    }
    if (acabou) { set.add(day); return { status: 'done', day, next }; }
    return { status: 'progress', day, next };
  } catch {
    return { status: 'skipped' };
  }
}

// ── O cliente NUNCA vê `simulated` ───────────────────────────────────────────
const CAMPOS_INTERNOS = new Set(['simulated', 'sim', 'simSig', 'simAt']);

/** Remove os campos internos dos simulados de qualquer resposta (recursivo; devolve o MESMO objeto se não houver nada). */
export function stripSimulated(value, depth = 0) {
  if (depth > 8 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    let mudou = false;
    const out = value.map((v) => { const n = stripSimulated(v, depth + 1); if (n !== v) mudou = true; return n; });
    return mudou ? out : value;
  }
  let mudou = false;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (CAMPOS_INTERNOS.has(k)) { mudou = true; continue; }
    const n = stripSimulated(v, depth + 1);
    if (n !== v) mudou = true;
    out[k] = n;
  }
  return mudou ? out : value;
}
