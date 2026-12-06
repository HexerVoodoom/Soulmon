import { describe, it, expect, vi } from 'vitest';
import { applyPotionForm, planPotionForm, potionConfirmText, potionConfirmTitle, potionDrawFailText, pedirPocaoComRetomada, POCAO_TENTATIVAS_MAX, type PotionFormState } from './potionForm';
import { aoDescerDeForma } from './formaSnapshot';
import { applyFlaskGift } from './potionCosts';
import { emptySpriteLibrary } from './spriteLibrary';

// Token de 32 hex, como o do servidor, derivado do id (referência fora desse formato é descartada).
const token = (id: string) => [...id].map(c => c.charCodeAt(0).toString(16)).join('').padEnd(32, '0').slice(-32);
const arte = (formId: string) => ({ url: `https://x.test/api/sprite-image?k=${token(formId)}`, formId, at: 1 });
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
  });
  it('cadeia de reserva: sempre há referência quando há alguma arte própria aceita', () => {
    const formas = ['champion', 'ultimate', 'mega'].flatMap(n => ['power', 'harmony', 'benevolence'].map(g => `${n}-${g}`)).concat('ultra');
    // Uma arte por vez: bb, rookie, outro galho, alternativa, mesmo estágio, acima.
    const acervos = ['bb', 'rookie', 'champion-harmony', 'champion-power@agua', 'ultimate-benevolence', 'mega-power', 'ultra'];
    for (const forma of formas) for (const unica of acervos) {
      if (unica === forma) continue;
      const p = planPotionForm(estado({ evolutionStage: forma, spriteLibrary: { ...emptySpriteLibrary(), sprites: { [unica]: arte(unica) } } }), K, true);
      expect(p, `${forma} / ${unica}`).toMatchObject({ hasArt: false, referencia: arte(unica).url });
    }
  });
  it('cadeia de reserva: o estágio abaixo vence o resto, e URL que o servidor descartaria é pulada', () => {
    const lib = { ...emptySpriteLibrary(), sprites: {
      bb: arte('bb'), 'champion-harmony@agua': arte('champion-harmony@agua'), 'ultimate-power': arte('ultimate-power'),
      'champion-power': { ...arte('champion-power'), url: 'https://images.higgs.ai/x.png' },
    } };
    expect(planPotionForm(estado({ evolutionStage: 'ultimate-harmony', spriteLibrary: lib }), K, true)).toMatchObject({ referencia: arte('champion-harmony@agua').url });
  });
  it('sem nenhuma arte aceita ainda gera, sem referência', () => {
    const p = planPotionForm(estado({ spriteLibrary: emptySpriteLibrary() }), K, true);
    expect(p).toMatchObject({ formKey: 'champion-power@fogo', hasArt: false });
    expect((p as { referencia?: string }).referencia).toBeUndefined();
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

describe('dar a poção: cena de cristal (só apresentação)', () => {
  it('cancelar não toca em nada: o plano não consome e o estado segue igual', () => {
    const s = estado();
    const antes = JSON.stringify(s);
    expect(planPotionForm(s, K, true)).toMatchObject({ formKey: 'champion-power@fogo' });
    expect(JSON.stringify(s)).toBe(antes);
    expect(s.foodInventory[K]).toBe(1);
  });
  it('confirmar com a arte: consome exatamente 1, mesmo estágio, forma do elemento equipada', () => {
    const s = estado({ foodInventory: { [K]: 2 } });
    const r = applyPotionForm(s, 'champion-power@fogo', 'fogo', arte('champion-power@fogo'))!;
    expect(r.foodInventory[K]).toBe(1);
    expect(r.evolutionStage).toBe('champion-power');
    expect(r.formaAltEquipada).toEqual({ 'champion-power': 'fogo' });
  });
  it('a arte falhou (cena fecha sem arte): nada é consumido', () => {
    const s = estado();
    expect(applyPotionForm(s, 'champion-power@fogo', 'fogo')).toBeNull();
    expect(s.foodInventory[K]).toBe(1);
  });
  it('o texto do pop-up avisa o cristal, o progresso mantido e que só gasta ao confirmar (PT e EN)', () => {
    expect(potionConfirmText(true)).toMatch(/vira cristal.*Mesmo estágio e progresso.*só é gasta se você confirmar/);
    expect(potionConfirmText(false)).toMatch(/turns into a crystal.*Same stage and progress.*only spent if you confirm/);
  });
});

describe('copy da poção (dono 06/12/2026)', () => {
  it('o título nomeia o elemento, PT e EN', () => {
    expect(potionConfirmTitle(true, 'Fogo')).toBe('Dar a poção de Fogo?');
    expect(potionConfirmTitle(false, 'Fire')).toBe('Give the Fire potion?');
  });
  it('o texto de falha não diz "arte" e a poção continua com você', () => {
    for (const r of ['error', 'qualquer-coisa', 'timeout']) {
      expect(potionDrawFailText(r, true)).not.toMatch(/arte/i);
      expect(potionDrawFailText(r, true)).toContain('A poção continua com você.');
    }
    expect(potionDrawFailText('error', true)).toContain('A nova forma não ficou pronta desta vez.');
  });
});

describe('retomada do pedido da poção (app suspenso / rede)', () => {
  const o = (over: Partial<Parameters<typeof pedirPocaoComRetomada>[1]> = {}) => ({ agora: () => 0, limiteMs: 420_000, atual: () => true, esperar: async () => {}, ...over });
  it('erro transitório: espera o app voltar e pede de novo até dar certo', async () => {
    const run = vi.fn().mockResolvedValueOnce({ reason: 'error' }).mockResolvedValueOnce({ entry: { url: 'x' } });
    const esperar = vi.fn(async () => {});
    expect(await pedirPocaoComRetomada(run, o({ esperar }))).toEqual({ entry: { url: 'x' } });
    expect(run).toHaveBeenCalledTimes(2);
    expect(esperar).toHaveBeenCalledTimes(1);
  });
  it('para no máximo POCAO_TENTATIVAS_MAX e devolve a falha', async () => {
    const run = vi.fn(async () => ({ reason: 'error' }));
    expect(await pedirPocaoComRetomada(run, o())).toEqual({ reason: 'error' });
    expect(run).toHaveBeenCalledTimes(POCAO_TENTATIVAS_MAX);
  });
  it('não repete o que não passa sozinho (limite, conta, timeout, busy)', async () => {
    for (const reason of ['daily-limit', 'form-cap', 'timeout', 'busy', 'paid-required']) {
      const run = vi.fn(async () => ({ reason }));
      await pedirPocaoComRetomada(run, o());
      expect(run, reason).toHaveBeenCalledTimes(1);
    }
  });
  it('tentativa cancelada ou fora do limite de tempo não repete', async () => {
    const a = vi.fn(async () => ({ reason: 'error' }));
    await pedirPocaoComRetomada(a, o({ atual: () => false }));
    expect(a).toHaveBeenCalledTimes(1);
    let t = 0; const b = vi.fn(async () => { t += 300_000; return { reason: 'error' }; });
    await pedirPocaoComRetomada(b, o({ agora: () => t }));
    expect(b).toHaveBeenCalledTimes(2);
  });
  it('cancelar durante a espera impede o pedido seguinte', async () => {
    let vivo = true; const run = vi.fn(async () => ({ reason: 'error' }));
    await pedirPocaoComRetomada(run, o({ atual: () => vivo, esperar: async () => { vivo = false; } }));
    expect(run).toHaveBeenCalledTimes(1);
  });
});
