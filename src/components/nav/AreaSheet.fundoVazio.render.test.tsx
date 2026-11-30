// @vitest-environment jsdom
/**
 * `fundoVazio` no AreaSheet (24/11/2026, dono): turquesa liso, sem textura nem fundo de lote. Só na moldura do dono; aço e inline ignoram.
 */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { installDomGlobals } from '../../test/renderEnv';
import { AreaSheet } from './AreaSheet';

beforeEach(() => { installDomGlobals(); });
afterEach(() => cleanup());

const base = { areaId: 'hall', lotId: 'correio', language: 'pt-BR', title: 'Caixa', closeLabel: 'Fechar', open: true, onClose: () => {} } as const;
const sheetDe = (c: HTMLElement) => c.querySelector('[data-area-sheet]') as HTMLElement;

describe('AreaSheet fundoVazio', () => {
  it('com a prop: classe --vazio, fundo none e marca "vazio"', () => {
    const { container } = render(<AreaSheet {...base} fundoVazio>c</AreaSheet>);
    const s = sheetDe(container);
    expect(s.classList.contains('sm2-moldura-modal--vazio')).toBe(true);
    expect(s.style.getPropertyValue('--sm2-moldura-fundo')).toBe('none');
    expect(s.getAttribute('data-moldura-fundo')).toBe('vazio');
  });

  it('sem a prop (padrão): sem --vazio, textura de pedra/lote como antes', () => {
    const { container } = render(<AreaSheet {...base}>c</AreaSheet>);
    const s = sheetDe(container);
    expect(s.classList.contains('sm2-moldura-modal--vazio')).toBe(false);
    expect(s.getAttribute('data-moldura-fundo')).not.toBe('vazio');
  });

  it('aço (Hexsmith) e inline ignoram a prop', () => {
    const aco = render(<AreaSheet {...base} areaId="forja" lotId="hexsmith" moldura="aco" fundoVazio>c</AreaSheet>);
    expect(sheetDe(aco.container).classList.contains('sm2-moldura-modal--vazio')).toBe(false);
    cleanup();
    const inl = render(<AreaSheet {...base} titulo="inline" fundoVazio>c</AreaSheet>);
    expect(sheetDe(inl.container).classList.contains('sm2-moldura-modal--vazio')).toBe(false);
  });
});
