/** @vitest-environment jsdom */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { EscolherArvoreModal } from './EscolherArvoreModal';
import { guildText, type GuildKey } from '../../utils/guildCopy';
const T = (k: GuildKey, vars?: Record<string, string | number>) => guildText('pt-BR', k, vars);

afterEach(cleanup);

describe('D-53: modal da Lilia para escolher a árvore', () => {
  it('mostra as 4 árvores com fruto e efeito; a da estação vem marcada; a escolha vai para onPlantar', () => {
    const onPlantar = vi.fn();
    const { container } = render(<EscolherArvoreModal open language="pt-BR" t={T} daEstacao="cacto" ocupado={false} onClose={() => {}} onPlantar={onPlantar} />);
    const opcoes = [...container.ownerDocument.querySelectorAll('[data-escolher-arvore]')];
    expect(opcoes.map(o => o.getAttribute('data-escolher-arvore'))).toEqual(['abobora', 'pinheiro', 'cerejeira', 'cacto']);
    expect(opcoes.every(o => o.querySelectorAll('img').length === 2)).toBe(true);
    expect(container.ownerDocument.querySelector('[data-escolher-arvore="cacto"]')!.getAttribute('aria-checked')).toBe('true');
    expect(container.ownerDocument.querySelector('[data-escolher-arvore="pinheiro"] [data-escolher-arvore-efeito]')!.textContent).toContain('Fogueira');
    fireEvent.click(container.ownerDocument.querySelector('[data-escolher-arvore="pinheiro"]')!);
    fireEvent.click(container.ownerDocument.querySelector('[data-escolher-arvore-plantar]')!);
    expect(onPlantar).toHaveBeenCalledWith('pinheiro');
  });
  it('com a oferta do servidor: o efeito mostra os Bits e a espécie já completa vira "Melhorar"', () => {
    const offer = { abobora: { upgrade: true, level: 2 }, pinheiro: { upgrade: false, level: 1 } };
    const { container } = render(<EscolherArvoreModal open language="pt-BR" t={T} daEstacao="pinheiro" offer={offer} ocupado={false} onClose={() => {}} onPlantar={() => {}} />);
    const d = container.ownerDocument;
    expect(d.querySelector('[data-escolher-arvore="pinheiro"] [data-escolher-arvore-efeito]')!.textContent).toContain('Pinhão (comida e energia 100%)');
    expect(d.querySelector('[data-escolher-arvore-plantar]')!.textContent).toMatch(/^Plantar/);
    fireEvent.click(d.querySelector('[data-escolher-arvore="abobora"]')!);
    expect(d.querySelector('[data-escolher-arvore="abobora"] [data-escolher-arvore-efeito]')!.textContent).toContain('Nível 2 · 1 fruto/semana: Abóbora (comida e energia 100%)');
    expect(d.querySelector('[data-escolher-arvore-plantar]')!.textContent).toMatch(/^Melhorar/);
  });
});
