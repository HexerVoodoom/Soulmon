import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { ModalSheet, sm2Button, sm2Text, sm2TitleStyle } from './form/FormKit';
import splashHexsmith from '../assets/soulmon/hexsmith/splash-atualizacao.webp';
import type { Language } from '../utils/i18n';
import { SoulmonReview } from '../plugins/SoulmonReviewPlugin';
import { decideUpdate, isWidgetNews, parseAppConfig, parseInstalledBuild, type UpdateDecision } from '../utils/appUpdate';
import widgetPhone from '../assets/soulmon/popup-widget/phone.webp';
import { tx } from '../utils/i18n';
import { readLocal, writeLocal } from '../utils/safeStorage';
import { useDialogA11y } from '../hooks/useDialogA11y';

export const SNOOZE_KEY = 'soulmon_update_later_at';
const SNOOZE_MS = 24 * 60 * 60 * 1000;

function silenciado(): boolean {
  return Date.now() - Number(readLocal(SNOOZE_KEY)) < SNOOZE_MS;
}

/**
 * Modal de atualização do app nativo. Só no Capacitor (web/desktop nunca mostram). Lê o versionCode instalado
 * (`App.getInfo().build`) e `/api/app-config`; qualquer falha = não aparece (fail-open).
 * 'block' = tela cheia sem fechar, só "Atualizar". 'suggest' = "Depois" (ou Esc/voltar) fecha e silencia por 1 dia; com a recomendada em 39+, o 'suggest' de quem está abaixo da 39 vira as novidades do widget.
 */
export function AppUpdateGate({ language }: { language: Language }) {
  const [decision, setDecision] = useState<UpdateDecision>('none');
  const [news, setNews] = useState(false);
  const rodou = useRef(false);

  useEffect(() => {
    if (rodou.current || !Capacitor.isNativePlatform()) return;
    rodou.current = true;
    (async () => {
      try {
        const [info, resp] = await Promise.all([CapApp.getInfo(), fetch('/api/app-config')]);
        if (!resp.ok) return;
        const installed = parseInstalledBuild(info.build);
        const cfg = parseAppConfig(await resp.json());
        const d = decideUpdate(installed, cfg);
        if (d === 'suggest' && silenciado()) return;
        setNews(isWidgetNews(installed, cfg));
        setDecision(d);
      } catch { /* fail-open */ }
    })();
  }, []);

  if (decision === 'none') return null;
  const block = decision === 'block';
  if (block) return <UpdateBlockScreen onUpdate={abrirLoja} />;
  const depois = () => {
    writeLocal(SNOOZE_KEY, String(Date.now()), { silent: true });
    setDecision('none');
  };
  return (
    <ModalSheet
      open
      placement="center"
      sobreTelas
      onClose={depois}
      closeSide="start"
      dismissOnBackdrop
      language={language}
      title={news ? tx('Widget com 3 listas', 'One widget, 3 lists') : tx('Nova versão disponível', 'New version available')}
      maxWidth={340}
      footer={
        <div className="sm2-acoes">
          <button type="button" onClick={abrirLoja} style={{ ...sm2Button('primary') }} data-app-update-ok>{tx('Atualizar', 'Update')}</button>
          <button type="button" onClick={depois} style={{ ...sm2Button('outline') }} data-app-update-later>{news ? tx('Atualizar depois', 'Update Later') : tx('Depois', 'Later')}</button>
        </div>
      }
    >
      {news ? <NovidadesWidget /> : (
        <p style={{ ...sm2Text, margin: 0 }} data-app-update>
          {tx('Há uma nova versão do Soulmon com melhorias.', 'A new version of Soulmon is out with improvements.')}
        </p>
      )}
    </ModalSheet>
  );
}

/** O mockup é representação do layout do widget (`widget_soulmon_home.xml`) num celular genérico, em inglês. */
function NovidadesWidget() {
  return (
    <div data-widget-news>
      <p style={{ ...sm2Text, margin: '0 0 12px' }}>
        {tx('To Do, Agenda e Lista na tela inicial, para marcar sem abrir o app. Agora com relógio e botão Editar na Lista.',
          'To Do, Agenda and List on your home screen, check things off without opening the app. Now with a clock and an Edit button on the List.')}
      </p>
      <img src={widgetPhone} width={720} height={1200}
        alt={tx('Celular com o widget do Soulmon na tela inicial: abas To Do, Agenda e Lista e tarefas de hoje para marcar',
          'Phone with the Soulmon widget on its home screen: To Do, Agenda and List tabs and today\'s tasks to check off')}
        style={{ display: 'block', margin: '0 auto', width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '46dvh' }} />
    </div>
  );
}

function abrirLoja() {
  SoulmonReview.openStore().catch(() => { try { window.open('https://play.google.com/store/apps/details?id=com.soulmon', '_blank', 'noopener'); } catch { /* sem loja */ } });
}

/** Atualização obrigatória: tela cheia, sem fechar nem voltar; o único caminho é a loja. */
export function UpdateBlockScreen({ onUpdate }: { onUpdate: () => void }) {
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onUpdate, { closeOnEscape: false });
  return (
    <div ref={dialogRef} role="alertdialog" aria-modal="true" aria-labelledby="app-update-title" data-app-update-block
      style={{ position: 'fixed', inset: 0, zIndex: 10000, background: `#0b2a2a url(${splashHexsmith}) center top / cover no-repeat`, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ padding: '64px 24px calc(32px + env(safe-area-inset-bottom))', background: 'linear-gradient(transparent, rgba(4,20,20,.92) 45%)', display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center' }}>
        <h1 id="app-update-title" style={{ ...sm2TitleStyle, margin: 0, color: '#EAFBF8' }}>{tx('Uma nova versão está disponível', 'A new version is available')}</h1>
        <button type="button" onClick={onUpdate} style={{ ...sm2Button('primary'), width: '100%', maxWidth: 320 }} data-app-update-ok>{tx('Atualizar', 'Update')}</button>
      </div>
    </div>
  );
}
