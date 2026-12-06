/**
 * A LINHA DE APOIO — dono ÚNICO dos números e do link de ajuda que o app mostra
 * (30/09/2026, parecer do `soulmon-behavioral-psychologist` sobre o Refúgio).
 *
 * Antes, o `ChatBox` e o Refúgio escreviam cada um a sua cópia do CVV. Um
 * número errado numa tela de crise pune justamente quem pediu ajuda, e duas
 * cópias divergem em silêncio (footgun 9). Nenhum número sai de modelo de IA:
 * sai DAQUI, e o teste trava os valores.
 *
 * O que NÃO mora aqui: a frase de crise do chat (`crisisLineText`, em
 * `chatSafety.ts`), que é resposta a uma mensagem, não aviso de tela.
 */

import type { ChatSafetyLanguage } from './chatSafety';

/** `true` = es-419 (compat.); ou o idioma de segurança explícito. */
const lang = (l: boolean | ChatSafetyLanguage, isPt: boolean): ChatSafetyLanguage => l === true ? 'es-419' : l === false ? (isPt ? 'pt-BR' : 'en-US') : l;

/** Diretório internacional de linhas de apoio — cobre quem não está nos países abaixo. */
export const HELPLINE_DIRECTORY_URL = 'https://findahelpline.com';

/** Rótulo do link do diretório. */
export function helplineDirectoryLabel(isPt: boolean, idioma: boolean | ChatSafetyLanguage = false): string {
  const l = lang(idioma, isPt);
  if (l === 'ja-JP') return 'ヘルプラインを探す';
  if (l === 'zh-Hans') return '查找心理援助热线';
  if (l === 'zh-Hant') return '尋找協助專線';
  if (l === 'ru') return 'Найти линию помощи';
  const es = l === 'es-419';
  if (es) return 'Encontrar una línea de ayuda';
  return isPt ? 'Encontrar uma linha de apoio' : 'Find a helpline';
}

/** Os números fixos, por idioma (PT = Brasil; EN = EUA/Canadá e Reino Unido/Irlanda). */
export function helplineNumbers(isPt: boolean, idioma: boolean | ChatSafetyLanguage = false): string {
  const l = lang(idioma, isPt);
  // ja/zh conferidos em fonte oficial em 06/12/2026 (ver comentário em chatSafety.ts e 08-linhas-de-ajuda-es.md); ru: nenhum número conferido.
  if (l === 'ja-JP') return '日本：よりそいホットライン 0120-279-338（無料・24時間）。他の国：findahelpline.com。';
  if (l === 'zh-Hans') return '中国大陆：12356（全国统一心理援助热线）。其他地区：findahelpline.com。';
  if (l === 'zh-Hant') return '台灣：1925 安心專線（24 小時、免費）。其他地區：findahelpline.com。';
  if (l === 'ru') return 'Линия помощи твоей страны: findahelpline.com. В опасности — местная служба экстренной помощи.';
  const es = l === 'es-419';
  // ES: conferido em fonte oficial em 01/12/2026 (product/localizacao/08-linhas-de-ajuda-es.md): Chile *4141 (minsal.cl), España 024 (sanidad.gob.es; emergencia 112), Perú 113 opción 5 (gob.pe). Só estes.
  if (es) return 'Chile: *4141. España: 024 (emergencias 112). Perú: 113 opción 5. Otros países: findahelpline.com.';
  return isPt ? 'No Brasil: CVV, 188 (24h, gratuito).' : 'US/Canada: 988. UK/IE: 116 123.';
}

/** O `tel:` do atalho "Preciso de ajuda agora" (só existe para o número BR). */
export const HELPLINE_TEL_BR = 'tel:188';

/** A frase-base do aviso do Refúgio. */
export function notProfessionalHelp(isPt: boolean, idioma: boolean | ChatSafetyLanguage = false): string {
  const l = lang(idioma, isPt);
  if (l === 'ja-JP') return 'これは専門的な支援の代わりにはなりません。';
  if (l === 'zh-Hans') return '这不能替代专业帮助。';
  if (l === 'zh-Hant') return '這不能取代專業協助。';
  if (l === 'ru') return 'Это не заменяет профессиональную помощь.';
  if (l === 'es-419') return 'Esto no reemplaza la ayuda profesional.';
  return isPt ? 'Isto não substitui ajuda profissional.' : 'This does not replace professional help.';
}
