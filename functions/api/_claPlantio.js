// ---------------------------------------------------------------------------
// O PLANTIO DO CLÃ (D-14..D-17). UMA planta por clã por ESTAÇÃO, e UMA POR VEZ (dono, 30/11/2026): enquanto a última
// plantada não amadurece ela segue sendo cuidada, mesmo em outra estação; só madura é que a seguinte se planta. Se a
// espécie da estação já completou num ano anterior, o mesmo botão é "melhorar" (`upgrade`: mesma ação, nível +1).
//
// CALENDÁRIO FIXO (hemisfério SUL, dono brasileiro; sem fuso, pelo dia do jogador):
//   primavera set-nov = cerejeira (cerejeira+acácia) · verão dez-fev = cacto (cacto+coqueiro)
//   outono    mar-mai = abóbora                      · inverno jun-ago = pinheiro (fruto: pinhão)
// (18/10/2026: girassol e melancia saíram; as 4 espécies são as 4 árvores do Bosque.
//  Dado antigo migra NA LEITURA por `ESPECIE_LEGADO`: girassol→cerejeira, melancia→cacto,
//  a mesma estação; idempotente, e nada é regravado até a próxima escrita normal.)
// Janeiro e fevereiro pertencem ao verão que COMEÇOU em dezembro do ano anterior
// (a chave da estação usa o ano do início: `2026-verao` cobre dez/2026..fev/2027).
//
// CRESCIMENTO: precisa de `PLANTIO_DIAS` (14) dias CUIDADOS. Um dia conta como
// cuidado quando (a) rega >= METADE dos membros daquele dia (arredondada p/ cima;
// só entra quem já era membro no dia) E (b) alguém fez a PROTEÇÃO (corvos/yetis).
// Dia sem uma das duas = +1 dia de atraso (a planta só não avança). Descuido
// NUNCA mata a planta nem reduz a qualidade do fruto (Q1 default).
//
// COLHEITA (dono, 23/12/2026, "1 fruto de cada árvore"): TODA espécie que o clã já COMPLETOU (`claArvores.completas`, a
// corrente ou de estação passada, para sempre) dá 1 fruto por pessoa por semana ISO; até 4 por semana. Plantar a árvore
// seguinte não tira nada: a antiga continua colhível enquanto a nova cresce. O fruto é COMIDA da Mochila (dono, 14/12/2026;
// revoga o G-01 aqui) + a decoração da 1ª vez, sem Bits. O servidor é a autoridade: `colheitas[especie]` (semanas) e `recibos[especie]`
// ficam no registro da pessoa; o recibo é `<gid>|<semana>|<especie>` (determinístico: repetir/duplo toque/2 abas nunca creditam 2×).
// Compat.: `harvest`/`last` seguem gravados; quem colheu na semana pela regra antiga (`last`) migra NA LEITURA para a espécie dele;
// a chamada antiga, sem `species`, colhe a primeira disponível (a da planta corrente primeiro).
// SELO por pessoa (`claColheitaS:<save>:<semana>:<especie>`, TTL 28 dias): 1 fruto por pessoa por espécie por semana ENTRE clãs (trocar de clã não rende outro).
// Escrito ANTES do registro do clã; repetir no mesmo clã devolve o recibo do selo.
// D-17 (revisto 30/11/2026): a árvore persiste por espécie; o nível sobe 1
// por estação dela COMPLETADA (planta madura) em ano anterior, e o tier do fruto
// acompanha (teto `ARVORE_TIER_MAX`). Estação incompleta não sobe nada.
// `claArvores:<gid>.completas` = `{ especie: [anos] }`, SEM TTL (com TTL de 400
// dias e sem regravação o nível voltava a 1). O campo antigo (ano do 1º plantio)
// fica no registro, intocado, e não é mais lido.
//
// Escritor único por chave: `claPlantioM:<gid>:<save>` (rega/proteção/colheita
// de UMA pessoa). `claPlantio:<gid>` só é escrito ao PLANTAR; `claProt:<gid>:<dia>`
// é o selo de "1 proteção por dia".
// ---------------------------------------------------------------------------
import { kvOrThrow } from './_kv.js';
import { semanaDoDia, numDia, diaDeNum } from './_coop.js';
import { enqueueMail } from './_mensageiro.js';

