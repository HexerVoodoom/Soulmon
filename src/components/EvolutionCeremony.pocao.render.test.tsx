/** @vitest-environment jsdom */
// POÇÃO ELEMENTAL (02/12/2026): a cerimônia de evolução apresenta a forma alternativa e ESPERA a arte antes de estilhaçar/commitar.
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { cleanup, act } from '@testing-library/react';
import { render } from '../test/renderTx';
import { EvolutionCeremony, PHASE_AT, TOTAL_MS } from './EvolutionCeremony';

const props = { fromStage: 'champion-power', toStage: 'champion-power', toName: 'Forma', onClose: () => {} };
beforeEach(() => {
  vi.useFakeTimers();
  window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn() })) as unknown as typeof window.matchMedia;
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
// Cada fase agenda a próxima num efeito: avança em passos para os efeitos rodarem entre eles.
const avanca = (ms: number) => { for (let t = 0; t < ms; t += 100) act(() => { vi.advanceTimersByTime(100); }); };
const fase = () => document.querySelector('[data-evolution-ceremony]')?.getAttribute('data-cer-phase');

describe('EvolutionCeremony — modo poção', () => {
  it('durante a espera há "Cancelar" que desiste sem commitar', () => {
    const onEvolved = vi.fn(); const onCancelar = vi.fn();
    render(<EvolutionCeremony {...props} language="pt-BR" esperando onCancelar={onCancelar} onEvolved={onEvolved} />);
    act(() => { (document.querySelector('[data-cer-cancelar]') as HTMLElement).click(); });
    expect(onCancelar).toHaveBeenCalledTimes(1);
    expect(onEvolved).not.toHaveBeenCalled();
  });
  it('arte demorando: o cristal fica trincando, diz que dá forma ao elemento e NÃO commita', () => {
    const onEvolved = vi.fn();
    render(<EvolutionCeremony {...props} language="pt-BR" esperando onEvolved={onEvolved} />);
    avanca(TOTAL_MS * 4);
    expect(fase()).toBe('racha');
    expect(onEvolved).not.toHaveBeenCalled();
    expect(document.querySelector('[data-cer-band]')?.textContent).toContain('Dando forma ao novo elemento');
  });
  it('arte chegou: estilhaça, revela, commita uma vez e fecha com "NOVA FORMA" (EN)', () => {
    const onEvolved = vi.fn();
    const { rerender } = render(<EvolutionCeremony {...props} language="en-US" esperando onEvolved={onEvolved} />);
    avanca(PHASE_AT.racha + 100);
    rerender(<EvolutionCeremony {...props} language="en-US" esperando={false} toSpriteUrl="x.png" elementoRotulo="Fire" onEvolved={onEvolved} />);
    avanca(TOTAL_MS + 2000);
    expect(onEvolved).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-cer-card]')?.textContent).toContain('NEW FORM');
    expect(document.querySelector('[data-cer-elemento]')?.textContent).toBe('Element Fire');
    expect(document.querySelector('[data-cer-points-reset]')).toBeNull();
  });
  it('arte já pronta: cena completa sem espera extra', () => {
    const onEvolved = vi.fn();
    render(<EvolutionCeremony {...props} language="pt-BR" esperando={false} toSpriteUrl="x.png" onEvolved={onEvolved} />);
    avanca(TOTAL_MS + 100);
    expect(onEvolved).toHaveBeenCalledTimes(1);
  });
  it('aba oculta/visível durante a espera não commita nem fecha a cena; com a arte pronta revela (a retomada do PEDIDO é de `pedirPocaoComRetomada`, testada em potionForm.test.ts)', () => {
    const onEvolved = vi.fn();
    const { rerender } = render(<EvolutionCeremony {...props} language="pt-BR" esperando onEvolved={onEvolved} />);
    avanca(PHASE_AT.racha + 100);
    document.dispatchEvent(new Event('visibilitychange'));
    avanca(60_000);
    expect(onEvolved).not.toHaveBeenCalled();
    rerender(<EvolutionCeremony {...props} language="pt-BR" esperando={false} toSpriteUrl="x.png" onEvolved={onEvolved} />);
    avanca(TOTAL_MS + 2000);
    expect(onEvolved).toHaveBeenCalledTimes(1);
  });
});
