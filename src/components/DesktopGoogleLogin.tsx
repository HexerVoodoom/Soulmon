import { useMemo, useState } from 'react';
import { idTokenGoogleSemSessao } from '../utils/auth';
import { lerParametrosLoginDesktop, urlDeRetornoDesktop } from '../utils/desktopGoogleLogin';

/**
 * Página `/desktop-login`: aberta pelo app de computador no NAVEGADOR DO SISTEMA
 * (o Google recusa login dentro de janela embutida). A pessoa escolhe a conta
 * Google aqui e o idToken volta ao app por uma porta local; ver
 * `desktop/electron/googleLogin.js`. Não monta o app do jogo.
 */
export function DesktopGoogleLogin() {
  const pt = /^pt/i.test(navigator.language);
  const params = useMemo(() => lerParametrosLoginDesktop(window.location.search), []);
  const [ocupado, setOcupado] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const t = pt
    ? { titulo: 'Entrar no Soulmon', corpo: 'Escolha sua conta Google. Depois é só voltar para o Soulmon no computador.', botao: 'Continuar com o Google', falha: 'Não deu certo. Tente de novo.', invalido: 'Este link só funciona aberto pelo app Soulmon do computador.' }
    : { titulo: 'Sign in to Soulmon', corpo: 'Choose your Google account, then go back to Soulmon on your computer.', botao: 'Continue with Google', falha: 'That did not work. Please try again.', invalido: 'This link only works when opened from the Soulmon desktop app.' };

  async function entrar() {
    if (!params || ocupado) return;
    setOcupado(true);
    setFalhou(false);
    const r = await idTokenGoogleSemSessao();
    if (r.ok) {
      window.location.replace(urlDeRetornoDesktop(params, r.idToken));
      return;
    }
    setOcupado(false);
    // Quem fechou a janela do Google não precisa de aviso de erro.
    setFalhou(r.erro !== 'popup-fechado');
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16, background: '#0b2a2c', color: '#e8f6f3', font: '16px system-ui, sans-serif' }}>
      <div style={{ maxWidth: 360, textAlign: 'center', display: 'grid', gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 'var(--sm2-text-2xl)' }}>{t.titulo}</h1>
        {params ? (
          <>
            <p style={{ margin: 0, lineHeight: 1.5 }}>{t.corpo}</p>
            <button type="button" onClick={entrar} disabled={ocupado}
              style={{ padding: '12px 16px', borderRadius: 10, border: 0, background: '#2fb8a8', color: '#06201f', fontWeight: 700, fontSize: 'var(--sm2-text-md)', cursor: ocupado ? 'wait' : 'pointer', opacity: ocupado ? 0.6 : 1 }}>
              {t.botao}
            </button>
            {falhou && <p role="alert" style={{ margin: 0 }}>{t.falha}</p>}
          </>
        ) : (
          <p role="alert" style={{ margin: 0, lineHeight: 1.5 }}>{t.invalido}</p>
        )}
      </div>
    </main>
  );
}
