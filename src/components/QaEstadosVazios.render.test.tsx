// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { readFileSync } from 'node:fs';
import { FirstTaskCompletedPopup } from './FirstTaskCompletedPopup';
import { MissionCard } from './nav/MissionCard';

afterEach(cleanup);

/** QA L05-09: foco do diálogo, coluna de ícone vazia e causa do estado vazio. */
describe('L05-09 — estados', () => {
  it('"First task done!" abre com o foco DENTRO do diálogo, no botão primário (antes ficava no BODY)', () => {
    render(<FirstTaskCompletedPopup isOpen onClose={() => {}} language="en-US" />);
    const ativo = document.activeElement as HTMLElement;
    expect(ativo).not.toBe(document.body);
    expect(ativo.textContent).toBe('Got it');
    expect(ativo.closest('[role="dialog"]')).toBeTruthy();
  });

  it('"First task done!" usa o popup cristal: título solto, ✕ com nome, sprite inteiro (item 22)', () => {
    const onClose = vi.fn();
    const { getByRole, container } = render(<FirstTaskCompletedPopup isOpen onClose={onClose} language="en-US" spriteUrl="/s.png" />);
    const dlg = getByRole('dialog', { name: 'First task done!' });
    expect(dlg.className).toContain('sm2-moldura-modal--cristal');
    expect(dlg.querySelector('.sm2-popup-titulo')?.textContent).toBe('First task done!');
    expect(dlg.querySelector('.sm2-moldura-modal__titulo')).toBeNull();
    expect((container.querySelector('img') as HTMLImageElement).style.objectFit).toBe('contain');
    fireEvent.click(getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('cartão calmo (missão especial) ainda não feito: sem a coluna de ícone vazia; o normal e o feito mantêm o ícone', () => {
    const calmo = render(<ul><MissionCard language="en-US" attrs={{}} status="open" title="Special" quiet /></ul>);
    expect(calmo.container.querySelector('li > [data-mission-side]')).toBeNull(); // dono 02/12/2026: o "!" mora à direita, não numa coluna à esquerda
    calmo.unmount();
    const normal = render(<ul><MissionCard language="en-US" attrs={{}} status="open" title="Normal" /></ul>);
    expect(normal.container.querySelector('li > [data-mission-side] [data-mission-mark]')).toBeTruthy();
    normal.unmount();
    const feito = render(<ul><MissionCard language="en-US" attrs={{}} status="claimed" title="Done" quiet /></ul>);
    expect(feito.container.querySelector('li > [data-mission-side]')).toBeTruthy();
  });

  it('o vazio do "View all" diz a causa: busca, dia ou lista vazia (PT e EN)', () => {
    const src = readFileSync('src/components/DailyRituals.tsx', 'utf8');
    for (const t of ["`Nada encontrado para “${busca.trim()}”.`", "`Nothing found for “${busca.trim()}”.`", "'Nada neste dia.'", "'Nothing on this day.'", "'Nenhuma tarefa ainda. Crie uma com o botão +.'", "'No tasks yet. Create one with the + button.'"]) {
      expect(src, t).toContain(t);
    }
    expect(src).not.toContain("(isPt ? 'Nada encontrado.' : 'Nothing found.')");
  });
});