export const PLANTIO_TTL = 86400 * 400;
export const PLANTIO_DIAS = 14;
export const PLANTIO_HIST_MAX = 400; // = dias do TTL: a planta pode atravessar estações sem perder dia cuidado
export const ARVORE_TIER_MAX = 3;
export const ARVORE_NIVEL_MAX = 9;

export const ESTACOES = Object.freeze({
  primavera: { especie: 'cerejeira', meses: [9, 10, 11] },
  verao: { especie: 'cacto', meses: [12, 1, 2] },
  outono: { especie: 'abobora', meses: [3, 4, 5] },
  inverno: { especie: 'pinheiro', meses: [6, 7, 8] },
});
export const ESPECIES = Object.freeze(Object.values(ESTACOES).map(e => e.especie));
/** Espécies aposentadas -> a espécie da MESMA estação. */
export const ESPECIE_LEGADO = Object.freeze({ girassol: 'cerejeira', melancia: 'cacto' });
/** Idempotente: espécie nova (ou desconhecida) volta como veio. */
export const migrarEspecie = e => (typeof e === 'string' && Object.hasOwn(ESPECIE_LEGADO, e) ? ESPECIE_LEGADO[e] : e);
const migrarFruto = f => {
  if (!f || typeof f !== 'object') return f;
  const especie = migrarEspecie(f.especie);
  const id = typeof f.id === 'string' ? f.id.replace(/^fruto-(girassol|melancia)-/, (_, e) => `fruto-${ESPECIE_LEGADO[e]}-`) : f.id;
  return { ...f, especie, id };
};

export const plantioKey = gid => `claPlantio:${gid}`;
export const plantioMembroKey = (gid, save) => `claPlantioM:${gid}:${save}`;
export const protKey = (gid, day) => `claProt:${gid}:${day}`;
export const arvoresKey = gid => `claArvores:${gid}`;
/** SELO DA COLHEITA (dono: "1 fruto por pessoa"): por pessoa, semana e espécie, valendo ENTRE clãs. Chave por espécie: duas colheitas em paralelo não se sobrescrevem. */
export const seloKey = (save, semana, especie) => `claColheitaS:${save}:${semana}:${especie}`;
export const SELO_TTL = 86400 * 28;
/** D-52: o último estágio já avisado por carta (`<season>:<stage>`). Escritor único: `avisarCrescimento`. */
export const avisoKey = gid => `claPlantioAviso:${gid}`;

const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
const parse = raw => { try { return raw ? JSON.parse(raw) : null; } catch { return null; } };

/** A estação de um dia `YYYY-MM-DD`: `{ key, estacao, especie, ano }`. */
export function estacaoDoDia(day) {
  const ano = +day.slice(0, 4);
  const mes = +day.slice(5, 7);
  const estacao = Object.keys(ESTACOES).find(k => ESTACOES[k].meses.includes(mes)) ?? 'verao';
  // jan/fev: o verão começou em dezembro do ano anterior.
  const anoDaEstacao = estacao === 'verao' && mes <= 2 ? ano - 1 : ano;
  return { key: `${anoDaEstacao}-${estacao}`, estacao, especie: ESTACOES[estacao].especie, ano: anoDaEstacao };
}

/** Nível/tier da árvore plantada em `ano`, dados os anos em que a espécie COMPLETOU. */
export function arvoreDe(completas, ano) {
  const nivel = Math.min(ARVORE_NIVEL_MAX, 1 + (completas ?? []).filter(a => a < ano).length);
  return { nivel, tier: Math.min(ARVORE_TIER_MAX, nivel) };
}

/** O fruto (determinístico, sem sorteio). `bits: 0` fica para o cliente antigo, que sem o campo descarta a colheita inteira. */
export function frutoDe(especie, tier) {
  const t = Math.min(ARVORE_TIER_MAX, Math.max(1, Math.floor(tier) || 1));
  return { id: `fruto-${especie}-t${t}`, especie, tier: t, bits: 0 };
}

