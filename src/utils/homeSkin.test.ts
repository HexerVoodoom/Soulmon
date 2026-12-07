import { describe, it, expect } from 'vitest';
import * as srv from '../../functions/api/_homeSkins.js';
import {
  HOME_SKINS, HOME_SKINS_VISIVEIS, HOME_SKIN_IDS, HOME_SKINS_ATIVAS, homeSkinsDoJogador, homeSkinAplicada, homeSkinBuyRefusal, applyHomeSkinBuy, applyHomeSkinEquip,
  sanitizeEquippedHomeSkin, sanitizeOwnedHomeSkins,
} from './homeSkin';

const base: { gamePoints: number; totalPerfectDays: number; ownedHomeSkins?: string[]; equippedHomeSkin?: string | null } = { gamePoints: 5000, totalPerfectDays: 0 };

describe('skins da Home — catálogo e servidor', () => {
  it('todo id do catálogo passa no formato do servidor, sem repetição (skin nova entra só no cliente)', () => {
    const ids = HOME_SKINS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(srv.homeSkinIdOrNull(id), id).toBe(id);
    expect(HOME_SKIN_IDS).toEqual(ids);
    expect(ids[0]).toBe('padrao'); // a Padrão (a Home de hoje) abre o carrossel
    expect(ids.length).toBeLessThanOrEqual(srv.HOME_SKINS_MAX);
  });
  it('só a origem `shop` tem preço; conquista e assinatura nomeiam a regra', () => {
    for (const s of HOME_SKINS) {
      expect(typeof s.price === 'number', s.id).toBe(s.origin === 'shop');
      if (s.origin === 'achievement') expect(s.achievementId, s.id).toBeTruthy();
    }
  });
  it('sanitiza: lixo vira nada, lista sem repetição', () => {
    expect(sanitizeEquippedHomeSkin('cobre')).toBe('cobre');
    expect(sanitizeEquippedHomeSkin('<x>')).toBeNull();
    expect(sanitizeOwnedHomeSkins(['floresta', 'floresta', 'x', 3, 'id-no-formato-mas-fora-do-catalogo'])).toEqual(['floresta']);
    expect(srv.clampOwnedHomeSkins('x')).toEqual([]);
  });
});

describe('skins da Home — posse derivada', () => {
  it('Padrão e Rosa são de todos; Win98 só depois do primeiro dia completo', () => {
    expect(homeSkinsDoJogador(base).has('padrao')).toBe(true);
    expect(homeSkinsDoJogador(base).has('rosa')).toBe(true);
    expect(homeSkinsDoJogador(base).has('egirl')).toBe(false);
    expect(homeSkinsDoJogador(base).has('win98')).toBe(false);
    expect(homeSkinsDoJogador({ ...base, totalPerfectDays: 1 }).has('win98')).toBe(true);
  });
  it('as de loja, de conquista e de assinatura NÃO vêm de graça', () => {
    const posse = homeSkinsDoJogador(base);
    for (const id of ['minimal', 'floresta', 'aquario', 'pixel-retro', 'origami', 'kawaii', 'lofi', 'pc-bege', 'esports', 'egirl', 'cobre', 'pedra-runica', 'cristal-neon', 'palacio-celeste', 'handheld-dmg', 'vitral', 'noite-estrelada']) expect(posse.has(id), id).toBe(false);
  });
  it('a comprada entra na posse', () => {
    expect(homeSkinsDoJogador({ ...base, ownedHomeSkins: ['floresta'] }).has('floresta')).toBe(true);
  });
});

describe('skins da Home — compra e equipar', () => {
  it('desligada (interruptor), nada compra nem equipa nem se aplica', () => {
    expect(homeSkinBuyRefusal(base, 'floresta', false)).toBe('off');
    expect(applyHomeSkinEquip({ ...base, equippedHomeSkin: null }, 'rosa', false).equippedHomeSkin).toBeNull();
    expect(homeSkinAplicada({ ...base, equippedHomeSkin: 'rosa' }, false)).toBeUndefined();
  });
  const todas = new Set(HOME_SKINS.map(k => k.id)); // regra de compra com o catálogo todo liberado
  it('ligada: compra cobra uma vez, e a segunda recusa', () => {
    const { state, refused } = applyHomeSkinBuy(base, 'floresta', true, todas);
    expect(refused).toBeUndefined();
    expect(state.gamePoints).toBe(5000 - 3000);
    expect(state.ownedHomeSkins).toEqual(['floresta']);
    expect(applyHomeSkinBuy(state, 'floresta', true, todas).refused).toBe('already-owned');
    expect(applyHomeSkinBuy(state, 'floresta', true, todas).state).toBe(state);
  });
  it('recusa: sem saldo, e o que não está à venda (conquista, assinatura, grátis)', () => {
    expect(homeSkinBuyRefusal({ ...base, gamePoints: 100 }, 'floresta', true, todas)).toBe('no-funds');
    for (const id of ['cobre', 'vitral', 'rosa', 'palacio-celeste', 'nao-existe']) expect(homeSkinBuyRefusal(base, id, true), id).toBe('not-for-sale');
  });
  it('equipar exige ter; aplicar vale só para a equipada que o jogador tem', () => {
    expect(applyHomeSkinEquip(base, 'floresta', true)).toBe(base);
    const eq = applyHomeSkinEquip(base, 'rosa', true);
    expect(eq.equippedHomeSkin).toBe('rosa');
    expect(homeSkinAplicada(eq, true)?.id).toBe('rosa'); // a Rosa é uma alternativa grátis, não a padrão
    expect(applyHomeSkinEquip(eq, null, true).equippedHomeSkin).toBeNull();
    // save forjado com uma skin que não é do jogador: volta à Padrão (nada desenhado)
    expect(homeSkinAplicada({ ...base, equippedHomeSkin: 'vitral' }, true)).toBeUndefined();
    expect(homeSkinAplicada({ ...base }, true)).toBeUndefined(); // jogador novo / quem nunca escolheu = a Home de hoje
    expect(homeSkinAplicada({ ...base, equippedHomeSkin: 'padrao' }, true)).toBeUndefined();
  });
});

