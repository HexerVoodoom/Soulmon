// @vitest-environment jsdom
/**
 * A6 da revisão de psicologia: o convite de descer NUNCA mostra "descer" nem
 * "Nível 1"/"Level 1" na tela, em nenhum idioma. E o convite de SUBIR (dono, 02/12/2026): ModalSheet padrão, "Sim" no mesmo pop-up.
 */
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { CatalogLevelInviteModal } from './CatalogLevelInviteModal';

const PALAVRAS_PROIBIDAS = /descer|n[íi]vel\s*1|level\s*1/i;

describe('CatalogLevelInviteModal — direction=down', () => {
  it('PT: nenhum texto da tela contém "descer" ou "Nível 1"', () => {
    renderWithCss(
      <CatalogLevelInviteModal isOpen direction="down" itemName="Caminhar" language="pt-BR" onAccept={vi.fn()} onDecline={vi.fn()} />,
    );
    expect(document.body.textContent).not.toMatch(PALAVRAS_PROIBIDAS);
  });

  it('EN: nenhum texto da tela contém "down" (como verbo de nível) ou "Level 1"', () => {
    renderWithCss(
      <CatalogLevelInviteModal isOpen direction="down" itemName="Walk" language="en-US" onAccept={vi.fn()} onDecline={vi.fn()} />,
    );
    expect(document.body.textContent).not.toMatch(/level\s*1/i);
  });

  it('os dois botões existem e chamam o callback certo', () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    renderWithCss(
      <CatalogLevelInviteModal isOpen direction="down" itemName="Caminhar" language="pt-BR" onAccept={onAccept} onDecline={onDecline} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /deixar mais leve/i }));
    expect(onAccept).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: /manter como está/i }));
    expect(onDecline).toHaveBeenCalledTimes(1);
  });
});

describe('CatalogLevelInviteModal — direction=up (dono, 02/12/2026)', () => {
  it('é o ModalSheet padrão (dialog), com "Sim" e "Agora não"', () => {
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sim' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Agora não' })).toBeTruthy();
  });

  it('"Agora não" recusa (o App adia por 10 dias)', () => {
    const onDecline = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={vi.fn()} onDecline={onDecline} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agora não' }));
    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it('"Sim" NÃO fecha: o mesmo pop-up passa ao plano; hábito criado pela pessoa escolhe o atributo e a observação', () => {
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));
    expect(onAccept).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Duração' }));
    fireEvent.change(screen.getByLabelText(/Observação/), { target: { value: '15 min' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subir para o nível 2' }));
    expect(onAccept).toHaveBeenCalledWith({ atributo: 'duracao', obs: '15 min' });
  });

  it('hábito do catálogo: o plano mostra o texto do próximo nível, sem escolha de atributo', () => {
    const item = { levels: [
      { label: { pt: 'Nível 1', en: 'Level 1' }, target: { pt: '1 coisa boa, 2x/semana', en: '1 good thing, 2x/week' } },
      { label: { pt: 'Nível 2', en: 'Level 2' }, target: { pt: '3 coisas boas, 3x/semana', en: '3 good things, 3x/week' } },
      { label: { pt: 'Nível 3', en: 'Level 3' }, target: { pt: '3 coisas boas todo dia', en: '3 good things every day' } },
    ] } as never;
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Diário de gratidão" item={item} nivelAtual={1} language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));
    expect(document.querySelector('[data-nivel-plano]')!.textContent).toContain('3 coisas boas, 3x/semana');
    expect(screen.queryByRole('button', { name: 'Duração' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Subir para o nível 2' }));
    expect(onAccept).toHaveBeenCalledWith({});
  });
});
