/**
 * INDICAR AMIGOS (D-72, dono, 07/12/2026). Dono único no servidor; mesmo molde do convite do Natal (`_natalConvite.js`).
 *
 * Quem indica mostra um CÓDIGO (8 caracteres, derivado do save, sem expor o id). O convidado cola o código UMA vez (no cadastro, depois
 * do e-mail). Na hora:
 *   · convidado: carta com 1 🌀 Glitchtama (buff de 7 dias) e os dois viram amigos (mútuo; se o perfil do convidado ainda não existe,
 *     a amizade é ligada no próximo save, `ligarAmizadePendente`);
 *   · quem indicou: carta com 100 Bits por indicado; no 5º indicado, uma carta com 1 🌟 Golden Glitchtama (30 dias), contado em
 *     `ent.indicacaoGolden` (entra no teto do `save.js` por `goldenConcedidos`).
 * Código promocional `SOULMON`: o mesmo prêmio do convidado, sem amigo, só até o fim do Early Access (`EA_FIM_MS`).
 * Antifraude: 1 código por conta (indicação OU promocional); nunca a si mesmo nem em ciclo; simulado e admin nunca contam; o IP do
 * convidado não pode ser o do indicador nem o de outro indicado dele (hash, `_ipHash.js`; sem `IP_HASH_SALT` a indicação é recusada);
 * no máximo 3 códigos por IP por dia.
 */
import { kvOrThrow } from './_kv.js';
import { enqueueMail } from './_mensageiro.js';
import { getProfile } from './_profile.js';
import { ligarAmizade } from './_amigos.js';
import { isSimuladoId } from './_simulados.js';
import { adminSaveIdsSeguro } from './_rankAdmin.js';
import { EA_FIM_MS, diaBrasilia } from './_earlyAccess.js';
import { readEntitlement, writeEntitlement, comTravaDoEnt } from './_entitlements.js';
import { normalizarCodigo } from './_natalConvite.js';

export const INDICA_BITS = 100;
export const INDICA_META = 5;
export const PROMO_CODIGO = 'SOULMON';
const POR_IP_DIA = 3;
const TTL = { expirationTtl: 86400 * 400 };
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sem 0/O/1/I/L

