// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AREAS } from '../navigation';
import { sanitizeDesktopArea, watchDesktopNav } from './desktopNav';

type Win = { soulmonDesktopNav?: unknown };
afterEach(() => { delete (window as unknown as Win).soulmonDesktopNav; });

describe('mapa 3D do desktop → área do app', () => {
  it('só aceita uma das áreas do Mapa', () => {
    for (const a of AREAS) expect(sanitizeDesktopArea(a)).toBe(a);
    for (const lixo of ['home', 'map', 'area:arena', 'page:settings', 'https://x.example', '', null, undefined, 1, {}]) expect(sanitizeDesktopArea(lixo)).toBeNull();
  });

  it('fora do Electron (sem a ponte) não faz nada', () => {
    const cb = vi.fn();
    const parar = watchDesktopNav(cb);
    parar();
    expect(cb).not.toHaveBeenCalled();
  });

  it('busca o pedido pendente ao montar e de novo a cada aviso; lixo é descartado', async () => {
    const fila: unknown[] = ['forja', 'javascript:alert(1)', 'hall'];
    let avisar: () => void = () => {};
    const off = vi.fn();
    (window as unknown as Win).soulmonDesktopNav = {
      take: () => Promise.resolve(fila.shift() ?? null),
      onGoTo: (cb: () => void) => { avisar = cb; return off; },
    };
    const cb = vi.fn();
    const parar = watchDesktopNav(cb);
    await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledWith('forja');
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledTimes(1); // o lixo não navegou
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenLastCalledWith('hall');
    parar();
    expect(off).toHaveBeenCalled();
    avisar(); await Promise.resolve(); await Promise.resolve();
    expect(cb).toHaveBeenCalledTimes(2);
  });
});