/**
 * Avalia o crescimento (PURA). `membros`: `[{save, desde?}]`; `membro`:
 * `{ [save]: { water:[dias], prot:[dias] } }`.
 * Dia contado = rega >= ceil(n/2) entre os membros de então E alguém protegeu.
 * O dia de HOJE só conta se já está completo; não completo = ainda pendente
 * (não é atraso até o dia acabar).
 * @returns {{ cared:number, delays:number, mature:boolean, maturedOn:string|null, todayWatered:boolean, todayProtected:boolean }}
 */
export function avaliarCrescimento({ plantedDay, today, membros, membro }) {
  let cared = 0, delays = 0, maturedOn = null;
  const ini = numDia(plantedDay), fim = numDia(today);
  let todayWatered = false, todayProtected = false;
  for (let n = ini; n <= fim; n++) {
    const d = diaDeNum(n);
    const eleg = membros.filter(m => !m.desde || m.desde <= d);
    const base = eleg.length || 1;
    const regou = eleg.filter(m => membro[m.save]?.water?.includes(d)).length;
    const prot = membros.some(m => membro[m.save]?.prot?.includes(d));
    const ok = regou >= Math.ceil(base / 2) && prot;
    if (d === today) { todayWatered = regou >= Math.ceil(base / 2); todayProtected = prot; }
    if (ok && !maturedOn) {
      cared++;
      if (cared >= PLANTIO_DIAS) maturedOn = d;
    } else if (!ok && d !== today && !maturedOn) delays++;
  }
  return { cared: Math.min(cared, PLANTIO_DIAS), delays, mature: !!maturedOn, maturedOn, todayWatered, todayProtected };
}

export function normalizarPlanta(r) {
  const species = migrarEspecie(r?.species);
  if (!r || typeof r.season !== 'string' || !ESPECIES.includes(species) || !DIA_RE.test(r.plantedDay)) return null;
  return {
    v: 1, season: r.season, species, plantedDay: r.plantedDay,
    by: typeof r.by === 'string' ? r.by : null,
    nivel: Math.min(ARVORE_NIVEL_MAX, Math.max(1, Math.floor(r.nivel) || 1)),
    tier: Math.min(ARVORE_TIER_MAX, Math.max(1, Math.floor(r.tier) || 1)),
  };
}

const diasLista = a => (Array.isArray(a) ? a.filter(d => typeof d === 'string' && DIA_RE.test(d)) : []).slice(-PLANTIO_HIST_MAX);
/** `{ especie: [semanas] }` (espécie migrada, teto 12 por espécie). Dado não confiável. */
const colheitasDe = c => Object.fromEntries(ESPECIES.map(e => [e, (Array.isArray(c?.[e]) ? c[e].filter(w => typeof w === 'string') : []).slice(-12)]).filter(([, l]) => l.length));
export function normalizarMembro(r) {
  const last = r?.last && typeof r.last.week === 'string' && r.last.fruit && typeof r.last.receipt === 'string' ? { week: r.last.week, fruit: migrarFruto(r.last.fruit), receipt: r.last.receipt } : null;
  const colheitas = colheitasDe(r?.colheitas);
  const recibos = {};
  for (const e of ESPECIES) {
    const x = r?.recibos?.[e];
    if (x && typeof x.week === 'string' && typeof x.receipt === 'string' && x.fruit && typeof x.fruit === 'object') recibos[e] = { week: x.week, fruit: migrarFruto(x.fruit), receipt: x.receipt };
  }
  // Migração (regra antiga: 1 recibo `last`): a semana dele conta para a ESPÉCIE do fruto. Idempotente.
  const sp = last && migrarEspecie(last.fruit.especie);
  if (sp && ESPECIES.includes(sp)) {
    if (!colheitas[sp]?.includes(last.week)) colheitas[sp] = [...(colheitas[sp] ?? []), last.week].slice(-12);
    recibos[sp] ??= last;
  }
  return {
    v: 1,
    colheitas, recibos,
    water: diasLista(r?.water),
    prot: diasLista(r?.prot),
    sorteio: r?.sorteio && DIA_RE.test(r.sorteio.day) && (r.sorteio.kind === 'water' || r.sorteio.kind === 'protect') ? { day: r.sorteio.day, kind: r.sorteio.kind } : null,
    last,
    harvest: (Array.isArray(r?.harvest) ? r.harvest.filter(w => typeof w === 'string') : []).slice(-12),
  };
}

