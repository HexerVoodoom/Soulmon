/**
 * O SOULMON CHAMA A PESSOA PELO NICK (dono, 29/12/2026).
 *
 * O nick nunca vai à IA: a fala (local ou do modelo) leva o marcador `NICK`, e só a tela troca pelo nome.
 * O histórico enviado à IA guarda a fala com o marcador.
 */
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export const NICK = '{nick}';
/** Fração das falas que chamam pelo nick: em toda fala, soa a atendente. */
export const NICK_RATE = 1 / 3;

/** O nick escolhido, ou `null` (demo e quem ainda não escolheu). */
export function nickDoJogador(): string | null {
  const nick = (readLocal(STORAGE_KEYS.USER_NAME) ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return nick.length < 2 || /^(visitante|guest)$/i.test(nick) ? null : nick;
}

const SAUDACAO = /^(oi|ei|olá|opa|eaí|hello|hey|hi|yo|привет)([!.])(?=\s|$)/i;
/** Começo que não vira minúscula: "I", nome próprio e o próprio marcador; som entre asteriscos não ganha chamado. */
const MANTEM = /^(I\b|Jorge|George|Джордж)/;

/** Põe o marcador na fala quando o sorteio (0..1) manda: "Oi, {nick}!" ou "{nick}, tô ouvindo." */
export function comNick(fala: string, pick: number): string {
  if (pick >= NICK_RATE || fala.includes(NICK) || !/^\p{L}/u.test(fala)) return fala;
  if (SAUDACAO.test(fala)) return fala.replace(SAUDACAO, `$1, ${NICK}$2`);
  return `${NICK}, ${MANTEM.test(fala) ? fala : fala[0].toLowerCase() + fala.slice(1)}`;
}

/** Troca o marcador pelo nick, só para a tela. Sem nick, o marcador some com a vírgula dele. */
export function porNick(fala: string, nick: string | null): string {
  if (nick) return fala.replace(/[{[]\s*nick(name)?\s*[}\]]/gi, () => nick);
  const limpa = fala.replace(/^\s*[{[]\s*nick(name)?\s*[}\]][,!.]?\s*/i, '').replace(/,?\s*[{[]\s*nick(name)?\s*[}\]]/gi, '');
  return limpa === fala ? fala : limpa.charAt(0).toUpperCase() + limpa.slice(1);
}

/** Para os balões, que não passam pela IA: sorteia e já troca. */
export const chamando = (fala: string): string => porNick(comNick(fala, Math.random()), nickDoJogador());
