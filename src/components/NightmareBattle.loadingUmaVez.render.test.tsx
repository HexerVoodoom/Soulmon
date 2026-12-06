// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, act, fireEvent, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { NightmareBattle } from './NightmareBattle';
import { DUNGEON_LINE_SPRITES } from '../utils/sprites';
import { REFERENCE_BUILDS, combatantAt } from '../utils/combate/level';
import type { DungeonEnemy } from '../utils/dungeon';

vi.mock('../utils/sounds', async (o) => Object.fromEntries(Object.keys(await o<object>()).map(k => [k, vi.fn()])));
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('Image', class { src = ''; decode() { return Promise.resolve(); } }); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const tela = () => document.querySelector('[data-loading-combate="pesadelo"]');
const wave: DungeonEnemy[] = [{ name: 'Sombra', stage: 'rookie', sprite: DUNGEON_LINE_SPRITES.thalindra.rookie, points: 1, slot: 0, floor: 1, foe: { combatant: { ...combatantAt(1, REFERENCE_BUILDS.balanced), bonus: -0.95 }, special: null } }];

describe('Pesadelo: o loading roda UMA vez, só depois do "Encarar o pesadelo"', () => {
  it('o convite abre sem loading; o OK abre o loading; ele sai e a luta aparece', async () => {
    render(<NightmareBattle open wave={wave} rarity="common" petStage="champion" language="pt-BR" onWin={vi.fn()} onLose={vi.fn()} onClose={vi.fn()} />);
    expect(tela()).toBeNull();
    fireEvent.click(screen.getByText('Encarar o pesadelo'));
    expect(tela()).not.toBeNull();
    for (let i = 0; i < 40 && tela(); i++) await act(async () => { await vi.advanceTimersByTimeAsync(500); await Promise.resolve(); });
    expect(tela()).toBeNull();
    expect(document.querySelector('[data-nightmare-objective]')).not.toBeNull();
  });
});
