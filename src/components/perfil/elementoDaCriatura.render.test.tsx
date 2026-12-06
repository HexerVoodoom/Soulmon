// @vitest-environment jsdom
/** Spec 24.4 e 24.6: "elemento base" na ficha e o ícone da criatura abrindo a mesma ficha do Drive. */
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { ElementModal } from '../ElementModal';
import { FormasAlternativasSheet } from '../evolution/FormasAlternativasSheet';
import { SoulmonPerfil } from './SoulmonPerfil';

afterEach(cleanup);
const q = (s: string) => document.querySelector(s) as HTMLElement | null;

describe('elemento da criatura', () => {
  it('a ficha de um elemento base diz que é base; a de um combinado, não', () => {
    render(<ElementModal id="fogo" unlocked={new Set(['fogo'])} isPt onClose={() => {}} />);
    expect(q('[data-element-base]')!.textContent).toBe('Elemento base');
    cleanup();
    render(<ElementModal id="geiser" unlocked={new Set(['geiser'])} isPt onClose={() => {}} />);
    expect(q('[data-element-base]')).toBeNull();
  });
  it('Perfil: tocar no ícone abre a ficha', () => {
    render(<SoulmonPerfil language="pt-BR" input={{ evolutionStage: 'rookie', petElement: 'fogo' } as never} />);
    fireEvent.click(q('[data-perfil-element-open]')!);
    expect(q('[data-element-detail]')).not.toBeNull();
  });
  it('Formas alternativas: tocar no ícone abre a ficha', () => {
    render(<FormasAlternativasSheet isPt formId="rookie" nomeDaForma="Bicho" itens={[{ elemento: 'fogo' }]} formasAlt={undefined} equipada="fogo" onEquip={() => {}} onClose={() => {}} />);
    fireEvent.click(q('[data-forma-alt-element-open="fogo"]')!);
    expect(q('[data-element-detail="fogo"]')).not.toBeNull();
    expect(q('[data-testid="sm-formas-alt"]')).toBeNull(); // uma camada só: a ficha nunca fica atrás do diálogo
  });
});
