// @vitest-environment jsdom
/**
 * Pedido do dono (08/11/2026): "O NPC não aparece assim em modal. Ele tem que aparecer grande, em cima, por fora."
 * A caixa de cartas usa o MESMO molde dos prédios (`AreaSheet`): o Papus na zona de cima, FORA da folha; nada de miniatura dentro do conteúdo.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { MailboxSheet } from './MailboxSheet';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NPC_MENSAGEIRO_ART } from '../assets/soulmon/npcs';

const CSS_DONO = readFileSync(resolve(__dirname, '../index.css'), 'utf8');

beforeEach(() => {
  try { localStorage.clear(); } catch { /* jsdom */ }
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => cleanup());

const noop = async () => [];
const props = {
  open: true, mail: [], onClose: () => {}, onOpenLetter: () => {}, onClaim: noop,
  onClaimAll: noop, onDelete: async () => 'removed' as const, onDeleteRead: async () => 0,
};

describe.each(['pt-BR', 'en-US'] as const)('MailboxSheet › NPC grande por fora (%s)', language => {
  it('o Papus mora na zona de cima, fora da folha; o conteúdo não tem imagem de NPC', () => {
    const { container } = render(<MailboxSheet {...props} language={language} />);
    const npc = container.querySelector('[data-area-sheet-npc]') as HTMLImageElement;
    expect(npc).not.toBeNull();
    expect(npc.getAttribute('src')).toBe(NPC_MENSAGEIRO_ART);
    const sheet = container.querySelector('[data-area-sheet]')!;
    expect(sheet.contains(npc)).toBe(false);
    expect(container.querySelector('[data-area-sheet-npc-zone]')!.contains(npc)).toBe(true);
    expect(container.querySelector('[data-mailbox]')!.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-typewriter-sr]')!.textContent).toMatch(/3/);
  });

  it('o rodapé fixo e o fechar à esquerda (voltarFechar) continuam, e fechar chama onClose', () => {
    const onClose = vi.fn();
    const { container } = render(<MailboxSheet {...props} language={language} onClose={onClose} />);
    const footer = container.querySelector('[data-area-sheet-footer]')!;
    expect(footer.querySelector('[data-mail-claim-all]')).not.toBeNull();
    expect(footer.querySelector('[data-mail-delete-read]')).not.toBeNull();
    const close = container.querySelector('[data-area-sheet-close]') as HTMLElement;
    // o ✕ mora no medalhão ESQUERDO da moldura do dono (posição = `.sm2-moldura-dono__fechar`, `left`, nunca `right`)
    expect(close.closest('.sm2-moldura-dono__fechar')).not.toBeNull();
    const regra = CSS_DONO.slice(CSS_DONO.indexOf('.sm2-moldura-dono__fechar {'), CSS_DONO.indexOf('}', CSS_DONO.indexOf('.sm2-moldura-dono__fechar {')));
    expect(regra).toContain(' left:');
    expect(regra).not.toContain(' right:');
    close.click();
    expect(onClose).toHaveBeenCalled();
  });
});
