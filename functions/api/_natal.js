// EVENTO DE NATAL no servidor (§P3-NATAL): a AUTORIDADE. Regras puras e ids espelham `src/utils/natalMissoes.ts` e `natal.ts`
// (paridade testada). Janela 15/12/2026 a 05/01/2027 inclusive, dia de Brasília, relógio do SERVIDOR.
// CARÊNCIA (dono, 01/12): meta de dias ou de presentes cumprida no evento é concedida em saves até 12/01; a moldura segue só pela data.
// Dias: união do já gravado com `eaDias`, que `enforceEarlyAccess` acabou de derivar (mesma regra; rode DEPOIS dele). Presentes: o
// contador de `gsent:` (`_amigos.js`), contado na ação `gift`. Campos `natal*` do cliente são ignorados (menos `natalAvisados`).
// LIMITE HONESTO: o horário das conclusões é escrito pelo cliente. Cosmético puro.
import { diaBrasilia } from './_earlyAccess.js';
import { readEntitlement, isMemberActive } from './_entitlements.js';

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
  // PREMIUM (§P5-NATAL-PREMIUM): assinante num dia do evento leva árvore e pisca na hora; quem os tem leva o fundo com neve na meta.
  { premio: 'furn-natal-arvore', campo: 'ownedFurniture', ganhou: (c) => c.membro },
  { premio: 'furn-natal-pisca', campo: 'ownedFurniture', ganhou: (c) => c.membro },
  { premio: 'natal-fundo-neve', campo: 'ownedBackgrounds', ganhou: (c) => (c.membro || c.antes.includes('furn-natal-arvore')) && fundoNatalLiberado(c.dias) },
];
/** Assinante agora, para o premium do Natal (cosmético). Só consulta o entitlement na janela e se ainda falta árvore ou pisca. */
export async function assinanteNoNatal(env, saveId, gravado, agora) {
  if (!natalAtivo(diaBrasilia(agora)) || ['furn-natal-arvore', 'furn-natal-pisca'].every((id) => gravado?.natalPremios?.includes(id))) return false;
  try { return isMemberActive(await readEntitlement(env, saveId), agora); } catch (err) {
    console.warn('natal: entitlement indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
    return false;
  }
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
export function enforceNatal(state, gravado, agora, contados = 0, membro = false) {
  const hoje = diaBrasilia(agora);
  const concede = natalConcede(hoje);
  // Antes da janela nada vale como ganho, nem o que já estiver no KV (gravado antes desta regra existir).
  const comecou = hoje >= '2026-12-15';
  const d = [...new Set([...dias(gravado?.natalDias), ...dias(state.eaDias)])].sort();
  const presentes = comecou ? Math.max(inteiro(gravado?.natalPresentes), inteiro(contados)) : 0;
  const antes = comecou ? ids(gravado?.natalPremios) : [];
  // `membro` vem do entitlement do servidor e só vale dentro da janela (a carência não abre premium novo).
  const c = { dias: d, hoje, presentes, antes, membro: membro === true && natalAtivo(hoje) };
  const premios = NATAL_MARCOS.filter((m) => antes.includes(m.premio) || (concede && m.ganhou(c))).map((m) => m.premio);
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
  if (avisados.length) state.natalAvisados = avisados; else delete state.natalAvisados;
  const info = concede || premios.length ? { dias: d, premios, presentes } : null;
  return { state, info };
}
