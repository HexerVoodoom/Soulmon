import { Component, Suspense, useEffect, useRef, type ErrorInfo, type ReactNode } from 'react';
import { reportCrash } from '../utils/crashReport';
import { MINIMO_LOADING_MS, SEGUNDOS_PARA_CONTINUAR } from '../utils/loadingMinimo';

/** Tempo máximo esperando o pedaço (chunk) de um item carregar antes de pular ele e deixar a fila andar. */
export const PRESENTATION_LOAD_TIMEOUT_MS = 8000;
/** Item com tela de loading no `fallback`: o mínimo e a contagem do "continuar" não são carga presa. */
export const PRESENTATION_COM_LOADING_TIMEOUT_MS = PRESENTATION_LOAD_TIMEOUT_MS + MINIMO_LOADING_MS + SEGUNDOS_PARA_CONTINUAR * 1000;

/**
 * A MOLDURA DE CADA ITEM DA FILA (`utils/presentationQueue.ts`). Uma fila só é segura se nenhum item consegue
 * travá-la, e há dois jeitos de um intersticial travar tudo: lançar no render (a árvore inteira cairia na tela de
 * erro, ou o véu ficaria sem conteúdo) e nunca terminar de carregar (chunk lazy numa rede ruim: o esqueleto fica
 * para sempre na frente do app). Aqui os dois viram `onFail` — a fila pula o item e entra o próximo.
 */
export function PresentationSlot({ id, onFail, fallback = null, timeoutMs = PRESENTATION_LOAD_TIMEOUT_MS, children }: {
  id: string;
  onFail: () => void;
  fallback?: ReactNode;
  timeoutMs?: number;
  children: ReactNode;
}) {
  return (
    <SlotBoundary id={id} onFail={onFail}>
      <Suspense fallback={<LoadWatchdog onTimeout={onFail} ms={timeoutMs}>{fallback}</LoadWatchdog>}>
        {children}
      </Suspense>
    </SlotBoundary>
  );
}

function LoadWatchdog({ onTimeout, ms, children }: { onTimeout: () => void; ms: number; children: ReactNode }) {
  // `onTimeout` costuma ser uma arrow inline do pai: com ele nas deps, cada re-render do App reiniciava os 8 s.
  const ref = useRef(onTimeout);
  ref.current = onTimeout;
  useEffect(() => {
    const t = setTimeout(() => ref.current(), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return <>{children}</>;
}

class SlotBoundary extends Component<{ id: string; onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, _info?: ErrorInfo) {
    try { reportCrash('boundary', error); } catch { /* o relatório nunca derruba */ }
    // Fora do render: avisa a fila na sequência, quando o React já terminou de reconciliar.
    queueMicrotask(() => { try { this.props.onFail(); } catch { /* idem */ } });
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