const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))];
const hashDe = async (saveId) => (await sha(`indicacao:${saveId}`)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
export async function codigoIndicacao(saveId) {
  const b = await sha(`indicacao-codigo:${saveId}`);
  return Array.from({ length: 8 }, (_, i) => ALFABETO[b[i] % ALFABETO.length]).join('');
}
const lerJson = async (store, key) => { try { return JSON.parse((await store.get(key)) || 'null'); } catch { return null; } };
const chaveIn = (h) => `ind:in:${h}`;
const chaveOut = (h) => `ind:out:${h}`;
const chaveCodigo = (c) => `ind:code:${c}`;
/** Um registro por indicado (contado por `list`): duas indicações juntas não se sobrescrevem. */
const chaveOk = (hv, hc) => `ind:ok:${hv}:${hc}`;
async function indicadosDe(store, hv) {
  const page = await store.list({ prefix: `ind:ok:${hv}:`, limit: 100 });
  return Promise.all((page.keys || []).map((k) => lerJson(store, k.name).then((v) => v ?? {})));
}

/** Painel de quem indica: código (grava o índice na 1ª vez), quantos indicados e a meta do dourado.
 * @param {any} env @param {string} saveId @param {string|null} [ipH] */
export async function painelIndicacao(env, saveId, ipH = null) {
  const store = kvOrThrow(env);
  const codigo = await codigoIndicacao(saveId);
  const h = await hashDe(saveId);
  if ((await store.get(chaveCodigo(codigo))) !== saveId) await store.put(chaveCodigo(codigo), saveId, TTL);
  const out = (await lerJson(store, chaveOut(h))) ?? {};
  if (ipH && out.ip !== ipH) await store.put(chaveOut(h), JSON.stringify({ ...out, ip: ipH }), TTL);
  return { codigo, indicados: (await indicadosDe(store, h)).length, meta: INDICA_META };
}

const cartaGlitchtama = (mid, agora) => ({
  mid, titlePt: 'Presente de boas-vindas', titleEn: 'Welcome gift',
  bodyPt: 'Você entrou com um código. Trouxe um Glitchtama para você: +10% de progressão por 7 dias.',
  bodyEn: 'You joined with a code. Here is a Glitchtama for you: +10% progress for 7 days.',
  bits: 0, emblems: 0, item: '🌀', at: agora,
});

/**
 * O convidado usa um código (de amigo ou o promocional).
 * @param {string|null} ipH hash do IP (`_ipHash.js`), `null` sem sal
 * @returns {Promise<{ ok: true, promo: true } | { ok: true, promo: false, nome: string, amigo: boolean } | { ok: false, reason: string, status: number }>}
 */
export async function usarCodigo(env, convidadoId, codigoBruto, ipH, agora = Date.now()) {
  const store = kvOrThrow(env);
  const codigo = normalizarCodigo(codigoBruto);
  if (!codigo) return { ok: false, reason: 'invalid-code', status: 400 };
  if (isSimuladoId(convidadoId)) return { ok: false, reason: 'not-allowed', status: 403 };
  const hc = await hashDe(convidadoId);
  if (await store.get(chaveIn(hc))) return { ok: false, reason: 'already-used', status: 409 };

  const limiteIp = async () => {
    if (!ipH) return false;
    const chave = `ind:ipdia:${ipH}:${diaBrasilia(agora)}`;
    const n = Number(await store.get(chave)) || 0;
    if (n >= POR_IP_DIA) return true;
    await store.put(chave, String(n + 1), { expirationTtl: 86400 * 2 });
    return false;
  };

  if (codigo === PROMO_CODIGO) {
    if (agora >= EA_FIM_MS) return { ok: false, reason: 'expired', status: 403 }; // 410 é a lápide de conta no cliente
    if ((await adminSaveIdsSeguro(env)).has(convidadoId)) return { ok: false, reason: 'not-allowed', status: 403 };
    if (await limiteIp()) return { ok: false, reason: 'ip-limit', status: 429 };
    // Carta ANTES da marca: se falhar, a pessoa tenta de novo (o `mid` deduplica).
    await enqueueMail(env, store, convidadoId, cartaGlitchtama(`ind-promo:${hc}`, agora));
    await store.put(chaveIn(hc), JSON.stringify({ promo: true, at: agora }), TTL);
    return { ok: true, promo: true };
  }

  if (codigo.length !== 8) return { ok: false, reason: 'invalid-code', status: 400 };
  const deId = await store.get(chaveCodigo(codigo));
  if (!deId) return { ok: false, reason: 'invalid-code', status: 404 };
  if (deId === convidadoId) return { ok: false, reason: 'self', status: 400 };
  const admins = await adminSaveIdsSeguro(env);
  if (isSimuladoId(deId) || admins.has(deId) || admins.has(convidadoId)) return { ok: false, reason: 'not-allowed', status: 403 };
  const perfilDe = await getProfile(env, deId);
  if (!perfilDe || perfilDe.simulated === true) return { ok: false, reason: 'not-allowed', status: 403 };
  const hv = await hashDe(deId);
  if ((await lerJson(store, chaveIn(hv)))?.de === convidadoId) return { ok: false, reason: 'cycle', status: 409 };
  if (!ipH) return { ok: false, reason: 'no-network-id', status: 403 };
  const out = (await lerJson(store, chaveOut(hv))) ?? {};
  const indicados = await indicadosDe(store, hv);
  if (out.ip === ipH || indicados.some((r) => r.ip === ipH)) return { ok: false, reason: 'same-network', status: 409 };
  if (await limiteIp()) return { ok: false, reason: 'ip-limit', status: 429 };

  // Cartas e contagem ANTES da marca do convidado: falha no meio deixa tentar de novo, e cada passo é idempotente (`mid`/chave por par).
  await enqueueMail(env, store, convidadoId, cartaGlitchtama(`ind-convidado:${hc}`, agora));
  await enqueueMail(env, store, deId, {
    mid: `ind-bits:${hc}`, titlePt: 'Amigo indicado!', titleEn: 'Friend referred!',
    bodyPt: 'Um amigo entrou com o seu código. Aqui estão 100 Bits.', bodyEn: 'A friend joined with your code. Here are 100 Bits.',
    bits: INDICA_BITS, emblems: 0, at: agora,
  });
  await store.put(chaveOk(hv, hc), JSON.stringify({ ip: ipH }), TTL);
  // Reconta DEPOIS de gravar: dois códigos juntos não pulam o 5º.
  if ((await indicadosDe(store, hv)).length >= INDICA_META) await concederDourado(env, store, deId, hv, agora);
  const amigo = await ligarAmizade(env, convidadoId, deId).then((r) => 'ok' in r && r.ok === true, () => false);
  await store.put(chaveIn(hc), JSON.stringify({ de: deId, at: agora, ip: ipH, amigo }), TTL);
  return { ok: true, promo: false, nome: typeof perfilDe.name === 'string' ? perfilDe.name : '', amigo };
}

/** 5 indicados: 1 Golden, uma vez por conta. A marca no `ent` vem antes da carta (é ela que libera o 🌟 no teto do save). */
async function concederDourado(env, store, deId, hv, agora) {
  await comTravaDoEnt(env, deId, async () => {
    const ent = await readEntitlement(env, deId);
    if (ent.indicacaoGolden) return;
    ent.indicacaoGolden = 1;
    await writeEntitlement(env, deId, ent);
  });
  await enqueueMail(env, store, deId, {
    mid: `ind-dourado:${hv}`, titlePt: '5 amigos indicados!', titleEn: '5 friends referred!',
    bodyPt: 'Cinco amigos entraram com o seu código. Aqui está um Golden Glitchtama: +5% de progressão por 30 dias.',
    bodyEn: 'Five friends joined with your code. Here is a Golden Glitchtama: +5% progress for 30 days.',
    bits: 0, emblems: 0, item: '🌟', at: agora,
  });
}

/** Chamado no save do convidado: liga a amizade que ficou pendente (perfil ainda não existia no cadastro). Nunca lança. */
export async function ligarAmizadePendente(env, saveId) {
  try {
    const store = kvOrThrow(env);
    const hc = await hashDe(saveId);
    const reg = await lerJson(store, chaveIn(hc));
    if (!reg || reg.amigo !== false || typeof reg.de !== 'string') return;
    const r = await ligarAmizade(env, saveId, reg.de);
    // Lista cheia de um dos lados: desiste (a recompensa já foi paga; não tenta para sempre).
    if (r.ok || r.erro === 'mine-full' || r.erro === 'theirs-full') await store.put(chaveIn(hc), JSON.stringify({ ...reg, amigo: true }), TTL);
  } catch (err) {
    console.warn('indicacao: amizade adiada', { saveIdPrefix: String(saveId).slice(0, 8), erro: String(err?.message ?? err) });
  }
}

/** Exclusão de conta: o que dá para apagar sem o id do outro lado. */
export async function apagarIndicacaoDe(env, saveId) {
  const store = kvOrThrow(env);
  const h = await hashDe(saveId);
  await store.delete(chaveOut(h));
  await store.delete(chaveCodigo(await codigoIndicacao(saveId)));
  // `ind:in` fica: apagar e recriar a conta não pode liberar outro código.
}
