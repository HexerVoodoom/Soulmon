// @vitest-environment jsdom
/**
 * A CARTA aberta tem modal próprio, no MESMO molde dos modais de NPC (`AreaSheet`: Papus grande por fora, ✕, voltar do Android,
 * Esc, foco preso) com cara de papel/envelope/selo. Empilha sobre a caixa sem deixar `inert` preso (classe de bug do #1337).
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, waitFor, act } from '@testing-library/react';
import { render } from '../test/renderTx';
import { MailboxSheet } from './MailboxSheet';
import { closeTopBackLayer, hasBackLayer } from '../utils/backStack';
import { NPC_MENSAGEIRO_ART } from '../assets/soulmon/npcs';
import type { MailItem } from '../utils/mensageiro';

beforeEach(() => {
  try { localStorage.clear(); } catch { /* jsdom */ }
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => cleanup());

const noop = async () => [];
const base = { open: true, language: 'pt-BR' as const, onClose: () => {}, onOpenLetter: () => {}, onClaim: noop, onClaimAll: noop, onDelete: async () => 'removed' as const, onDeleteRead: async () => 0 };
const premio: MailItem = { mid: 'gift:1', titlePt: 'Um presente', titleEn: 'A gift', bodyPt: 'Guarde bem.', bodyEn: 'Keep it safe.', bits: 10, emblems: 6, at: 2 };
const simples: MailItem = { mid: 'n:1', titlePt: 'Notícia', titleEn: 'News', bodyPt: 'Oi.', bodyEn: 'Hi.', bits: 0, emblems: 0, at: 1 };

const q = (s: string) => document.querySelector<HTMLElement>(s);
const abrir = (mid: string) => fireEvent.click(q(`[data-mail-letter="${mid}"] button`)!);
/** Nenhum ancestral do nó está inerte/escondido (nem ele). */
const vivo = (el: Element) => el.closest('[data-sm2-inert]') === null;

describe.each([['pt-BR', 'Um presente', 'Guarde bem.', 'Na bolsa: ', 'Resgatar', 'Carta'], ['en-US', 'A gift', 'Keep it safe.', 'In the bag: ', 'Claim', 'Letter']] as const)(
  'LetterModal (%s)', (language, titulo, corpo, bolsa, resgatar, placa) => {
    it('abre um diálogo próprio de NPC, com papel, selo, texto, recompensa e botão de resgate', () => {
      const onOpenLetter = vi.fn();
      render(<MailboxSheet {...base} language={language} onOpenLetter={onOpenLetter} mail={[premio]} />);
      expect(q('[data-letter-modal]')).toBeNull();
      abrir(premio.mid);
      expect(onOpenLetter).toHaveBeenCalledWith(premio.mid);
      const modal = q('[data-letter-modal]')!;
      const dialog = modal.querySelector('[role="dialog"]')!;
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      expect(dialog.getAttribute('aria-label')).toBe(placa);
      expect(modal.querySelector('[data-area-sheet-npc]')!.getAttribute('src')).toBe(NPC_MENSAGEIRO_ART);
      const papel = modal.querySelector('[data-letter-paper]')!;
      expect(papel.querySelector('h3')!.textContent).toBe(titulo);
      expect(papel.textContent).toContain(corpo);
      expect(papel.querySelector('[data-letter-seal]')).not.toBeNull();
      expect(papel.querySelector('[data-mail-reward]')!.textContent).toContain(bolsa);
      expect(papel.querySelector('[data-mail-reward]')!.textContent).toContain('10 Bits');
      expect(modal.querySelector('[data-area-sheet-footer] [data-mail-claim]')!.textContent).toBe(resgatar);
      expect(modal.contains(document.activeElement)).toBe(true);
    });
  });

describe('LetterModal › fechar e pilha', () => {
  it.each(['x', 'esc', 'voltar'] as const)('%s fecha só a carta e devolve foco e fundo à caixa', async como => {
    const onClose = vi.fn();
    const view = render(<MailboxSheet {...base} onClose={onClose} mail={[premio, simples]} />);
    const linha = q(`[data-mail-letter="${premio.mid}"] button`)!;
    linha.focus();
    abrir(premio.mid);
    expect(vivo(linha)).toBe(false);
    expect(vivo(q('[data-letter-paper]')!)).toBe(true);
    if (como === 'x') fireEvent.click(q('[data-letter-modal] [data-area-sheet-close]')!);
    else if (como === 'esc') fireEvent.keyDown(document, { key: 'Escape' });
    else act(() => { closeTopBackLayer(); });
    expect(q('[data-letter-modal]')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(vivo(linha)).toBe(true);
    expect(document.activeElement).toBe(linha);
    view.unmount();
    expect(q('[data-sm2-inert]')).toBeNull();
    expect(hasBackLayer()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('apagar fecha a carta e o foco volta para dentro da caixa, sem inert preso', async () => {
    const onDelete = vi.fn(async () => 'removed' as const);
    const props = { ...base, onDelete };
    const view = render(<MailboxSheet {...props} mail={[simples, premio]} />);
    q(`[data-mail-letter="${simples.mid}"] button`)!.focus();
    abrir(simples.mid);
    fireEvent.click(q('[data-letter-modal] [data-mail-delete]')!);
    await waitFor(() => expect(q('[data-letter-modal]')).toBeNull());
    view.rerender(<MailboxSheet {...props} mail={[premio]} />);
    const caixa = q('[data-mailbox-frame]')!;
    expect(vivo(q('[data-mailbox]')!)).toBe(true);
    await waitFor(() => expect(caixa.contains(document.activeElement)).toBe(true));
  });

  it('carta que some da lista fecha o modal (nada preso)', () => {
    const view = render(<MailboxSheet {...base} mail={[premio]} />);
    abrir(premio.mid);
    view.rerender(<MailboxSheet {...base} mail={[]} />);
    expect(q('[data-letter-modal]')).toBeNull();
    expect(q('[data-sm2-inert] [data-mailbox]')).toBeNull();
    expect(vivo(q('[data-mailbox]')!)).toBe(true);
  });

  it('a fala de NPC irmã por cima (#1337) não vira inerte com a carta aberta', () => {
    render(<><MailboxSheet {...base} mail={[premio]} /><div data-npc-sequence="" /></>);
    abrir(premio.mid);
    expect(vivo(q('[data-npc-sequence]')!)).toBe(true);
  });

  it('depois de resgatada a carta mostra "Resgatado" e não oferece resgatar de novo', () => {
    const view = render(<MailboxSheet {...base} mail={[premio]} />);
    abrir(premio.mid);
    view.rerender(<MailboxSheet {...base} mail={[{ ...premio, read: true, claimedAt: 5 }]} />);
    expect(q('[data-mail-reward]')!.textContent).toContain('Resgatado: ');
    expect(q('[data-mail-claim]')).toBeNull();
  });
});
