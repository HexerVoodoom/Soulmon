import type { CSSProperties } from 'react';
import { sm2Hint } from '../form/FormKit';
import {
  HELPLINE_DIRECTORY_URL, HELPLINE_TEL_BR, helplineDirectoryLabel, helplineNumbers, notProfessionalHelp,
} from '../../utils/supportLine';
import { idiomaSeguranca } from '../../utils/chatSafety';
import { tx } from '../../utils/i18n';

/**
 * O aviso de ajuda do Refúgio — rodapé DISCRETO, sempre visível (parecer do
 * `soulmon-behavioral-psychologist`, 30/09/2026). Os textos e números vêm do
 * dono único `utils/supportLine.ts` (o mesmo do `ChatBox`). Em PT há o atalho
 * "Preciso de ajuda agora" (`tel:188`); nos dois idiomas, o diretório
 * internacional para quem não está nos países listados.
 */
export function SupportNote({ isPt, style, ...data }: { isPt: boolean; style?: CSSProperties; [k: `data-${string}`]: boolean | undefined }) {
  const es = idiomaSeguranca(isPt ? 'pt-BR' : 'en-US') === 'es-419';
  const link = { color: 'inherit', textDecoration: 'underline' } as const;
  return (
    <p {...data} style={{ ...sm2Hint, textAlign: 'center', margin: 0, ...style }}>
      {notProfessionalHelp(isPt, es)} {es ? 'En crisis' : tx('Em crise', 'In a crisis')} — {helplineNumbers(isPt, es)}{' '}
      {isPt && !es && <><a href={HELPLINE_TEL_BR} style={link}>Preciso de ajuda agora</a>{' · '}</>}
      <a href={HELPLINE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer" style={link}>
        {helplineDirectoryLabel(isPt, es)}
      </a>
    </p>
  );
}
