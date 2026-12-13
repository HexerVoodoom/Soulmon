// @vitest-environment jsdom
/** P2/BL3: 5º campo "O que importa hoje", escrita livre em botão largo e prefixo fixo da gratidão. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { CadernoSheet } from './CadernoSheet';
import { addEntry, normalizeEntries, CADERNO_CARDS, type CadernoEntry } from '../../utils/cadernoLocal';

afterEach(cleanup);

function montar(language: 'pt-BR' | 'en-US' = 'pt-BR') {
  let lista: CadernoEntry[] = [];
  const onChange = vi.fn((f: (c: CadernoEntry[]) => CadernoEntry[]) => { lista = f(lista); });
  const { container } = render(<CadernoSheet language={language} todayKey="2026-11-23" entries={[]} onChange={onChange} />);
  return { container, onChange, get lista() { return lista; } };
}

describe('Caderno: cinco campos', () => {
  it('a grade tem 4 cards e a escrita livre é um botão largo à parte', () => {
    const { container } = montar();
    const grupo = container.querySelector('[role="radiogroup"]')!;
    expect(CADERNO_CARDS).toHaveLength(4);
    expect(screen.getByText('O que importa hoje')).toBeTruthy();
    const livre = grupo.querySelector('[data-caderno-livre]') as HTMLElement;
    expect(livre.style.gridColumn).toBe('1 / -1');
    // 24/11/2026: ponta a ponta do modal e com o MESMO estilo dos outros botões (o Segment estica pelo flex do wrapper)
    expect(livre.style.display).toBe('flex');
    const botoes = Array.from(grupo.querySelectorAll<HTMLElement>('button[role="radio"]'));
    expect(botoes).toHaveLength(5); // PD-1 (08/12/2026): o `plano` saiu do Jornal
    expect(new Set(botoes.map(b => b.className)).size).toBe(1);
    expect(livre.querySelector('button')!.style.minHeight).toBe(botoes[0].style.minHeight);
    expect(livre.textContent).toBe('Escrita livre');
  });

  it('"O que importa hoje" mostra as perguntas-guia e guarda a entrada', () => {
    const m = montar();
    fireEvent.click(screen.getByText('O que importa hoje'));
    expect(m.container.querySelector('[data-caderno-guia]')!.querySelectorAll('li')).toHaveLength(3);
    fireEvent.change(m.container.querySelector('[data-caderno-texto]')!, { target: { value: 'ligar para minha mãe' } });
    fireEvent.click(m.container.querySelector('[data-caderno-guardar]')!);
    expect(m.lista[0].formato).toBe('importa');
  });

  it('gratidão: prefixo DENTRO da caixa, em turquesa, e salvo junto no texto (sem duplicar)', () => {
    const m = montar();
    fireEvent.click(screen.getByText('Gratidão'));
    const campo = m.container.querySelector('[data-caderno-texto]') as HTMLTextAreaElement;
    expect((m.container.querySelector('[data-caderno-prefixo] span') as HTMLElement).style.color).toBe('var(--sm2-primary-ink)');
    expect(campo.value).toBe('Eu sou grato por ');
    expect((m.container.querySelector('[data-caderno-guardar]') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(campo, { target: { value: 'Eu sou grato por um dia de sol' } });
    expect(campo.value).toBe('Eu sou grato por um dia de sol');
    fireEvent.click(m.container.querySelector('[data-caderno-guardar]')!);
    expect(m.lista[0].text).toBe('Eu sou grato por um dia de sol');
    // apagar além do prefixo não corrompe: volta ao prefixo vazio
    fireEvent.change(campo, { target: { value: 'Eu sou grato' } });
    expect(campo.value).toBe('Eu sou grato por ');
  });

  it('EN: prefixo pré-escrito em inglês dentro da caixa', () => {
    const m = montar('en-US');
    fireEvent.click(screen.getByText('Gratitude'));
    expect((m.container.querySelector('[data-caderno-texto]') as HTMLTextAreaElement).value).toBe('I am grateful for ');
    expect(screen.getByText('What matters today')).toBeTruthy();
  });

  it('save antigo segue valendo e o formato novo é aceito pela higienização', () => {
    const velho = { id: 'a1', day: '2026-10-04', formato: 'livre', text: 'oi', at: 5 };
    expect(normalizeEntries([velho, { ...velho, id: 'b2', formato: 'importa' }])).toHaveLength(2);
    expect(addEntry([], '2026-11-23', 'importa', 'x', 1)[0].formato).toBe('importa');
  });
});
