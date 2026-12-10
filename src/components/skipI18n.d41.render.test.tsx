// @vitest-environment jsdom
/** D-41: o rótulo "Pular/Skip" vem do i18n e segue a prop `language`, mesmo com o `tx` global em outro idioma. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { NpcSequence } from './NpcSequence';
import { setTxLanguage } from '../utils/i18n';

beforeEach(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);
const L = [{ speaker: 'Ana', art: '/a.png', text: 'Oi.' }];

describe('D-41 Skip i18n', () => {
  it('PT com tx global em EN -> "Pular"', () => {
    setTxLanguage('en-US');
    const { container } = render(<NpcSequence lines={L} language="pt-BR" onFinish={() => {}} />);
    expect(container.querySelector('[data-npc-skip]')!.textContent).toBe('Pular');
  });
  it('EN com tx global em PT -> "Skip"', () => {
    setTxLanguage('pt-BR');
    const { container } = render(<NpcSequence lines={L} language="en-US" onFinish={() => {}} />);
    expect(container.querySelector('[data-npc-skip]')!.textContent).toBe('Skip');
  });
});