export async function lerPlanta(env, gid) { return normalizarPlanta(parse(await kvOrThrow(env).get(plantioKey(gid)))); }
export async function lerMembro(env, gid, save) { return normalizarMembro(parse(await kvOrThrow(env).get(plantioMembroKey(gid, save)))); }
async function gravarMembro(env, gid, save, m) {
  await kvOrThrow(env).put(plantioMembroKey(gid, save), JSON.stringify(m), { expirationTtl: PLANTIO_TTL });
  return m;
}
/** `{ especie: [anos completados] }` (ordenado, sem repetição). Dado não confiável. */
async function lerCompletas(env, gid) {
  const c = parse(await kvOrThrow(env).get(arvoresKey(gid)))?.completas;
  const out = {};
  for (const e of ESPECIES) if (Array.isArray(c?.[e])) out[e] = [...new Set(c[e].filter(Number.isInteger))].sort((x, y) => x - y);
  return out;
}

/** Idempotente. Sem TTL de propósito: o nível da árvore não pode expirar. */
async function registrarCompleta(env, gid, planta) {
  const ano = +planta.season.slice(0, 4);
  const completas = await lerCompletas(env, gid);
  if (completas[planta.species]?.includes(ano)) return;
  completas[planta.species] = [...(completas[planta.species] ?? []), ano].sort((x, y) => x - y);
  const raw = parse(await kvOrThrow(env).get(arvoresKey(gid)));
  await kvOrThrow(env).put(arvoresKey(gid), JSON.stringify({ ...raw, completas }));
}

/**
 * Planta a espécie ESCOLHIDA (D-53, modal da Lilia; inválida ou ausente = a da estação de `hoje`). A estação do ciclo segue
 * sendo a de `hoje` (uma planta por estação). `reason`: 'already-planted' (já há planta desta estação) | 'not-grown' (a última ainda cresce).
 */
export async function plantar(env, g, save, hoje, escolha) {
  const { est, planta: atual, cresc } = await estado(env, g, hoje);
  if (atual && atual.season === est.key) return { ok: false, reason: 'already-planted' };
  if (atual && !cresc.mature) return { ok: false, reason: 'not-grown' };
  const gid = g.id;
  const especie = ESPECIES.includes(escolha) ? escolha : est.especie;
  const { nivel, tier } = arvoreDe((await lerCompletas(env, gid))[especie], est.ano);
  const planta = { v: 1, season: est.key, species: especie, plantedDay: hoje, by: save, nivel, tier };
  await kvOrThrow(env).put(plantioKey(gid), JSON.stringify(planta), { expirationTtl: PLANTIO_TTL });
  return { ok: true, planta };
}

async function estado(env, g, hoje) {
  const planta = await lerPlanta(env, g.id);
  const est = estacaoDoDia(hoje);
  if (!planta) return { est, planta: null };
  const membros = g.members.map(m => ({ save: m, desde: g.desde?.[m] }));
  const lidos = await Promise.all(g.members.map(m => lerMembro(env, g.id, m)));
  const membro = Object.fromEntries(g.members.map((m, i) => [m, lidos[i]]));
  const cresc = avaliarCrescimento({ plantedDay: planta.plantedDay, today: hoje, membros, membro });
  // A planta da estação passada também é avaliada: é a última chance de anotar que ela completou antes do próximo plantio.
  if (cresc.mature) await registrarCompleta(env, g.id, planta);
  // Já anotada como completa não "desamadurece" (quem regou pode ter saído do clã).
  else if ((await lerCompletas(env, g.id))[planta.species]?.includes(+planta.season.slice(0, 4))) Object.assign(cresc, { mature: true, cared: PLANTIO_DIAS });
  // Sai de cena só a madura de outra estação que amadureceu DENTRO da própria; a atrasada fica para ser colhida até o próximo plantio.
  if (planta.season !== est.key && cresc.mature && (!cresc.maturedOn || estacaoDoDia(cresc.maturedOn).key === planta.season)) return { est, planta: null };
  // Aviso é extra: erro de KV/carta nunca derruba regar/proteger/vista.
  await avisarCrescimento(env, g, planta, estagioDe(cresc)).catch(err => console.warn('plantio: aviso falhou', String(err)));
  return { est, planta, membros, membro, cresc };
}

