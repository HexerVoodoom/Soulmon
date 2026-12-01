/**
 * RESET GERAL de 01/12/2026 (dono, 30/11/2026). Regra ÚNICA, usada pelo servidor (`save.js`) e pelo load do app.
 *
 * Quem: todo save anterior a 01/12 00:00 BRT, uma vez só (flag `grants[RESET_GERAL_ID]`, que o app antigo preserva).
 * Zera: estágio (volta ao BB, o "ovo"), gauge, Mega guardada, Vínculo (`totalXP`), talentos e o que é do estágio.
 * Fica: formas desbloqueadas, artes, hábitos, Bits, itens, essências, compras e recompensas de Vínculo já pagas.
 * `conquistaBase` fotografa os contadores para as conquistas em 3 níveis (PR seguinte) contarem a partir daqui.
 * Antes de 01/12 00:00 BRT não faz nada: o deploy pode sair antes.
 * @module
 */
export const RESET_GERAL_ID = 'reset_geral_2026_12';
export const RESET_GERAL_CORTE_MS = Date.parse('2026-12-01T00:00:00-03:00');

// Desligado dentro do vitest (as fixtures são saves antigos e o relógio já passa do corte); o teste do reset liga.
let ligado = !globalThis.process?.env?.VITEST;
/** Só para testes. */
export function setResetGeral(on) { ligado = on === true; }

const ehObjeto = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const lista = (v) => (Array.isArray(v) ? v : []);

/** Save que já foi jogado (onboarding feito ou progresso). Conta vazia não se reseta. */
function jaJogou(s) {
  return !!s.soulmonMeta || !!s.demoCharacterId || lista(s.soulmonStages).length > 0
    || lista(s.activities).length > 0 || lista(s.completedTasks).length > 0 || Number(s.totalXP) > 0;
}

/** A season do Torneio que abriu 3 h antes do reset: as linhas jogadas com a força antiga não contam (dono: ranking fechado até o reset). */
const SEASON_DO_RESET = '2026-12';
const valeODepois = (season, agora) => ligado && season === SEASON_DO_RESET && agora >= RESET_GERAL_CORTE_MS;

/** A linha `rank:` conta? Depois do corte, na season do reset, só a gravada já depois dele (`rg: 1`). */
export function rankVale(season, rec, agora = Date.now()) {
  return !valeODepois(season, agora) || rec?.rg === 1;
}

/** Marca a linha gravada depois do corte. */
export function carimbarRank(season, rec, agora = Date.now()) {
  return valeODepois(season, agora) ? { ...rec, rg: 1 } : rec;
}

/**
 * `grants` de um Soulmon que NASCE depois do corte: já marcado. Sem isto o `bornAt` (só o dia, no fuso do jogador) poderia
 * cair antes do corte e a conta nova seria resetada no load seguinte.
 */
export function grantsDeQuemNasce(grants, agora = Date.now()) {
  return agora >= RESET_GERAL_CORTE_MS ? { ...(ehObjeto(grants) ? grants : {}), [RESET_GERAL_ID]: true } : grants;
}

/**
 * Endless Rift (dono, 30/11/2026): o ranking e o lastro de camadas de dezembro recomeçam numa chave nova (`2026-12r`).
 * O que foi gravado antes fica intocado na chave antiga; novembro (e o prêmio pendente dele) não muda.
 */
export function periodoDoRift(pk, agora = Date.now()) {
  return valeODepois(pk, agora) ? `${pk}r` : pk;
}

/** Ranqueada do Torneio fechada (dono, 30/11/2026): volta em 02/12 00:01 BRT e a season de dezembro segue até o fim do mês. */
export const RANKED_REABRE_MS = Date.parse('2026-12-02T00:01:00-03:00');
let travaRanked = !globalThis.process?.env?.VITEST;
/** Só para testes. */
export function setTravaRanked(on) { travaRanked = on === true; }
export function rankedFechado(agora = Date.now()) {
  return travaRanked && agora < RANKED_REABRE_MS;
}

export function temResetGeral(s) {
  return s?.grants?.[RESET_GERAL_ID] === true;
}

/** O reset deve agir sobre este save agora? `nasceuEm` em ms; ausente/lixo = save antigo. */
export function precisaDoResetGeral(s, nasceuEm, agora = Date.now()) {
  if (!ligado || agora < RESET_GERAL_CORTE_MS || !ehObjeto(s) || temResetGeral(s) || !jaJogou(s)) return false;
  if (s.demoLocal === true) return false; // vitrine sem conta: não há vantagem a nivelar nem cópia para desfazer
  return !(Number.isFinite(nasceuEm) && nasceuEm >= RESET_GERAL_CORTE_MS);
}

function fotoDosContadores(s) {
  const habitos = {};
  for (const [id, r] of Object.entries(ehObjeto(s.habitRhythms) ? s.habitRhythms : {})) habitos[id] = Number(r?.totalDone) || 0;
  return {
    diasCompletos: Number(s.totalPerfectDays) || 0,
    fendas: Number(s.dungeonRunsCompleted) || 0,
    formas: lista(s.unlockedEvolutions),
    campeoes: lista(s.trophies).filter((t) => t?.place === 1).length,
    habitos,
  };
}

/** Devolve o MESMO objeto quando não há o que fazer; senão uma cópia resetada e marcada. Idempotente. */
export function aplicarResetGeral(s, nasceuEm, agora = Date.now()) {
  if (!precisaDoResetGeral(s, nasceuEm, agora)) return s;
  return {
    ...s,
    grants: { ...(ehObjeto(s.grants) ? s.grants : {}), [RESET_GERAL_ID]: true },
    conquistaBase: fotoDosContadores(s),
    conquistaContagem: undefined, // evoluções e elementos das conquistas recomeçam daqui
    evolutionStage: 'bb',
    evolutionPoints: 0,
    megaPoints: 0,
    perfectDays: 0,
    totalXP: 0,
    talentPicks: [],
    healthPoints: 1,
    maxHealthPoints: 1,
    degeneratedByHP: false,
    evolutionCrystal: undefined,
    potionElement: undefined,
    chipsStage: undefined,
    chipsReduceStage: undefined,
    // Endless Rift volta ao início (as poções deixadas com ele ficam: o app as devolve quando não há descida).
    dungeonDepthRecord: undefined,
    dungeonResumeLayer: undefined,
    dungeonAway: undefined,
    dungeonReturnPending: undefined,
    riftMonth: undefined,
    riftPortalsSeen: undefined,
    powerPoints: 0,
    harmonyPoints: 0,
    benevolencePoints: 0,
    attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
  };
}

/**
 * O save ainda não tem BB PRÓPRIO: sem arte, ou com a do POOL (asset do app, `/assets/…`). É o que a conta completa pode
 * trocar pelo exclusivo uma vez (01/12/2026). O save é do cliente: quem trava a 2ª geração é o contador do servidor.
 */
export function semBBProprio(s) {
  const url = s?.spriteLibrary?.sprites?.bb?.url;
  return !url || (typeof url === 'string' && /^\/(?:src\/)?assets\//.test(url));
}
