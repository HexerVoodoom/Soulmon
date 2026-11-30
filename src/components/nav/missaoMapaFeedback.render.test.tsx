// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { MissionsLink } from './MissionsLink';

describe('Missões no Mapa (row 0)', () => {
  it('renderiza no canto (row 0) com a marca e abre a folha ao tocar', () => {
    const onClick = vi.fn();
    const { container } = render(<MissionsLink mark="available" row={0} label="Missões" markLabel="Missão disponível" onClick={onClick} />);
    const b = container.querySelector('[data-missions-link]') as HTMLButtonElement;
    expect(b.getAttribute('data-missions-row')).toBe('0');
    expect(b.getAttribute('data-mission-mark-home')).toBe('available');
    expect(b.getAttribute('aria-label')).toBe('Missões, Missão disponível');
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
