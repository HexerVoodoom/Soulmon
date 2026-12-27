// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AREAS } from '../navigation';
import { MAPA_LOTES, parseDesktopDestino, watchDesktopNav } from './desktopNav';

type Win = { soulmonDesktopNav?: unknown };
afterEach(() => { delete (window as unknown as Win).soulmonDesktopNav; });

describe('mapa 3D do desktop → área do app', () => {
  it('só aceita uma área do Mapa ou um prédio dela', () => {
    for (const a of AREAS) {
      expect(parseDesktopDestino(a)).toEqual({ area: a });
      expect(MAPA_LOTES[a].length, a).toBeGreaterThan(0);
      for (const lot of MAPA_LOTES[a]) expect(parseDesktopDestino(`${a}/${lot}`)).toEqual({ area: a, lot });
    }
    for (const lixo of ['home', 'map', 'area:arena', 'page:settings', 'https://x.example', 'mercado/', 'mercado/torneio', 'mercado/itens/x', '', null, undefined, 1, {}]) expect(parseDesktopDestino(lixo)).toBeNull();
  });

  it('o Passeio não aparece no mapa do desktop (R-38)', () => {
    expect(MAPA_LOTES.exploracao).toEqual(['fenda', 'dungeon']);
  });

  it('fora do Electron (sem a ponte) não faz nada', () => {
    const cb = vi.fn();
    const parar = watchDesktopNav(cb);
    parar();
    expect(cb).not.toHaveBeenCalled();
  });

  it('busca o pedido pendente ao montar e de novo a cada aviso; lixo é descartado', async () => {
    const fila: unknown[] = ['forja', 'javascript:alert(1)', 'hall/grove'];
    let avisar: () => void = () => {};
    const off = vi.fn();
    (window as unknown as Win).soulmonDesktopNav = {
      take: () => Promise.resolve(fila.shift() ?? null),
      onGoTo: (cb: () => void) => { avisar = cb; return off; },
    };
    const cb = vi.fn();
    const parar = watchDesktopNav(cb);
    await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledWith({ area: 'forja' });
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledTimes(1); // o lixo não navegou
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenLastCalledWith({ area: 'hall', lot: 'grove' });
    parar();
    expect(off).toHaveBeenCalled();
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledTimes(2);
  });
});
