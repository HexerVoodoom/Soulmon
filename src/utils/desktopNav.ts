/**
 * MAPA 3D DO DESKTOP → ÁREA DO APP (27/12/2026). O mapa flutuante do desktop (`desktop/renderer/src/map/`) pede uma área; o
 * processo principal guarda o pedido e este módulo o busca pela ponte `soulmonDesktopNav` (`desktop/electron/auth-preload.js`).
 * O que chega é um ID da lista fechada `AREAS`, nunca uma view nem uma URL: valor desconhecido é descartado. Quem navega (e
 * decide se PODE, pelo Vínculo e pelo que o jogador está fazendo) é `hooks/useDesktopNav.ts`. Fora do Electron a ponte não existe
 * e nada acontece.
 */
import { AREAS, type AreaId } from '../navigation';

interface DesktopNavBridge {
  take(): Promise<unknown>;
  onGoTo(cb: () => void): () => void;
}

export function sanitizeDesktopArea(value: unknown): AreaId | null {
  return typeof value === 'string' && (AREAS as readonly string[]).includes(value) ? (value as AreaId) : null;
}

/** Ouve os pedidos do mapa 3D. Devolve o desligar. */
export function watchDesktopNav(onArea: (area: AreaId) => void): () => void {
  const bridge = typeof window === 'undefined' ? undefined : (window as unknown as { soulmonDesktopNav?: DesktopNavBridge }).soulmonDesktopNav;
  if (!bridge) return () => {};
  let vivo = true;
  const buscar = () => {
    void bridge.take().then(v => {
      const area = sanitizeDesktopArea(v);
      if (vivo && area) onArea(area);
    }).catch(() => {});
  };
  buscar(); // o pedido pode ter chegado antes de o app montar
  const parar = bridge.onGoTo(buscar);
  return () => { vivo = false; parar(); };
}
