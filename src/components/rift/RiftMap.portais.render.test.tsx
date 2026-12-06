// @vitest-environment jsdom
// Portais e indicador do mapa do Rift (REGISTRO §471).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { RiftMap } from './RiftMap';
import { riftScrollTopFor, type RiftMapSave } from '../../utils/riftMap';

afterEach(cleanup);

function mount(save: RiftMapSave, language: 'en-US' | 'pt-BR' = 'en-US') {
  const onRewind = vi.fn();
  const onTeleport = vi.fn();
  const r = render(<RiftMap language={language} save={save} sprite="data:image/png;base64,AAAA" onRewind={onRewind} onTeleport={onTeleport} onClose={() => {}} />);
  return { ...r, onRewind, onTeleport };
}
const node = (c: HTMLElement, i: number) => c.querySelector(`[data-rift-node="${i}"]`) as HTMLElement;
const portal = (c: HTMLElement, k: number) => c.querySelector(`[data-rift-portal="${k}"]`) as HTMLElement;
async function scrollToNode(c: HTMLElement, i: number) {
  const sc = c.querySelector('[data-rift-map-scroll]') as HTMLElement;
  sc.scrollTop = riftScrollTopFor(i, 640);
  await act(async () => { sc.dispatchEvent(new Event('scroll')); await new Promise(r => requestAnimationFrame(() => r(null))); });
}

describe('RiftMap — indicador da descida', () => {
  it('o nó atual mostra "Camada N · <elemento> parte", nos dois idiomas', () => {
    const en = mount({ dungeonDepthRecord: 9, dungeonAway: { layer: 9 } });
    expect(en.container.querySelector('[data-rift-here]')?.textContent).toMatch(/^Layer 9 · .+ 1$/);
    cleanup();
    const pt = mount({ dungeonDepthRecord: 10, dungeonAway: { layer: 10 } }, 'pt-BR');
    expect(pt.container.querySelector('[data-rift-here]')?.textContent).toMatch(/^Camada 10 · .+ 2$/);
    expect(pt.container.querySelectorAll('[data-rift-here]')).toHaveLength(1);
  });
});

describe('RiftMap — portais', () => {
  it('portal ainda não alcançado: cinza, sem brilho, e tocar só avisa', async () => {
    const { container, getByRole, onTeleport } = mount({ dungeonDepthRecord: 20, dungeonResumeLayer: 19 });
    await scrollToNode(container, 24);
    const p = portal(container, 1);
    expect(p.dataset.portalState).toBe('locked');
    expect(p.hasAttribute('data-rift-portal-glow')).toBe(false);
    expect(p.closest('[data-rift-node]')).toBeNull(); // etapa própria, fora do cartão de andar
    fireEvent.click(p);
    expect(onTeleport).not.toHaveBeenCalled();
    expect(getByRole('status').textContent).toBeTruthy();
  });

  it('fora de um portal, os liberados NÃO brilham e tocar não teleporta', async () => {
    const { container, onTeleport, getByRole } = mount({ dungeonDepthRecord: 100, dungeonResumeLayer: 53 });
    await scrollToNode(container, 24);
    const p = portal(container, 1);
    expect(p.dataset.portalState).toBe('unlocked');
    expect(p.hasAttribute('data-rift-portal-glow')).toBe(false);
    fireEvent.click(p);
    expect(onTeleport).not.toHaveBeenCalled();
    expect(getByRole('status').textContent).toContain('portal');
  });

  it('com o jogador num portal, todo portal liberado brilha; tocar em outro liberado teletransporta', async () => {
    const { container, onTeleport } = mount({ dungeonDepthRecord: 100, dungeonResumeLayer: 99 }, 'en-US');
    cleanup();
    const m = mount({ dungeonDepthRecord: 100, dungeonResumeLayer: 101 });
    await scrollToNode(m.container, 49);
    const here = portal(m.container, 2);
    expect(here.hasAttribute('data-rift-portal-glow')).toBe(true);
    expect(here.dataset.portalState).toBe('here');
    await scrollToNode(m.container, 24);
    const other = portal(m.container, 1);
    expect(other.hasAttribute('data-rift-portal-glow')).toBe(true);
    fireEvent.click(other);
    expect(m.onTeleport).toHaveBeenCalledExactlyOnceWith(1);
    expect(onTeleport).not.toHaveBeenCalled();
    void container;
  });

  it('com descida em andamento, tocar no portal só avisa (não teleporta)', async () => {
    const { container, onTeleport, getByRole } = mount({ dungeonDepthRecord: 100, dungeonAway: { layer: 101 } });
    await scrollToNode(container, 24);
    fireEvent.click(portal(container, 1));
    expect(onTeleport).not.toHaveBeenCalled();
    expect(getByRole('status').textContent).toContain('Rift');
  });
});
