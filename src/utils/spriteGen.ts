// Cliente de geração de sprite: chama a Function /api/generate-sprite (Gemini)
// e converte a imagem retornada em sprite v-pet DE VERDADE via o Pixelador,
// sem o usuário precisar copiar prompt ou fazer upload.
import { isDesktopStore } from './desktopStore';
import { pixelizeBuffer } from './pixelizer';
import { isSafeSpriteUrl } from './spriteLibrary';
import { aiFetch } from './aiClient';
import { CRYSTAL_ATTEMPT_TIMEOUT_MS } from './evolutionCrystal';
import { UNLOCK_NEEDED_EVENT } from './unlockEvent';
import { classifyCloudSaveStatus, CLOUD_SAVE_POLICY } from './cloudSave';
import { toast } from 'sonner';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

/**
 * Recusas que a PESSOA precisa entender (release/beta-1: "mensagem clara na UI"):
 * o ateliê desligado (`SPRITE_DISABLED`), a forma que já teve a sua vez, o teto da
 * vida, o limite do dia e o limite por conexão. Um aviso calmo por código por
 * sessão — a arte de reserva continua aparecendo, nada quebra.
 */
const RECUSAS_COM_AVISO = new Set(['sprite-disabled', 'sprite-form-cap', 'sprite-lifetime-cap', 'ai-daily-limit', 'ip-sprite-limit']);
const avisadas = new Set<string>();
export function avisarRecusaDeSprite(code: unknown, message: { 'pt-BR': string; en: string } | undefined): boolean {
  if (typeof code !== 'string' || !RECUSAS_COM_AVISO.has(code) || !message || avisadas.has(code)) return false;
  avisadas.add(code);
  const en = String(readLocal(STORAGE_KEYS.LANGUAGE) ?? '').startsWith('en');
  toast(en ? message.en : message['pt-BR']);
  return true;
}

/** O texto calmo da recusa por conta não paga, nos dois idiomas (sem culpa nem cobrança). */
export const AVISO_CONTA_NAO_PAGA = {
  en: 'Drawing your own Soulmon needs the full account. Your stand-in art stays until then.',
  'pt-BR': 'Desenhar o seu próprio Soulmon pede a conta completa. A arte de reserva fica até lá.',
  acao: { en: 'Unlock', 'pt-BR': 'Desbloquear' },
} as const;
let avisouContaNaoPaga = false;
/**
 * Avisa UMA vez por sessão que a geração parou por conta não paga e oferece o desbloqueio (a ação do aviso abre o
 * modal existente). Só o jogo chama isto: o ritual de nascimento mostra o aviso na própria tela (`SoulmonOnboarding`).
 */
export function avisarContaNaoPaga(): boolean {
  if (avisouContaNaoPaga) return false;
  avisouContaNaoPaga = true;
  const en = String(readLocal(STORAGE_KEYS.LANGUAGE) ?? '').startsWith('en');
  toast(en ? AVISO_CONTA_NAO_PAGA.en : AVISO_CONTA_NAO_PAGA['pt-BR'], {
    duration: 9000,
    action: isDesktopStore() ? undefined : {
      label: en ? AVISO_CONTA_NAO_PAGA.acao.en : AVISO_CONTA_NAO_PAGA.acao['pt-BR'],
      onClick: () => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(UNLOCK_NEEDED_EVENT)); },
    },
  });
  return true;
}
/** Só para teste. */
export function _resetAvisoContaNaoPaga(): void { avisouContaNaoPaga = false; }
/** Só para teste. */
export function _resetAvisosDeSprite(): void { avisadas.clear(); }

export interface SpriteGenOptions {
  grid?: number;          // lado do grid final (default 16)
  colors?: number;        // teto de cores (default 4)
  transparentBg?: boolean; // remove fundo (default true; prompts usam fundo preto)
  scale?: number;         // ampliação do PNG final (default 16 → 256px em 16x16)
}

