/** @vitest-environment jsdom */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { EvolvingNoticeModal } from './EvolvingNoticeModal';

afterEach(cleanup);

describe('aviso de espera da evolução', () => {
  it.each([
    ['pt-BR', 'O processo de evolução pode levar até 5 minutos. Fique à vontade para voltar daqui um pouco!'],
    ['en-US', 'Evolving can take up to 5 minutes. Feel free to come back in a little while!'],
  ] as const)('%s: texto exato e um botão OK que fecha', (language, texto) => {
    const onClose = vi.fn();
    render(<EvolvingNoticeModal language={language} onClose={onClose} />);
    expect(document.querySelector('[data-evolving-notice]')!.textContent).toBe(texto);
    const ok = document.querySelector('[data-evolving-ok]') as HTMLButtonElement;
    expect(ok.textContent).toBe('OK');
    fireEvent.click(ok);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
