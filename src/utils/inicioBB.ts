/**
 * INÍCIO BB (dono, 17/11/2026; REGISTRO §472). Dono único das regras do começo novo:
 *
 *  · Todo save NOVO nasce BB (`bbStage.initialStageForNewSave`). Pago (ou BETA_EMAILS) = BB EXCLUSIVO gerado
 *    (`bbNascimento.gerarBBExclusivo`, D31), com o pool de reserva; quem recusa assinar = BB do POOL (D30) e um
 *    inicial pronto (`StarterId`) como rookie.
 *  · O onboarding termina numa tela "pronto em breve" e o jogo abre NA HORA, com o Soulmon no cristal. Quando o BB fica
 *    pronto, a Home abre o CHOCAR em tela cheia (`components/ChocarBB.tsx`); a apresentação só aparece com a arte carregada.
 *  · O "ainda vai chocar" é POR APARELHO (`STORAGE_KEYS.BB_NASCIMENTO`), sem campo novo no save: outro aparelho já vê o BB.
 *  · BB → rookie é grátis para todos; rookie → champion pede conta paga (D8, `evolutionPaywall.ts`), também para o inicial
 *    que nasceu BB. A marca de "nasceu BB" é o próprio save (`unlockedEvolutions` contém `'bb'`), sem campo novo.
 */
import { isBBStage, BB_STAGE } from './bbStage';
import { temResetGeral, semBBProprio } from '../../functions/api/_resetGeral.js';
import { evolutionPaywalled } from './evolutionPaywall';
import { SPRITE_FORM_ATTEMPT_CAP, isAccountCapped, isFormCapped, type SpriteLibrary } from './spriteLibrary';
import { GOLDEN_GLITCHTAMA_EMOJI } from './goldenGlitchtama';
import { isStarterId, STARTER_IDS, type StarterId } from './sprites';
import { STARTER_ELEMENT } from './starterElements';
import { readJson, removeLocal, writeJson } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

/** O save nasceu BB? Saves de antes do Início BB nunca têm `'bb'` em `unlockedEvolutions`. */
export function nasceuBB(s: { unlockedEvolutions?: readonly string[] | null; evolutionStage?: unknown }): boolean {
  return isBBStage(s.evolutionStage) || (s.unlockedEvolutions ?? []).includes(BB_STAGE);
}

/**
 * D8 para quem nasceu BB (ou com o interruptor do Velado): grátis evolui BB → rookie; do rookie em diante pede conta paga.
 * Quem NÃO nasceu BB e não tem o interruptor fica como sempre (nunca travado por aqui).
 */
export function evolucaoPaga(veladoOn: boolean, s: { accountTier?: 'demo' | 'paid'; evolutionStage: string; unlockedEvolutions?: readonly string[] | null }): boolean {
  return evolutionPaywalled({ velado: veladoOn || nasceuBB(s), accountTier: s.accountTier, evolutionStage: s.evolutionStage });
}

/** Os 5 iniciais não evoluem (um sprite só, 14/10/2026), EXCETO o BB que vai virar o inicial (BB → rookie). */
export function inicialNaoEvolui(demoCharacterId: unknown, stage: unknown): boolean {
  return isStarterId(demoCharacterId) && !isBBStage(stage);
}

/**
 * Conta PAGA que ainda está com um inicial (comprou depois de nascer e não fez o ritual): o inicial não evolui, então a Home
 * mostra o mesmo botão Evoluir com a barra cheia e o toque abre o ritual de revelação (dono, 29/11/2026, spec 13).
 */
export function revelacaoPendente(s: { accountTier?: 'demo' | 'paid'; demoCharacterId?: unknown; evolutionStage: unknown; receptaculo?: { elemento: string } }): boolean {
  // D-32: o receptáculo pago (Soul Link comprado, ritual ainda não feito) também espera a revelação da Rookie própria.
  return s.accountTier === 'paid' && (inicialNaoEvolui(s.demoCharacterId, s.evolutionStage) || Boolean(s.receptaculo));
}

/**
 * D-32 (dono, 09/12/2026): depois do ritual sem imagem, Evoluir espera a arte da Rookie própria. Saída para não prender: teto
 * da conta ou da forma, ou `SPRITE_FORM_ATTEMPT_CAP` falhas (offline não conta).
 */