/**
 * Por que a geração parou. **409 e 402 são contratos DIFERENTES** e o cliente
 * não pode confundi-los (`custo-geracao-sprite.md` §5 + `_aiGuard.js:217-256`):
 *
 *  - `lifetime-cap` (**402**) — a CONTA estourou o teto vitalício. Para para
 *    sempre, em todas as formas.
 *  - `form-cap` (**409**) — ESTA forma esgotou as 3 tentativas dela
 *    (`perFormLifetime`). A conta segue inteira; as outras dez formas
 *    continuam abertas. Tratar isto como 402 desligaria a árvore toda por
 *    causa de um galho — a punição no clímax que o teto por forma existe para
 *    evitar (`spec-geracao-incremental.md` §3.4).
 *
 * `pending` (**202**) **não é erro**: outro aparelho está gerando a mesma
 * forma. O visor fica na reserva e a gente repergunta depois.
 *
 * **401 e 403 também são contratos diferentes** (item 0.2 do
 * `preparo-fatia1.md`), e os nomes vêm EMPRESTADOS de `cloudSave.ts` em vez de
 * inventados aqui — um segundo dicionário para o mesmo par de códigos HTTP
 * divergiria em silêncio, e a copy de produto (§0.4) passaria a depender de
 * qual arquivo quem escreve tiver aberto:
 *
 *  - `auth` (**401**) — o token venceu. O SDK do Firebase renova sozinho de
 *    hora em hora, então retentar AJUDA; só a insistência é que vira "faça
 *    login".
 *  - `identity` (**403**) — o token é bom, o `SAVE_ID` do aparelho é que não é
 *    o derivado do e-mail. Retentar dá 403 de novo e re-login TAMBÉM não
 *    conserta — quem conserta é `reconcileSaveId`. Colapsar isto em `auth`
 *    manda o jogador logar de novo para tomar 403 de novo, para sempre.
 *
 * Enquanto o `_aiGuard.js` estiver com `enforced: false` nenhum dos dois
 * aparece; o dia em que a fatia 1 ligar o gate, eles aparecem os dois de uma
 * vez, e é tarde para descobrir a diferença ali.
 */
export type SpriteGenReason =
  | 'pending'
  | 'paid-required'
  | 'lifetime-cap'
  | 'form-cap'
  | 'daily-limit'
  | 'budget'
  | 'not-configured'
  | 'auth'
  | 'identity'
  | 'error';

export class SpriteGenError extends Error {
  readonly reason: SpriteGenReason;
  readonly status: number;
  /** Segundos sugeridos pelo servidor para repergunta (só no 202). */
  readonly retryAfter?: number;
  /** Mensagem PT/EN do servidor, quando existir (`AI_REFUSAL_MESSAGES`). */
  readonly serverMessage?: { 'pt-BR': string; en: string };

  constructor(
    reason: SpriteGenReason,
    status: number,
    message: string,
    extra: { retryAfter?: number; serverMessage?: { 'pt-BR': string; en: string } } = {},
  ) {
    super(message);
    this.name = 'SpriteGenError';
    this.reason = reason;
    this.status = status;
    this.retryAfter = extra.retryAfter;
    this.serverMessage = extra.serverMessage;
  }

  /**
   * Retentar tem chance de mudar alguma coisa?
   *
   * Nas duas razões que este arquivo COMPARTILHA com `cloudSave.ts`, quem
   * responde é a `CLOUD_SAVE_POLICY` — a decisão de retentar 401 e 403 é a
   * mesma decisão, e escrevê-la duas vezes é garantir que uma delas envelheça.
   * Nas demais, o motivo é de produto (cota, teto por forma, orçamento) e a
   * política é local: porta que acabou de fechar não reabre por insistência.
   */
  get retryable(): boolean {
    const compartilhada = POLITICA_COMPARTILHADA[this.reason];
    return compartilhada ? compartilhada.retentavel : this.reason === 'error';
  }
}

/** As razões que `spriteGen` e `cloudSave` nomeiam do MESMO jeito. */
const POLITICA_COMPARTILHADA: Partial<Record<SpriteGenReason, { retentavel: boolean }>> = {
  auth: CLOUD_SAVE_POLICY.auth,
  identity: CLOUD_SAVE_POLICY.identity,
};

