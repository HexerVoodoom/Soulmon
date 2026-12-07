// @vitest-environment jsdom
/** SPEC-v4 PR1: pop-ups em center; Editar com UMA caixa aberta por vez (passo ou Excluir?), rodapé aria-disabled com motivo. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { EditModal } from './EditModal';
import { setTxLanguage } from '../utils/i18n';

afterEach(cleanup);
const hab = { id: 'h1', name: 'Gratidão', category: 'Mind', emoji: '📓', level: 2, levelPassos: [{ n: 2, atributos: ['a'], obs: '' }] } as never;
const abrir = (language: 'pt-BR' | 'en-US', onDelete = vi.fn()) => {
  setTxLanguage(language);
  render(<EditModal isOpen onClose={() => {}} onSave={() => {}} onDelete={onDelete} onNivelChange={() => {}} initialData={hab} language={language} />);
  return onDelete;
};

describe('Editar hábito: excluir inline', () => {
  it('PT: o link abre a pergunta com a consequência; Excluir e Manter têm o mesmo peso; Manter fecha sem excluir', () => {
    const onDelete = abrir('pt-BR');
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    expect(screen.getByText('Excluir este hábito? O histórico dele some.')).toBeTruthy();
    const ok = document.querySelector<HTMLElement>('[data-excluir-confirmar]')!;
    const nao = document.querySelector<HTMLElement>('[data-excluir-manter]')!;
    expect(ok.className).toBe(nao.className);
    fireEvent.click(nao);
    expect(onDelete).not.toHaveBeenCalled();
    expect(document.querySelector('[data-excluir-caixa]')).toBeNull();
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    fireEvent.click(document.querySelector('[data-excluir-confirmar]')!);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
  it('EN: sem português', () => {
    abrir('en-US');
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    expect(screen.getByText('Delete this habit? Its history is removed.')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Excluir|Manter|hábito/);
  });
  it('o foco vai ao título da caixa aberta', () => {
    abrir('pt-BR');
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    expect(document.activeElement?.textContent).toMatch(/^Excluir este hábito/);
  });
});

describe('Editar hábito: uma caixa por vez', () => {
  it('abrir o lápis do passo fecha o Excluir?; abrir Excluir? descarta o passo; o rodapé fica aria-disabled com motivo', () => {
    abrir('pt-BR');
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    fireEvent.click(document.querySelector('[data-nivel-editar]')!);
    expect(document.querySelector('[data-excluir-caixa]')).toBeNull();
    expect(document.querySelector('[data-nivel-edicao]')).not.toBeNull();
    const salvar = screen.getByRole('button', { name: 'Salvar' });
    expect(salvar.getAttribute('aria-disabled')).toBe('true');
    expect(salvar.getAttribute('aria-describedby')).toBe('sm-create-passo-motivo');
    fireEvent.click(salvar);
    expect(document.activeElement?.id).toBe('sm-create-passo-motivo');
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    expect(document.querySelector('[data-nivel-edicao]')).toBeNull();
    expect(document.querySelector('[data-excluir-caixa]')).not.toBeNull();
  });
  it('Esc/✕ fecham a caixa aberta primeiro; só depois o pop-up', () => {
    const onClose = vi.fn();
    render(<EditModal isOpen onClose={onClose} onSave={() => {}} onDelete={() => {}} initialData={hab} language="pt-BR" />);
    fireEvent.click(document.querySelector('[data-excluir-link]')!);
    fireEvent.click(document.querySelector('.sm2-popup-fechar')!);
    expect(document.querySelector('[data-excluir-caixa]')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector('.sm2-popup-fechar')!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('PR1: nenhum ModalSheet fora do center nestes arquivos', () => {
  for (const f of ['CreateModal.tsx', 'catalog/CatalogBrowserModal.tsx', 'catalog/CatalogMindNotice.tsx']) {
    it(f, () => {
      const src = readFileSync(`src/components/${f}`, 'utf8');
      const abertos = (src.match(/<ModalSheet\b/g) ?? []).length;
      const centro = (src.match(/placement="center"/g) ?? []).length;
      expect(centro, f).toBe(abertos);
    });
  }
});
