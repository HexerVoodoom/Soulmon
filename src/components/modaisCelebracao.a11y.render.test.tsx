// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { fireEvent, cleanup, render } from '@testing-library/react';
import { PocaoCriada } from './PocaoCriada';
import { PratoFeito } from './PratoFeito';
import { CompraConcluida } from './CompraConcluida';
import { ElementosNovosModal } from './ElementosNovosModal';
import { installDomGlobals } from '../test/renderEnv';

beforeEach(() => { installDomGlobals(); vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const casos: [string, (onClose: () => void) => React.ReactElement][] = [
  ['PocaoCriada', c => <PocaoCriada language="pt-BR" elementId="fire" onClose={c} />],
  ['PratoFeito', c => <PratoFeito language="pt-BR" dishId="pao-de-faisca" made={1} inFolder={1} onClose={c} />],
  ['CompraConcluida', c => <CompraConcluida kind="credits" amount={10} onClose={c} />],
  ['ElementosNovosModal', c => <ElementosNovosModal language="pt-BR" elementIds={['fire']} onClose={c} />],
];

describe.each(casos)('%s: foco (U-02)', (_nome, mk) => {
  it('Esc fecha uma vez, Tab fica preso e o foco volta a quem abriu', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const onClose = vi.fn();
    const { unmount } = render(mk(onClose));
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.contains(document.activeElement)).toBe(true);
    for (let i = 0; i < 4; i++) {
      fireEvent.keyDown(document, { key: 'Tab' });
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });
});