/** Estágio 0..4 da planta: 4 = madura; antes, a fração dos `PLANTIO_DIAS` cuidados (teto 3). */
export const estagioDe = c => (c.mature ? 4 : Math.min(3, Math.floor((c.cared / PLANTIO_DIAS) * 4)));

/**
 * D-52 (dono, 07/12/2026): a árvore subiu de estágio → a Lilia manda carta a TODOS os membros. Uma vez por estágio
 * por planta (`avisoKey`); o `mid` estável também deduplica na caixa de cada um. Falha de carta nunca derruba a ação.
 */
export async function avisarCrescimento(env, g, planta, stage) {
  if (stage < 1) return;
  const marca = `${planta.season}:${stage}`;
  const kvs = kvOrThrow(env);
  const ultimo = await kvs.get(avisoKey(g.id));
  if (ultimo && ultimo.startsWith(`${planta.season}:`) && +ultimo.split(':')[1] >= stage) return;
  const COPY = {
    1: ['A árvore do clã brotou', 'The clan tree sprouted', 'A árvore que vocês plantaram no Grove brotou. Obrigada por cuidarem dela. Venham ver! (Lilia)', 'The tree you planted in the Grove has sprouted. Thank you for caring for it. Come see! (Lilia)'],
    2: ['A árvore do clã ganhou galhos', 'The clan tree grew branches', 'A árvore que vocês plantaram no Grove ganhou galhos. Obrigada por cuidarem dela. Venham ver! (Lilia)', 'The tree you planted in the Grove grew branches. Thank you for caring for it. Come see! (Lilia)'],
    3: ['A árvore do clã está quase pronta', 'The clan tree is almost grown', 'A árvore que vocês plantaram no Grove está quase pronta. Obrigada por cuidarem dela. Venham ver! (Lilia)', 'The tree you planted in the Grove is almost grown. Thank you for caring for it. Come see! (Lilia)'],
    4: ['A árvore do clã amadureceu', 'The clan tree is grown', 'A árvore que vocês plantaram no Grove amadureceu. Já dá para colher os frutos. Venham ver! (Lilia)', 'The tree you planted in the Grove is fully grown. Its fruit is ready to harvest. Come see! (Lilia)'],
  }[stage];
  await Promise.all(g.members.map(m => enqueueMail(env, kvs, m, {
    mid: `grove:${g.id}:${marca}`, kind: 'guild-grove', npc: 'lilia', at: Date.now(), bits: 0, emblems: 0,
    titlePt: COPY[0], titleEn: COPY[1], bodyPt: COPY[2], bodyEn: COPY[3],
  }).catch(() => false)));
  // Envio best-effort: a marca é gravada mesmo se todas as cartas falharem (sem nova tentativa, decisão do dono 08/12); o `mid` evita repetir na caixa.
  await kvs.put(avisoKey(g.id), marca, { expirationTtl: PLANTIO_TTL });
}

/** Rega 1x/dia/membro, só com a função 'water' do dia (`funcaoAtribuida`; cliente antigo sem `claSortear` também). `reason`: 'no-plant' | 'grown' | 'no-draw' | 'already-watered'. */
export async function regar(env, g, save, hoje) {
  const s = await estado(env, g, hoje);
  if (!s.planta) return { ok: false, reason: 'no-plant' };
  if (s.cresc.mature) return { ok: false, reason: 'grown' };
  const m = s.membro[save];
  // D2: UMA ação por dia por pessoa, a da função do dia (`funcaoAtribuida`). Cliente antigo regava sem `claSortear`:
  // a função atribuída vale do mesmo jeito (e fica gravada aqui).
  if (funcaoDeHoje(g, m, save, hoje) !== 'water') return { ok: false, reason: 'no-draw' };
  if (m.sorteio?.day !== hoje) m.sorteio = { day: hoje, kind: 'water' };
  if (m.water.includes(hoje)) return { ok: false, reason: 'already-watered' };
  m.water = [...m.water, hoje].slice(-PLANTIO_HIST_MAX);
  await gravarMembro(env, g.id, save, m);
  return { ok: true };
}

