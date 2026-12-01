import type { ReactElement, ReactNode } from 'react';
import type { Language } from '../../utils/i18n';
import { buildingGateFor, buildingLockLine } from '../../utils/gates';
import type { GoTarget } from '../../utils/missionTargets';
import { Icon } from '../ui/Icon';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { MissionMark } from '../play/MissionMark';
import type { MissionGiver } from './npcGiver';
import { tx } from '../../utils/i18n';

/**
 * COMO UMA MISSÃO SE MOVE (dono, 14/10/2026, REGISTRO §62): quem renderiza a lista recebe isto e só pergunta por alvo.
 * `bondLevel` decide o bloqueio: prédio fechado NÃO navega — o cartão mostra o requisito.
 */
export interface MissionNav {
  bondLevel: number;
  /** Fecha a folha e leva ao prédio (ou à Home). */
  onGo: (target: Exclude<GoTarget, null>) => void;
}

/** O que o cartão faz com o alvo: `onGo` quando pode navegar, `lockNote` quando o prédio ainda está fechado. */
export function resolveGo(nav: MissionNav | undefined, target: GoTarget | undefined, language: Language): { onGo?: () => void; lockNote?: string } {
  if (!nav || !target) return {};
  if (target === 'home' || target === 'chat') return { onGo: () => nav.onGo(target) };
  const gate = buildingGateFor(target, nav.bondLevel);
  if (!gate.open) return { lockNote: buildingLockLine(gate.minBond, language) };
  return { onGo: () => nav.onGo(target) };
}

/** Enquadramento padrão do retrato: centro na cabeça do busto (o rosto fica no terço de cima). */
export const MISSION_PORTRAIT_FOCUS = '50% 18%';

export type MissionCardStatus = 'open' | 'ready' | 'claimed';

/** Uma entrada de lista de missões: o `<li>` já pronto + o estado que decide a ordem (`missionOrder.ts`). Os construtores de cada lista devolvem isto. */
export interface MissionEntry { key: string; state: MissionCardStatus; node: ReactElement }

/**
 * O CARTÃO DE MISSÃO — UM por missão, em todas as abas (dono, 14/10/2026). Mesmo padrão de cartão do app (borda `--sm2-line`,
 * fundo `--sm2-surface`, raio `--sm2-radius-lg`). Ícone: o "!" AMARELO da paleta (arte de quest, sem círculo) enquanto há o que
 * fazer; concluída vira o check. Título (vira botão "Ir" quando a missão tem lugar), descrição curta, progresso, recompensa e
 * estado. Estável em layout: altura mínima fixa e a ação sempre à direita.
 */
