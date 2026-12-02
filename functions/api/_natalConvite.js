/**
 * CONVITE DE AMIGO DO NATAL (§P3-NATAL-CONVITE, dono, 01/12/2026). Dono único no servidor.
 *
 * Quem convida mostra um CÓDIGO (8 caracteres, derivado do save, sem expor o id). O convidado digita o código uma vez; só vale depois
 * de o SERVIDOR ver 3 dias jogados dele a partir do dia em que usou o código (`eaDias`, a mesma contagem do early access). Então:
 *   · convidado: carta do Papus com 100 Bits e 2 Faíscas de Alma (mid `natal-convite:<hash>`, uma por conta);
 *   · quem convidou: com 3 convidados válidos leva `furn-natal-guirlanda` (concedido por `_natal.js`, lendo `convidadosDeNatal`).
 * Antifraude: 1 uso por conta convidada; nunca a si mesmo nem em ciclo (A convida B e B convida A); o IP do convidado não pode ser o do
 * convidador nem o de outro convidado já válido dele (hash do IP, `_ipHash.js`; sem `IP_HASH_SALT` a regra não vale); simulado e admin
 * nunca contam; no máximo 6 pendentes+válidos por convidador. Limites honestos: dias vêm do save que o cliente escreve (o servidor só
 * aceita avanço de até 4 dias por sincronização, `_earlyAccess.js`); IP compartilhado legítimo (casa, escola) não conta; KV sem
 * compare-and-set (a contagem é idempotente por convidado, então corrida só atrasa).
 */
import { kvOrThrow } from './_kv.js';
import { enqueueMail } from './_mensageiro.js';
import { getProfile } from './_profile.js';
import { isSimuladoId } from './_simulados.js';
import { adminSaveIdsSeguro } from './_rankAdmin.js';
import { diaBrasilia } from './_earlyAccess.js';
import { natalAtivo, natalConcede } from './_natal.js';

export const CONVITE_META = 3;
export const CONVITE_DIAS = 3;
export const CONVITE_MAX_ABERTOS = 6;
export const CONVITE_BITS = 100;
export const CONVITE_FAISCAS = 2;
const TTL = { expirationTtl: 86400 * 120 };
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sem 0/O/1/I/L
const DIA = /^2026-12-\d\d$/;