/** FNV-1a 32 bits: semente estável do sorteio do dia (sem persistência, sem `Math.random`). */
function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

/**
 * Decisão do dono (01/11/2026): "o servidor sorteia no início do dia uma função para cada". A função do dia é
 * DETERMINÍSTICA por (clã, dia do servidor): exatamente 1 membro 'protect', os demais 'water'. Antes cada um tirava
 * uma moeda na hora, e quem tirava 'protect' depois da proteção do dia já feita ficava sem ação.
 *
 * Candidatos ao 'protect': quem já era membro ANTES de hoje (`g.desde` < hoje, ou sem data). Quem entra no meio do dia
 * recebe 'water' — assim a escolha não muda com a entrada de ninguém. Clã sem nenhum candidato (criado hoje): o
 * primeiro membro da lista, que só cresce no fim.
 * @returns {'water'|'protect'}
 */
export function funcaoAtribuida(g, save, hoje) {
  const membros = Array.isArray(g?.members) ? g.members : [];
  let cands = membros.filter(m => { const d = g.desde?.[m]; return !d || d < hoje; });
  if (!cands.length && membros.length) cands = [membros[0]];
  if (!cands.length) return 'water';
  let protetor = cands[0], menor = hash32(`${g.id}|${hoje}|${cands[0]}`);
  for (const m of cands.slice(1)) {
    const h = hash32(`${g.id}|${hoje}|${m}`);
    if (h < menor || (h === menor && m < protetor)) { menor = h; protetor = m; }
  }
  return protetor === save ? 'protect' : 'water';
}

/** A função de hoje: o que já ficou gravado hoje (sorteio anterior ao deploy, idempotência) ou a atribuída. */
function funcaoDeHoje(g, m, save, hoje) {
  return m.sorteio?.day === hoje ? m.sorteio.kind : funcaoAtribuida(g, save, hoje);
}

/**
 * L5-D2: UMA ação por dia por pessoa — agora ATRIBUÍDA pelo servidor (`funcaoAtribuida`), não moeda. Mesma rota e
 * mesmo formato (`{ ok, kind }`): o cliente que "sorteia" passa a ler a função do dia. Idempotente no dia.
 * `reason`: 'no-plant' | 'grown'.
 */
export async function sortear(env, g, save, hoje) {
  const s = await estado(env, g, hoje);
  if (!s.planta) return { ok: false, reason: 'no-plant' };
  if (s.cresc.mature) return { ok: false, reason: 'grown' };
  const m = s.membro[save];
  if (m.sorteio?.day === hoje) return { ok: true, kind: m.sorteio.kind };
  const kind = funcaoAtribuida(g, save, hoje);
  m.sorteio = { day: hoje, kind };
  await gravarMembro(env, g.id, save, m);
  return { ok: true, kind };
}

/** Proteção: 1 membro por dia (selo `claProt:<gid>:<dia>`, relido como no `guildClaim`). */
export async function proteger(env, g, save, hoje, selo = Math.random().toString(36).slice(2)) {
  const s = await estado(env, g, hoje);
  if (!s.planta) return { ok: false, reason: 'no-plant' };
  if (s.cresc.mature) return { ok: false, reason: 'grown' };
  // D2: só quem tem a função 'protect' hoje protege (1 por clã/dia por construção; o selo abaixo segue de trava).
  const sorteadoHoje = s.membro[save].sorteio?.day === hoje;
  if (funcaoDeHoje(g, s.membro[save], save, hoje) !== 'protect') return { ok: false, reason: 'no-draw' };
  if (s.cresc.todayProtected || await kvOrThrow(env).get(protKey(g.id, hoje))) return { ok: false, reason: 'already-protected' };
  if (!sorteadoHoje) s.membro[save].sorteio = { day: hoje, kind: 'protect' };
  await kvOrThrow(env).put(protKey(g.id, hoje), JSON.stringify({ selo }), { expirationTtl: 86400 * 3 });
  const lido = parse(await kvOrThrow(env).get(protKey(g.id, hoje)));
  if (lido?.selo !== selo) return { ok: false, reason: 'already-protected' };
  const m = s.membro[save];
  m.prot = [...m.prot, hoje].slice(-PLANTIO_HIST_MAX);
  await gravarMembro(env, g.id, save, m);
  return { ok: true };
}

