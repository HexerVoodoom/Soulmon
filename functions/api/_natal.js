// EVENTO DE NATAL no servidor (§P3-NATAL): a AUTORIDADE. Regras puras e ids espelham `src/utils/natalMissoes.ts` e `natal.ts`
// (paridade testada). Janela 15/12/2026 a 05/01/2027 inclusive, dia de Brasília, relógio do SERVIDOR.
// CARÊNCIA (dono, 01/12): meta de dias ou de presentes cumprida no evento é concedida em saves até 12/01; a moldura segue só pela data.
// Dias: união do já gravado com `eaDias`, que `enforceEarlyAccess` acabou de derivar (mesma regra; rode DEPOIS dele). Presentes: o
// contador de `gsent:` (`_amigos.js`), contado na ação `gift`. Campos `natal*` do cliente são ignorados (menos `natalAvisados`).
// LIMITE HONESTO: o horário das conclusões é escrito pelo cliente. Cosmético puro.
import { diaBrasilia } from './_earlyAccess.js';
import { readEntitlement, isMemberActive, isBetaLifetime, subChains } from './_entitlements.js';
import { MEMBER_SKUS } from './_billing.js';

const PREMIUM = ['furn-natal-arvore', 'furn-natal-pisca', 'natal-fundo-neve'];
// A janela em horário de Brasília (UTC-3).
const INICIO_MS = Date.parse('2026-12-15T03:00:00Z');
const FIM_MS = Date.parse('2027-01-06T03:00:00Z');

// MOLDURA DE JANEIRO ("Arco do Portão", §ALEM-DOS-PORTOES): mesma máquina do premium, janela própria (01 a 31/01/2027, Brasília).
export const ARCO = 'moldura-arco-do-portao';
const ARCO_INICIO_MS = Date.parse('2027-01-01T03:00:00Z');
const ARCO_FIM_MS = Date.parse('2027-02-01T03:00:00Z');
// shortcut: quem assinou em janeiro e só gravou depois de 07/02 não recebe sozinho; se aparecer caso real, alongar.
const ARCO_CARENCIA_MS = ARCO_FIM_MS + 7 * 86400_000;

const DEZEMBRO = /^2026-12-(0[1-9]|[12]\d|3[01])$/;
export function natalAtivo(dayKey) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dayKey) && dayKey >= '2026-12-15' && dayKey <= '2027-01-05';
}
/** Dia em que o save ainda concede o que foi cumprido no evento (janela + 7 dias). */
export const natalConcede = (dayKey) => natalAtivo(dayKey) || (dayKey >= '2027-01-06' && dayKey <= '2027-01-12');
export const diasJogadosEmDezembro = (dias) => new Set(dias.filter((d) => DEZEMBRO.test(d))).size;
export const fundoNatalLiberado = (dias) => diasJogadosEmDezembro(dias) >= 10;

export const NATAL_MARCOS = [
  { premio: 'natal-fundo', campo: 'ownedBackgrounds', ganhou: (c) => fundoNatalLiberado(c.dias) },
  { premio: 'natal-moldura', campo: 'ownedFrames', ganhou: (c) => c.hoje >= '2026-12-19' && c.hoje <= '2026-12-25' },
  { premio: 'furn-natal-caixa', campo: 'ownedFurniture', ganhou: (c) => c.presentes >= 10 },
  { premio: 'furn-natal-caixas', campo: 'ownedFurniture', ganhou: (c) => c.presentes >= 25 },
  // Convite de amigo (§P3-NATAL-CONVITE, `_natalConvite.js`): 3 convidados válidos.
  { premio: 'furn-natal-guirlanda', campo: 'ownedFurniture', ganhou: (c) => c.convidados >= 3 },
  // PREMIUM (§P5-NATAL-PREMIUM): assinante num dia do evento leva árvore e pisca na hora; quem os tem leva o fundo com neve na meta.
  { premio: 'furn-natal-arvore', campo: 'ownedFurniture', ganhou: (c) => c.membro },
  { premio: 'furn-natal-pisca', campo: 'ownedFurniture', ganhou: (c) => c.membro },
  { premio: 'natal-fundo-neve', campo: 'ownedBackgrounds', ganhou: (c) => (c.membro || c.antes.includes('furn-natal-arvore')) && fundoNatalLiberado(c.dias) },
  // Janeiro: só `arcoDeJaneiro` (assinatura no servidor) concede; `sempre` = não depende da janela do Natal.
  { premio: ARCO, campo: 'ownedFrames', sempre: true, ganhou: (c) => c.arco },
];

/** Teve assinatura vigente em algum instante de janeiro de 2027 (cadeia paga que cruza a janela). `since` = 0: nunca chegou a valer. */
export function assinouEmJaneiro(ent) {
  return subChains(ent).some((s) => MEMBER_SKUS.includes(s.product) && Number(s.since) > 0
    && Number(s.since) < ARCO_FIM_MS && Number(s.until) > ARCO_INICIO_MS);
}

