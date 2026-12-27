// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ScenePet } from './StrollScene';
import { getSpriteForStage } from '../utils/sprites';
import { soulmonDisplayName } from '../utils/petName';
import { RAVEN_ENTRY } from '../utils/enemyRoster';
import { setTxLanguage } from '../utils/i18n';

afterEach(() => { cleanup(); setTxLanguage('en-US'); });

const espelho = (stage: string, facing: 'left' | 'right') => {
  const { container } = render(<ScenePet src={getSpriteForStage(stage, 'corvo', 256)} facing={facing} xPct={0} size={100} trackH={500} label="x" data-scene-pet="player" />);
  const t = container.querySelector('img')!.style.transform;
  cleanup();
  return t;
};

describe('corvo na cena', () => {
  it('olha para o lado em que anda, nos dois sentidos', () => {
    // rookie nasce olhando à esquerda; a linha oficial, à direita
    expect(espelho('rookie', 'right')).toBe('scaleX(-1)');
    expect(espelho('rookie', 'left')).toBe('');
    expect(espelho('mega-power', 'right')).toBe('');
    expect(espelho('mega-power', 'left')).toBe('scaleX(-1)');
  });
  it('nome em EN e PT, inclusive em save já gravado em PT', () => {
    setTxLanguage('en-US');
    expect(soulmonDisplayName({ baseName: 'Corvinho' })).toBe('Little Raven');
    expect(RAVEN_ENTRY.name).toBe('Little Raven');
    setTxLanguage('pt-BR');
    expect(soulmonDisplayName({ baseName: 'Corvinho' })).toBe('Corvinho');
    expect(RAVEN_ENTRY.name).toBe('Corvinho');
    expect(soulmonDisplayName({ baseName: 'Corvinho', petName: 'Nox' })).toBe('Nox');
  });
});
