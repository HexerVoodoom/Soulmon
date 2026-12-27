import { useEffect, useRef, useState } from 'react';
import { areaView, type AreaId, type ViewType } from '../navigation';
import { ATIVIDADE_AREAS } from '../utils/atividadeEmCurso';
import { areaLockedAt } from '../utils/gates';
import { watchDesktopNav } from '../utils/desktopNav';

/** Passado isto sem poder navegar, o clique no mapa já não explica uma troca de tela. */
const VALIDADE_MS = 120_000;

/**
 * Leva à área que o jogador clicou no mapa 3D do desktop. Mesmas travas do toque na notificação
 * (`useDestinoDaNotificacao`): espera o app pronto e sem modal, e não arranca ninguém de uma área de atividade.
 * Área ainda trancada pelo Vínculo abre o Mapa, que é quem explica a trava.
 */
export function useDesktopNav(p: { pronto: boolean; view: ViewType; modais: number; bondLevel: number; irPara: (view: ViewType) => void }): void {
  const [pedido, setPedido] = useState<{ area: AreaId; em: number } | null>(null);
  useEffect(() => watchDesktopNav(area => setPedido({ area, em: Date.now() })), []);

  const acoes = useRef(p);
  acoes.current = p;
  const { pronto, view, modais } = p;
  useEffect(() => {
    if (!pedido) return;
    if (Date.now() - pedido.em > VALIDADE_MS) { setPedido(null); return; }
    if (!pronto || modais > 0) return;
    const alvo: ViewType = areaLockedAt(pedido.area, acoes.current.bondLevel) ? 'map' : areaView(pedido.area);
    const emAtividade = ATIVIDADE_AREAS.some(a => view === areaView(a));
    if (!emAtividade || view === alvo) acoes.current.irPara(alvo);
    setPedido(null);
  }, [pedido, pronto, view, modais]);
}