export function esperandoRookiePropria(s: { aguardaRookiePropria?: boolean; evolutionStage: unknown; spriteLibrary?: SpriteLibrary }): boolean {
  if (!s.aguardaRookiePropria || s.evolutionStage !== 'rookie') return false;
  const lib = s.spriteLibrary;
  if (!lib) return true;
  return !lib.sprites.rookie && !isAccountCapped(lib) && !isFormCapped(lib, 'rookie')
    && (lib.failures.rookie?.attempts ?? 0) < SPRITE_FORM_ATTEMPT_CAP;
}

function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** O inicial que o BB grátis vira no rookie: determinístico pela semente (e-mail/nome), para a mesma conta cair no mesmo. */
export function inicialDoBB(semente: string): StarterId {
  return STARTER_IDS[hash32(`inicio-bb:${semente}`) % STARTER_IDS.length];
}

/** O elemento do inicial, que filtra o sorteio do BB do pool (o BB tem o elemento do rookie que ele vai virar). */
export function elementoDoInicial(id: StarterId): string {
  return STARTER_ELEMENT[id];
}

/** O elemento do BB grátis: o do Oráculo no receptáculo (D-27), senão o do inicial, senão o dominante do save. */
export function elementoDoBB(s: { receptaculo?: { elemento: string }; demoCharacterId?: unknown; soulmonMeta?: { dominantElement?: string } }): string | undefined {
  return s.receptaculo?.elemento ?? (isStarterId(s.demoCharacterId) ? STARTER_ELEMENT[s.demoCharacterId] : s.soulmonMeta?.dominantElement);
}

export interface BBNascimento {
  /** Entrou pagando (compra confirmada pelo servidor ou BETA_EMAILS): pede o BB exclusivo. */
  pago: boolean;
  /** O prompt do estágio bb (`creature.bbPrompts`), só no pago. */
  prompts?: { imagePrompt: string; imagePromptFallback: string };
}

/** Leitura tolerante do marcador (localStorage é dado não confiável). Lixo = `null` (nada a chocar). */
export function sanitizeBBNascimento(raw: unknown): BBNascimento | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const p = r.prompts as Record<string, unknown> | undefined;
  const prompts = p && typeof p.imagePrompt === 'string' && p.imagePrompt
    ? { imagePrompt: p.imagePrompt, imagePromptFallback: typeof p.imagePromptFallback === 'string' ? p.imagePromptFallback : p.imagePrompt }
    : undefined;
  return { pago: r.pago === true, ...(prompts ? { prompts } : {}) };
}

export function lerBBNascimento(): BBNascimento | null {
  return sanitizeBBNascimento(readJson<unknown>(STORAGE_KEYS.BB_NASCIMENTO, null));
}
export function gravarBBNascimento(v: BBNascimento): void {
  writeJson(STORAGE_KEYS.BB_NASCIMENTO, v);
}
export function limparBBNascimento(): void {
  removeLocal(STORAGE_KEYS.BB_NASCIMENTO, { silent: true });
}

/** Veterano que voltou ao BB pelo reset geral não tem marcador nem arte do BB: precisa dos dois para chocar. */
export function veteranoPrecisaChocar(s: { grants?: Record<string, unknown>; evolutionStage?: unknown }, spriteBB: string | undefined | null, marcador: BBNascimento | null): boolean {
  return !marcador && !spriteBB && isBBStage(s.evolutionStage) && temResetGeral(s);
}

/** Prefixo que transforma o prompt do rookie na versão bebê (veterano não tem `bbPrompts` no save). */
const COMO_BEBE = 'Draw the BABY version of the creature described below: a tiny newborn baby creature, very round and chubby, soft blob-like body, '
  + 'the smallest, cutest form of its species. Keep the same species, colors and markings; ignore the age, size and pose of the description. ';

export interface IdentidadeBB { imagePrompt: string; imagePromptFallback: string; referencia?: string }

