/**
 * RETROSPECTIVA DO MÊS (decisão do dono, 09/12/2026): mesmo visual da semanal (chama da alma, card liso, CTA padrão),
 * conteúdo enxuto e um card em imagem para compartilhar. Regra em `utils/monthlyRetro.ts`; nenhum número em zero (§13.4).
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import type { Language } from '../utils/i18n';
import { tx, txPlural } from '../utils/i18n';
import type { MonthlyRetro } from '../utils/monthlyRetro';
import { blobNoCache } from '../utils/shareImage';
import { desenharCardDoMes } from '../utils/monthlyShareCard';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { RETRO_CSS, RETRO_FILL_MS } from './WeeklyRetroModal';
import { CtaButton } from './ui/CtaButton';
import { Icon } from './ui/Icon';
import { SoulFlameAnim } from './ui/SoulFlameAnim';

export interface MonthlyRetroModalProps {
  language: Language;
  retro: MonthlyRetro;
  sprite: string;
  petName?: string;
  onClose: () => void;
}

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.soulmon';

export function MonthlyRetroModal({ language, retro, sprite, petName, onClose }: MonthlyRetroModalProps) {
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);
  const [y, m] = retro.month.split('-').map(Number);
  const mes = (i: number) => new Intl.DateTimeFormat(language, { month: 'long' }).format(new Date(y, i, 1));
  const title = tx('Seu mês: {m}', 'Your month: {m}').replace('{m}', mes(m - 1));
  const stats = [
    { n: retro.habitsDone, label: txPlural(retro.habitsDone, { one: 'hábito cumprido', other: 'hábitos cumpridos' }, { one: 'habit completed', other: 'habits completed' }) },
    { n: retro.tasksDone, label: txPlural(retro.tasksDone, { one: 'tarefa pontual', other: 'tarefas pontuais' }, { one: 'one-off task', other: 'one-off tasks' }) },
    { n: retro.activeDays, label: txPlural(retro.activeDays, { one: 'dia com você', other: 'dias com você' }, { one: 'day together', other: 'days together' }) },
  ].filter(s => s.n > 0);

  // O card é desenhado ANTES do toque: gerar depois do clique pode vencer o gesto e o navegador recusa o share.
  // O nome do hábito fica de fora da imagem: é texto pessoal.
  const [card, setCard] = useState<Blob | null>(null);
  const linhas = stats.map(s => `${s.n} ${s.label}`).join('\n');
  useEffect(() => {
    let vivo = true;
    desenharCardDoMes({ title, lines: linhas.split('\n'), sprite, petName })
      .then(b => { if (vivo) setCard(b); })
      .catch((e: unknown) => console.warn('[retro-mensal] card não desenhado', e));
    return () => { vivo = false; };
  }, [title, linhas, sprite, petName]);

  const compartilhar = async () => {
    const text = `${tx('Meu mês no Soulmon', 'My month with Soulmon')} ${PLAY_URL}`;
    try {
      if (Capacitor.isNativePlatform()) {
        const uri = card ? await blobNoCache(card, 'soulmon-mes.png') : undefined;
        await Share.share(uri ? { text, files: [uri] } : { text });
        return;
      }
      if (typeof navigator.share !== 'function') {
        await navigator.clipboard.writeText(text);
        toast(tx('Texto copiado', 'Text copied'));
        return;
      }
      const files = card ? [new File([card], 'soulmon.png', { type: 'image/png' })] : undefined;
      await navigator.share(files && navigator.canShare?.({ files }) ? { text, files } : { text });
    } catch (e) {
      if (!/cancel|abort/i.test(`${(e as Error)?.name} ${(e as Error)?.message}`)) toast(tx('Não deu para compartilhar', 'Could not share'));
    }
  };

  const body = (
    <div ref={dialogRef} className="rt-root" role="dialog" aria-modal="true" data-dialog-top data-monthly-retro aria-label={tx('Retrospectiva do mês', 'Month in review')}>
      <style>{RETRO_CSS}</style>
      <div className="rt-scroll">
        <div className="rt-wrap">
          <div className="rt-card">
            <div className="rt-art rt-in" aria-hidden="true">
              <div className="rt-halo" />
              <SoulFlameAnim className="rt-flame" height={260} cycleSeconds={1.6} />
            </div>
            <div className="rt-hero rt-in">
              <img className="rt-pet" src={sprite} alt={petName ?? tx('Seu Soulmon', 'Your Soulmon')} />
              <div className="rt-hero-text">
                <p className="rt-kicker">{tx('Retrospectiva do mês', 'Month in review')}</p>
                <h2 className="rt-title">{title}</h2>
              </div>
            </div>
            <div className="rt-stats rt-in">
              {stats.map(s => (
                <div className="rt-stat" key={s.label}><span className="rt-num">{s.n}</span><span className="rt-lab">{s.label}</span></div>
              ))}
            </div>
            {retro.top && (
              <div className="rt-box rt-in">
                <div className="rt-row">
                  <Icon name="event_repeat" size={20} tone="inherit" />
                  <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                    {tx('Mais constante: {h}', 'Most consistent: {h}').replace('{h}', retro.top.name)}{' '}
                    <b>{txPlural(retro.top.done, { one: '(1 vez)', other: '({n} vezes)' }, { one: '(1 time)', other: '({n} times)' }).replace('{n}', String(retro.top.done))}</b>
                  </span>
                </div>
              </div>
            )}
            <button type="button" className="rt-ghost rt-in" style={{ alignSelf: 'center', gap: 8 }} onClick={() => { void compartilhar(); }}>
              <Icon name="share" size={20} tone="inherit" />{tx('Compartilhar meu mês', 'Share my month')}
            </button>
          </div>
        </div>
      </div>
      <div className="rt-dock">
        <div className="rt-dock-in">
          <CtaButton fillMs={RETRO_FILL_MS} onFillComplete={onClose}>
            {tx('Começar {m}', 'Start {m}').replace('{m}', mes(m))}
          </CtaButton>
        </div>
      </div>
    </div>
  );

  return createPortal(body, document.body);
}