const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))];
/** Hash de 16 hex do save: chave dos registros sem o id em claro. */
export const hashDe = async (saveId) => (await sha(`natal-convite:${saveId}`)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
export async function codigoDe(saveId) {
  const b = await sha(`natal-convite-codigo:${saveId}`);
  return Array.from({ length: 8 }, (_, i) => ALFABETO[b[i] % ALFABETO.length]).join('');
}
export const normalizarCodigo = (v) => (typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '');

const lerJson = async (store, key, vazio) => { try { return JSON.parse((await store.get(key)) || 'null') ?? vazio; } catch { return vazio; } };
const chaveIn = (h) => `nconv:in:${h}`;
const chaveOut = (h) => `nconv:out:${h}`;
const chaveCodigo = (c) => `nconv:code:${c}`;
/** Um registro por convidado VÁLIDO (contado por `list`): sem leitura-e-escrita de uma lista, duas validações juntas não se sobrescrevem. */
const chaveOk = (hv, hc) => `nconv:ok:${hv}:${hc}`;
const chaveIpDia = (ip, dia) => `nconv:ipdia:${ip}:${dia}`;
const CONVITE_POR_IP_DIA = 3;
async function validosDe(store, hv) {
  const page = await store.list({ prefix: `nconv:ok:${hv}:`, limit: 50 });
  const regs = await Promise.all((page.keys || []).map((k) => lerJson(store, k.name, {})));
  return regs;
}
const lista = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/**
 * O convite de quem convida: código (grava o índice na 1ª vez) e o andamento.
 * @param {string|null} [ipH] hash do IP de quem pediu (`_ipHash.js`)
 */
export async function convitePainel(env, saveId, ipH = null) {
  const store = kvOrThrow(env);
  const codigo = await codigoDe(saveId);
  const h = await hashDe(saveId);
  const out = await lerJson(store, chaveOut(h), {});
  if ((await store.get(chaveCodigo(codigo))) !== saveId) await store.put(chaveCodigo(codigo), saveId, TTL);
  if (ipH && out.ip !== ipH) await store.put(chaveOut(h), JSON.stringify({ ...out, ip: ipH }), TTL);
  return { codigo, validos: (await validosDe(store, h)).length, pendentes: lista(out.pend).length, meta: CONVITE_META };
}

/** Quantos convidados válidos esta conta tem (para o prêmio, lido no save). */
export async function convidadosDeNatal(env, saveId) {
  return (await validosDe(kvOrThrow(env), await hashDe(saveId))).length;
}

/**
 * O convidado usa um código.
 * @param {string|null} ipH hash do IP (`_ipHash.js`), `null` sem sal
 * @returns {Promise<{ ok: true, desde: string } | { ok: false, reason: string, status: number }>}
 */
export async function usarConvite(env, convidadoId, codigoBruto, ipH, agora = Date.now()) {
  const hoje = diaBrasilia(agora);
  if (!natalAtivo(hoje)) return { ok: false, reason: 'out-of-window', status: 403 };
  const store = kvOrThrow(env);
  const codigo = normalizarCodigo(codigoBruto);
  if (codigo.length !== 8) return { ok: false, reason: 'invalid-code', status: 400 };
  if (isSimuladoId(convidadoId)) return { ok: false, reason: 'not-allowed', status: 403 };
  const hc = await hashDe(convidadoId);
  if (await store.get(chaveIn(hc))) return { ok: false, reason: 'already-used', status: 409 };
  const convidadorId = await store.get(chaveCodigo(codigo));
  if (!convidadorId || convidadorId === convidadoId) return { ok: false, reason: convidadorId ? 'self' : 'invalid-code', status: convidadorId ? 400 : 404 };
  if (isSimuladoId(convidadorId) || (await adminSaveIdsSeguro(env)).has(convidadorId) || (await adminSaveIdsSeguro(env)).has(convidadoId)) return { ok: false, reason: 'not-allowed', status: 403 };
  const [perfilA, perfilB] = await Promise.all([getProfile(env, convidadorId), getProfile(env, convidadoId)]);
  if (!perfilA || perfilA.simulated === true || perfilB?.simulated === true) return { ok: false, reason: 'not-allowed', status: 403 };
  const hv = await hashDe(convidadorId);
  const doConvidador = await lerJson(store, chaveIn(hv), null); // ciclo: o convidador já foi convidado por este convidado
  if (doConvidador?.de === convidadoId) return { ok: false, reason: 'cycle', status: 409 };
  const out = await lerJson(store, chaveOut(hv), {});
  if ((await validosDe(store, hv)).length + lista(out.pend).length >= CONVITE_MAX_ABERTOS) return { ok: false, reason: 'inviter-full', status: 409 };
  if (!ipH) return { ok: false, reason: 'no-network-id', status: 403 }; // sem identificação de rede a antifraude não vale
  if (out.ip === ipH) return { ok: false, reason: 'same-network', status: 409 };
  const ipN = Number(await store.get(chaveIpDia(ipH, hoje))) || 0;
  if (ipN >= CONVITE_POR_IP_DIA) return { ok: false, reason: 'ip-limit', status: 429 };
  await store.put(chaveIpDia(ipH, hoje), String(ipN + 1), { expirationTtl: 86400 * 2 });
  await store.put(chaveIn(hc), JSON.stringify({ de: convidadorId, desde: hoje, ip: ipH ?? null, ok: false }), TTL);
  await store.put(chaveOut(hv), JSON.stringify({ ...out, pend: [...new Set([...lista(out.pend), hc])] }), TTL);
  return { ok: true, desde: hoje };
}

/**
 * Chamado a cada POST de save do CONVIDADO (já com `state.eaDias` derivado pelo servidor). Valida quando há `CONVITE_DIAS` dias jogados
 * desde o uso do código e paga a carta. Nunca lança: falha só adia. `true` = acabou de validar.
 */
export async function avaliarConvidado(env, saveId, state, agora = Date.now()) {
  try {
    if (!natalConcede(diaBrasilia(agora))) return false;
    const store = kvOrThrow(env);
    const hc = await hashDe(saveId);
    const reg = await lerJson(store, chaveIn(hc), null);
    if (!reg || reg.ok === true || typeof reg.de !== 'string') return false;
    const dias = new Set(lista(state?.eaDias).filter((d) => DIA.test(d) && d >= reg.desde));
    if (dias.size < CONVITE_DIAS) return false;
    if (!(await getProfile(env, reg.de))) return false; // convidador excluído: nada a pagar nem a recriar
    const hv = await hashDe(reg.de);
    // IP igual ao de outro convidado já válido do mesmo convidador não conta (e não é pago).
    if (reg.ip && (await validosDe(store, hv)).some((v) => v.ip === reg.ip)) { await store.put(chaveIn(hc), JSON.stringify({ ...reg, ok: true, recusado: 'same-network' }), TTL); return false; }
    // Carta ANTES da marca: se o enfileiramento falhar, a próxima sincronização tenta de novo (o `mid` deduplica).
    await enqueueMail(env, store, saveId, {
      mid: `natal-convite:${hc}`, titlePt: 'Bem-vindo ao Natal!', titleEn: 'Welcome to Christmas!',
      bodyPt: 'Você veio por um convite de amigo e já jogou 3 dias. Trouxe 100 Bits e 2 Faíscas de Alma para você.',
      bodyEn: 'You came through a friend invite and have played 3 days. Here are 100 Bits and 2 Soul Sparks for you.',
      bits: CONVITE_BITS, sparks: CONVITE_FAISCAS, at: agora,
    });
    await store.put(chaveOk(hv, hc), JSON.stringify({ ip: reg.ip ?? null }), TTL);
    await store.put(chaveIn(hc), JSON.stringify({ ...reg, ok: true }), TTL);
    const out = await lerJson(store, chaveOut(hv), {});
    await store.put(chaveOut(hv), JSON.stringify({ ...out, pend: lista(out.pend).filter((x) => x !== hc) }), TTL);
    return true;
  } catch (err) {
    console.warn('natal-convite: validacao adiada', { saveIdPrefix: String(saveId).slice(0, 8), erro: String(err?.message ?? err) });
    return false;
  }
}

/** Exclusão de conta: o que dá para apagar sem o id do outro lado. */
export async function apagarConviteDe(env, saveId) {
  const store = kvOrThrow(env);
  const h = await hashDe(saveId);
  await store.delete(chaveIn(h));
  await store.delete(chaveOut(h));
  await store.delete(chaveCodigo(await codigoDe(saveId)));
}
