// @vitest-environment jsdom
/** D-137: os frutos ficam na CENA do Grove (GroveFolha), 1 por MEMBRO da guilda (teto 12); tocar colhe UM e vai para a mochila (onReward). O modal não tem frutos. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, waitFor, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';

import { estacaoDoMes, ESPECIE_DA_ESTACAO } from '../../utils/bosqueArvores';
const EST = estacaoDoMes(new Date().getMonth() + 1); // a vista só vale na estação de hoje
const view = (tier: number, canHarvest = true) => ({
  season: EST, species: ESPECIE_DA_ESTACAO[EST], planted: true, canPlant: false, stage: 4, mature: true, progress: 100, delayed: false,
  level: 1, tier, waterOk: true, protectedToday: true, wateredToday: true, canHarvest, progressDays: 14, totalDays: 14, underAttack: false, task: null, completed: [],
});
const mocks = vi.hoisted(() => ({ getPlantio: vi.fn(), actPlantio: vi.fn() }));
vi.mock('../../utils/claApi', async orig => ({ ...(await orig<typeof import('../../utils/claApi')>()), getPlantio: mocks.getPlantio, actPlantio: mocks.actPlantio }));

import { GroveFolha } from './GroveFolha';

afterEach(() => { cleanup(); vi.clearAllMocks(); });
const guildN = (n: number) => ({ size: n, members: Array.from({ length: n }, (_, i) => ({ id: `m${i}`, name: `M${i}`, sprite: '' })), bosque: { stage: null, stageIndex: 0, perto: false, tide: { key: 'T1', size: null }, ornaments: [] } }) as never;
const montar = (onReward = vi.fn(), onAnnounce = vi.fn(), n = 3) => render(<GroveFolha saveId="save-12345678" language="pt-BR" guild={guildN(n)} mySprite="" reducedMotion arvores={{}} onReward={onReward} onAnnounce={onAnnounce} onClose={() => {}} />);
const frutos = () => document.querySelectorAll('[data-grove-fruto]');

describe('D-137: frutos na cena do Grove', () => {
  it.each([[1, 1], [3, 3], [7, 7], [20, 12]])('%i membro(s) -> %i fruto(s) pendurado(s) (1 por membro, teto 12), qualquer tier', async (n, qtd) => {
    mocks.getPlantio.mockResolvedValue(view(1));
    montar(vi.fn(), vi.fn(), n);
    await waitFor(() => expect(frutos()).toHaveLength(qtd));
    expect(document.querySelector(`[data-grove-slot="${EST}"]`)!.contains(frutos()[0])).toBe(true);
  });
  it('sem direito de colher (já colheu na semana): nenhum fruto', async () => {
    mocks.getPlantio.mockResolvedValue(view(3, false));
    montar(); // estado vazio: sem fruto e sem texto de erro
    await waitFor(() => expect(document.querySelector(`[data-grove-slot="${EST}"]`)).toBeTruthy());
    expect(frutos()).toHaveLength(0);
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });
  it('tocar colhe UM (claColher 1x), entrega à mochila, avisa e TODOS os frutos somem (só para mim)', async () => {
    mocks.getPlantio.mockResolvedValue(view(3));
    mocks.actPlantio.mockResolvedValue({ plantio: view(3, false), fruit: { id: ESPECIE_DA_ESTACAO[EST], tier: 3, bits: 10, receipt: 'r1' } });
    const onReward = vi.fn(), onAnnounce = vi.fn();
    montar(onReward, onAnnounce);
    await waitFor(() => expect(frutos()).toHaveLength(3));
    fireEvent.click(frutos()[0]);
    await waitFor(() => expect(onReward).toHaveBeenCalledTimes(1));
    expect(mocks.actPlantio).toHaveBeenCalledTimes(1);
    expect(mocks.actPlantio.mock.calls[0][0]).toBe('claColher');
    expect(onReward.mock.calls[0][0]).toBe('r1');
    expect(onAnnounce).toHaveBeenCalledWith('Fruto colhido.');
    await waitFor(() => expect(frutos()).toHaveLength(0));
  });
  it('o modal (PlantioVisor) não tem mais frutos e a seta virou a porta PNG', () => {
    const src = readFileSync('src/components/guild/PlantioVisor.tsx', 'utf8');
    expect(src).not.toMatch(/FRUIT_ART|plantio-fruto-pendurado|sm2-grove-cena-frutos/);
    expect(src).toMatch(/icone-porta\.webp/);
    expect(src).not.toMatch(/arrow_forward/);
  });
});