/** O 402 do servidor para quem NÃO é conta paga (`requirePaidTier`, `generate-sprite.js`). */
export const PAID_TIER_REQUIRED = 'paid-tier-required';

/** Traduz o par (status, `error`) do servidor no motivo do cliente. */
function reasonFor(status: number, code: unknown): SpriteGenReason {
  if (status === 202) return 'pending';
  // 402 tem DOIS sentidos: a conta não é paga (`paid-tier-required`: abre o desbloqueio, nada se esgotou) e o teto
  // vitalício (`sprite-lifetime-cap`: para para sempre). Tratar tudo como teto escondia a causa de quem só precisa pagar.
  if (status === 402) return code === PAID_TIER_REQUIRED ? 'paid-required' : 'lifetime-cap';
  if (status === 409) return 'form-cap';
  if (status === 429) return 'daily-limit';
  // 401/403: o classificador do save é a fonte única. Ele não serve para os
  // outros códigos — 409 lá é `conflict` de revisão, aqui é teto POR FORMA —,
  // por isso a delegação é ESTREITA e vem depois dos casos de produto.
  if (status === 401 || status === 403) {
    return classifyCloudSaveStatus(status) as 'auth' | 'identity';
  }
  if (status === 503) {
    return code === 'ai-monthly-budget-reached' || code === 'ai-daily-budget-reached'
      ? 'budget'
      : 'not-configured';
  }
  return 'error';
}

export interface RequestSpriteOptions {
  /** Cadeia de evolução (Higgsfield image2image): o sprite do nível anterior. */
  referenceImageUrls?: string[];
  /** Prompt SEM as referências de gênero. O servidor só usa este se a primeira
   *  tentativa (com referências) for RECUSADA — ver generate-sprite.js. */
  promptFallback?: string;
  /**
   * A forma da árvore que está sendo desenhada (`rookie`,
   * `champion-power`, …, `ultra`).
   *
   * ⚠️ **Sem isto o teto POR FORMA não tem o que separar.** O servidor já lê e
   * repassa `formId` (`generate-sprite.js:181,205`) e já implementa
   * `perFormLifetime: 3` (`_aiGuard.js:157,217-256`), mas por decisão
   * consciente (`_aiGuard.js:179-186`) a ausência não destrava nada — só deixa
   * de haver disjuntor local, e um loop de retentativa numa forma só passa a
   * consumir o vitalício de 26 da conta inteira.
   */
  formId?: string;
  /**
   * "Gerar Soulmon" (teste fechado, 23/10/2026): pede um desenho NOVO mesmo com a forma já no cache do servidor.
   * Só o servidor decide: exige autorização do save, conta habilitada (`tierOk`) e respeita os tetos por forma e da conta.
   */
  regenerate?: boolean;
  /**
   * "Gerar de novo" a aparência (rodada 5, `functions/api/_spriteRegen.js`): sorteio PAGO em Créditos da forma atual. O servidor debita ANTES
   * (idempotente por `opId`), devolve se falhar e confere a cota do mês e o tier. `opId` = um id por GESTO (retry com o mesmo id não cobra de novo).
   * Neste modo os erros NÃO viram avisos globais nem `SpriteGenReason`: o `SpriteGenError` leva o código do servidor em `message`.
   */
  regenPaid?: { opId: string };
  /** Forma pedida pelo uso de uma poção: o servidor não devolve a arte-base recente no lugar da alternativa. */
  pocao?: boolean;
  signal?: AbortSignal;
  /** Teto de espera do pedido (padrão `SPRITE_REQUEST_TIMEOUT_MS`). A cena da poção usa um menor. */
  timeoutMs?: number;
}

/** Sem resposta do servidor depois disto o pedido é abortado (antes ficava pendurado para sempre e prendia o cristal da evolução). */
export const SPRITE_REQUEST_TIMEOUT_MS = CRYSTAL_ATTEMPT_TIMEOUT_MS;

