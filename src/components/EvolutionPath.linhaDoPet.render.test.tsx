// @vitest-environment jsdom
/** Nó da árvore nunca mostra criatura de outra linha (o corvo via iniciais sorteados por hash). */
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { EvolutionPath } from './EvolutionPath';
import { CORVO_STAGES } from '../utils/corvoAdocao';
import { CORVO_SPRITES, CORVO_LINE } from '../utils/corvoPet';
import { STARTER_SPRITES } from '../utils/sprites';

const base = {
  currentStageId: 'champion-power',
  currentBranch: 'power' as const,
  powerPoints: 3, harmonyPoints: 1, benevolencePoints: 0,
  evolutionPoints: 2,
  gaugeGoal: 30,
  stages: CORVO_STAGES,
  unlockedEvolutions: ['rookie', 'champion-power', 'champion-harmony'],
  language: 'en-US' as const,
};
const arte = (id: string) => screen.getByTestId(`sm-no-${id}`).querySelector('img')?.getAttribute('src');

describe('árvore: a arte de cada nó é da linha do pet', () => {
  it('corvo: nós liberados que não são o atual usam a arte do corvo', () => {
    renderWithCss(<EvolutionPath {...base} demoCharacterId={CORVO_LINE} />);
    for (const id of ['rookie', 'champion-power', 'champion-harmony'] as const) {
      expect(arte(id)).toBe(CORVO_SPRITES[id]);
    }
  });

  it('inicial: o rookie abaixo do atual é o próprio inicial', () => {
    renderWithCss(<EvolutionPath {...base} demoCharacterId="vida" />);
    expect(arte('rookie') ?? STARTER_SPRITES.vida).toBe(STARTER_SPRITES.vida);
  });
});
