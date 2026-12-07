// PROTOCOLO DE FALHA DE GERAÇÃO (dono aprovou em 06/12/2026; `docs/design/PROTOCOLO-FALHA-GERACAO.md`).
// Funções puras + chave KV; o endpoint é `gen-fail.js`. Só metadado: sem e-mail, prompt, imagem ou IP.
//
// Chave `genfail:<idDaConta>:<forma>` (SEM o dia, ao contrário da proposta: uma espera que atravessa a meia-noite
// continua um registro só e o `ok` apaga exatamente ele). TTL 30 dias.

export const GENFAIL_PREFIX = 'genfail:';
export const GENFAIL_TTL = 30 * 24 * 60 * 60;
/** Mínimo entre duas escritas da MESMA conta (o cliente repete a cada 10 min). */
export const GENFAIL_WRITE_GAP_S = 540;
export const ALERT_FAILS = 3;
export const ALERT_WAIT_MS = 60 * 60_000;
/** Contas distintas com o mesmo tipo de falha no mesmo dia = provedor fora. */
export const ALERT_ACCOUNTS = 3;
export const MAX_BODY = 1024;
export const TIPOS = ['form-cap', 'lifetime-cap', 'paid-required', 'daily-limit', 'budget', 'auth', 'identity', 'offline', 'error'];
export const PLATAFORMAS = ['exe', 'android', 'pwa'];
const FORMA_RE = /^(?:bb|rookie|(?:ultra|(?:champion|ultimate|mega)-(?:power|harmony|benevolence))(?:@[a-z_]{2,24})?)$/;
const VER_RE = /^[0-9A-Za-z.+-]{1,32}$/;
const ESTAGIOS = ['bb', 'rookie', 'champion', 'ultimate', 'mega', 'ultra'];
const CAMPOS = ['id', 'forma', 'estagio', 'tipo', 'falhas', 'versaoApp', 'plataforma', 'ok'];

export const genFailKey = (id, forma) => `${GENFAIL_PREFIX}${id}:${forma}`;

/** Allowlist: campo desconhecido derruba o relato. `ok:true` = a forma chegou, apaga o registro. */
export function sanitizeGenFail(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  if (Object.keys(body).some(k => !CAMPOS.includes(k))) return null;
  if (typeof body.forma !== 'string' || !FORMA_RE.test(body.forma)) return null;
  if (body.ok === true) return { forma: body.forma, ok: true };
  if (body.ok !== undefined) return null;
  if (!ESTAGIOS.includes(body.estagio) || !TIPOS.includes(body.tipo)) return null;
  const falhas = Number(body.falhas);
  if (!Number.isInteger(falhas) || falhas < 1 || falhas > 10_000) return null;
  if (typeof body.versaoApp !== 'string' || !VER_RE.test(body.versaoApp)) return null;
  if (!PLATAFORMAS.includes(body.plataforma)) return null;
  return { forma: body.forma, estagio: body.estagio, tipo: body.tipo, falhas, versaoApp: body.versaoApp, plataforma: body.plataforma };
}

/** Une o relato novo ao registro anterior (`primeiraEm` nunca muda; `falhas` nunca desce). */
export function mergeGenFail(anterior, relato, now) {
  return {
    ...relato,
    falhas: Math.max(relato.falhas, anterior?.falhas ?? 0),
    primeiraEm: typeof anterior?.primeiraEm === 'number' ? anterior.primeiraEm : now,
    ultimaEm: now,
  };
}

/** O que merece push: 3+ falhas, ou 1 h esperando. */
export const deveAlertarConta = (r) => r.falhas >= ALERT_FAILS || r.ultimaEm - r.primeiraEm >= ALERT_WAIT_MS;

/** Visão do painel: só o prefixo da conta (como `/gm/reviews`). */
export function genFailView(key, r, now) {
  const [id, forma] = key.slice(GENFAIL_PREFIX.length).split(':');
  return {
    conta: String(id).slice(0, 8), forma: r.forma ?? forma, estagio: r.estagio, tipo: r.tipo, falhas: r.falhas,
    primeiraEm: r.primeiraEm, ultimaEm: r.ultimaEm, esperaMs: Math.max(0, now - r.primeiraEm), versaoApp: r.versaoApp, plataforma: r.plataforma,
  };
}
