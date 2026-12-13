// @vitest-environment jsdom
/** P2/PR4 (SPEC-v4 §6): no hábito de jornal, LV1/2/3 = 1/2/3 campos, e [Guardar] só com TODOS preenchidos. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { CadernoSheet } from './CadernoSheet';
import type { CadernoEntry, CadernoFormato } from '../../utils/cadernoLocal';

afterEach(cleanup);

function montar(formatoInicial: CadernoFormato, campos?: number, language: 'pt-BR' | 'en-US' = 'pt-BR') {
  let lista: CadernoEntry[] = [];
  const onChange = vi.fn((f: (c: CadernoEntry[]) => CadernoEntry[]) => { lista = f(lista); });
  const { container } = render(<CadernoSheet language={language} todayKey="2026-12-07" entries={[]} onChange={onChange} formatoInicial={formatoInicial} campos={campos} />);
  const areas = () => Array.from(container.querySelectorAll<HTMLTextAreaElement>('[data-caderno-texto]'));
  const guardar = () => container.querySelector<HTMLButtonElement>('[data-caderno-guardar]')!;
  return { container, onChange, areas, guardar, get lista() { return lista; } };
}

describe('Caderno: campos do nível do hábito', () => {
  it('gratidão LV2: 2 campos com o prefixo pré-escrito DENTRO da caixa, nome acessível por campo', () => {
    const m = montar('gratidao', 2);
    expect(m.areas()).toHaveLength(2);
    expect(m.areas().map(a => a.value)).toEqual(['Eu sou grato por ', 'Eu sou grato por ']);
    expect(screen.getByRole('textbox', { name: 'Eu sou grato por, campo 2' })).toBeTruthy();
  });

  it('Guardar fica aria-disabled com o motivo até TODOS os campos estarem preenchidos', () => {
    const m = montar('gratidao', 2);
    fireEvent.change(m.areas()[0], { target: { value: 'Eu sou grato por café quente' } });
    expect(m.guardar().getAttribute('aria-disabled')).toBe('true');
    const motivo = document.getElementById(m.guardar().getAttribute('aria-describedby')!)!;
    expect(motivo.textContent).toBe('Preencha os 2 campos para guardar.');
    fireEvent.click(m.guardar());
    expect(m.onChange).not.toHaveBeenCalled();
    fireEvent.change(m.areas()[1], { target: { value: 'Eu sou grato por o sol' } });
    expect(m.guardar().getAttribute('aria-disabled')).toBe('false');
    fireEvent.click(m.guardar());
    expect(m.lista[0].text).toBe('Eu sou grato por café quente\nEu sou grato por o sol');
  });

  it('valores LV3: 3 campos com as perguntas-guia, uma entrada com \n', () => {
    const m = montar('importa', 3, 'en-US');
    expect(m.areas().map(a => a.placeholder)).toEqual(['What asks for my attention today?', 'Which value do I want to honor today?', 'What small step brings me closer to it?']);
    ['a', 'b', 'c'].forEach((v, i) => fireEvent.change(m.areas()[i], { target: { value: v } }));
    expect(document.getElementById(m.guardar().getAttribute('aria-describedby')!)!.textContent).toBe('');
    fireEvent.click(m.guardar());
    expect(m.lista[0].text).toBe('a\nb\nc');
  });

  it('escrita livre LV1: 1 campo, guarda com ele preenchido', () => {
    const m = montar('livre', 1);
    expect(m.areas()).toHaveLength(1);
    fireEvent.change(m.areas()[0], { target: { value: 'solto' } });
    fireEvent.click(m.guardar());
    expect(m.lista[0].text).toBe('solto');
  });

  it('sem nível (Caderno aberto direto) segue o campo único de antes', () => {
    const m = montar('gratidao');
    expect(m.areas()).toHaveLength(1);
    expect(m.areas()[0].value).toBe('Eu sou grato por ');
  });
});
