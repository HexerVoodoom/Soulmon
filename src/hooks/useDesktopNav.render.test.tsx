// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ViewType } from '../navigation';

const trava = vi.hoisted(() => vi.fn<(area: string, bond: unknown) => number | null>(() => null));
vi.mock('../utils/gates', async orig => ({ ...(await orig<typeof import('../utils/gates')>()), areaLockedAt: trava }));

import { useDesktopNav } from './useDesktopNav';

type Win = { soulmonDesktopNav?: unknown };
afterEach(() => { delete (window as unknown as Win).soulmonDesktopNav; });

/** A ponte do desktop com um pedido pendente (o clique no mapa 3D). */
function ponte(area: unknown) {
  (window as unknown as Win).soulmonDesktopNav = { take: () => Promise.resolve(area), onGoTo: () => () => {} };
}
const montar = async (p: { pronto?: boolean; view?: ViewType; modais?: number; bondLevel?: number }) => {
  const irPara = vi.fn(), abrirFolha = vi.fn();
  const h = renderHook(props => useDesktopNav({ irPara, abrirFolha, ...props }), {
    initialProps: { pronto: p.pronto ?? true, view: p.view ?? ('home' as ViewType), modais: p.modais ?? 0, bondLevel: p.bondLevel ?? 99 },
  });
  await act(async () => { await Promise.resolve(); });
  return { irPara, abrirFolha, ...h };
};

describe('useDesktopNav: clique no mapa 3D do desktop', () => {
  it('leva à área pedida', async () => {
    ponte('mercado');
    const { irPara } = await montar({});
    expect(irPara).toHaveBeenCalledWith('area:mercado');
  });

  it('prédio: abre a folha dele na área; com a área já aberta, passa pelo Mapa para ela remontar', async () => {
    ponte('mercado/itens');
    const { irPara, abrirFolha, rerender } = await montar({ view: 'area:mercado' });
    expect(irPara).toHaveBeenLastCalledWith('map');
    expect(abrirFolha).not.toHaveBeenCalled();
    rerender({ pronto: true, view: 'map', modais: 0, bondLevel: 99 });
    expect(abrirFolha).toHaveBeenCalledWith({ area: 'mercado', lot: 'itens' });
    expect(irPara).toHaveBeenLastCalledWith('area:mercado');
  });

  it('área trancada pelo Vínculo abre o Mapa (que explica a trava), nunca a área', async () => {
    // Hoje nenhuma área tranca INTEIRA (`areaMinBond` = 1 nas sete); a trava é simulada para o caminho não ficar sem teste.
    trava.mockReturnValueOnce(4);
    ponte('arena');
    const { irPara } = await montar({ bondLevel: 1 });
    expect(trava).toHaveBeenCalledWith('arena', 1);
    expect(irPara).toHaveBeenCalledWith('map');
  });

  it('espera o app ficar pronto e sem modal', async () => {
    ponte('forja');
    const { irPara, rerender } = await montar({ pronto: false });
    expect(irPara).not.toHaveBeenCalled();
    rerender({ pronto: true, view: 'home', modais: 1, bondLevel: 99 });
    expect(irPara).not.toHaveBeenCalled();
    rerender({ pronto: true, view: 'home', modais: 0, bondLevel: 99 });
    expect(irPara).toHaveBeenCalledWith('area:forja');
  });

  it('não arranca o jogador de uma área de atividade', async () => {
    ponte('mercado');
    const { irPara } = await montar({ view: 'area:arena' });
    expect(irPara).not.toHaveBeenCalled();
  });

  it('valor fora da lista de áreas não navega', async () => {
    ponte('page:settings');
    const { irPara } = await montar({});
    expect(irPara).not.toHaveBeenCalled();
  });
});
