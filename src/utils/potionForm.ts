/**
 * USAR A POÇÃO (30/11/2026, dono) — dono único. O Soulmon ganha NA HORA uma forma alternativa do estágio ATUAL
 * (`<estágio-galho>@<elemento>`, `formasAlternativas.ts`) e a equipa; gauge e progresso não mudam. A poção só é consumida quando a
 * arte existe no acervo (a que já estava lá ou a recém-desenhada). Degenerar descarta (`formaSnapshot.ts › aoDescerDeForma`).
 * `ultra` vale como as demais (o servidor aceita `ultra@<elemento>`); BB e Rookie não. Funções PURAS; `App.tsx` só delega.
 */
import { potionElementOfKey, potionKey } from './elementPotion';
import { activeCrystal, type EvolutionCrystal } from './evolutionCrystal';
import { ALT_ORIGINAL, elementoDaForma, formaTemAlternativas, type FormaAltEquipada, type FormasAlt } from './formasAlternativas';
import type { ElementoJornada } from './elementoJornada';
import { trocarFormaCompleta, type FormaState } from './formaSnapshot';
import { referenciaDaPocao } from './referenciaVisual';
import { emptySpriteLibrary, isAccountCapped, isFormCapped, recordSprite, type SpriteEntry, type SpriteLibrary } from './spriteLibrary';

export type PotionFormRefusal = 'no-stock' | 'no-stage' | 'crystal' | 'no-own-art' | 'same-form' | 'capped';

export type PotionFormState = FormaState & {
  foodInventory: Record<string, number>;
  evolutionCrystal?: EvolutionCrystal;
  pocaoEmCurso?: PocaoEmCurso;
  elementoJornada?: ElementoJornada;
  formasAlt?: FormasAlt;
  formaAltEquipada?: FormaAltEquipada;
  spriteLibrary?: SpriteLibrary;
  currentBranch?: string;
  unlockedEvolutions?: string[];
};

/** Poção confirmada e ainda não commitada: o Soulmon está no cristal. Persistida; a poção só sai do inventário no commit. */
export interface PocaoEmCurso {
  formKey: string; element: string; formId: string; since: string;
  /** Falhas seguidas do desenho e próxima tentativa (epoch ms), como no cristal da evolução (`registrarFalhaCristal`). */
  fails?: number; next?: number;
}

/** Recusa que repetir não cura: o cristal desfaz, avisa e a poção fica. O resto insiste. */
export const potionDefinitiva = (reason: string): boolean => ['paid-required', 'form-cap', 'lifetime-cap', 'not-configured'].includes(reason);

/** Só vale no estágio em que começou. */
export const pocaoAtiva = (s: { pocaoEmCurso?: PocaoEmCurso; evolutionStage: string }): PocaoEmCurso | null =>
  s.pocaoEmCurso && s.pocaoEmCurso.formId === s.evolutionStage ? s.pocaoEmCurso : null;

/** Lê o campo do save sem confiar nele. */
export function sanitizePocaoEmCurso(raw: unknown): PocaoEmCurso | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const { formKey, element, formId, since, fails, next } = raw as Record<string, unknown>;
  if (typeof formKey !== 'string' || typeof element !== 'string' || typeof formId !== 'string' || typeof since !== 'string') return undefined;
  if (!formaTemAlternativas(formId) || potionElementOfKey(potionKey(element)) !== element) return undefined;
  if (formKey !== formId && formKey !== `${formId}@${element}`) return undefined;
  const inteiro = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const f = Math.min(inteiro(fails), 1000); const n = inteiro(next);
  return { formKey, element, formId, since, ...(f ? { fails: f } : {}), ...(n ? { next: n } : {}) };
}

export interface PotionFormPlan {
  element: string;
  formId: string;
  formKey: string;
  /** A lista do estágio já com a original na 1ª posição e a nova no fim. */
  lista: string[];
  /** A arte já está no acervo: não se gera de novo. */
  hasArt: boolean;
  /** Arte própria de referência (só ao desenhar; cadeia em `referenciaDaPocao`). Ausente = a conta não tem nenhuma: gera sem. */
  referencia?: string;
}

