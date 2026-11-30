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
import { urlDaFormaAnterior } from './referenciaVisual';
import { emptySpriteLibrary, isAccountCapped, isFormCapped, recordSprite, type SpriteEntry, type SpriteLibrary } from './spriteLibrary';

export type PotionFormRefusal = 'no-stock' | 'no-stage' | 'crystal' | 'no-own-art' | 'same-form' | 'capped' | 'no-reference';

export type PotionFormState = FormaState & {
  foodInventory: Record<string, number>;
  evolutionCrystal?: EvolutionCrystal;
  elementoJornada?: ElementoJornada;
  formasAlt?: FormasAlt;
  formaAltEquipada?: FormaAltEquipada;
  spriteLibrary?: SpriteLibrary;
  currentBranch?: string;
  unlockedEvolutions?: string[];
};

export interface PotionFormPlan {
  element: string;
  formId: string;
  formKey: string;
  /** A lista do estágio já com a original na 1ª posição e a nova no fim. */
  lista: string[];
  /** A arte já está no acervo: não se gera de novo. */
  hasArt: boolean;
  /** Arte da forma anterior equipada (só quando precisa desenhar). */
  referencia?: string;
}

/** `canDraw`: a conta tem criatura própria (árvore do Oráculo, não demo/corvo). */
export function planPotionForm(s: PotionFormState, key: string, canDraw: boolean): PotionFormPlan | { refused: PotionFormRefusal } {
  const element = potionElementOfKey(key);
  if (!element || (s.foodInventory[key] ?? 0) <= 0) return { refused: 'no-stock' };
  const formId = s.evolutionStage;
  if (!formaTemAlternativas(formId)) return { refused: 'no-stage' };
  if (activeCrystal(s)) return { refused: 'crystal' };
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
  const referencia = urlDaFormaAnterior(lib, formKey, {
    branch: s.currentBranch, unlocked: s.unlockedEvolutions, formasAlt: s.formasAlt, formaAltEquipada: s.formaAltEquipada,
  });
  if (!referencia) return { refused: 'no-reference' };
  return { element, formId, formKey, lista, hasArt: false, referencia };
}

/**
 * Consome a poção e equipa a forma nova, tudo sobre o `prev`. `null` = não dá (sem estoque, o estágio mudou no meio do desenho, sem
 * arte): nada é consumido.
 */
export function applyPotionForm<T extends PotionFormState>(prev: T, formKey: string, element: string, entry?: SpriteEntry): T | null {
  const key = potionKey(element);
  // Com a arte na mão o teto/referência já não importam: planeja sobre o acervo que JÁ a contém.
  const comArte: T = entry
    ? { ...prev, spriteLibrary: recordSprite(prev.spriteLibrary ?? emptySpriteLibrary(), entry, { adopt: 'now' }) }
    : prev;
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

export function potionRefusalText(r: PotionFormRefusal, isPt: boolean): string {
  const t: Record<PotionFormRefusal, [string, string]> = {
    'no-stock': ['Você não tem essa poção.', "You don't have that potion."],
    'no-stage': ['BB e Rookie não têm forma alternativa. A poção fica guardada para depois.', 'BB and Rookie have no alternative form. The potion stays for later.'],
    crystal: ['Há uma evolução em andamento. Use a poção depois que ela terminar.', 'An evolution is under way. Use the potion once it finishes.'],
    'no-own-art': ['A poção precisa de um Soulmon próprio, da conta completa. Ela fica guardada.', 'The potion needs your own Soulmon, from the full account. It stays with you.'],
    'same-form': ['Seu Soulmon já está com este elemento nesta forma. A poção fica guardada.', 'Your Soulmon already carries this element in this form. The potion stays with you.'],
    capped: ['O limite de desenhos desta forma (ou da conta) já foi usado. A poção fica guardada.', 'The drawing limit for this form (or account) is used up. The potion stays with you.'],
    'no-reference': ['A forma anterior ainda não tem arte própria para servir de referência. A poção fica guardada.', 'Your previous form has no art of its own to use as reference yet. The potion stays with you.'],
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
    busy: ['Outro desenho está em andamento. Tente em instantes.', 'Another drawing is in progress. Try again shortly.'],
  };
  const m = t[reason]?.[isPt ? 0 : 1] ?? (isPt ? 'A arte não saiu desta vez.' : 'The art did not come out this time.');
  return `${m} ${isPt ? 'A poção continua com você.' : 'The potion is still yours.'}`;
}
