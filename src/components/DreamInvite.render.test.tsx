// @vitest-environment jsdom
/** O aviso do sonho (20/12/2026): "Entrar no sonho" abre a cena; "Agora não", Esc e o voltar adiam sem gastar nada. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DreamInvite } from './DreamInvite';
import { setTxLanguage } from '../utils/i18n';

afterEach(() => { cleanup(); setTxLanguage('en-US'); });

describe('DreamInvite', () => {
  it('EN: título, texto curto e as duas saídas; o foco nasce em "Enter the dream"', () => {
    setTxLanguage('en-US');
    const onEnter = vi.fn(); const onLater = vi.fn();
    render(<DreamInvite onEnter={onEnter} onLater={onLater} />);
    expect(screen.getByRole('dialog', { name: 'Your Soulmon is dreaming' })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Soulmon está|Entrar/);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Enter the dream' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enter the dream' }));
    expect(onEnter).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(onLater).toHaveBeenCalledTimes(1);
  });
  it('PT: textos em português', () => {
    setTxLanguage('pt-BR');
    render(<DreamInvite onEnter={() => {}} onLater={() => {}} />);
    expect(screen.getByRole('button', { name: 'Entrar no sonho' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Agora não' })).toBeTruthy();
  });
  it('Escape é "Agora não" (nunca entra, nunca gasta)', () => {
    const onEnter = vi.fn(); const onLater = vi.fn();
    render(<DreamInvite onEnter={onEnter} onLater={onLater} />);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(onLater).toHaveBeenCalledTimes(1);
    expect(onEnter).not.toHaveBeenCalled();
  });
});
