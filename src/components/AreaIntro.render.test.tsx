// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { AreaIntro } from './AreaIntro';
import { AREA_INTRO_COPY } from '../utils/areaIntroCopy';

afterEach(cleanup);
const q = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(s)!;

describe('AreaIntro', () => {
  it('Forja: Vitra e depois o NPC do refúgio, em sequência; o último toque fecha', () => {
    const onFinish = vi.fn();
    const { container } = render(<AreaIntro area="forja" language="pt-BR" onFinish={onFinish} />);
    expect(q(container, '[data-npc-name]').textContent).toContain('Vitra');
    expect(container.textContent).toContain(AREA_INTRO_COPY.forja[0].pt);
    fireEvent.click(q(container, '[data-npc-advance]'));
    expect(q(container, '[data-npc-name]').textContent).toContain('Yuzu');
    expect(container.textContent).toContain(AREA_INTRO_COPY.forja[1].pt);
    fireEvent.click(q(container, '[data-npc-advance]'));
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('done');
  });
  it('EN e "Skip" encerra tudo', () => {
    const onFinish = vi.fn();
    const { container } = render(<AreaIntro area="arena" language="en-US" onFinish={onFinish} />);
    expect(container.textContent).toContain(AREA_INTRO_COPY.arena[0].en);
    fireEvent.click(q(container, '[data-npc-skip]'));
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('skip');
  });
});
