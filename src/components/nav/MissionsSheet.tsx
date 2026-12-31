import { Suspense, lazy, useRef, useState } from 'react';
import type { Language } from '../../utils/i18n';
import type { CrossingsState } from '../../types/travessias';
import { AreaSheet } from './AreaSheet';
import { FUNCTION_NPC_ART } from '../../assets/soulmon/npcs';
import { functionNpcVoice } from '../../utils/areaNpcVoice';
import type { WeeklyMission, WeeklyMissionId } from '../../utils/weeklyMissions';
import type { BuildingQuestsProps } from './BuildingQuestList';
import { questMarkLabel, strongestMark, type QuestMark } from '../../utils/questMarks';
import { MissionMark } from '../play/MissionMark';
import { PixelTabs } from '../pixel/PixelKit';
import type { DailyMissionsProps } from './DailyMissionList';
import { FirstTimesList, allFirstTimesClaimed, type FirstTimesProps } from './FirstTimesList';
import type { GoTarget } from '../../utils/missionTargets';
import type { MissionNav } from './MissionCard';
import type { SpecialMissionProps } from './SpecialMissionCard';
import { FirstDayCard } from '../FirstDayCard';
import type { FirstDayProgress } from '../../utils/firstDay';
import { tx } from '../../utils/i18n';
import { natalAtivo } from '../../utils/natalMissoes';
import type { NatalEstado } from '../../utils/natal';
import type { Lugar, LugarId } from '../../utils/lugares';
import type { AchievementProgressMap } from '../AchievementLevelList';

const WeeklyMissionList = lazy(() => import('../mercado/ShopShelf').then(m => ({ default: m.WeeklyMissionList })));
const ConquistasSheet = lazy(() => import('../mercado/MercadoSheets').then(m => ({ default: m.ConquistasSheet })));
const NatalSheet = lazy(() => import('../NatalSheet').then(m => ({ default: m.NatalSheet })));
const LugaresLista = lazy(() => import('../LugaresLista').then(m => ({ default: m.LugaresLista })));
const DailyMissionBoard = lazy(() => import('./DailyMissionBoard').then(m => ({ default: m.DailyMissionBoard })));

export type MissionsTab = 'event' | 'daily' | 'weekly' | 'achievements';

const ORDER: readonly MissionsTab[] = ['daily', 'weekly', 'achievements'];

/**
 * A LISTA DE MISSÕES, aberta pelo ÚNICO ícone de missões da Home (14/10/2026, pedido do dono: "coloque tudo dentro do mesmo ícone de
 * missão com tab para dailies, semanal, achievements"). UMA folha, três ABAS COMPACTAS (`PixelTabs variant="compact"`, o mesmo
 * componente do Centro de Evolução, 10.3): Diárias | Semanal | Conquistas. Toque OU deslize para o lado troca de aba. As abas já
 * visitadas ficam montadas (`hidden`), então trocar de aba não perde estado nem refaz a carga.
 * O Passeio é a EXCEÇÃO (07/10/2026, "Stroll fica com o NPC"): a experiência inteira vive no lote dele; aqui só há a linha
 * "Take a stroll" (`strollEntries`, dentro do `DailyMissionBoard`) — aponta, fica pronta quando o NPC concluiu, resgata.
 */