/** A moldura de janeiro neste save: `arco` concede, `arcoEstornado` retira. Cancelar ou vencer não muda nada. */
export async function arcoDeJaneiro(env, saveId, gravado, agora, betaFull = false) {
  const nada = { arco: false, arcoEstornado: false };
  if (agora < ARCO_INICIO_MS) return nada;
  const tem = lista(gravado?.natalPremios).includes(ARCO);
  if (!tem && agora >= ARCO_CARENCIA_MS) return nada;
  try {
    const ent = await readEntitlement(env, saveId);
    const vitalicio = isBetaLifetime(ent) || (betaFull && agora < ARCO_FIM_MS);
    const arcoEstornado = !vitalicio && natalEstornado(ent, ARCO_INICIO_MS, ARCO_FIM_MS);
    return { arco: vitalicio || (!arcoEstornado && assinouEmJaneiro(ent)), arcoEstornado };
  } catch (err) {
    console.warn('janeiro: entitlement indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
    return nada; // na dúvida, nem concede nem tira
  }
}
/** Assinatura vista pelo Natal premium (cosmético): `membro` concede, `estornado` retira. */
export async function assinaturaNoNatal(env, saveId, gravado, state, agora, betaFull = false) {
  const nada = { membro: false, estornado: false };
  const hoje = diaBrasilia(agora);
  if (hoje < '2026-12-15') return nada;
  const tem = (s, id) => Array.isArray(s?.natalPremios) && s.natalPremios.includes(id);
  const temPremium = PREMIUM.some((id) => tem(gravado, id) || tem(state, id));
  const faltaNaJanela = natalAtivo(hoje) && !['furn-natal-arvore', 'furn-natal-pisca'].every((id) => tem(gravado, id));
  // shortcut: quem tem o premium custa 1 leitura de entitlement por save (é o que enxerga um estorno tardio).
  if (!temPremium && !faltaNaJanela) return nada;
  try {
    const ent = await readEntitlement(env, saveId);
    // O vitalício gravado não depende da cadeia: estorno de assinatura por cima não tira.
    const estornado = !isBetaLifetime(ent) && natalEstornado(ent);
    // Beta tester (`_betaFull.js`) é membro vitalício: não depende de assinatura no `ent`.
    return { membro: betaFull || (!estornado && isMemberActive(ent, agora)), estornado };
  } catch (err) {
    console.warn('natal: entitlement indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
    return nada; // na dúvida, nem concede nem tira
  }
}

/** Um período ESTORNADO cruza o evento, e nenhuma assinatura sem estorno o cobre. Estorno de outro mês não tira nada. */
export function natalEstornado(ent, inicio = INICIO_MS, fim = FIM_MS) {
  const chains = subChains(ent);
  const cruza = (s) => !!s.estornos?.some(([de, ate]) => de < fim && ate > inicio);
  return chains.some(cruza) && !chains.some((s) => !s.estornos && Number(s.startedAt) < fim && Number(s.until) >= inicio);
}
export const NATAL_PREMIOS = NATAL_MARCOS.map((m) => m.premio);

const lista = (v) => (Array.isArray(v) ? v : []);
const dias = (v) => lista(v).filter((d) => typeof d === 'string' && DEZEMBRO.test(d));
const ids = (v) => NATAL_PREMIOS.filter((id) => lista(v).includes(id));
const inteiro = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);

/**
 * Muta o `state` que vai ser gravado. `gravado` = o save no KV (ou undefined); `contados` = presentes no contador do servidor.
 * `info` = o que o POST devolve (`null` fora da janela para quem não ganhou nada).
 */
export function enforceNatal(state, gravado, agora, contados = 0, { membro = false, estornado = false, arco = false, arcoEstornado = false } = {}, convidadosContados = 0) {
  const hoje = diaBrasilia(agora);
  const concede = natalConcede(hoje);
  // Antes da janela nada vale como ganho, nem o que já estiver no KV (gravado antes desta regra existir).
  const comecou = hoje >= '2026-12-15';
  const d = [...new Set([...dias(gravado?.natalDias), ...dias(state.eaDias)])].sort();
  const presentes = comecou ? Math.max(inteiro(gravado?.natalPresentes), inteiro(contados)) : 0;
  const convidados = comecou ? Math.max(inteiro(gravado?.natalConvidados), inteiro(convidadosContados)) : 0;
  const antes = comecou ? ids(gravado?.natalPremios) : [];
  // `membro` vem do entitlement do servidor e só vale dentro da janela (a carência não abre premium novo).
  const c = { dias: d, hoje, presentes, convidados, antes, membro: membro === true && natalAtivo(hoje), arco: arco === true };
  const tirar = [...(estornado ? PREMIUM : []), ...(arcoEstornado ? [ARCO] : [])]; // reembolso
  const premios = NATAL_MARCOS.filter((m) => !tirar.includes(m.premio) && (antes.includes(m.premio) || ((concede || m.sempre) && m.ganhou(c)))).map((m) => m.premio);
  if (tirar.length) { // sai também do que estiver equipado
    if (tirar.includes(state.equippedBackground)) state.equippedBackground = null;
    if (tirar.includes(state.equippedFrame)) state.equippedFrame = null;
    if (state.equippedDecor && typeof state.equippedDecor === 'object') {
      state.equippedDecor = Object.fromEntries(Object.entries(state.equippedDecor).filter(([, id]) => !tirar.includes(id)));
    }
  }
  const avisados = premios.filter((id) => ids(state.natalAvisados).includes(id) || ids(gravado?.natalAvisados).includes(id));
  for (const { premio, campo } of NATAL_MARCOS) {
    const posse = Array.isArray(state[campo]) ? state[campo] : undefined;
    if (premios.includes(premio)) {
      if (!posse?.includes(premio)) state[campo] = [...(posse ?? []), premio];
    } else if (posse?.includes(premio)) state[campo] = posse.filter((x) => x !== premio);
  }
  if (d.length) state.natalDias = d; else delete state.natalDias;
  if (premios.length) state.natalPremios = premios; else delete state.natalPremios;
  if (presentes) state.natalPresentes = presentes; else delete state.natalPresentes;
  if (convidados) state.natalConvidados = convidados; else delete state.natalConvidados;
  if (avisados.length) state.natalAvisados = avisados; else delete state.natalAvisados;
  const info = concede || premios.length || tirar.length ? { dias: d, premios, presentes, convidados, ...(tirar.length ? { estornados: tirar } : {}) } : null;
  return { state, info };
}