export function MissionCard({ language, attrs, status, title, desc, progress, reward, rewardAlways = false, giver, onGo, goAttr = 'data-mission-go', goValue = '', lockNote, action, openAction, quiet = false }: {
  language: Language;
  /** Atributos `data-*` do cartão (os ids que os testes e o manual citam). */
  attrs: Record<string, string>;
  status: MissionCardStatus;
  title: ReactNode;
  desc?: string;
  progress?: { cur: number; target: number } | null;
  /** Texto curto da recompensa (ex.: "+1 material"). Só aparece com a missão PRONTA (dono, 15/10/2026): antes disso o cartão não mostra recompensa. */
  reward?: ReactNode;
  /** Missões do DIA (12/11/2026, pedido do dono, REGISTRO §318): a recompensa aparece SEMPRE, também depois de resgatada. */
  rewardAlways?: boolean;
  /** Quem passa a missão (12/11/2026): retrato pequeno + nome do NPC. */
  giver?: MissionGiver;
  onGo?: () => void;
  goAttr?: string;
  goValue?: string;
  /** Prédio fechado: o requisito, no lugar do "Ir". */
  lockNote?: string;
  /** O botão de Resgatar (já pronto por quem chama) — só aparece com `status="ready"`. */
  action?: ReactNode;
  /** Botão do estado ABERTO (REGISTRO §413: o "Done" do passeio escolhido, direto no cartão). */
  openAction?: ReactNode;
  /** Cartão calmo (missão especial): sem marca "!"/"?", "Done/Feita" no lugar de Resgatada e recompensa em todo status. */
  quiet?: boolean;
}) {
  const isPt = language === 'pt-BR';
  const claimed = status === 'claimed';
  const titleStyle = { ...sm2Text, margin: 0, fontWeight: 600, color: claimed ? 'var(--sm2-muted)' : 'var(--sm2-ink)', textAlign: 'left' as const };
  return (
    <li
      data-mission-card=""
      data-status={status}
      {...attrs}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '10px 12px', boxSizing: 'border-box',
        borderRadius: 'var(--sm2-radius-lg)', border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)',
      }}
    >
      {/* Cartão calmo (missão especial) ainda não feito: SEM coluna de ícone (era um vão vazio de 28 px; QA L05-09). */}
      {(claimed || !quiet) && (
        <span aria-hidden={claimed ? undefined : true} style={{ flex: 'none', width: 28, display: 'flex', justifyContent: 'center' }}>
          {claimed
            ? <Icon name="check_circle" size={24} fill={1} tone="primary" label={quiet ? (isPt ? 'feita' : 'done') : (isPt ? 'resgatada' : 'claimed')} />
            : <MissionMark kind="available" tone="gold" size={28} isPt={isPt} />}
        </span>
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {onGo && !claimed ? (
          <button
            type="button" {...{ [goAttr]: goValue }} onClick={onGo}
            // alvo de toque 44 (QA L05-02): +6 px de cada lado na ÁREA, tirados de volta por margem negativa — o desenho não muda
            style={{ ...titleStyle, minHeight: 44, margin: '-6px 0', padding: 0, background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}
          >
            {title}
          </button>
        ) : <p style={titleStyle}>{title}</p>}
        {desc && <p data-mission-desc style={{ ...sm2Hint, margin: 0 }}>{desc}</p>}
        {progress && progress.cur > 0 && status === 'open' && (
          <>
            <p className="sm2-num" style={{ ...sm2Hint, margin: 0 }}>{progress.cur}/{progress.target}</p>
            <span aria-hidden="true" className="sm2-shop-meter" style={{ width: 120 }}>
              <i style={{ width: `${Math.round(Math.min(1, progress.cur / progress.target) * 100)}%` }} />
            </span>
          </>
        )}
        {reward && (quiet || rewardAlways || status === 'ready') && <p data-mission-reward-text style={{ ...sm2Hint, margin: 0 }}>{reward}</p>}
        {giver && (
          <p data-mission-giver style={{ ...sm2Hint, margin: 0 }}>
            <span>{tx('Com ', 'From ')}{giver.name}</span>
          </p>
        )}
        {lockNote && !claimed && <p data-mission-lock style={{ ...sm2Hint, margin: 0 }}>{lockNote}</p>}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
        {status === 'ready' && !quiet && <MissionMark kind="ready" tone="gold" size={24} isPt={isPt} />}
        {status === 'ready' && action}
        {status === 'open' && openAction}
        {claimed && <span style={{ fontSize: 'var(--sm2-text-sm)', color: 'var(--sm2-muted)' }}>{quiet ? (tx('Feita', 'Done')) : (tx('Resgatada', 'Claimed'))}</span>}
      </div>
      {/* Retrato de PERFIL do NPC (12/11/2026, pedido do dono): quadrado, foco no ROSTO (topo do busto), à direita do cartão. Sem NPC, não existe. */}
      {giver && (
        <img
          src={giver.art} alt="" aria-hidden="true" draggable={false} data-mission-giver-art
          style={{ flex: 'none', width: 64, height: 64, boxSizing: 'border-box', borderRadius: 'var(--sm2-radius-md)', border: '1px solid var(--sm2-line)', objectFit: 'cover', objectPosition: MISSION_PORTRAIT_FOCUS, imageRendering: 'pixelated', backgroundColor: 'var(--sm2-surface-2, transparent)' }}
        />
      )}
    </li>
  );
}

/** A lista de cartões: um por linha, com espaçamento. */
export function MissionCardList({ children, attrs }: { children: ReactNode; attrs?: Record<string, string> }) {
  return <ul {...attrs} style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</ul>;
}

/** O botão de Resgatar padrão. */
export function ClaimButton({ language, attrs, onClick }: { language: Language; attrs?: Record<string, string>; onClick: () => void }) {
  return <button type="button" style={sm2Button('primary', false, 'sm')} {...attrs} onClick={onClick}>{tx('Resgatar', 'Claim')}</button>;
}
