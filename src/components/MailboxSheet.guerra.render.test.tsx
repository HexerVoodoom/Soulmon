// @vitest-environment jsdom
/** Spec §12: a carta "Batalha encontrada" aparece na caixa e leva ao combate. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { MailboxSheet } from './MailboxSheet';
import type { MailItem } from '../utils/mensageiro';

window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
afterEach(() => cleanup());

const noop = async () => [];
const base = { open: true, onClose: () => {}, onOpenLetter: () => {}, onClaim: noop, onClaimAll: noop, onDelete: async () => 'removed' as const, onDeleteRead: async () => 0 };
const carta: MailItem = { mid: 'guerra:g1:2026-11-29', kind: 'guild-war', titlePt: 'Batalha encontrada', titleEn: 'Battle found', bodyPt: 'Seu clã enfrentou Beta: Vitória. Quer assistir ao combate?', bodyEn: 'Your clan faced Beta: Victory. Want to watch the fight?', bits: 0, emblems: 0, at: 1 };

describe('MailboxSheet › carta da Guerra', () => {
  it.each([['pt-BR', 'Batalha encontrada', 'Assistir batalha'], ['en-US', 'Battle found', 'Watch Battle']] as const)('%s: o aviso aparece e o botão abre o combate', (language, titulo, botao) => {
    const onWatchWar = vi.fn();
    const { container } = render(<MailboxSheet {...base} language={language} mail={[carta]} onWatchWar={onWatchWar} />);
    expect(container.textContent).toContain(titulo);
    fireEvent.click(container.querySelector('[data-mail-letter] button')!);
    const b = container.querySelector('[data-mail-war-watch]')!;
    expect(b.textContent).toBe(botao);
    fireEvent.click(b);
    expect(onWatchWar).toHaveBeenCalledTimes(1);
  });
});
