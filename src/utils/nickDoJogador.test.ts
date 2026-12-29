// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { comNick, NICK_RATE, nickDoJogador, porNick } from './nickDoJogador';
import { STORAGE_KEYS } from './storageKeys';

beforeEach(() => localStorage.clear());

describe('o Soulmon chama pelo nick', () => {
  it('lê o apelido escolhido; demo e vazio não têm nick', () => {
    expect(nickDoJogador()).toBeNull();
    for (const [salvo, nick] of [['  Corvo  Azul ', 'Corvo Azul'], ['Visitante', null], ['Guest', null], ['x', null]] as const) {
      localStorage.setItem(STORAGE_KEYS.USER_NAME, salvo);
      expect(nickDoJogador()).toBe(nick);
    }
  });

  it('entra na saudação ou na frente da fala, e só na fração sorteada', () => {
    expect(comNick('Oi! Como você tá hoje?', 0)).toBe('Oi, {nick}! Como você tá hoje?');
    expect(comNick('Tô ouvindo.', 0)).toBe('{nick}, tô ouvindo.');
    expect(comNick("I'm here.", 0)).toBe("{nick}, I'm here.");
    expect(comNick('*bocejo*', 0)).toBe('*bocejo*');
    expect(comNick('Tô ouvindo.', NICK_RATE)).toBe('Tô ouvindo.');
  });

  it('a tela troca o marcador; sem nick, ele some sem deixar vírgula', () => {
    expect(porNick('{nick}, tô ouvindo.', '$& Corvo')).toBe('$& Corvo, tô ouvindo.');
    expect(porNick('Boa, { Nick }!', 'Corvo')).toBe('Boa, Corvo!');
    expect(porNick('{nick}, tô ouvindo.', null)).toBe('Tô ouvindo.');
    expect(porNick('Boa, {nick}!', null)).toBe('Boa!');
    expect(porNick('ok, sem marcador', null)).toBe('ok, sem marcador');
  });
});