/**
 * Sinal que aborta quando passa `ms` OU quando `externo` aborta. Feito à mão (AbortController + setTimeout): `AbortSignal.timeout`/`any` somem em
 * WebView antigo e, sem eles, o teto simplesmente deixava de existir (QA 06/12/2026). Chame `limpar()` ao terminar.
 */
export function sinalComTeto(ms: number, externo?: AbortSignal): { signal: AbortSignal; estourou: () => boolean; limpar: () => void } {
  const c = new AbortController();
  let estourou = false;
  const t = setTimeout(() => { estourou = true; c.abort(); }, ms);
  const aoExterno = () => c.abort();
  if (externo?.aborted) c.abort(); else externo?.addEventListener('abort', aoExterno, { once: true });
  return { signal: c.signal, estourou: () => estourou, limpar: () => { clearTimeout(t); externo?.removeEventListener('abort', aoExterno); } };
}

/** Chama o backend e devolve a imagem crua (URL/data URL) gerada pela IA. */
export async function requestSprite(
  prompt: string,
  options: RequestSpriteOptions = {},
): Promise<{ image: string; provider?: string; cached?: boolean; credits?: number }> {
  const teto = sinalComTeto(options.timeoutMs ?? SPRITE_REQUEST_TIMEOUT_MS, options.signal);
  try { return await pedirSprite(prompt, options, teto); } finally { teto.limpar(); }
}

async function pedirSprite(
  prompt: string,
  options: RequestSpriteOptions,
  teto: ReturnType<typeof sinalComTeto>,
): Promise<{ image: string; provider?: string; cached?: boolean; credits?: number }> {
  const { referenceImageUrls, promptFallback, formId, regenerate, regenPaid, pocao, signal, timeoutMs = SPRITE_REQUEST_TIMEOUT_MS } = options;
  // aiFetch acrescenta o saveId e o token — o servidor recusa sem eles
  // (_aiGuard.js). Esta é a rota que custa dinheiro de verdade.
  let res: Response;
  try {
    // `undefined` some no JSON: só vai o que foi pedido. Chaves literais (não spread) para a lista de `ia.camposEnviados.contract.test.ts` ser verificável.
    res = await aiFetch(
      '/api/generate-sprite',
      { prompt, referenceImageUrls, promptFallback, formId, regenerate: regenerate ? true : undefined, regenPaid: regenPaid ? true : undefined, opId: regenPaid?.opId, pocao: pocao ? true : undefined },
      { signal: teto.signal },
    );
  } catch (err) {
    if (teto.estourou()) console.warn('[sprite] sem resposta em', timeoutMs / 1000, 's', formId);
    // Estourou o tempo: o servidor está lento/pendurado — é "demora" (status 408, conta no cristal), não rede fora (status 0).
    if (teto.estourou() && !signal?.aborted) throw new SpriteGenError('error', 408, 'timeout');
    // Rede caiu antes de chegar ao servidor: nada foi cobrado, nada consome
    // teto (`custo-geracao-sprite.md` §6, "offline não consome nada").
    throw new SpriteGenError('error', 0, err instanceof Error ? err.message : 'network error');
  }

  const body = (await res.json().catch(() => ({}))) as {
    image?: string;
    provider?: string;
    cached?: boolean;
    pending?: boolean;
    retryAfter?: number;
    error?: string;
    message?: { 'pt-BR': string; en: string };
    credits?: number;
  };

  if (res.status === 202 || body.pending) {
    throw new SpriteGenError('pending', 202, body.error || 'another device is generating', {
      retryAfter: body.retryAfter,
      serverMessage: body.message,
    });
  }
  if (!res.ok && regenPaid) {
    throw new SpriteGenError('error', res.status, body.error || `regen failed (${res.status})`);
  }
  if (!res.ok) {
    // No bb quem avisa é `useBBExclusivo` (não há arte de reserva para a conta paga).
    if (!(formId === 'bb' && body.error === 'sprite-form-cap')) avisarRecusaDeSprite(body.error, body.message);
    throw new SpriteGenError(
      reasonFor(res.status, body.error),
      res.status,
      body.error || `sprite generation failed (${res.status})`,
      { serverMessage: body.message },
    );
  }
  if (!body.image) throw new SpriteGenError('error', res.status, 'empty image');
  return {
    image: body.image,
    provider: body.provider,
    cached: body.cached,
    ...(typeof body.credits === 'number' && Number.isFinite(body.credits) ? { credits: body.credits } : {}),
  };
}

