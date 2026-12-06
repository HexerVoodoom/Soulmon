// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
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
  it.each([['pt-BR', 'Skin de widget Primeira Luz'], ['en-US', 'First Light widget skin']] as const)('skin se chama Primeira Luz (%s), inclusive no manifesto', (language, nome) => {
    render(<EarlyAccessAvisoModal language={language} premio="ea_dezembro" onClose={() => {}} onEquip={() => {}} />);
    expect(document.body.textContent).toContain(nome);
    const m = JSON.parse(readFileSync('public/widget-frames/manifest.json', 'utf8')) as { frames: { id: string; name: Record<string, string> }[] };
    expect(m.frames.find(f => f.id === 'ea_dezembro')!.name).toEqual({ 'pt-BR': 'Primeira Luz', en: 'First Light' });
  });
  it('skin de widget: só aparece para quem ganhou, nunca trancada', () => {
    expect(widgetFrameRows([], '', 'pt-BR').some(r => r.id === 'ea_dezembro')).toBe(false);
    const r = widgetFrameRows(sanitizeOwnedWidgetFrames(['ea_dezembro']), '', 'en-US')[0];
    expect(r).toMatchObject({ id: 'ea_dezembro', element: 'First Light', status: 'owned' });
  });
});
