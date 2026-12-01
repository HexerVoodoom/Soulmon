import type { ReactNode } from 'react';
import { AvatarFrame } from './AvatarFrame';
import { MiniGlass } from './MiniGlass';
import { frameOrBasic } from '../../utils/frames';

/**
 * RETRATO REDONDO de um Soulmon (ranking, Torneio, busca, comunidade, chat): vidro escuro circular com a arte dentro e a
 * moldura (medalhão) do dono em volta. Id desconhecido ou ausente = moldura básica.
 */
export function RetratoRedondo({ frameId, size, children }: { frameId?: string | null; size: number; children?: ReactNode }) {
  return (
    <AvatarFrame frame={frameOrBasic(frameId)} size={size}>
      <MiniGlass size={size}>{children}</MiniGlass>
    </AvatarFrame>
  );
}
