// @vitest-environment jsdom
/** A consulta do Grove descartada (a Home trocou de view no meio) ou falha NAO pode travar a proxima por 60s: o convite da Lilia nao aparecia. */
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

const getPlantio = vi.fn();
vi.mock('../utils/claApi', () => ({ getPlantio: (...a: unknown[]) => getPlantio(...a) }));
vi.mock('../utils/groveLocal', () => ({ isGuildSheetOpen: () => false, readGroveLocal: () => ({ gid: 'g' }) }));
import { useGroveEstado } from './useGroveAtaque';

const madura = { planted: true, mature: true, canHarvest: true, underAttack: false, protectedToday: false, canDraw: false, task: null };

describe('useGroveEstado: re-consulta', () => {
  it('consulta descartada pela troca de view: ao voltar a Home consulta de novo (sem esperar 60s)', async () => {
    let soltar!: (v: unknown) => void;
    getPlantio.mockReset().mockImplementationOnce(() => new Promise(r => { soltar = r; })).mockResolvedValue(madura);
    const { result, rerender } = renderHook(({ reler }) => useGroveEstado({ saveId: 's1', reler }), { initialProps: { reler: true } });
    await waitFor(() => expect(getPlantio).toHaveBeenCalledTimes(1));
    rerender({ reler: false }); // a Home saiu de cena com a consulta em voo
    await act(async () => { soltar(madura); });
    rerender({ reler: true });
    await waitFor(() => expect(result.current.colhivel).toBe(true));
    expect(getPlantio).toHaveBeenCalledTimes(2);
  });
  it('consulta que falhou (rede) nao trava a proxima', async () => {
    getPlantio.mockReset().mockRejectedValueOnce(new Error('rede')).mockResolvedValue(madura);
    const { result, rerender } = renderHook(({ reler }) => useGroveEstado({ saveId: 's1', reler }), { initialProps: { reler: true } });
    await waitFor(() => expect(getPlantio).toHaveBeenCalledTimes(1));
    rerender({ reler: false }); rerender({ reler: true });
    await waitFor(() => expect(result.current.colhivel).toBe(true));
  });
});