/** `{ especie: {gid, fruit, receipt}|null }`: o selo de cada espécie para esta pessoa nesta semana (dado não confiável). */
async function lerSelos(env, save, semana, especies) {
  const lidos = await Promise.all(especies.map(async e => {
    const r = parse(await kvOrThrow(env).get(seloKey(save, semana, e)));
    return [e, r && typeof r.gid === 'string' && typeof r.receipt === 'string' && r.fruit && typeof r.fruit === 'object' ? { gid: r.gid, fruit: migrarFruto(r.fruit), receipt: r.receipt } : null];
  }));
  return Object.fromEntries(lidos);
}

/** As árvores colhíveis do clã: toda espécie já completada, com o tier da última completada (a regra de nível de sempre). */
export function arvoresColhiveis(completas) {
  return ESPECIES.filter(e => completas[e]?.length).map(e => ({ especie: e, tier: arvoreDe(completas[e], Math.max(...completas[e])).tier }));
}

/**
 * Colhe 1 fruto por ESPÉCIE por semana ISO. `escolha` = a árvore tocada; ausente/inválida (cliente antigo) = a primeira ainda por colher
 * (a da planta corrente primeiro). `reason`: 'no-plant' | 'not-grown' | 'already-harvested'.
 */
export async function colher(env, g, save, hoje, escolha) {
  const s = await estado(env, g, hoje);
  const arvores = arvoresColhiveis(await lerCompletas(env, g.id));
  if (!arvores.length) return { ok: false, reason: (s.planta ?? await lerPlanta(env, g.id)) ? 'not-grown' : 'no-plant' };
  const semana = semanaDoDia(hoje);
  const m = await lerMembro(env, g.id, save);
  const selos = await lerSelos(env, save, semana, arvores.map(a => a.especie));
  // Colhida = selo (em QUALQUER clã) ou registro deste clã (regra antiga migrada).
  const fez = e => !!selos[e] || m.colheitas[e]?.includes(semana);
  const correntes = arvores.filter(a => a.especie === s.planta?.species);
  if (ESPECIES.includes(migrarEspecie(escolha)) && !arvores.some(a => a.especie === migrarEspecie(escolha))) return { ok: false, reason: 'not-grown' };
  const alvo = arvores.find(a => a.especie === migrarEspecie(escolha))
    ?? [...correntes, ...arvores].find(a => !fez(a.especie))
    ?? (m.last && arvores.find(a => a.especie === migrarEspecie(m.last.fruit.especie))) ?? arvores[0];
  const selo = selos[alvo.especie];
  const recibo = selo?.gid === g.id ? { week: semana, ...selo } : selo ? null : m.recibos[alvo.especie];
  // Reentregável: repetir na mesma semana devolve o MESMO fruto/recibo (o app credita 1x por recibo). Selo de OUTRO clã = já colhida.
  if (fez(alvo.especie)) {
    if (recibo?.week === semana) return { ok: true, repeat: true, fruit: recibo.fruit, week: semana, receipt: recibo.receipt };
    return { ok: false, reason: 'already-harvested' };
  }
  const fruit = frutoDe(alvo.especie, alvo.tier);
  const receipt = `${g.id}|${semana}|${alvo.especie}`;
  // Ordem: o selo primeiro. Se a escrita seguinte falhar, repetir no mesmo clã devolve o mesmo recibo (nunca perde o fruto).
  await kvOrThrow(env).put(seloKey(save, semana, alvo.especie), JSON.stringify({ gid: g.id, fruit, receipt }), { expirationTtl: SELO_TTL });
  m.colheitas[alvo.especie] = [...(m.colheitas[alvo.especie] ?? []), semana].slice(-12);
  m.recibos[alvo.especie] = { week: semana, fruit, receipt };
  m.harvest = [...new Set([...m.harvest, semana])].slice(-12); // espelho da regra antiga (servidor antigo lendo o registro)
  m.last = { week: semana, fruit, receipt };
  await gravarMembro(env, g.id, save, m);
  return { ok: true, fruit, week: semana, receipt };
}

