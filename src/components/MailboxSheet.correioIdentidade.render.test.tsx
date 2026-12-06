// @vitest-environment jsdom
/**
 * O MODAL INTEIRO do correio tem identidade própria (moldura `correio` do `AreaSheet`): caixa e carta usam a variante, as ações
 * principais são a placa dourada (`.sm2-especial`) e os outros modais de NPC continuam na moldura padrão.
 */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MailboxSheet } from './MailboxSheet';
import { AreaSheet } from './nav/AreaSheet';
import type { MailItem } from '../utils/mensageiro';

beforeEach(() => {
  try { localStorage.clear(); } catch { /* jsdom */ }
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => cleanup());

const noop = async () => [];
const base = { open: true, language: 'pt-BR' as const, onClose: () => {}, onOpenLetter: () => {}, onClaim: noop, onClaimAll: noop, onDelete: async () => 'removed' as const, onDeleteRead: async () => 0 };
const premio: MailItem = { mid: 'gift:1', titlePt: 'Um presente', titleEn: 'A gift', bodyPt: 'b', bodyEn: 'b', bits: 10, emblems: 0, at: 2 };
const q = (s: string) => document.querySelector<HTMLElement>(s);

describe('correio › identidade própria do modal', () => {
  it('caixa e carta usam a moldura `correio`, com o ✕ no mesmo lugar e a placa dourada na ação principal', () => {
    render(<MailboxSheet {...base} mail={[premio]} />);
    const caixa = q('[data-mailbox-frame] [data-area-sheet]')!;
    expect(caixa.getAttribute('data-moldura-variante')).toBe('correio');
    expect(caixa.className).toContain('sm2-moldura-modal--correio');
    expect(caixa.className).not.toContain('sm2-moldura-modal--dono');
    expect(q('[data-mailbox-frame] [data-area-sheet-close]')!.closest('.sm2-moldura-dono__fechar')).not.toBeNull();
    expect(q('[data-mail-claim-all]')!.className).toContain('sm2-especial');
    expect(q('[data-mail-delete-read]')!.className).toContain('sm2-cta-texto');
    expect(q('[data-mail-letter] .sm2-correio-envelope')).not.toBeNull();
    fireEvent.click(q('[data-mail-letter] button')!);
    expect(q('[data-letter-modal] [data-area-sheet]')!.getAttribute('data-moldura-variante')).toBe('correio');
    expect(q('[data-letter-modal] [data-mail-claim]')!.className).toContain('sm2-especial');
    expect(q('[data-letter-modal] [data-mail-delete]')!.className).toContain('sm2-cta-texto');
  });

  it('os outros modais de NPC não mudam', () => {
    render(<AreaSheet open title="x" closeLabel="f" onClose={() => {}} language="pt-BR" npcArt="a.png" npcVoice={{ name: 'n', line: 'l' }} />);
    expect(q('[data-area-sheet]')!.className).toContain('sm2-moldura-modal--dono');
    expect(q('.sm2-moldura-modal--correio')).toBeNull();
    expect(q('[data-correio]')).toBeNull();
  });

  it('todo seletor do bloco novo é restrito ao correio e o bloco fica antes do da forja', () => {
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8');
    const ini = css.indexOf('/* ── MOLDURA DO CORREIO');
    const fim = css.indexOf('/* ── A CARTA ABERTA');
    expect(ini).toBeGreaterThan(-1);
    expect(fim).toBeGreaterThan(ini);
    expect(fim).toBeLessThan(css.indexOf('MODAL DE RESULTADO DE FORJA'));
    const bloco = css.slice(ini, fim).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, sel] of bloco.matchAll(/([^{}]+)\{[^{}]*\}/g)) expect(sel).toMatch(/correio/);
  });
});