export function MissionsSheet({ initialTab = 'daily', open, onClose, language, crossings, onClaimStroll, onDoneStroll, onGoStroll, todayKey, weekly, onClaimWeekly, missionProgress, marks, buildings, dailies, firsts, missionsClaimed, onClaimMission, bondLevel = 1, onGoBuilding, firstDay, special, natal, saveId, achievementProgress, lugares }: {
  /** O save, para a aba "Evento" (Winterveil, §P3-NATAL); ausente (demo) ou fora da janela = sem aba. */
  natal?: NatalEstado;
  /** Os lugares abertos de Além dos Portões (`utils/lugares.ts`): seção da aba "Evento", que não expira. Ausente ou vazio = sem seção. */
  lugares?: { abertos: readonly Lugar[]; visitado: (l: Lugar) => boolean; onVisitar: (id: LugarId) => void };
  /** As conquistas com nível (`achievementProgress`): a aba Conquistas lista junto das missões. */
  achievementProgress?: AchievementProgressMap;
  /** Para o convite de amigo do evento. */
  saveId?: string;
  /** Missão especial do dia (REGISTRO §106): cartão mudo, sem Resgatar. */
  special?: Omit<SpecialMissionProps, 'language'>;
  /** A aba que abre primeiro (o "Ir lá" de uma missão de prédio abre `daily`). */
  initialTab?: MissionsTab;
  open: boolean;
  onClose: () => void;
  language: Language;
  crossings: CrossingsState;
  /** O Resgatar da linha do passeio (só o recibo do dia; o pagamento é do "Concluir" no NPC). */
  onClaimStroll: () => void;
  /** Marcar o passeio escolhido como feito, direto da linha "Stroll" (REGISTRO §413): o mesmo caminho do "Concluir" no NPC. */
  onDoneStroll?: () => void;
  /** Leva ao prédio do Passeio (a folha do lote aberta). */
  onGoStroll?: () => void;
  todayKey: string;
  /** As missões da semana e o resgate dos Emblemas (o mesmo do Torneio). */
  weekly: { mission: WeeklyMission; count: number; done: boolean; claimed: boolean }[];
  onClaimWeekly: (id: WeeklyMissionId) => void;
  /** Permanentes (`getMissionProgress`). */
  missionProgress: Record<string, number>;
  /** A marca de cada seção (`questMarks`). */
  marks: { daily: QuestMark; torneio: QuestMark; conquistas: QuestMark; firstDay?: QuestMark; firsts?: QuestMark };
  /** O cartão do primeiro dia (os três gestos) — uma MISSÃO, por isso mora aqui e não na Home. `null`/ausente = não há (cumpriu ou o dia virou). */
  firstDay?: FirstDayProgress | null;
  /** As missões de prédio listadas no menu (`utils/buildingQuests.ts`). Fazem parte de "Hoje". */
  buildings?: BuildingQuestsProps;
  /** As missões do dia dos outros recursos (`utils/dailyMissions.ts`). Fazem parte de "Hoje". */
  dailies?: DailyMissionsProps;
  /** As primeiras vezes (missões únicas, `utils/dailyMissions.ts`): seção própria na aba Diárias. */
  firsts?: FirstTimesProps;
  /** Conquistas já resgatadas e o Resgatar (REGISTRO §56). `missionsClaimed` ausente = save não migrado. */
  missionsClaimed?: readonly string[];
  onClaimMission?: (id: string) => void;
  /** O Vínculo (decide quais prédios abrem) e a navegação: toda missão com lugar LEVA até ele (REGISTRO §62). Sem `onGoBuilding`, nenhum cartão navega. */
  bondLevel?: number;
  onGoBuilding?: (target: Exclude<GoTarget, null>) => void;
}) {
  const isPt = language === 'pt-BR';
  const naJanela = !!natal && natalAtivo(new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10));
  const temEvento = naJanela || !!lugares?.abertos.length;
  const order: readonly MissionsTab[] = temEvento ? ['event', ...ORDER] : ORDER;
  const [tab, setTab] = useState<MissionsTab>(initialTab === 'event' && !temEvento ? 'daily' : initialTab);
  const [seen, setSeen] = useState<ReadonlySet<MissionsTab>>(() => new Set([tab]));
  const nav: MissionNav | undefined = onGoBuilding ? { bondLevel, onGo: onGoBuilding } : undefined;
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const go = (t: MissionsTab) => { setTab(t); setSeen(prev => (prev.has(t) ? prev : new Set(prev).add(t))); };
  const tabMarks: Record<MissionsTab, QuestMark> = {
    event: null,
    daily: strongestMark([marks.daily, marks.firstDay ?? null, marks.firsts ?? null]),
    weekly: marks.torneio,
    achievements: marks.conquistas,
  };
  const names: Record<MissionsTab, string> = {
    event: tx('Evento', 'Event'),
    daily: tx('Diárias', 'Dailies'),
    weekly: tx('Semanal', 'Weekly'),
    achievements: tx('Conquistas', 'Achievements'),
  };
  if (!open) return null;
  /* O MESMO molde dos prédios (`AreaSheet`): NPC grande por cima da folha, por fora, com a fala (pedido do dono, 27/10/2026). O wrapper `fixed` é o de `DailyReportModal`, já que aqui não há a cena. */
  return (
    <div data-missions-frame style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
    <AreaSheet fundoVazio
      open={open} title={tx('Missões', 'Missions')} onClose={onClose} language={language}
      closeLabel={tx('Fechar', 'Close')}
      npcArt={FUNCTION_NPC_ART.onboarding} npcVoice={functionNpcVoice('onboarding', language)}
    >
      <div data-missions-sheet={tab}>
        <PixelTabs
          variant="compact"
          ariaLabel={tx('Tipos de missão', 'Mission types')}
          value={tab}
          onChange={go}
          style={{ marginBottom: 12 }}
          items={order.map(t => ({
            key: t,
            label: names[t],
            glyph: tabMarks[t] ? (
              <>
                <span aria-hidden="true" data-tab-dot={tabMarks[t]} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sm2-viewport-warn, #EBBE84)', flex: 'none' }} />
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{questMarkLabel(tabMarks[t], isPt)}</span>
              </>
            ) : undefined,
          }))}
        />
        <div
          data-missions-swipe
          style={{ touchAction: 'pan-y' }}
          onPointerDown={e => { swipeRef.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={e => {
            const o = swipeRef.current; swipeRef.current = null;
            if (!o) return;
            const dx = e.clientX - o.x; const dy = e.clientY - o.y;
            if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            const next = order[order.indexOf(tab) + (dx < 0 ? 1 : -1)];
            if (next) go(next);
          }}
          onPointerCancel={() => { swipeRef.current = null; }}
        >
          <Suspense fallback={null}>
            {temEvento && seen.has('event') && (
              <div role="tabpanel" aria-label={names.event} hidden={tab !== 'event'} data-missions-panel="event">
                {!!lugares?.abertos.length && (
                  <Section title={tx('Além dos Portões', 'Beyond the Gates')} mark={null} glyph={false} isPt={isPt} id="lugares">
                    <LugaresLista {...lugares} />
                  </Section>
                )}
                {naJanela && natal && (
                  <Section title="Winterveil" mark={null} glyph={false} isPt={isPt} id="event">
                    <NatalSheet natal={natal} saveId={saveId} />
                  </Section>
                )}
              </div>
            )}
            {seen.has('daily') && (
              <div role="tabpanel" aria-label={names.daily} hidden={tab !== 'daily'} data-missions-panel="daily">
                {firstDay && (
                  <Section title={tx('Primeiro dia', 'First day')} mark={marks.firstDay ?? null} isPt={isPt} id="first-day">
                    <FirstDayCard progress={firstDay} language={language} />
                  </Section>
                )}
                <Section title={tx('Hoje', 'Today')} mark={marks.daily} glyph={false} isPt={isPt} id="daily">
                  <DailyMissionBoard
                    language={language} special={special} crossings={crossings} todayKey={todayKey} hideStroll={Boolean(firstDay)}
                    onClaimStroll={onClaimStroll} onDoneStroll={onDoneStroll} onGoStroll={onGoStroll} buildings={buildings} dailies={dailies} nav={nav}
                  />
                </Section>
                {firsts && !allFirstTimesClaimed(firsts.state, firsts.bondLevel) && (
                  <Section title={tx('Primeiras vezes', 'First times')} mark={marks.firsts ?? null} glyph={false} isPt={isPt} id="first-times">
                    <FirstTimesList language={language} {...firsts} nav={nav} />
                  </Section>
                )}
              </div>
            )}
            {seen.has('weekly') && (
              <div role="tabpanel" aria-label={names.weekly} hidden={tab !== 'weekly'} data-missions-panel="weekly">
                <Section title={tx('Esta semana', 'This week')} mark={marks.torneio} glyph={false} isPt={isPt} id="weekly">
                  <WeeklyMissionList language={language} weeklyMissions={weekly} onClaimWeekly={onClaimWeekly} nav={nav} />
                </Section>
              </div>
            )}
            {seen.has('achievements') && (
              <div role="tabpanel" aria-label={names.achievements} hidden={tab !== 'achievements'} data-missions-panel="achievements">
                <Section title={tx('Conquistas', 'Achievements')} mark={marks.conquistas} isPt={isPt} id="achievements">
                  <ConquistasSheet language={language} missionProgress={missionProgress} claimed={missionsClaimed} onClaim={onClaimMission} nav={nav} achievementProgress={achievementProgress} missoesNota={tx('Cumpra, resgate aqui e compre o item no Mercado, prédio Conquistas. Resgatar só libera a compra.', 'Complete it, claim it here, then buy the item at the Market, Achievements building. Claiming only unlocks buying.')} />
                </Section>
              </div>
            )}
          </Suspense>
        </div>
      </div>
    </AreaSheet>
    </div>
  );
}

/** Uma seção da lista, com a marca do lugar ao lado do título (`!` / `?`). */
/* `glyph={false}`: o "!" não vai na frente do título ("Hoje") — fica só na linha da missão (pedido do dono, 11/10/2026). */
function Section({ title, mark, glyph = true, tone = 'gold', isPt, id, children }: { id?: string; glyph?: boolean; title: string; mark: QuestMark; tone?: 'blue' | 'gold'; isPt: boolean; children: React.ReactNode }) {
  return (
    <section data-missions-section={id ?? 'other'} data-quest-mark={mark ?? 'none'} aria-label={title} style={{ marginBottom: 20 }}>
      <h3 className="sm2-title" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 8px', fontSize: 'var(--sm2-text-md)' }}>
        <span style={{ flex: 1 }}>{title}</span>
        {mark && glyph && <MissionMark kind={mark} tone={tone} size={24} isPt={isPt} />}
        {mark && glyph && <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{questMarkLabel(mark, isPt)}</span>}
      </h3>
      {children}
    </section>
  );
}