/**
 * A VISTA do plantio. Coletiva: nenhum número por pessoa (quem regou, quantos).
 * `stage` 0..4 derivado de dias cuidados; `rainhaRega` binário (`waterOk`).
 */
/** A tarefa de hoje da pessoa (a função atribuída, sorteada ou não, e ainda não feita): 'water' | 'protect' | null. */
function tarefaDe(g, m, eu, hoje, c) {
  if (c.mature) return null;
  if (funcaoDeHoje(g, m, eu, hoje) === 'water') return m.water.includes(hoje) ? null : 'water';
  return m.prot.includes(hoje) || c.todayProtected ? null : 'protect';
}

/** D-135: `nomeDe(save)` resolve o nome público de quem plantou (null = sem nome público).
 * @param {*} env @param {*} g @param {*} eu @param {*} hoje @param {(saveId: string) => Promise<string | null>} [nomeDe] */
export async function vistaDoPlantio(env, g, eu, hoje, nomeDe = async () => null) {
  const s = await estado(env, g, hoje);
  // `completed`: anos completados por espécie, o mesmo para o clã todo (o app deriva o nível do Bosque daqui).
  const base = { season: s.est.estacao, seasonKey: s.est.key, species: s.est.especie, seasonSpecies: s.est.especie, planted: !!s.planta, completed: await lerCompletas(env, g.id) };
  // D-53: "Melhorar" olha a espécie PLANTADA (sem planta, a da estação); `offer` dá, por espécie, se melhora e os Bits do fruto.
  base.offer = Object.fromEntries(ESPECIES.map(sp => { const { nivel } = arvoreDe(base.completed[sp], s.est.ano); return [sp, { upgrade: nivel > 1, level: nivel }]; }));
  base.upgrade = base.offer[s.planta?.species ?? s.est.especie]?.upgrade ?? false;
  const mine = s.membro?.[eu] ?? (await lerMembro(env, g.id, eu));
  // `trees`: cada árvore colhível do clã (espécie completada, qualquer estação) e se EU ainda posso colher esta semana.
  const semana = semanaDoDia(hoje);
  const arvs = arvoresColhiveis(base.completed);
  const selos = await lerSelos(env, eu, semana, arvs.map(a => a.especie));
  base.trees = arvs.map(a => ({ species: a.especie, tier: a.tier, canHarvest: !selos[a.especie] && !mine.colheitas[a.especie]?.includes(semana) }));
  const podeColher = base.trees.some(t => t.canHarvest);
  if (!s.planta) return { ...base, canPlant: true, stage: 0, mature: false, level: null, tier: null, today: { waterOk: false, protectedToday: false }, mine: { wateredToday: false, canHarvest: podeColher } };
  const c = s.cresc;
  const outra = s.planta.season !== s.est.key;
  return {
    ...base, canPlant: outra && c.mature,
    // Planta que atravessou a estação: a vista descreve a PLANTA (estação, espécie, ano do ciclo dela).
    species: s.planta.species,
    ...(outra ? { season: s.planta.season.slice(5), carriedYear: +s.planta.season.slice(0, 4) } : {}),
    plantedBy: s.planta.by ? (await nomeDe(s.planta.by).catch(() => null)) : null,
    plantedByMe: s.planta.by === eu,
    stage: estagioDe(c),
    mature: c.mature,
    progress: Math.round((c.cared / PLANTIO_DIAS) * 100),
    delayed: c.delays > 0,
    level: s.planta.nivel, tier: s.planta.tier,
    today: { waterOk: c.todayWatered, protectedToday: c.todayProtected },
    progressDays: c.cared, totalDays: PLANTIO_DIAS,
    underAttack: !c.mature && !c.todayProtected,
    mine: { wateredToday: mine.water.includes(hoje), canHarvest: podeColher, task: tarefaDe(g, mine, eu, hoje, c), canDraw: !c.mature && mine.sorteio?.day !== hoje },
  };
}