describe('skins da Home — tabela de preços do dono (02/12/2026)', () => {
  it('loja a 3.000 Bits, exceto a Minimal (300); conquistas e grátis como decidido', () => {
    const preco = Object.fromEntries(HOME_SKINS.filter(k => k.origin === 'shop').map(k => [k.id, k.price]));
    expect(preco).toEqual({ minimal: 300, floresta: 3000, aquario: 3000, 'pixel-retro': 3000, egirl: 3000, kawaii: 3000, lofi: 3000, 'pc-bege': 3000, esports: 3000 });
    const conquista = Object.fromEntries(HOME_SKINS.filter(k => k.origin === 'achievement').map(k => [k.id, k.achievementId]));
    expect(conquista).toEqual({ 'palacio-celeste': 'mega-form', 'handheld-dmg': 'dex-base-all', cobre: 'habit-66', 'pedra-runica': 'dungeon-10', 'cristal-neon': 'tournament-champion' });
    expect(HOME_SKINS.filter(k => k.origin === 'free').map(k => k.id).sort()).toEqual(['padrao', 'rosa', 'win98']);
    expect(HOME_SKINS.find(k => k.id === 'win98')?.freeVia).toBe('perfect-day');
    // Origami: guardada para evento temático futuro — no catálogo, inativa, sem preço, fora da loja e do carrossel
    const origami = HOME_SKINS.find(k => k.id === 'origami')!;
    expect(origami.origin).toBe('event');
    expect(origami.price).toBeUndefined();
    expect(HOME_SKINS_VISIVEIS.map(k => k.id)).not.toContain('origami');
    expect(homeSkinsDoJogador({ ...base, ownedHomeSkins: ['origami'] }).has('origami')).toBe(true); // posse gravada vale (nada a apagar); só não se obtém
    expect(homeSkinBuyRefusal(base, 'origami', true)).toBe('not-for-sale');
    expect(HOME_SKINS.filter(k => k.origin === 'plano12m').map(k => k.id).sort()).toEqual(['noite-estrelada', 'vitral']);
  });
});

describe('skins da Home — religadas só com Padrão e Rosa (D-73, 07/12/2026)', () => {
  it('só Padrão e Rosa aparecem; outra skin no save não se aplica, e a posse fica', () => {
    expect(HOME_SKINS_ATIVAS).toBe(true);
    expect(HOME_SKINS_VISIVEIS.map(k => k.id)).toEqual(['padrao', 'rosa']);
    const comSkin = { ...base, equippedHomeSkin: 'minimal', ownedHomeSkins: ['minimal'] };
    expect(homeSkinAplicada(comSkin)).toBeUndefined(); // a Home é a Padrão
    expect(homeSkinsDoJogador(comSkin).has('minimal')).toBe(true); // posse guardada, nada apagado
    expect(homeSkinBuyRefusal(base, 'floresta')).toBe('not-for-sale'); // oculta não se compra
    expect(applyHomeSkinEquip(comSkin, 'minimal')).toBe(comSkin); // nem se equipa
  });
  it('troca Padrão → Rosa → Padrão e a escolha sobrevive ao save (JSON)', () => {
    const salvaECarrega = <T,>(s: T): T => JSON.parse(JSON.stringify(s));
    const rosa = salvaECarrega(applyHomeSkinEquip(base, 'rosa'));
    expect(rosa.equippedHomeSkin).toBe('rosa');
    expect(homeSkinAplicada(rosa)?.id).toBe('rosa');
    const padrao = salvaECarrega(applyHomeSkinEquip(rosa, null));
    expect(padrao.equippedHomeSkin).toBeNull();
    expect(homeSkinAplicada(padrao)).toBeUndefined();
  });
  it('save antigo (sem os campos): nada quebra', () => {
    expect(homeSkinAplicada({})).toBeUndefined();
    expect(sanitizeEquippedHomeSkin(undefined)).toBeNull();
    expect(sanitizeOwnedHomeSkins(undefined)).toEqual([]);
  });
});
