// @vitest-environment jsdom
/**
 * A6 da revisão de psicologia: o convite de descer NUNCA mostra "descer" nem
 * "Nível 1"/"Level 1" na tela, em nenhum idioma. E o convite de SUBIR (SPEC-v4 §3 B1/B2): pop-up central, 1 toque no catálogo, 2 passos no hábito criado.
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

describe('CatalogLevelInviteModal — direction=up (SPEC-v4 §3 B1/B2)', () => {
  it('é pop-up central com título inline, foco no título, "Subir para LV2" e "Agora não"', () => {
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(document.querySelector('.sm2-moldura-modal--titulo-inline')).toBeTruthy();
    expect(document.activeElement).toBe(document.querySelector('[data-popup-titulo]'));
    expect(screen.getByRole('button', { name: 'Subir para LV2' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Agora não' })).toBeTruthy();
  });

  it('"Agora não" recusa (o App adia por 10 dias)', () => {
    const onDecline = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={vi.fn()} onDecline={onDecline} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agora não' }));
    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it('hábito criado: 1º toque vai ao passo 2 (não aceita); primário fica aria-disabled até marcar; nível 2 = UM item', () => {
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV2' }));
    expect(onAccept).not.toHaveBeenCalled();
    expect(screen.getAllByRole('checkbox')).toHaveLength(4);
    expect(document.querySelector('[data-nivel-limite]')!.textContent).toBe('Escolha 1 coisa para manter');
    const subir = screen.getByRole('button', { name: 'Subir para LV2' });
    expect(subir.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(subir);
    expect(onAccept).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText(/Aumentar a intensidade/));
    fireEvent.click(screen.getByLabelText(/Aumentar a duração/)); // limite 1: troca
    expect((screen.getByLabelText(/Aumentar a intensidade/) as HTMLInputElement).checked).toBe(false);
    fireEvent.change(screen.getByLabelText(/Observação/), { target: { value: '15 min' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV2' }));
    expect(onAccept).toHaveBeenCalledWith({ atributos: ['duracao'], obs: '15 min' });
  });

  it('nível 3: até DOIS itens (o terceiro fica inerte) e o item já aumentado volta com o "x2" dourado', () => {
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Caminhar" nivelAtual={2} anteriores={{ intensidade: 1 }} language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV3' }));
    expect(document.querySelector('[data-nivel-limite]')!.textContent).toBe('Escolha 2 coisas para manter');
    expect(document.querySelector('[data-nivel-x]')!.textContent).toContain('x2');
    fireEvent.click(screen.getByLabelText(/Aumentar a intensidade/));
    fireEvent.click(screen.getByLabelText(/Aumentar a frequência/));
    expect((screen.getByLabelText(/Aumentar a duração/) as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV3' }));
    expect(onAccept).toHaveBeenCalledWith({ atributos: ['intensidade', 'frequencia'], obs: '' });
  });

  it('D-44/D-45: 4ª opção "quantidade" salva, e o exemplo da observação segue a opção marcada', () => {
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Ler" language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV2' }));
    const obs = () => (screen.getByLabelText(/Observação/) as HTMLInputElement).placeholder;
    const casos: [RegExp, string][] = [
      [/Aumentar a intensidade/, 'Ex.: corrida em vez de caminhada'],
      [/Aumentar a frequência/, 'Ex.: 5 dias por semana em vez de 3'],
      [/Aumentar a duração/, 'Ex.: 15 min em vez de 10'],
      [/Aumentar a quantidade/, 'Ex.: 20 páginas em vez de 10'],
    ];
    for (const [rotulo, ex] of casos) { fireEvent.click(screen.getByLabelText(rotulo)); expect(obs()).toBe(ex); }
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV2' }));
    expect(onAccept).toHaveBeenCalledWith({ atributos: ['quantidade'], obs: '' });
  });

  it('hábito do catálogo: mostra Hoje/Novo e aceita em UM toque, sem escolha de atributo', () => {
    const item = { levels: [
      { label: { pt: 'Nível 1', en: 'Level 1' }, target: { pt: '1 coisa boa, 2x/semana', en: '1 good thing, 2x/week' } },
      { label: { pt: 'Nível 2', en: 'Level 2' }, target: { pt: '3 coisas boas, 3x/semana', en: '3 good things, 3x/week' } },
      { label: { pt: 'Nível 3', en: 'Level 3' }, target: { pt: '3 coisas boas todo dia', en: '3 good things every day' } },
    ] } as never;
    const onAccept = vi.fn();
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Diário de gratidão" item={item} nivelAtual={1} language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    expect(document.querySelector('[data-nivel-hoje]')!.textContent).toContain('1 coisa boa, 2x/semana');
    expect(document.querySelector('[data-nivel-plano]')!.textContent).toContain('3 coisas boas, 3x/semana');
    fireEvent.click(screen.getByRole('button', { name: 'Subir para LV2' }));
    expect(onAccept).toHaveBeenCalledWith({});
  });

  it('EN: "Move up to LV2" / "Not now"', () => {
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Walk" language="en-US" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Move up to LV2' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Not now' })).toBeTruthy();
  });
});

describe('CatalogLevelInviteModal — ilustração hoje → novo (23/12/2026)', () => {
  it('mostra a arte do nível de hoje e a do novo, sem tirar "Not now"', () => {
    renderWithCss(<CatalogLevelInviteModal isOpen direction="up" itemName="Diário" nivelAtual={1} language="en-US" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(document.querySelectorAll('[data-nivel-arte] img')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /not now/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /move up to lv2/i })).toBeTruthy();
  });
});