/** `canDraw`: a conta tem criatura própria (árvore do Oráculo, não demo/corvo). */
export function planPotionForm(s: PotionFormState, key: string, canDraw: boolean): PotionFormPlan | { refused: PotionFormRefusal } {
  const element = potionElementOfKey(key);
  if (!element || (s.foodInventory[key] ?? 0) <= 0) return { refused: 'no-stock' };
  const formId = s.evolutionStage;
  if (!formaTemAlternativas(formId)) return { refused: 'no-stage' };
  if (activeCrystal(s) || pocaoAtiva(s)) return { refused: 'crystal' };
  if (!canDraw) return { refused: 'no-own-art' };
  const salva = s.formasAlt?.[formId];
  const natural = salva?.[0] ?? elementoDaForma(s.elementoJornada, formId);
  if ((s.formaAltEquipada?.[formId] ?? natural) === element) return { refused: 'same-form' };
  // A 1ª da lista é a original: é para ela que a queda e a troca de forma voltam.
  const base = salva?.length ? salva : [natural && natural !== element ? natural : ALT_ORIGINAL];
  const lista = base.includes(element) ? base : [...base, element];
  const formKey = lista[0] === element ? formId : `${formId}@${element}`;
  const lib = s.spriteLibrary ?? emptySpriteLibrary();
  if (lib.sprites[formKey]) return { element, formId, formKey, lista, hasArt: true };
  if (isAccountCapped(lib) || isFormCapped(lib, formKey)) return { refused: 'capped' };
  const referencia = referenciaDaPocao(lib, formKey, {
    branch: s.currentBranch, unlocked: s.unlockedEvolutions, formasAlt: s.formasAlt, formaAltEquipada: s.formaAltEquipada,
  });
  return { element, formId, formKey, lista, hasArt: false, referencia };
}

/**
 * Consome a poção e equipa a forma nova, tudo sobre o `prev`. `null` = não dá (sem estoque, o estágio mudou no meio do desenho, sem
 * arte): nada é consumido.
 */
export function applyPotionForm<T extends PotionFormState>(prev: T, formKey: string, element: string, entry?: SpriteEntry): T | null {
  const key = potionKey(element);
  // Com a arte na mão o teto/referência já não importam: planeja sobre o acervo que JÁ a contém.
  const semCurso: T = { ...prev, pocaoEmCurso: undefined }; // o commit é o fim do cristal da poção
  const comArte: T = entry
    ? { ...semCurso, spriteLibrary: recordSprite(prev.spriteLibrary ?? emptySpriteLibrary(), entry, { adopt: 'now' }) }
    : semCurso;
  const plano = planPotionForm(comArte, key, true);
  if ('refused' in plano || plano.formKey !== formKey || !plano.hasArt) return null;
  const foodInventory = { ...prev.foodInventory, [key]: prev.foodInventory[key] - 1 };
  if (foodInventory[key] === 0) delete foodInventory[key];
  const trocado = trocarFormaCompleta<T>({ ...comArte, foodInventory }, s => ({
    ...s,
    formasAlt: { ...(s.formasAlt ?? {}), [plano.formId]: plano.lista },
    formaAltEquipada: { ...(s.formaAltEquipada ?? {}), [plano.formId]: element },
  }));
  return { ...trocado, potionElement: element };
}

/** Título do pop-up (dono 06/12/2026): nomeia o elemento. */
export function potionConfirmTitle(isPt: boolean, elemento: string): string {
  return isPt ? `Dar a poção de ${elemento}?` : `Give the ${elemento} potion?`;
}

/** Texto do pop-up: avisa a cena (cristal → evolução) e que nada é perdido; cancelar não gasta a poção. */
export function potionConfirmText(isPt: boolean): string {
  return isPt
    ? 'Seu Soulmon vira cristal e evolui para esta forma. Mesmo estágio e progresso. A poção só é gasta se você confirmar.'
    : 'Your Soulmon turns into a crystal and evolves into this form. Same stage and progress. The potion is only spent if you confirm.';
}

