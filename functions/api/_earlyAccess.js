// PRÊMIOS DO EARLY ACCESS no servidor (29/11/2026) — a AUTORIDADE. Regras e ids espelham `src/utils/earlyAccess.ts` (paridade testada).
// Dia ativo = dia (Brasília) com ≥ 1 conclusão no save recebido (`completedTasks[].completedAt` ou `activityLog[]`), entre 01/12 e 31/12/2026.
// Um dia NOVO só entra se o instante não está no futuro do relógio do SERVIDOR e é de no máximo `EA_ATRASO_DIAS` dias atrás (sincronização
// offline). Dia e prêmio já gravados nunca saem. `eaDias`/`eaPremios` do cliente são ignorados, e a posse de um id do early access que o
// servidor não concedeu é retirada do save. LIMITE HONESTO: o horário da conclusão é escrito pelo cliente (como o resto do save); a janela de
// atraso limita um save forjado a 4 dias de uma vez, e 21 dias exigem sincronizações em pelo menos duas semanas reais. Cosmético puro.
export const EA_INICIO_MS = Date.UTC(2026, 11, 1, 3);
export const EA_FIM_MS = Date.UTC(2027, 0, 1, 3);
export const EA_ATRASO_DIAS = 3;
const FOLGA_RELOGIO_MS = 10 * 60 * 1000;
export const EA_MARCOS = [
  { dias: 3, premio: 'ea-fundo', campo: 'ownedBackgrounds' },
  { dias: 7, premio: 'ea-moldura', campo: 'ownedFrames' },
  { dias: 14, premio: 'ea_dezembro', campo: 'widgetFramesOwned' },
  { dias: 21, premio: 'furn-ea-farol', campo: 'ownedFurniture' },
];
export const EA_PREMIOS = EA_MARCOS.map((m) => m.premio);
const DIA = /^2026-12-(0[1-9]|[12]\d|3[01])$/;

/** Dia ISO em Brasília (UTC-3). */
export const diaBrasilia = (ms) => new Date(ms - 3 * 3600_000).toISOString().slice(0, 10);

const dias = (v) => (Array.isArray(v) ? v.filter((d) => typeof d === 'string' && DIA.test(d)) : []);
const ids = (v) => (Array.isArray(v) ? EA_PREMIOS.filter((id) => v.includes(id)) : []);

/** Dias com conclusão que o save recebido mostra e que o relógio do servidor aceita agora. */
function diasDoSave(state, agora) {
  const piso = diaBrasilia(agora - EA_ATRASO_DIAS * 86400_000);
  const out = [];
  const instantes = [
    ...(Array.isArray(state.completedTasks) ? state.completedTasks.map((t) => t?.completedAt) : []),
    ...(Array.isArray(state.activityLog) ? state.activityLog : []),
  ];
  for (const raw of instantes) {
    if (typeof raw !== 'string') continue;
    const ms = Date.parse(raw);
    if (!(ms >= EA_INICIO_MS && ms < EA_FIM_MS && ms <= agora + FOLGA_RELOGIO_MS)) continue;
    const d = diaBrasilia(ms);
    if (d >= piso) out.push(d);
  }
  return out;
}

/**
 * Aplica a regra ao `state` que vai ser gravado (muta e devolve). `gravado` = o save já no KV (ou undefined).
 * `info` = o que a resposta do POST devolve ao cliente (`null` antes do evento e sem nada gravado).
 */
export function enforceEarlyAccess(state, gravado, agora) {
  const d = [...new Set([...dias(gravado?.eaDias), ...(agora >= EA_INICIO_MS ? diasDoSave(state, agora) : [])])].sort();
  const antes = ids(gravado?.eaPremios);
  const premios = EA_MARCOS.filter((m) => antes.includes(m.premio) || d.length >= m.dias).map((m) => m.premio);
  const avisados = EA_PREMIOS.filter((id) => premios.includes(id)
    && (ids(state.eaAvisados).includes(id) || ids(gravado?.eaAvisados).includes(id)));
  for (const { premio, campo } of EA_MARCOS) {
    const lista = Array.isArray(state[campo]) ? state[campo] : undefined;
    if (premios.includes(premio)) {
      if (!lista?.includes(premio)) state[campo] = [...(lista ?? []), premio];
    } else if (lista?.includes(premio)) state[campo] = lista.filter((x) => x !== premio);
  }
  if (d.length) state.eaDias = d; else delete state.eaDias;
  if (premios.length) state.eaPremios = premios; else delete state.eaPremios;
  if (avisados.length) state.eaAvisados = avisados; else delete state.eaAvisados;
  const info = agora >= EA_INICIO_MS || d.length ? { dias: d, premios } : null;
  return { state, info };
}
