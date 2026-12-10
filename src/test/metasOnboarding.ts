/**
 * Checklist do dono (01/10/2026), B1/B2/B4/B5 + "todas as perguntas
 * obrigatórias, fazem parte do onboarding": depois da conta o onboarding
 * pergunta o NOME do jogador, as 6 do RITUAL, os 20 itens do TESTE e as METAS
 * — áreas, dificuldades e forças (objetivas, ≥1 de cada, sem "pular") — e o
 * ponto de partida. Todo teste que atravessa o onboarding passa por aqui, num
 * lugar só — para o dia em que a ordem mudar não virar dez testes quebrados.
 *
 * As 26 perguntas avançam sozinhas 180 ms depois do toque: as funções que as
 * atravessam são ASSÍNCRONAS e exigem `vi.useFakeTimers()` no chamador. O
 * nome e as metas são síncronos.
 */
import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ORACLE_QUESTIONS } from '../utils/oracle';
import { items as SOUL_TEST_ITEMS } from '../utils/soulProfile/personality/questions';

const clicarContinuar = (pt: boolean) =>
  fireEvent.click(screen.getByRole('button', { name: pt ? 'Continuar' : 'Continue' }));

/** A Ambra se apresenta depois dos Termos e antes do nome (§81): toca na tela (o avançar da `NpcSequence`) até o nome
 *  aparecer. Sem a apresentação na tela (retomada no meio do ritual) não faz nada. */
export function passarApresentacaoDaAmbra(): void {
  const avanca = document.querySelector('[data-npc-sequence] [data-npc-advance]');
  if (avanca) fireEvent.click(avanca);
}

/** Só o nickname (1ª pergunta, ANTES da Ambra): digita e segue — a apresentação fica na tela. */
export function informarNickname(nome = 'Corvo Azul', pt = false): void {
  fireEvent.change(screen.getByLabelText(pt ? 'Seu nome' : 'Your name'), { target: { value: nome } });
  clicarContinuar(pt);
}

/** O passo do nome: passa pela Ambra, digita e segue. Para na 1ª pergunta do ritual. */
export function responderNome(nome = 'Corvo Azul', pt = false): void {
  const campo = screen.getByLabelText(pt ? 'Seu nome' : 'Your name');
  fireEvent.change(campo, { target: { value: nome } });
  clicarContinuar(pt);
  passarApresentacaoDaAmbra(); // a Ambra vem DEPOIS do nome
}

/** As 6 do ritual + os 20 itens do teste (sempre a 1ª opção). Para na 1ª
 *  meta ("o que melhorar"). `quantas` limita, para parar no meio. */
export async function responderPerguntas(quantas = ORACLE_QUESTIONS.length + SOUL_TEST_ITEMS.length): Promise<void> {
  for (let i = 0; i < quantas; i++) {
    const opcao = document.querySelector('button[aria-pressed]');
    if (!opcao) throw new Error(`perguntas: a ${i + 1}ª pergunta está sem opções na tela`);
    fireEvent.click(opcao);
    await act(async () => { await vi.advanceTimersByTimeAsync(200); });
  }
}

/** Uma tela de metas: marca a 1ª opção e segue. */
function escolherPrimeira(pt: boolean): void {
  const grupo = screen.getByRole('group');
  const opcao = grupo.querySelector('button');
  if (!opcao) throw new Error('metas: tela sem opções');
  fireEvent.click(opcao);
  clicarContinuar(pt);
}

/** D-119: nada se cria sem categoria. Abre o drop-down e escolhe a opção `indice` (padrão: a 1ª). */
export function escolherCategoria(indice = 0): void {
  const campo = document.querySelector('[data-cat-select]');
  if (!campo) return;
  fireEvent.click(campo);
  fireEvent.click(document.querySelectorAll('[data-cat-list] [role=option]')[indice]);
}

/** Áreas → dificuldades → forças → sono → ponto de partida, e para na 1ª pergunta de nascimento (Faixa E: o nome completo). */
export function responderMetas(pt = false): void {
  escolherPrimeira(pt); // o que melhorar
  escolherPrimeira(pt); // o que atrapalha
  escolherPrimeira(pt); // forças
  clicarContinuar(pt);  // horário de dormir (já vem preenchido)
  escolherCategoria();  // a tarefa já vem escrita e pede categoria
  clicarContinuar(pt);  // ponto de partida (tudo vem marcado)
}

/** Faixa E (18/10/2026, decisão do dono): nome completo, data, hora e cidade vêm ANTES do ovo-cristal. Para na tela do ovo. */
export function responderNascimento(pt = false, nomeCompleto = 'Jane Doe'): void {
  fireEvent.change(screen.getByPlaceholderText(pt ? 'Ex.: Maria da Silva' : 'E.g.: Jane Doe'), { target: { value: nomeCompleto } });
  clicarContinuar(pt);
  fireEvent.change(screen.getByPlaceholderText(pt ? '__/__/____ (DD/MM/AAAA)' : '__/__/____ (MM/DD/YYYY)'), { target: { value: pt ? '03/09/1994' : '09/03/1994' } });
  clicarContinuar(pt);
  clicarContinuar(pt); // hora (o meio-dia já vem preenchido)
  fireEvent.change(screen.getByLabelText(pt ? 'Cidade de nascimento' : 'Birth city'), { target: { value: pt ? 'São Paulo' : 'London' } });
  const cidade = document.querySelector('button[aria-pressed="false"]');
  if (!cidade) throw new Error('nascimento: a busca de cidade não devolveu opção');
  fireEvent.click(cidade);
  clicarContinuar(pt);
}

/** Nome + as 26 perguntas: da saída do portão até a 1ª meta. */
export async function ateAsMetas(pt = false, nome = 'Corvo Azul'): Promise<void> {
  responderNome(nome, pt);
  await responderPerguntas();
}

/** Nome + perguntas + metas + nascimento: da saída do portão até a tela do ovo-cristal. */
export async function atravessarPerguntasIniciais(pt = false, nome = 'Corvo Azul'): Promise<void> {
  await ateAsMetas(pt, nome);
  responderMetas(pt);
  responderNascimento(pt);
}