export function potionRefusalText(r: PotionFormRefusal, isPt: boolean): string {
  const t: Record<PotionFormRefusal, [string, string]> = {
    'no-stock': ['Você não tem essa poção.', "You don't have that potion."],
    'no-stage': ['BB e Rookie não têm forma alternativa. A poção fica guardada para depois.', 'BB and Rookie have no alternative form. The potion stays for later.'],
    crystal: ['Há uma evolução em andamento. Use a poção depois que ela terminar.', 'An evolution is under way. Use the potion once it finishes.'],
    'no-own-art': ['A poção precisa de um Soulmon próprio, da conta completa. Ela fica guardada.', 'The potion needs your own Soulmon, from the full account. It stays with you.'],
    'same-form': ['Seu Soulmon já está com este elemento nesta forma. A poção fica guardada.', 'Your Soulmon already carries this element in this form. The potion stays with you.'],
    capped: ['O limite de desenhos desta forma (ou da conta) já foi usado. A poção fica guardada.', 'The drawing limit for this form (or account) is used up. The potion stays with you.'],
  };
  return t[r][isPt ? 0 : 1];
}

/** Recusa do servidor/gerador (`SpriteGenReason`): nada é consumido. */
export function potionDrawFailText(reason: string, isPt: boolean): string {
  const t: Record<string, [string, string]> = {
    'form-cap': ['Esta forma já usou o desenho dela.', 'This form has already used its drawing.'],
    'lifetime-cap': ['O limite de desenhos da conta já foi usado.', "The account's drawing limit is used up."],
    'daily-limit': ['O limite de desenhos de hoje acabou. Tente amanhã.', "Today's drawing limit is reached. Try tomorrow."],
    budget: ['O ateliê está descansando. Tente mais tarde.', 'The studio is resting. Try later.'],
    pending: ['O desenho ainda está sendo feito. Use a poção de novo em alguns minutos.', 'The drawing is still in progress. Use the potion again in a few minutes.'],
    'paid-required': ['Desenhar uma forma nova pede a conta completa.', 'Drawing a new form needs the full account.'],
    timeout: ['Está demorando mais que o normal. Tente voltar em breve.', "It's taking longer than usual. Try coming back soon."],
    busy: ['Outro desenho está em andamento. Tente em instantes.', 'Another drawing is in progress. Try again shortly.'],
  };
  const m = t[reason]?.[isPt ? 0 : 1] ?? (isPt ? 'A nova forma não ficou pronta desta vez.' : "The new form wasn't ready this time.");
  return `${m} ${isPt ? 'A poção continua com você.' : 'The potion is still yours.'}`;
}

/** Quantas vezes a cena tenta de novo um pedido derrubado por erro transitório (rede/suspensão do app), dentro do teto de 7 min. */
export const POCAO_TENTATIVAS_MAX = 3;
/** Erro que pode passar sozinho (rede, 5xx, 202); os demais (teto, limite, conta) não adianta repetir. */
export const potionRetentavel = (reason: string): boolean => reason === 'error' || reason === 'pending';

/**
 * RETOMADA de verdade (QA 06/12/2026): o app suspenso pode derrubar o fetch. Em vez de fechar a cena com aviso, espera o app voltar
 * (`esperar`) e pede de novo, até `POCAO_TENTATIVAS_MAX` vezes e dentro de `limiteMs`, enquanto a tentativa ainda for a atual (`atual`).
 */
export async function pedirPocaoComRetomada<R extends object>(
  run: () => Promise<R>,
  o: { agora: () => number; limiteMs: number; atual: () => boolean; esperar: () => Promise<void> },
): Promise<R> {
  const t0 = o.agora();
  let r = await run();
  for (let i = 1; i < POCAO_TENTATIVAS_MAX; i++) {
    const reason = 'reason' in r ? String((r as { reason: unknown }).reason) : null;
    if (reason === null || !potionRetentavel(reason) || !o.atual() || o.agora() - t0 >= o.limiteMs) break;
    await o.esperar();
    if (!o.atual()) break;
    r = await run();
  }
  return r;
}
