import { describe, it, expect } from 'vitest';
import { applyPotionForm, planPotionForm, type PotionFormState } from './potionForm';
import { aoDescerDeForma } from './formaSnapshot';
import { applyFlaskGift } from './potionCosts';
import { emptySpriteLibrary } from './spriteLibrary';

const arte = (formId: string) => ({ url: `https://x.test/api/sprite-image?k=${formId}`, formId, at: 1 });
const K = 'potion:fogo';
const estado = (over: Partial<PotionFormState> = {}): PotionFormState => ({
  evolutionStage: 'champion-power', foodInventory: { [K]: 1 }, currentBranch: 'power', unlockedEvolutions: ['rookie', 'champion-power'],
  elementoJornada: { estagios: { champion: { id: 'sombra', base: 'sombra' } } } as unknown as PotionFormState['elementoJornada'],
  spriteLibrary: { ...emptySpriteLibrary(), sprites: { rookie: arte('rookie'), 'champion-power': arte('champion-power') } }, ...over,
});

describe('usar a poção', () => {
  it('pede a alternativa do estágio atual com a forma ANTERIOR como referência', () => {
    expect(planPotionForm(estado(), K, true)).toMatchObject({ formKey: 'champion-power@fogo', hasArt: false, referencia: arte('rookie').url, lista: ['sombra', 'fogo'] });
  });
  it('sem a imagem nada é consumido; com ela consome, equipa e registra', () => {
    const s = estado();
    expect(applyPotionForm(s, 'champion-power@fogo', 'fogo')).toBeNull();
    expect(applyPotionForm(s, 'champion-power@fogo', 'fogo', { ...arte('champion-power@fogo'), url: 'javascript:1' })).toBeNull();
    const r = applyPotionForm(s, 'champion-power@fogo', 'fogo', arte('champion-power@fogo'))!;
    expect(r.foodInventory[K]).toBeUndefined();
    expect(r.formaAltEquipada).toEqual({ 'champion-power': 'fogo' });
    expect(r.formasAlt).toEqual({ 'champion-power': ['sombra', 'fogo'] });
    expect(r.potionElement).toBe('fogo');
    expect(r.evolutionStage).toBe('champion-power');
    expect(applyPotionForm(r, 'champion-power@fogo', 'fogo')).toBeNull(); // toque repetido
  });
  it('arte já no acervo: não precisa desenhar (mesmo com o teto estourado)', () => {
    const lib = { ...emptySpriteLibrary(), sprites: { 'champion-power': arte('champion-power'), 'champion-power@fogo': arte('champion-power@fogo') } };
    expect(planPotionForm(estado({ spriteLibrary: lib }), K, true)).toMatchObject({ hasArt: true });
  });
  it('recusas antes de consumir', () => {
    expect(planPotionForm(estado({ evolutionStage: 'rookie' }), K, true)).toEqual({ refused: 'no-stage' });
    expect(planPotionForm(estado({ evolutionStage: 'bb' }), K, true)).toEqual({ refused: 'no-stage' });
    expect(planPotionForm(estado(), K, false)).toEqual({ refused: 'no-own-art' });
    expect(planPotionForm(estado(), 'potion:sombra', true)).toEqual({ refused: 'no-stock' });
    expect(planPotionForm(estado({ foodInventory: { 'potion:sombra': 1 } }), 'potion:sombra', true)).toEqual({ refused: 'same-form' });
    const capped = { ...estado().spriteLibrary!, failures: { 'champion-power@fogo': { terminal: 'form-cap' } } } as unknown as PotionFormState['spriteLibrary'];
    expect(planPotionForm(estado({ spriteLibrary: capped }), K, true)).toEqual({ refused: 'capped' });
    expect(planPotionForm(estado({ spriteLibrary: emptySpriteLibrary() }), K, true)).toEqual({ refused: 'no-reference' });
  });
  it('ultra aceita forma alternativa', () => {
    const lib = { ...emptySpriteLibrary(), sprites: { 'mega-power': arte('mega-power') } };
    expect(planPotionForm(estado({ evolutionStage: 'ultra', spriteLibrary: lib, unlockedEvolutions: ['mega-power', 'ultra'] }), K, true)).toMatchObject({ formKey: 'ultra@fogo' });
  });
  it('degenerar descarta a poção e volta à forma original', () => {
    const r = applyPotionForm(estado(), 'champion-power@fogo', 'fogo', arte('champion-power@fogo'))!;
    const caiu = aoDescerDeForma(r, { ...r, evolutionStage: 'rookie' });
    expect(caiu.potionElement).toBeUndefined();
    expect(caiu.foodInventory[K]).toBeUndefined();
  });
  it('presente dos frascos: uma vez só', () => {
    const a = applyFlaskGift({ foodInventory: {} as Record<string, number> }, true);
    expect(a.foodInventory.soulflask).toBe(3);
    expect(applyFlaskGift(a, true)).toBe(a);
  });
});
