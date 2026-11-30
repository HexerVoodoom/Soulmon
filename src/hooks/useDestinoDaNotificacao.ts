import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { SoulmonAlarm } from '../plugins/SoulmonAlarmPlugin';
import { areaView, type AreaId, type ViewType } from '../navigation';
import { ATIVIDADE_AREAS } from '../utils/atividadeEmCurso';
import {
  DESTINATION_LOT, NOTIFICATION_DEST_EVENT, destinationFromUrl, sanitizeDestination, type NotificationDestination,
} from '../utils/notificationRoute';

/** Passado isto sem poder navegar, o toque já não explica uma troca de tela. */
const VALIDADE_MS = 120_000;

/**
 * Leva à tela da notificação tocada. Fontes: `?dest=` (web, app fechado), mensagem do service worker (web, app aberto),
 * evento da página, plugin de alarme (APK, notificação local) e o plugin de push (APK, FCM). Espera o app estar pronto
 * e sem modal; quem está numa área de atividade (Arena, Jogos, Exploração) não é arrancado dela.
 */
export function useDestinoDaNotificacao(p: {
  pronto: boolean;
  view: ViewType;
  modais: number;
  irPara: (view: ViewType) => void;
  abrirFolha: (folha: { area: AreaId; lot: string }) => void;
  abrirMochila: () => void;
}): void {
  // A URL é lida no 1º render: a telemetria limpa a query num efeito do boot.
  const [pedido, setPedido] = useState<{ dest: NotificationDestination; em: number } | null>(() => {
    const dest = destinationFromUrl(window.location.search);
    return dest ? { dest, em: Date.now() } : null;
  });

  useEffect(() => {
    const receber = (valor: unknown) => {
      const dest = sanitizeDestination(valor);
      if (dest) setPedido({ dest, em: Date.now() });
    };
    const daPagina = (e: Event) => receber((e as CustomEvent).detail);
    window.addEventListener(NOTIFICATION_DEST_EVENT, daPagina);
    const doWorker = (e: Event) => {
      const data = (e as MessageEvent).data;
      if (data?.type === 'NOTIFICATION_DEST') receber(data.dest);
    };
    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
    sw?.addEventListener('message', doWorker);

    const nativos: Array<Promise<{ remove: () => unknown } | undefined>> = [];
    if (Capacitor.isNativePlatform()) {
      // APK antigo sem o evento: o registro falha ou nunca dispara, e o toque só abre o app.
      const ligar = (registrar: () => Promise<{ remove: () => unknown }>) =>
        nativos.push(Promise.resolve().then(registrar).catch(() => undefined));
      ligar(() => SoulmonAlarm.addListener('notificationDestination', e => receber(e.dest)));
      ligar(() => PushNotifications.addListener('pushNotificationActionPerformed', a => receber(a.notification.data?.dest)));
    }

    return () => {
      window.removeEventListener(NOTIFICATION_DEST_EVENT, daPagina);
      sw?.removeEventListener('message', doWorker);
      nativos.forEach(n => void n.then(h => h?.remove()));
    };
  }, []);

  const acoes = useRef(p);
  acoes.current = p;
  const { pronto, view, modais } = p;
  useEffect(() => {
    if (!pedido) return;
    if (Date.now() - pedido.em > VALIDADE_MS) { setPedido(null); return; }
    if (!pronto || modais > 0) return;
    const { irPara, abrirFolha, abrirMochila } = acoes.current;
    const folha = DESTINATION_LOT[pedido.dest];
    const alvo: ViewType = folha ? areaView(folha.area) : 'home';
    const emAtividade = ATIVIDADE_AREAS.some(a => view === areaView(a));
    if (emAtividade && view !== alvo) { setPedido(null); return; }
    if (!folha) {
      if (view !== 'home') { irPara('home'); return; } // a Mochila só existe com a Home montada
      if (pedido.dest === 'comida') abrirMochila();
    } else {
      if (view === alvo) { irPara('map'); return; } // a folha inicial só abre quando a área monta
      abrirFolha(folha);
      irPara(alvo);
    }
    setPedido(null);
  }, [pedido, pronto, view, modais]);
}
