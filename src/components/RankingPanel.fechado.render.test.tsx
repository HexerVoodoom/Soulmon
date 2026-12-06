// @vitest-environment jsdom
import { screen, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RankingPanel } from './RankingPanel';
import { setTravaRanked } from '../../functions/api/_resetGeral.js';

afterEach(() => { cleanup(); setTravaRanked(false); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('RankingPanel com o ranking fechado', () => {
  it('avisa quando abre e não chama o servidor', () => {
    vi.useFakeTimers({ now: Date.parse('2026-12-01T12:00:00-03:00'), toFake: ['Date'] });
    setTravaRanked(true);
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    render(<RankingPanel game="eco" saveId={'a'.repeat(32)} language="en-US" score={12} />);
    expect(screen.getByRole('status').textContent).toBe('Ranking closed: it opens Dec 2 at 00:01 (Brasília time). This match does not count.');
    expect(f).not.toHaveBeenCalled();
  });
});
