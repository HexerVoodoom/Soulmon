// @vitest-environment jsdom
/** Centro de Evolução na forma BB (item 15, 25/11/2026): bebê pequeno ao lado do nó do rookie (a próxima, oculta); sem gauge. */
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { EvolutionPath } from './EvolutionPath';
import { emptySpriteLibrary, recordSprite } from '../utils/spriteLibrary';
import { libraryOf } from '../hooks/useSpriteGeneration';
import type { CreatureStage } from '../utils/oracle';

const stage = (over: Partial<CreatureStage>): CreatureStage => ({
  stage: 'rookie', stageName: { pt: 'Rookie', en: 'Rookie' }, name: 'Fangmon',
  description: { pt: 'x', en: 'x' }, imagePrompt: 'p', imagePromptFallback: 'pf', ...over,
} as CreatureStage);
const stages = [stage({}), stage({ stage: 'champion', branch: 'harmonia', name: 'Hm' })];
const props = {
  currentStageId: 'bb', currentBranch: 'harmony' as const, forecastBranch: 'harmony' as const,
  powerPoints: 0, harmonyPoints: 4, benevolencePoints: 2, evolutionPoints: 0, gaugeGoal: 30, todayGauge: 2, stages,
  unlockedEvolutions: ['bb'], onEvolveRequest: () => {}, onToggleEvolutionLock: () => {},
};

describe('Centro de Evolução na forma BB', () => {
  it('bebê no topo, antes do rookie, na grade; rookie oculto e previsto; champion não previsto', () => {
    renderWithCss(<EvolutionPath {...props} language="pt-BR" />);
    const topo = screen.getByTestId('sm-topo-bb');
    expect(topo.className).toBe('sm2-evo-topo');
    expect(topo.firstElementChild).toBe(screen.getByTestId('sm-no-bb'));
    expect(topo.lastElementChild).toBe(screen.getByTestId('sm-no-rookie'));
    expect(screen.getByRole('button', { name: 'Bebê, forma atual' }).querySelector('img')).toBeTruthy();
    expect(screen.getByTestId('sm-nome-no-rookie').textContent).toBe('???');
    expect(screen.getByTestId('sm-no-rookie').querySelector('[data-soul-node="forecast"]')).toBeTruthy();
    expect(screen.getByTestId('sm-no-champion-harmony').querySelector('[data-soul-node="locked"]')).toBeTruthy();
    expect(document.querySelector('[data-evo-stage-name]')?.textContent).toBe('Bebê');
  });
  it('sem barra nem contador de fragmentos: diz o Vínculo; sem botão antes da hora', () => {
    renderWithCss(<EvolutionPath {...props} language="en-US" />);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(document.querySelector('[data-evo-gauge-count]')).toBeNull();
    expect(document.querySelector('[data-evo-bb]')?.textContent).toBe('The baby evolves when your Bond reaches level 2.');
  });
  it('Vínculo pronto: o botão Evoluir aparece aqui também', () => {
    renderWithCss(<EvolutionPath {...props} language="en-US" bbPronto />);
    expect(document.querySelector('[data-evo-bb] button')).toBeTruthy();
  });
  it('fora do BB, save sem arte do bebê e que não nasceu BB: não há nó', () => {
    renderWithCss(<EvolutionPath {...props} currentStageId="rookie" unlockedEvolutions={['rookie']} />);
    expect(screen.queryByTestId('sm-no-bb')).toBeNull();
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });
  it('evoluiu e recarregou: o bebê fica na árvore (arte no save, sem bb em unlockedEvolutions)', () => {
    const salvo = recordSprite(emptySpriteLibrary(), { url: '/assets/bb-fogo-01.png', formId: 'bb', at: 1 }, { adopt: 'now' });
    const recarregado = libraryOf({ spriteLibrary: JSON.parse(JSON.stringify(salvo)) } as never);
    for (const forma of ['rookie', 'champion-harmony']) {
      const { unmount } = renderWithCss(<EvolutionPath {...props} language="pt-BR" currentStageId={forma} unlockedEvolutions={['rookie']} spriteLibrary={recarregado} />);
      expect(screen.getByRole('button', { name: 'Bebê, primeira forma' }).querySelector('img')?.getAttribute('src')).toBe('/assets/bb-fogo-01.png');
      unmount();
    }
  });
  it('nasceu BB sem a arte: o nó aparece mesmo assim', () => {
    renderWithCss(<EvolutionPath {...props} currentStageId="rookie" unlockedEvolutions={['bb', 'rookie']} />);
    expect(screen.getByTestId('sm-no-bb')).toBeTruthy();
  });
});
