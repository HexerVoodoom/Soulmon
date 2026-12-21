import { ACHIEVEMENT_IDS, ACHIEVEMENT_LABELS, achievementUnit, type AchievementId } from '../utils/achievements';
import { ACHIEVEMENT_POINTS_ICON } from '../utils/achievementPointsIcon';
import { emblemArt } from '../utils/emblemArt';
import { tx, txEn, type Language } from '../utils/i18n';
import { sm2Hint, sm2Text } from './form/FormKit';
import { BitsAmount } from './ui/BitsAmount';

/** Contador, meta do próximo nível e prêmio dele: o que `achievementProgress` devolve. */
export type AchievementProgressEntry = { nivel: number; agora: number; meta: number | null; bits: number; pontos: number };
export type AchievementProgressMap = Record<AchievementId, AchievementProgressEntry>;

const ROMANO = ['', 'I', 'II', 'III'];

/** Mais perto do próximo nível primeiro; sem próximo alvo no meio; no máximo por último. */
function ordem(p: AchievementProgressMap): AchievementId[] {
  const grupo = (e: AchievementProgressEntry) => (e.nivel >= 3 ? 2 : e.meta === null ? 1 : 0);
  const razao = (e: AchievementProgressEntry) => (e.meta ? Math.min(1, e.agora / e.meta) : 0);
  return [...ACHIEVEMENT_IDS].sort((a, b) => grupo(p[a]) - grupo(p[b]) || razao(p[b]) - razao(p[a]));
}

/**
 * As conquistas COM NÍVEL (`utils/achievements.ts`) para as abas de Missões (Ambra) e Mercado (Medra). Só exibe: o pagamento é
 * automático (`acertarConquistas`), sem botão de resgate.
 */
export function AchievementLevelList({ progress, language }: { progress: AchievementProgressMap; language: Language }) {
  const isPt = language === 'pt-BR';
  const L = (t: { pt: string; en: string }) => (isPt ? t.pt : txEn(t.en));
  return (
    <ul data-achievement-levels style={{ display: 'flex', flexDirection: 'column', gap: 10, listStyle: 'none', margin: 0, padding: 0 }}>
      {ordem(progress).map(id => {
        const p = progress[id];
        const arte = emblemArt(id);
        const max = p.nivel >= 3;
        const estado = max ? tx('Máximo', 'Max') : p.nivel === 0 ? tx('Em aberto', 'Open') : `${tx('Nível', 'Level')} ${ROMANO[p.nivel]}`;
        const apagado = p.nivel === 0 ? 'grayscale(1) brightness(0.55)' : undefined;
        return (
          <li key={id} data-achievement-level={id} data-nivel={p.nivel}
            style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 44, padding: 12, boxSizing: 'border-box', borderRadius: 'var(--sm2-radius-md)', backgroundColor: 'var(--sm2-surface-2)', border: p.nivel > 0 ? '1px solid var(--sm2-primary-ink)' : '1px dashed var(--sm2-muted)' }}>
            {/* Sem arte própria (`EMBLEMAS_SEM_ARTE`): o ícone dos Pontos segura o lugar, como no Perfil. */}
            <img src={arte ?? ACHIEVEMENT_POINTS_ICON} alt="" aria-hidden="true" width={arte ? 48 : 40} height={arte ? 48 : 40} style={{ imageRendering: 'pixelated', flex: 'none', filter: apagado }} />
            <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 4 }}>
              <p style={{ ...sm2Text, margin: 0, display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                <strong style={{ overflowWrap: 'anywhere' }}>{L(ACHIEVEMENT_LABELS[id])}</strong>
                <span data-achievement-estado className="sm2-num" style={sm2Hint}>{estado}</span>
              </p>
              {!max && (p.meta === null
                ? <p style={{ ...sm2Hint, margin: 0 }}>{tx('Nível {n} ainda não disponível.', 'Level {n} not available yet.').replace('{n}', ROMANO[p.nivel + 1])}</p>
                : (
                  <>
                    <div role="progressbar" aria-label={`${L(ACHIEVEMENT_LABELS[id])}, ${tx('Nível', 'Level')} ${ROMANO[p.nivel + 1]}`} aria-valuemin={0} aria-valuemax={p.meta} aria-valuenow={Math.min(p.agora, p.meta)}
                      style={{ height: 12, borderRadius: 'var(--sm2-radius-sm)', overflow: 'hidden', background: 'var(--sm2-surface-2)', border: '1px solid var(--sm2-muted)', boxSizing: 'border-box' }}>
                      <div style={{ width: `${Math.min(100, p.agora * 100 / p.meta)}%`, height: '100%', background: 'var(--sm2-primary-fill)' }} />
                    </div>
                    <p data-achievement-meta style={{ ...sm2Hint, margin: 0 }}><span className="sm2-num">{Math.min(p.agora, p.meta)} / {p.meta}</span> {L(achievementUnit(id))}</p>
                    <p data-achievement-premio style={{ ...sm2Hint, margin: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                      <span>{`${tx('Próximo', 'Next')}:`}</span>
                      <BitsAmount value={p.bits} size={20} />
                      <img src={ACHIEVEMENT_POINTS_ICON} alt="" aria-hidden="true" width={20} height={20} style={{ imageRendering: 'pixelated' }} />
                      <span className="sm2-num">{p.pontos}</span><span>{tx('Pontos', 'Points')}</span>
                    </p>
                  </>
                ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
