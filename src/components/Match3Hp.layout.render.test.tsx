// @vitest-environment jsdom
/**
 * Elemental Fusion, os 4 inimigos em fila: as barras de HP não podem se sobrepor em tela estreita (320/360 px). jsdom não faz layout, então
 * o contrato é o das declarações que prendem a largura: a fileira ocupa a linha (não o tamanho do texto), as casas dividem por igual e a barra
 * não passa da casa. A medida em navegador real está no PR.
 */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { Match3Game } from './Match3Game';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('Elemental Fusion — barras de HP dos 4 inimigos', () => {
  it('a fileira é limitada pela linha e cada barra pela própria casa', () => {
    renderWithCss(<Match3Game language="pt-BR" evolutionStage="rookie" petElement="fogo" onEarnPoints={() => {}} onExit={() => {}} seed={31337} />);
    const fila = document.querySelector('[data-m3-enemies]') as HTMLElement;
    expect(fila.style.alignSelf).toBe('stretch');
    const casas = [...fila.querySelectorAll<HTMLElement>('[data-m3-enemy]')];
    expect(casas).toHaveLength(4);
    for (const casa of casas) {
      expect(casa.style.maxWidth).toBe('84px');
      expect(casa.style.minWidth).toMatch(/^0(px)?$/);
      const barra = casa.querySelector('[role="progressbar"]') as HTMLElement;
      const trilho = [...casa.children].find(f => f.contains(barra)) as HTMLElement;
      expect(trilho.style.alignSelf).toBe('stretch');
      expect((barra.previousElementSibling as HTMLElement).style.whiteSpace).not.toBe('nowrap');
    }
  });
});