/** De que se desenha o BB exclusivo: os prompts do nascimento, ou o rookie do save. Sem nenhum (inicial/demo) = null: não gera. */
export function identidadeDoBB(
  s: { soulmonStages?: readonly { stage: string; imagePrompt?: string; imagePromptFallback?: string }[] | null; spriteLibrary?: { sprites?: Record<string, { url?: string } | undefined> } | null },
  marcador: BBNascimento | null,
): IdentidadeBB | null {
  if (marcador?.prompts) return marcador.prompts;
  const r = s.soulmonStages?.find(st => st.stage === 'rookie');
  if (!r?.imagePrompt) return null;
  const referencia = s.spriteLibrary?.sprites?.rookie?.url;
  return {
    imagePrompt: COMO_BEBE + r.imagePrompt,
    imagePromptFallback: COMO_BEBE + (r.imagePromptFallback || r.imagePrompt),
    ...(referencia ? { referencia } : {}),
  };
}

/**
 * Há BB exclusivo a pedir? No cristal sem arte (nascimento), ou save do reset sem BB próprio (sem arte ou do pool), em
 * qualquer estágio. QUEM recebe (conta completa) é o entitlement do servidor que diz, nunca este predicado.
 */
export function bbExclusivoPendente(
  s: Parameters<typeof identidadeDoBB>[0] & { grants?: Record<string, unknown>; bbGenerico?: boolean },
  noCristalSemArte: boolean,
): boolean {
  return noCristalSemArte || (!s.bbGenerico && temResetGeral(s) && semBBProprio(s) && !!identidadeDoBB(s, null));
}

/**
 * A pessoa ficou com o bebê genérico (§P5-BB-DEMORA): marca no save (a troca automática não roda mais, em nenhum aparelho) e,
 * se o SERVIDOR concedeu, entrega o Golden Glitchtama. Idempotente: com a marca já no save, nada muda.
 */
export function aplicarBBGenerico<T extends { bbGenerico?: boolean; goldenGlitchtamaUsadoEm?: number; foodInventory: Record<string, number> }>(s: T, dourado: boolean): T {
  if (s.bbGenerico) return s;
  return {
    ...s, bbGenerico: true,
    // Soma: o pacote mensal também dá Golden (o servidor limita o estoque ao concedido; `bbGenerico` garante uma vez só).
    ...(dourado ? { foodInventory: { ...s.foodInventory, [GOLDEN_GLITCHTAMA_EMOJI]: (s.foodInventory[GOLDEN_GLITCHTAMA_EMOJI] ?? 0) + 1 } } : {}),
  };
}

/** O Soulmon ainda está no cristal esperando o chocar (com ou sem a arte do BB pronta). */
export function aguardandoChocar(marcador: BBNascimento | null, stage: unknown): boolean {
  return !!marcador && isBBStage(stage);
}

/** A Home abre o chocar em tela cheia: esperando E com a arte do BB já no acervo. */
export function prontoParaChocar(marcador: BBNascimento | null, stage: unknown, spriteBB: string | undefined | null): boolean {
  return aguardandoChocar(marcador, stage) && !!spriteBB;
}

/**
 * BB PERSONALIZADO SÓ NO NASCIMENTO (dono, 17/11/2026): espelho de `functions/api/_velado.js` (`recusaGeracaoBB`,
 * paridade em `velado.parity.test.js`). Recusa com PROVA de que o nascimento passou: reroll do BB, arte de BB já no
 * acervo, já saiu do BB, ou save nascido antes do BB. Save em `bb` sem arte = nascimento (1ª tentativa e retry de falha).
 */
export function recusaGeracaoBB(state: unknown, opts: { regenerar?: boolean } = {}): 'bb-birth-only' | null {
  if (opts.regenerar) return 'bb-birth-only';
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  const s = state as Record<string, unknown>;
  const unlocked = Array.isArray(s.unlockedEvolutions) ? (s.unlockedEvolutions as unknown[]) : [];
  const lib = s.spriteLibrary as { sprites?: Record<string, { url?: unknown } | undefined> } | undefined;
  const bb = lib && typeof lib === 'object' ? lib.sprites?.[BB_STAGE] : undefined;
  if (bb && typeof bb.url === 'string' && bb.url) return 'bb-birth-only';
  if (unlocked.includes(BB_STAGE) && s.evolutionStage !== BB_STAGE) return 'bb-birth-only';
  const temCriatura = (Array.isArray(s.soulmonStages) && s.soulmonStages.length > 0)
    || (typeof s.demoCharacterId === 'string' && s.demoCharacterId.length > 0);
  if (temCriatura && !unlocked.includes(BB_STAGE) && s.evolutionStage !== BB_STAGE) return 'bb-birth-only';
  return null;
}
