// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { CreateModal } from './CreateModal';
import { RitualRow } from './pixel/RitualPanel';

afterEach(cleanup);

describe('ícone de tipo (spec §3.4)', () => {
  it.each(['habit', 'task'] as const)('o modal de %s mostra o ícone do tipo', (kind) => {
    render(<CreateModal isOpen initialKind={kind} onClose={() => {}} onSaveTask={() => {}} onSaveActivity={() => {}} />);
    expect(document.querySelectorAll('[data-tipo-icone]')).toHaveLength(1);
    expect(document.querySelector(`[data-tipo-icone="${kind}"]`)).toBeTruthy();
  });
  it('só a linha do View all (editOnly) leva o ícone; a da Home não', () => {
    const linha = (editOnly: boolean) => render(<ul><RitualRow kind="habit" name="x" value={0} max={1} editOnly={editOnly} language="en-US" /></ul>).container;
    expect(linha(true).querySelector('[data-tipo-icone="habit"]')).toBeTruthy();
    expect(linha(false).querySelector('[data-tipo-icone]')).toBeNull();
  });
});
