import { describe, it, expect } from 'vitest';
import { temPalavrao } from './_especialNomeRegra.js';
import { sanitizarNomeDeGuilda } from './_coop.js';

describe('filtro de palavrão em nick/guilda (D-13)', () => {
  it.each([
    'fuck', 'FuCk', 'f.u.c.k', 'Fvck you', 'sh1t', 'b1tch', 'Caralho', 'porra', 'Filho da Puta', 'buceta',
    'v1ado', 'putamadre', 'Pendejo', 'cuntface', 'mierda', 'nigger', 'retard', 'сука', 'блядь', '傻逼', '肏你', 'クソ', 'bullshit', 'xxshitxx', 'ちんこ', '幹你娘',
    'Bósta', 'xxFuCkxx', 'hitler',
  ])('rejeita %s', (n) => {
    expect(temPalavrao(n)).toBe(true);
    expect(sanitizarNomeDeGuilda(n)).toBeNull();
  });
  it.each(['Scunthorpe', 'Class Assassin', 'Cocktail', 'Penistone', 'Hancock', 'Kassia', 'Computador', 'Mateus', 'Lua Cheia', 'Shiitake', 'さくら', '小龙', 'よしねこ', 'Maricá', 'Cono Sur', 'Пётр'])(
    'aceita %s', (n) => {
      expect(temPalavrao(n)).toBe(false);
      expect(sanitizarNomeDeGuilda(n)).toBe(n);
    });
});
