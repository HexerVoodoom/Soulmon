// @vitest-environment jsdom
/** O card de usar mostra o que o item dá (pontos por tipo e fome), sem aviso de estado na comida; o aviso mostra o que entrou. */
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { screen, fireEvent, render } from '@testing-library/react';
import { toast } from 'sonner';
import { renderWithCss } from '../../test/renderEnv';
import { Mochila } from './Mochila';
import { avisarGanhoDoItem } from '../avisarGanhoDoItem';
import type { ItemState } from '../../utils/itemEffects';
import { setTxLanguage } from '../../utils/i18n';
import { HUNGER_MAX } from '../../utils/hunger';

vi.mock('sonner', () => ({ toast: vi.fn() }));

const save = (hunger: number) => ({
  foodInventory: { '🍎': 2 }, healthPoints: 3, maxHealthPoints: 5, energyPoints: 0, perfectDays: 0, totalXP: 0,
  hunger: { v: hunger, at: Date.now() }, powerPoints: 0, harmonyPoints: 0, benevolencePoints: 0,
  attributesSinceLastEvolution: { power: 0, harmony: 0, benevolence: 0 },
}) as unknown as ItemState;

function abrir(language: 'pt-BR' | 'en-US', effectState?: object) {
  renderWithCss(
    <Mochila open onClose={() => {}} foodInventory={{ '🍎': 2 }} language={language} onUse={() => {}}
      petTargetRef={createRef<HTMLElement>()} effectState={effectState} />,
  );
  fireEvent.click(screen.getByRole('button', { name: /× 2/ }));
  return document.querySelector('[data-mochila-usar]')!;
}

describe('card de usar', () => {
  it('PT: os três tipos com valor e a fome', () => {
    const card = abrir('pt-BR');
    expect(card.querySelector('[data-attr="harmony"]')!.textContent).toBe('Harmonia +2');
    expect(card.querySelector('[data-attr="power"]')!.textContent).toBe('Poder +1');
    expect(card.querySelector('[data-attr="benevolence"]')!.textContent).toBe('Benevolência +0');
    expect(card.querySelector('img[data-hunger-icon]')!.getAttribute('aria-label')).toBe('Fome');
    expect(card.textContent).toContain(' +1,5');
    expect(card.textContent).not.toMatch(/%|Fome \+/);
    expect(screen.queryByText(/de energia e pontos/)).toBeNull();
  });
  it('EN, com a barriga cheia, não há aviso de estado', () => {
    const card = abrir('en-US', save(HUNGER_MAX));
    expect(card.querySelector('img[data-hunger-icon]')!.getAttribute('aria-label')).toBe('Hunger');
    expect(card.textContent).toContain(' +1.5');
    // "[fome] +1.5 descrição" no topo, antes do bloco Power/Harmony/Benevolence.
    const topo = card.querySelector('[data-item-head]')!;
    expect(topo.textContent!.startsWith(' +1.5A crisp')).toBe(true);
    expect(topo.compareDocumentPosition(card.querySelector('[data-attr="power"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(card.textContent).not.toMatch(/already full|Right now|Full belly/);
  });
});

describe('aviso depois de usar', () => {
  it('mostra o que entrou de verdade', () => {
    setTxLanguage('pt-BR'); // tx() lê o idioma na hora de montar a descrição
    avisarGanhoDoItem(save(80), '🍎', Date.now(), 'pt-BR');
    const [titulo, opts] = vi.mocked(toast).mock.calls[0] as unknown as [string, { description: React.ReactElement }];
    expect(titulo).toBe('Maçã');
    const { container } = render(opts.description);
    expect(container.textContent).toContain('Harmonia +2');
    expect(container.textContent).toContain(' +0,6 (encheu)');
    expect(container.querySelector('img[data-hunger-icon]')!.getAttribute('alt')).toBe('Fome');
    setTxLanguage('en-US');
  });
});
