/**
 * MAPA 3D DO DESKTOP → ÁREA (E PRÉDIO) DO APP (27/12/2026). O mapa flutuante do desktop (`desktop/renderer/src/map/`) pede um
 * lugar; o processo principal guarda o pedido e este módulo o busca pela ponte `soulmonDesktopNav`
 * (`desktop/electron/auth-preload.js`). O que chega é `area` ou `area/lote`, das listas fechadas `AREAS` e `MAPA_LOTES`, nunca uma
 * view nem uma URL: valor desconhecido é descartado. Quem navega (e decide se PODE) é `hooks/useDesktopNav.ts`. Fora do Electron a
 * ponte não existe e nada acontece.
 */
import { AREAS, type AreaId } from '../navigation';
import { LOT_PINTADO } from './areaLotGeometry';

/** Prédio do app que o mapa 3D não mostra: nada fora do app fala do Passeio (R-38, `travessias.contract.test.ts`). */
const FORA_DO_DESKTOP = 'exploracao:passeio';

/** Os prédios de cada mapa interno, na ordem da arte do app (`LOT_PINTADO`). */
export const MAPA_LOTES = Object.fromEntries(AREAS.map(a => [
  a, Object.keys(LOT_PINTADO).filter(k => k !== FORA_DO_DESKTOP && k.startsWith(`${a}:`)).map(k => k.slice(a.length + 1)),
])) as Record<AreaId, string[]>;

export interface DesktopDestino { area: AreaId; lot?: string }

interface DesktopNavBridge {
  take(): Promise<unknown>;
  onGoTo(cb: () => void): () => void;
}

export function parseDesktopDestino(value: unknown): DesktopDestino | null {
  if (typeof value !== 'string') return null;
  const [area, lot, ...resto] = value.split('/');
  if (resto.length || !(AREAS as readonly string[]).includes(area)) return null;
  if (lot === undefined) return { area: area as AreaId };
  return MAPA_LOTES[area as AreaId].includes(lot) ? { area: area as AreaId, lot } : null;
}

/** Ouve os pedidos do mapa 3D. Devolve o desligar. */
export function watchDesktopNav(onDestino: (destino: DesktopDestino) => void): () => void {
  const bridge = typeof window === 'undefined' ? undefined : (window as unknown as { soulmonDesktopNav?: DesktopNavBridge }).soulmonDesktopNav;
  if (!bridge) return () => {};
  let vivo = true;
  const buscar = () => {
    void bridge.take().then(v => {
      const destino = parseDesktopDestino(v);
      if (vivo && destino) onDestino(destino);
    }).catch(() => {});
  };
  buscar(); // o pedido pode ter chegado antes de o app montar
  const parar = bridge.onGoTo(buscar);
  return () => { vivo = false; parar(); };
}