/**
 * Carrega uma data URL num HTMLImageElement.
 *
 * **F-1, segunda porta** (`auditoria-cliente.md`): `img.src = src` e um
 * `<img src>` de verdade, e o `src` veio da REDE (`requestSprite` ->
 * `body.image`). Nao executa script -- `<img>` nunca executou `javascript:`
 * nem `data:text/html` --, mas dispara um GET para o host de quem controlou a
 * resposta, que e o mesmo beacon do achado. A guarda e **a mesma funcao** do
 * acervo (`isSafeSpriteUrl`): um segundo dicionario de esquema divergiria em
 * silencio, exatamente o erro que `SpriteFailKind` evita ao emprestar os nomes
 * de `cloudSave.ts`.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!isSafeSpriteUrl(src)) {
      reject(new Error('image url: esquema fora da allowlist'));
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('could not decode image'));
    img.src = src;
  });
}

/**
 * Pixeliza uma imagem (data URL) em sprite v-pet: recorte quadrado central →
 * redução ao grid → quantização de paleta → reamplia com pixels duros.
 * Roda no browser (usa <canvas>).
 */
export async function pixelizeDataUrl(dataUrl: string, opts: SpriteGenOptions = {}): Promise<string> {
  const grid = opts.grid ?? 16;
  const colors = opts.colors ?? 4;
  const transparentBg = opts.transparentBg ?? true;
  const scale = opts.scale ?? 16;

  const img = await loadImage(dataUrl);
  const small = document.createElement('canvas');
  small.width = grid;
  small.height = grid;
  const ctx = small.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, grid, grid);

  const buf = ctx.getImageData(0, 0, grid, grid);
  pixelizeBuffer(buf.data, grid, grid, { colors, transparentBg });
  ctx.putImageData(buf, 0, 0);

  const out = document.createElement('canvas');
  out.width = grid * scale;
  out.height = grid * scale;
  const octx = out.getContext('2d');
  if (!octx) throw new Error('canvas unavailable');
  octx.imageSmoothingEnabled = false;
  octx.drawImage(small, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

/** Gera + pixeliza um único prompt. Devolve o sprite final (data URL). */
export async function generateSprite(
  prompt: string,
  opts?: SpriteGenOptions,
  promptFallback?: string,
  /** Ver `RequestSpriteOptions.formId` — é o que liga o teto por forma. */
  formId?: string,
): Promise<string> {
  const { image } = await requestSprite(prompt, { promptFallback, formId });
  return pixelizeDataUrl(image, opts);
}

export interface StagePrompt { key: string; prompt: string; promptFallback?: string; formId?: string }
export interface StageSprite { key: string; sprite: string }

/**
 * Gera as N formas em sequência (evita rajada de chamadas simultâneas ao
 * backend), reportando progresso. Retorna o que conseguiu; erros por forma
 * são acumulados sem abortar as demais.
 */
export async function generateAllSprites(
  stages: StagePrompt[],
  opts: SpriteGenOptions & { onProgress?: (done: number, total: number, key: string) => void } = {},
): Promise<{ sprites: StageSprite[]; errors: Array<{ key: string; message: string }> }> {
  const sprites: StageSprite[] = [];
  const errors: Array<{ key: string; message: string }> = [];
  for (let i = 0; i < stages.length; i++) {
    const { key, prompt, promptFallback, formId } = stages[i];
    try {
      const sprite = await generateSprite(prompt, opts, promptFallback, formId);
      sprites.push({ key, sprite });
    } catch (err) {
      errors.push({ key, message: err instanceof Error ? err.message : String(err) });
    }
    opts.onProgress?.(i + 1, stages.length, key);
  }
  return { sprites, errors };
}
