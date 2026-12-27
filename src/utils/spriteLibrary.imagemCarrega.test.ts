// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { imagemCarrega } from './spriteLibrary';

afterEach(() => vi.unstubAllGlobals());

const fakeImage = (evento: 'load' | 'error' | null) => class {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_: string) { queueMicrotask(() => (evento === 'load' ? this.onload?.() : evento === 'error' ? this.onerror?.() : undefined)); }
};

describe('imagemCarrega', () => {
  it('false só quando o navegador reporta erro', async () => {
    vi.stubGlobal('Image', fakeImage('error'));
    expect(await imagemCarrega('https://x.test/a.png')).toBe(false);
  });
  it('true quando carrega', async () => {
    vi.stubGlobal('Image', fakeImage('load'));
    expect(await imagemCarrega('https://x.test/a.png')).toBe(true);
  });
  it('true quando não responde dentro do prazo (não trava a adoção)', async () => {
    vi.stubGlobal('Image', fakeImage(null));
    expect(await imagemCarrega('https://x.test/a.png', 10)).toBe(true);
  });
});
