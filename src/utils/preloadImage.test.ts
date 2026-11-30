// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { preloadImages } from './preloadImage';

afterEach(() => vi.unstubAllGlobals());

describe('preloadImages', () => {
  it('extrai a URL do background CSS, não repete, ignora vazio e engole o erro do decode', async () => {
    const pedidas: string[] = [];
    vi.stubGlobal('Image', class {
      set src(u: string) { pedidas.push(u); }
      decode() { return Promise.reject(new Error('rede')); }
    });
    await expect(preloadImages(['url(/a.png) center/cover #204442', '/b.webp', '/b.webp', 'url("/c.png")', 'linear-gradient(#000, #fff)', '#123', undefined]))
      .resolves.toBeUndefined();
    expect(pedidas).toEqual(['/a.png', '/b.webp', '/c.png']);
  });
});
