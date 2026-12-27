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
const botao = (sel: string) => document.querySelector<HTMLElement>(sel)!;
/** Toca no fruto e confirma em "Colher". */
const colherNo = (el: Element) => { fireEvent.click(el); fireEvent.click(botao('[data-forge-result-primary]')); };

describe('23/12/2026: 1 fruto de cada árvore (qualquer estação)', () => {
  // abóbora (outono) completou em 2026 e o clã planta outra coisa agora: as duas têm fruto, tocar numa colhe a dela, a outra segue com fruto.
  const dois = (abobora = true, pinheiro = true) => ({
    ...view(1, true), species: 'pinheiro', mature: false, stage: 2, canHarvest: abobora || pinheiro, completed: { abobora: [2026], pinheiro: [2025] },
    trees: [{ species: 'abobora', tier: 2, canHarvest: abobora }, { species: 'pinheiro', tier: 1, canHarvest: pinheiro }],
  });
  const por = (esp: string) => document.querySelectorAll(`[data-grove-fruto="${esp}"]`);
  it('várias árvores com fruto, mesmo com a planta corrente ainda crescendo; cada uma na sua estação', async () => {
    mocks.getPlantio.mockResolvedValue(dois());
    montar(vi.fn(), vi.fn(), 2);
    await waitFor(() => expect(frutos()).toHaveLength(4));
    expect(document.querySelector('[data-grove-slot="outono"]')!.contains(por('abobora')[0])).toBe(true);
    expect(document.querySelector('[data-grove-slot="inverno"]')!.contains(por('pinheiro')[0])).toBe(true);
  });
  it('tocar numa árvore colhe a espécie DELA (claColher com species) e só os frutos dela somem', async () => {
    mocks.getPlantio.mockResolvedValue(dois());
    mocks.actPlantio.mockResolvedValue({ plantio: dois(false, true), fruit: { id: 'fruto-abobora-t2', tier: 2, receipt: 'g|W|abobora' } });
    const onReward = vi.fn();
    montar(onReward, vi.fn(), 2);
    await waitFor(() => expect(frutos()).toHaveLength(4));
    colherNo(por('abobora')[0]);
    await waitFor(() => expect(onReward).toHaveBeenCalledTimes(1));
    expect(mocks.actPlantio).toHaveBeenCalledWith('claColher', 'save-12345678', undefined, 'abobora');
    await waitFor(() => expect(por('abobora')).toHaveLength(0));
    expect(por('pinheiro')).toHaveLength(2);
  });
  it('mouse: apertar num fruto não inicia o arraste do panorama (a captura do ponteiro engolia o clique)', async () => {
    mocks.getPlantio.mockResolvedValue(dois());
    montar(vi.fn(), vi.fn(), 2);
    await waitFor(() => expect(frutos()).toHaveLength(4));
    fireEvent.pointerDown(frutos()[0], { pointerType: 'mouse', button: 0, pointerId: 1 });
    expect(document.querySelector<HTMLElement>('.sm2-grove-pan')!.dataset.dragging).toBeUndefined();
  });
  it('servidor antigo (sem trees): só a planta corrente madura, como antes', async () => {
    mocks.getPlantio.mockResolvedValue(view(1));
    montar(vi.fn(), vi.fn(), 2);
    await waitFor(() => expect(frutos()).toHaveLength(2));
  });
});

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
    mocks.actPlantio.mockResolvedValue({ plantio: view(3, false), fruit: { id: `fruto-${ESPECIE_DA_ESTACAO[EST]}-t3`, tier: 3, bits: 10, receipt: 'r1' } });
    const onReward = vi.fn(), onAnnounce = vi.fn();
    montar(onReward, onAnnounce);
    await waitFor(() => expect(frutos()).toHaveLength(3));
    fireEvent.click(frutos()[0]);
    expect(mocks.actPlantio).not.toHaveBeenCalled();
    fireEvent.click(botao('[data-forge-result-close]')); // Cancelar: nenhuma chamada
    expect(botao('[data-forge-result]')).toBeNull();
    expect(mocks.actPlantio).not.toHaveBeenCalled();
    fireEvent.click(frutos()[0]);
    const colher = botao('[data-forge-result-primary]');
    fireEvent.click(colher);
    fireEvent.click(colher); // toque duplo
    await waitFor(() => expect(onReward).toHaveBeenCalledTimes(1));
    expect(mocks.actPlantio).toHaveBeenCalledTimes(1);
    expect(mocks.actPlantio.mock.calls[0][0]).toBe('claColher');
    expect(onReward.mock.calls[0][0]).toBe('r1');
    expect(onAnnounce).toHaveBeenCalledWith('Fruto colhido.');
    await waitFor(() => expect(frutos()).toHaveLength(0));
    expect(document.querySelectorAll('[data-forge-result]')).toHaveLength(1); // item ganho, uma vez
    expect(botao('[data-forge-result-primary]')).toBeNull();
    expect(botao('[data-popup-titulo] .sm2-sr-only')).toBeTruthy(); // sem título visível (dono)
  });
  it('a colheita falha: nenhum pop-up de ganho', async () => {
    mocks.getPlantio.mockResolvedValue(view(3));
    mocks.actPlantio.mockRejectedValue(new Error('rede'));
    montar();
    await waitFor(() => expect(frutos()).toHaveLength(3));
    colherNo(frutos()[0]);
    await waitFor(() => expect(mocks.actPlantio).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(frutos()).toHaveLength(3));
    expect(botao('[data-forge-result]')).toBeNull();
  });
  it('o modal (PlantioVisor) não tem mais frutos e a seta virou a porta PNG', () => {
    const src = readFileSync('src/components/guild/PlantioVisor.tsx', 'utf8');
    expect(src).not.toMatch(/FRUIT_ART|plantio-fruto-pendurado|sm2-grove-cena-frutos/);
    expect(src).toMatch(/icone-porta\.webp/);
    expect(src).not.toMatch(/arrow_forward/);
  });
});
