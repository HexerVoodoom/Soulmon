import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { ModalSheet, sm2Button, sm2Text, sm2TitleStyle } from './form/FormKit';
// shortcut: arte atual da Hexsmith até a splash dela na forja ser gerada.
import splashHexsmith from '../assets/soulmon/npcs/npc-forja-hexsmith.png';
import type { Language } from '../utils/i18n';
import { SoulmonReview } from '../plugins/SoulmonReviewPlugin';
import { decideUpdate, parseAppConfig, parseInstalledBuild, type UpdateDecision } from '../utils/appUpdate';
import { tx } from '../utils/i18n';

/**
 * Modal de atualização do app nativo. Só no Capacitor (web/desktop nunca mostram). Lê o versionCode instalado
 * (`App.getInfo().build`) e `/api/app-config`; qualquer falha = não aparece (fail-open).
 * 'block' = tela cheia sem fechar, só "Atualizar". 'suggest' = "Depois" fecha, e não volta até a próxima abertura do app.
 */
export function AppUpdateGate({ language }: { language: Language }) {
  const [decision, setDecision] = useState<UpdateDecision>('none');
  const rodou = useRef(false);

  useEffect(() => {
    if (rodou.current || !Capacitor.isNativePlatform()) return;
    rodou.current = true;
    (async () => {
      try {
        const [info, resp] = await Promise.all([CapApp.getInfo(), fetch('/api/app-config')]);
        if (!resp.ok) return;
        setDecision(decideUpdate(parseInstalledBuild(info.build), parseAppConfig(await resp.json())));
      } catch { /* fail-open */ }
    })();
  }, []);

  if (decision === 'none') return null;
  const block = decision === 'block';
  if (block) return <UpdateBlockScreen onUpdate={abrirLoja} />;
  return (
    <ModalSheet
      open
      placement="center"
      onClose={() => setDecision('none')}
      closeSide="start"
      dismissOnBackdrop
      language={language}
      title={tx('Nova versão disponível', 'New version available')}
      maxWidth={340}
      footer={
        <div className="sm2-acoes">
          <button type="button" onClick={abrirLoja} style={{ ...sm2Button('primary') }} data-app-update-ok>{tx('Atualizar', 'Update')}</button>
          <button type="button" onClick={() => setDecision('none')} style={{ ...sm2Button('outline') }} data-app-update-later>{tx('Depois', 'Later')}</button>
        </div>
      }
    >
      <p style={{ ...sm2Text, margin: 0 }} data-app-update>
        {tx('Há uma nova versão do Soulmon com melhorias.', 'A new version of Soulmon is out with improvements.')}
      </p>
    </ModalSheet>
  );
}

function abrirLoja() {
  SoulmonReview.openStore().catch(() => { try { window.open('https://play.google.com/store/apps/details?id=com.soulmon', '_blank', 'noopener'); } catch { /* sem loja */ } });
}

/** Atualização obrigatória: tela cheia, sem fechar nem voltar; o único caminho é a loja. */
export function UpdateBlockScreen({ onUpdate }: { onUpdate: () => void }) {
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="app-update-title" data-app-update-block
      style={{ position: 'fixed', inset: 0, zIndex: 10000, background: `#0b2a2a url(${splashHexsmith}) center top / cover no-repeat`, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ padding: '96px 24px calc(32px + env(safe-area-inset-bottom))', background: 'linear-gradient(transparent, rgba(4,20,20,.92) 45%)', display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center' }}>
        <h1 id="app-update-title" style={{ ...sm2TitleStyle, margin: 0, color: '#EAFBF8' }}>{tx('Uma nova versão está disponível', 'A new version is available')}</h1>
        <button type="button" onClick={onUpdate} style={{ ...sm2Button('primary'), width: '100%', maxWidth: 320 }} data-app-update-ok>{tx('Atualizar', 'Update')}</button>
      </div>
    </div>
  );
}
