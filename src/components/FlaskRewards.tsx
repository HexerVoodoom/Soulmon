import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { ITEM_ART } from '../utils/itemArt';
import { FLASK_KEY } from '../utils/potionCosts';
import { PONTOS_POR_FRASCO } from '../utils/achievements';
import { chaveFrascoMes, frascosAReceber } from '../utils/flaskRewards';
import { useSubscriptionStatus } from '../utils/subscription';
import { tx } from '../utils/i18n';

export interface FlaskRewardsProps { pontos: number; grants?: Record<string, true>; onClaim: () => Promise<unknown> }

/** Frascos de Alma de graça (20/12/2026): progresso até o próximo por pontos, o do mês da assinatura e o botão de receber. Laboratório: Soulmon e Criar poção. */
export function FlaskRewards({ pontos, grants, onClaim }: FlaskRewardsProps) {
  const { active } = useSubscriptionStatus();
  const [busy, setBusy] = useState(false);
  const agora = Date.now();
  const n = frascosAReceber(pontos, active, grants, agora);
  const resto = pontos % PONTOS_POR_FRASCO;
  return (
    <div data-flask-rewards={n} style={{ display: 'grid', gap: 6, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, ...sm2Text }}>
        <img src={ITEM_ART[FLASK_KEY]} alt="" aria-hidden="true" width={32} height={32} draggable={false} />
        <span style={{ flex: 1, minWidth: 0 }}>{tx('Próximo Frasco de Alma', 'Next Soul Flask')}</span>
        <span className="sm2-num" data-flask-progress>{resto}/{PONTOS_POR_FRASCO}</span>
      </div>
      <div role="progressbar" aria-label={tx('Próximo Frasco de Alma', 'Next Soul Flask')} aria-valuemin={0} aria-valuemax={PONTOS_POR_FRASCO} aria-valuenow={resto}
        style={{ height: 12, borderRadius: 'var(--sm2-radius-sm)', overflow: 'hidden', background: 'var(--sm2-surface-2)', border: '1px solid var(--sm2-muted)', boxSizing: 'border-box' }}>
        <div style={{ width: `${resto * 100 / PONTOS_POR_FRASCO}%`, height: '100%', background: 'var(--sm2-primary-fill)' }} />
      </div>
      <p style={{ ...sm2Hint, margin: 0 }}>{tx('Cada 100 Pontos de Conquista rendem 1 frasco.', 'Every 100 Achievement Points give 1 flask.')}</p>
      <p data-flask-month style={{ ...sm2Hint, margin: 0 }}>
        {!active ? tx('Assinantes ganham 1 frasco extra por mês.', 'Subscribers get 1 extra flask each month.')
          : grants?.[chaveFrascoMes(agora)] ? tx('O frasco da assinatura deste mês já é seu.', 'This month’s subscription flask is already yours.')
            : tx('O frasco da assinatura deste mês está pronto.', 'This month’s subscription flask is ready.')}
      </p>
      {n > 0 && (
        <button type="button" data-flask-claim disabled={busy} style={{ ...sm2Button('primary', busy, 'sm'), justifySelf: 'center' }}
          onClick={() => { setBusy(true); void onClaim().finally(() => setBusy(false)); }}>
          <span>{tx('Receber frascos', 'Claim flasks')} (<span className="sm2-num">{n}</span>)</span>
        </button>
      )}
    </div>
  );
}

/** Aviso com "Receber" quando há frasco esperando: ao abrir o app e sempre que o número sobe. */
export function useFlaskNotice(pontos: number, grants: Record<string, true> | undefined, ligado: boolean, onClaim: () => Promise<unknown>): void {
  const { active } = useSubscriptionStatus();
  const n = ligado ? frascosAReceber(pontos, active, grants, Date.now()) : 0;
  useEffect(() => {
    if (n > 0) toast(tx('Você tem Frascos de Alma para receber.', 'You have Soul Flasks to claim.'), { id: 'flask-claim', duration: 8000, action: { label: tx('Receber', 'Claim'), onClick: () => void onClaim() } });
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
}
