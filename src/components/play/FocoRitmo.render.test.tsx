// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { render } from '../../test/renderTx';
import { FocoRitmo } from './FocoRitmo';
import { loadRitmoPref, saveRitmoPref } from '../../utils/focoRitmoPref';
import { setTxLanguage } from '../../utils/i18n';
import type { FocoModeId } from '../../utils/focoModos';

const Host = () => { const [m, setM] = useState<FocoModeId>(loadRitmoPref); return <FocoRitmo mode={m} onChange={x => { setM(x); saveRitmoPref(x); }} />; };
beforeEach(() => { localStorage.clear(); setTxLanguage('en-US'); });
afterEach(cleanup);

describe('FocoRitmo', () => {
  it('mostra 25/5 por padrão, lápis rotulado e alvo de 44px; escolher salva e volta igual ao remontar', () => {
    const a = render(<Host />);
    expect(a.container.querySelector('[data-focus-rhythm-value]')!.textContent).toBe('25/5');
    const pencil = a.getByRole('button', { name: 'Edit rhythm' }) as HTMLButtonElement;
    expect(pencil.getAttribute('aria-expanded')).toBe('false');
    expect(pencil.style.minWidth).toBe('44px');
    fireEvent.click(pencil);
    expect(a.getAllByRole('radio').map(r => r.textContent)).toEqual(['15 / 5', '25 / 5', '50 / 10', '90 / 20']);
    expect(a.getByRole('radio', { name: '25 / 5' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(a.getByRole('radio', { name: '90 / 20' }));
    expect(a.container.querySelector('[data-focus-rhythm-value]')!.textContent).toBe('90/20');
    expect(a.queryAllByRole('radio')).toHaveLength(0);
    a.unmount();
    const b = render(<Host />);
    expect(b.container.querySelector('[data-focus-rhythm-value]')!.textContent).toBe('90/20');
  });
});
