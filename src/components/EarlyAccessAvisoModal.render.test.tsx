// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { installDomGlobals } from '../test/renderEnv';
import { EarlyAccessAvisoModal } from './EarlyAccessAvisoModal';
import { EA_PREMIOS } from '../utils/earlyAccess';
import { widgetFrameRows, sanitizeOwnedWidgetFrames } from '../utils/widgetFrames';

installDomGlobals();
afterEach(cleanup);

describe('EarlyAccessAvisoModal', () => {
  it.each(EA_PREMIOS.map(id => [id, id !== 'furn-ea-farol'] as const))('%s: arte, frase PT, equipar=%s e ✕', (id, equipa) => {
    const onClose = vi.fn(); const onEquip = vi.fn();
    render(<EarlyAccessAvisoModal language="pt-BR" premio={id} onClose={onClose} onEquip={onEquip} />);
    expect(document.querySelector('[data-ea-arte]')?.getAttribute('src')).toBeTruthy();
    expect(document.body.textContent).toMatch(/Acesso antecipado: (3|7|14|21) dias ativos/);
    const b = document.querySelector('[data-ea-equip]');
    expect(!!b).toBe(equipa);
    if (b) { fireEvent.click(b); expect(onEquip).toHaveBeenCalledWith(id); }
    fireEvent.click(document.querySelector('.sm2-popup-fechar')!);
    expect(onClose).toHaveBeenCalled();
  });
  it('EN', () => {
    render(<EarlyAccessAvisoModal language="en-US" premio="ea-fundo" onClose={() => {}} onEquip={() => {}} />);
    expect(document.body.textContent).toContain('Early access: 3 active days in December.');
  });
  it('skin de widget: só aparece para quem ganhou, nunca trancada', () => {
    expect(widgetFrameRows([], '', 'pt-BR').some(r => r.id === 'ea_dezembro')).toBe(false);
    const r = widgetFrameRows(sanitizeOwnedWidgetFrames(['ea_dezembro']), '', 'en-US')[0];
    expect(r).toMatchObject({ id: 'ea_dezembro', element: 'December', status: 'owned' });
  });
});
