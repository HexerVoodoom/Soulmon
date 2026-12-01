import { describe, it, expect } from 'vitest';
import { lerParametrosLoginDesktop, urlDeRetornoDesktop } from './desktopGoogleLogin';

const STATE = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';

describe('lerParametrosLoginDesktop', () => {
  it('aceita porta alta e state de 32 hex', () => {
    expect(lerParametrosLoginDesktop(`?port=51234&state=${STATE}`)).toEqual({ port: 51234, state: STATE });
  });
  it.each([
    '', `?state=${STATE}`, `?port=80&state=${STATE}`, `?port=70000&state=${STATE}`,
    `?port=abc&state=${STATE}`, '?port=51234', '?port=51234&state=curto', `?port=51234&state=${STATE.toUpperCase()}`,
  ])('recusa link inválido %s', (search) => {
    expect(lerParametrosLoginDesktop(search)).toBeNull();
  });
});

describe('urlDeRetornoDesktop', () => {
  it('volta SEMPRE para 127.0.0.1, com o token no fragmento', () => {
    const url = urlDeRetornoDesktop({ port: 51234, state: STATE }, 'a.b.c+/=');
    expect(url).toBe(`http://127.0.0.1:51234/#state=${STATE}&idToken=a.b.c%2B%2F%3D`);
    expect(new URL(url).search).toBe('');
  });
});
