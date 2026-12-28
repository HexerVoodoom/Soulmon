import { fundoDoServidor } from '../../servidores/arteMapa';
import type { ReactNode } from 'react';
import type { Language } from '../../utils/i18n';
import type { AreaId } from '../../navigation';
import { LOT_MARK_GAP, LOT_MARK_MIN_TOP, LOT_MARK_SIZE, MAPA_PALCO_STYLE, lotArtBounds, lotPintado, lotHitBounds, lotLabelLift, lotLabelOffset, lotMarkDrop } from '../../utils/areaLotGeometry';
import { lotArtFilter } from './lotHalo';
import { MissionMark } from '../play/MissionMark';
import { LotCoin } from './LotCoin';
import { LotIndicator } from './LotIndicator';
import type { LotIndicatorId } from '../../utils/lotIndicators';
import type { QuestMark as MissionMarkKind } from '../../utils/questMarks';
import { Icon } from '../ui/Icon';
import { lotPillArt, lotIconName } from '../../utils/lotIcons';
import { LockBadge, LockNotice, lockLabel } from '../ui/LockBadge';
import { tx } from '../../utils/i18n';
import clockIcon from '../../assets/soulmon/icons/icon-clock.png';

/**
 * O MOLDE DE UMA ÁREA (minimal-ui F4) — reusado pelas 6 áreas do Mapa.
 *
 * Espelha `.cena-area`/`.lote` dos mocks aprovados
 * (`product/squad-minimal-ui/propostas/<area>/mock.html`): a área é uma cena
 * cheia (a `AreaTopBar` já entra pelo `App.tsx`, então aqui só o corpo); os
 * "lotes" são construções clicáveis posicionadas em % sobre o fundo.
 *
 * ⚠️ **Decisão do dono, 28/09/2026**: não existe mais NPC anfitrião fixo no
 * rodapé da cena. Cada sub-loja (lote) tem o NPC dela própria, mostrado só
 * dentro da folha que abre ao tocar o lote (`AreaSheet`) — ver
 * `assets/soulmon/npcs/index.ts` › `lotNpcArt`. A fala continua vindo de
 * `areaNpcVoice` (dono único da copy), lida agora pelo `AreaSheet`.
 *
 * `AreaScene` NÃO decide o conteúdo de cada `AreaSheet` — isso é F5. Aqui só
 * o molde: fundo + lotes + o encaixe do `AreaSheet` quando aberto.
 */
export interface AreaLot {
  id: string;
  /** Rótulo curto sobre o lote (ex.: "ITENS", "TORNEIO"). */
  label: string;
  /** Posição do CENTRO da base do lote, em % da cena. */
  left: string;
  top: string;
  /** O que o leitor de tela anuncia ao focar o botão. */
  ariaLabel: string;
  onOpen: () => void;
  /** Arte isométrica do lote (alfa real). Sem ela, o bloco neutro do molde F4. */
  art?: string;
  /** Largura do lote em % da cena (01/10/2026, H16 — o Observatório é maior que
   *  os vizinhos). Sem ela, o padrão do molde, `LOT_WIDTH_DEFAULT`. */
  width?: string;
  /** Marcador de missão sobre o lote (04/10/2026): "!" disponível, "?" pronta (`utils/questMarks.ts`). */
  mark?: MissionMarkKind;
  /** Moeda de recurso disponível aqui (`utils/lotMarks.ts`): ao lado do "!", acima do prédio. */
  coin?: boolean;
  /** Há algo a GASTAR no prédio (aprimorar no Soulsmith, pontos de talento no Santuário) — `utils/lotIndicators.ts`; mesma camada das marcas. */
  indicator?: LotIndicatorId;
  /** Contagem curta acima do prédio (ex.: "29:41", a pausa do Rift depois de zerar o HP, S44). Só visual. */
  timer?: string;
  /** Prédio trancado pelo Vínculo (`BUILDING_GATES`): arte cinza, cadeado e o Vínculo pedido. O toque ainda chega em `onOpen` (que mostra o aviso). */
  locked?: { minBond: number };
}

/** Largura padrão de um lote, em % da cena (o molde F4). */
export const LOT_WIDTH_DEFAULT = '38%';

/** Prédios que o desenho do dono põe NA FRENTE dos vizinhos mais altos (Arena livre cobre parte do Torneio e da Guerra). */
const LOT_Z_OVERRIDE: Record<string, number> = { 'arena:duelo': 90 };

/**
 * Ordem de empilhamento dos lotes (QA L06-12, decisão do dono 21/10/2026): quanto mais ALTO o lote na cena (`top` menor), mais
 * PARA CIMA ele fica — o rótulo mora na base de cada lote e cai sobre o topo da arte do vizinho de baixo, que antes o cobria
 * ("SALÃO DE JOGOS", "ATELIÊ DA MENTE", "CONQUISTAS"). Sem `top` legível, 1 (ordem do DOM). Puro.
 */
export function lotZIndex(top: string | number | undefined): number {
  const n = typeof top === 'number' ? top : parseFloat(String(top ?? ''));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, 100 - Math.round(n));
}

/** Lotes cuja arte é teal sobre o fundo teal e some no cenário: ganham um HALO claro (pedido do dono, 11/10/2026, "o prédio do jornal
 *  não tá legal" / "muito misturado com o background"). É filtro — nenhuma arte nova. Chave `área:lote`. */
const LOT_HALO: ReadonlySet<string> = new Set(['forja:caderno']);

/** A contagem acima do prédio: pílula escura com o tempo (sem cor de alerta). */
function LotTimer({ text }: { text: string }) {
  return (
    <span data-lot-timer className="sm2-num" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px 2px 5px', borderRadius: 999, background: 'color-mix(in srgb, #06171A 85%, transparent)', border: '1px solid rgba(200, 150, 80, .75)', color: '#E9F5F2', fontSize: 'var(--sm2-text-xs)', fontWeight: 800, whiteSpace: 'nowrap' }}>
      <img src={clockIcon} alt="" aria-hidden="true" draggable={false} data-lot-timer-icon style={{ height: 15, width: 'auto', display: 'block' }} />
      {text}
    </span>
  );
}

export function AreaScene({ areaId, language, lots, background, notice, onNoticeClose, palco, children }: {
  areaId: AreaId;
  language: Language;
  lots: AreaLot[];
  /** Fundo pintado da área (9:16, `cover` centrado na TELA inteira — minimal-ui F5). Sem ele,
   *  o degradê de tokens do molde F4. */
  background?: string;
  /** Aviso neutro de um prédio trancado (`buildingLockLine`), se houver. */
  notice?: string | null;
  /** X do aviso: sem ele o aviso é só texto. */
  onNoticeClose?: () => void;
  /** Camada extra NO PALCO da imagem (só com prédios pintados), em % da arte: a chave do Calabouço na Exploração (`DungeonKeyBadge`). */
  palco?: ReactNode;
  /** O `AreaSheet` aberto, se houver — filho para ficar no mesmo empilhamento da cena. */
  children?: ReactNode;
}) {
  const isPt = language === 'pt-BR';
  return (
    <div
      data-area-scene={areaId}
      className="sm2-mapa-fundo"
      /* A cena NÃO rola (nem por foco): um lote cujo botão passa da borda (o Passeio, `left 76% + width 56%` = 104%) fazia
         o foco (abrir a folha, devolver o foco ao lote) empurrar a cena 16px para a esquerda — a folha inteira saía
         junto: sem margem à esquerda, cortada à direita, ✕ fora do lugar. `overflow: hidden` ainda é um scroll container. */
      onScroll={e => { const el = e.currentTarget; if (el.scrollLeft !== 0) el.scrollLeft = 0; if (el.scrollTop !== 0) el.scrollTop = 0; }}
      style={{
        /* FUNDO FULL SCREEN (pedido do dono, 29/09/2026): a cena é `fixed` a `inset: 0` — cobre a tela
           INTEIRA, por trás do topo (safe-area + `AreaTopBar`) e do rodapé, de borda a borda. O `<main>`
           tem z-index e fica acima do fundo do app, e `fixed` não é cortado pelo `overflow` dele. Como a
           cena agora É a viewport, os lotes (`left`/`top` em %) e o `cover` centrado do fundo usam a MESMA
           caixa, então a correspondência lote↔clareira se mantém em qualquer proporção de tela. O topo
           da área (`AreaTopBar overScene`) sobe para z-2 e fica sobre a arte; a folha (z-20) cobre a cena
           inteira. Nada rola: o `<main>` só carrega a barra do topo. */
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        // Sem arte de fundo própria ainda (F5/backlog de créditos, ver
        // `docs/design/minimal-ui/BACKLOG-CREDITOS.md`): um degradê dos
        // tokens da própria área faz as vezes de cena até a arte chegar —
        // nunca uma cor inventada fora de `--sm2-*`.
        background: background
          ? `url(${fundoDoServidor(background)}) center / cover no-repeat, var(--sm2-bg)`
          : 'radial-gradient(circle at 50% 20%, var(--sm2-surface-2), var(--sm2-bg) 75%)',
      }}
    >
      {/* Os "lotes" — construções clicáveis, uma delas prova o molde (F4); o
          conteúdo completo por área é F5. */}
      {lots.filter(lot => !lotPintado(areaId, lot.id)).map(lot => (
        <button
          key={lot.id}
          type="button"
          data-area-lot={lot.id}
          onClick={lot.onOpen}
          aria-label={lot.locked ? `${lot.label}. ${lockLabel(lot.locked.minBond, language)}` : lot.ariaLabel}
          data-lot-locked={lot.locked ? lot.locked.minBond : undefined}
          style={{
            position: 'absolute',
            left: lot.left, top: lot.top,
            transform: 'translate(-50%, -80%)',
            width: lot.width ?? LOT_WIDTH_DEFAULT,
            minWidth: 120,
            // 29/10/2026 (dono): o rótulo cola na BASE DESENHADA do prédio (cqw = 1% da largura do lote), não no fim da caixa transparente.
            containerType: 'inline-size',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
            // H11 (02/10/2026): a caixa do botão (quadrado inteiro, com alfa) NÃO recebe toque —
            // só o que é opaco no sprite (`data-area-lot-hit`) e o rótulo. Sem isso, o alfa de um
            // prédio grande roubava o toque do vizinho (Santuário do Vínculo × Centro de Evolução).
            pointerEvents: 'none',
            // O lote mais ALTO da cena fica por cima: o rótulo dele (na base) nunca é tapado pela arte do vizinho de baixo (QA L06-12).
            zIndex: LOT_Z_OVERRIDE[`${areaId}:${lot.id}`] ?? lotZIndex(lot.top),
          }}
        >
          {lot.art ? (
            <span style={{ position: 'relative', width: '100%', display: 'block' }}>
              {areaId === 'laboratorio' && lot.id === 'stats' && (() => {
                // W13 (dono): o Vínculo VOA — sombra elíptica suave no chão, ligeiramente separada da base. Só CSS, estática (vale para reduced-motion).
                const b = lotArtBounds(areaId, lot.id) ?? [0, 0, 1, 1];
                const w = (b[2] - b[0]) * 90;
                return (
                  <span
                    aria-hidden="true"
                    data-lot-flight-shadow
                    style={{
                      position: 'absolute', pointerEvents: 'none',
                      left: `${(b[0] + b[2]) * 50 - w / 2}%`, top: `${(b[3] + 0.02) * 100 - w * 0.11}%`,
                      width: `${w}%`, height: `${w * 0.22}%`,
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse at center, rgba(0,0,0,.5) 0%, rgba(0,0,0,.38) 45%, rgba(0,0,0,0) 72%)',
                      filter: 'blur(3px)',
                    }}
                  />
                );
              })()}
              <img
                src={lot.art}
                alt=""
                aria-hidden="true"
                data-area-lot-art
                style={{ width: '100%', display: 'block', filter: lotArtFilter({ locked: !!lot.locked, accent: LOT_HALO.has(`${areaId}:${lot.id}`) }) }}
              />
              {(() => {
                const b = lotHitBounds(areaId, lot.id);
                return (
                  <span
                    aria-hidden="true"
                    data-area-lot-hit
                    style={{
                      position: 'absolute', pointerEvents: 'auto', cursor: 'pointer',
                      left: `${b[0] * 100}%`, top: `${b[1] * 100}%`,
                      width: `${(b[2] - b[0]) * 100}%`, height: `${(b[3] - b[1]) * 100}%`,
                    }}
                  />
                );
              })()}
            </span>
          ) : <span
            aria-hidden="true"
            style={{
              width: '100%', aspectRatio: '1 / 1', pointerEvents: 'auto',
              borderRadius: 'var(--sm2-radius-md)',
              border: '2px solid var(--sm2-line)',
              background: 'var(--sm2-surface)',
              boxShadow: '0 6px 6px rgba(0,0,0,.35)',
            }}
          />}
          {lot.locked && (
            <span style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
              <LockBadge minBond={lot.locked.minBond} language={language} />
            </span>
          )}
          <span
            data-area-lot-label
            style={{
              marginTop: -4, pointerEvents: 'auto',
              position: 'relative', left: lotLabelOffset(areaId, lot.id)[0], top: `calc(${lotLabelOffset(areaId, lot.id)[1]}px - ${lotLabelLift(areaId, lot.id)}cqw)`,
              // Pílula simples (03/11/2026, dono): fundo escuro, fio de cobre, ícone + nome curto. Sem placa de madeira.
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px 3px 7px', whiteSpace: 'nowrap',
              borderRadius: 999, background: 'color-mix(in srgb, #06171A 82%, transparent)', border: '1px solid rgba(200, 150, 80, .75)',
              boxShadow: '0 1px 4px rgba(0,0,0,.55)',
              fontFamily: 'var(--sm2-font-display)',
              fontSize: 'var(--sm2-text-xs)',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: '#E9F5F2',
              textAlign: 'center',
            }}
          >
            {lotPillArt(areaId, lot.id)
              ? <img src={lotPillArt(areaId, lot.id)} alt="" aria-hidden="true" draggable={false} width={20} height={20} data-lot-icon-art style={{ width: 20, height: 20, display: 'block', flex: 'none' }} />
              : <Icon name={lotIconName(areaId, lot.id)} size={20} tone="gold" />}
            {lot.label}
          </span>
        </button>
      ))}

      {/* Prédios pintados no fundo (05/11/2026): sem sprite; só o alvo de toque, o rótulo, o cadeado e as marcas, no palco da imagem. */}
      {lots.some(lot => lotPintado(areaId, lot.id)) && (
        <div data-area-palco style={{ position: 'absolute', inset: 0, containerType: 'size', pointerEvents: 'none' }}>
          <div style={MAPA_PALCO_STYLE}>
            {lots.map(lot => {
              const b = lotPintado(areaId, lot.id);
              if (!b) return null;
              const sinal = !lot.locked && (lot.mark || lot.coin || lot.indicator || lot.timer);
              return (
                <button
                  key={lot.id}
                  type="button"
                  data-area-lot={lot.id}
                  onClick={lot.onOpen}
                  aria-label={lot.locked ? `${lot.label}. ${lockLabel(lot.locked.minBond, language)}` : lot.ariaLabel}
                  data-lot-locked={lot.locked ? lot.locked.minBond : undefined}
                  style={{
                    position: 'absolute', left: `${b[0]}%`, top: `${b[1]}%`, width: `${b[2] - b[0]}%`, height: `${b[3] - b[1]}%`,
                    background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', pointerEvents: 'auto',
                    zIndex: lotZIndex(`${b[1]}%`),
                  }}
                >
                  {lot.locked && (
                    <span style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
                      <LockBadge minBond={lot.locked.minBond} language={language} />
                    </span>
                  )}
                  {sinal && (
                    <span data-lot-marks-box={lot.id} data-lot-marks style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: LOT_MARK_GAP, pointerEvents: 'none' }}>
                      {lot.mark && <MissionMark kind={lot.mark} isPt={isPt} size={LOT_MARK_SIZE} />}
                      {lot.coin && <LotCoin isPt={isPt} />}
                      {lot.indicator && <LotIndicator kind={lot.indicator} isPt={isPt} />}
                      {lot.timer && <LotTimer text={lot.timer} />}
                    </span>
                  )}
                  <span
                    data-area-lot-label
                    style={{
                      position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)',
                      display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px 3px 7px', whiteSpace: 'nowrap',
                      borderRadius: 999, background: 'color-mix(in srgb, #06171A 82%, transparent)', border: '1px solid rgba(200, 150, 80, .75)',
                      boxShadow: '0 1px 4px rgba(0,0,0,.55)',
                      fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-xs)', fontWeight: 800, letterSpacing: '0.06em',
                      color: '#E9F5F2', textAlign: 'center',
                    }}
                  >
                    {lotPillArt(areaId, lot.id)
                      ? <img src={lotPillArt(areaId, lot.id)} alt="" aria-hidden="true" draggable={false} width={20} height={20} data-lot-icon-art style={{ width: 20, height: 20, display: 'block', flex: 'none' }} />
                      : <Icon name={lotIconName(areaId, lot.id)} size={20} tone="gold" />}
                    {lot.label}
                  </span>
                </button>
              );
            })}
            {palco}
          </div>
        </div>
      )}

      {/* CAMADA DAS MARCAS (dono, 04/11/2026): "!"/"?" e a moeda de recurso ficam ACIMA do prédio, numa camada própria por cima de TODOS os lotes
          (dentro do lote o vizinho de cima, de z maior, tapava a marca). A camada é um contêiner de tamanho = a cena (cqw/cqh); cada fileira
          repete a conta de `lotMarkRects` em CSS: base `LOT_MARK_GAP` px acima do TOPO DESENHADO da arte, centrada na arte, nunca acima do
          piso `LOT_MARK_MIN_TOP`; "!" e moeda lado a lado. Não intercepta toque (o sinal é só visual, H11). Z 100: empata com o lote mais alto e ganha pela ordem no DOM, e os jogos (z 100, depois no DOM) a cobrem. */}
      {lots.some(l => (l.mark || l.coin || l.indicator || l.timer) && !l.locked && !lotPintado(areaId, l.id)) && (
        <div data-lot-marks-layer aria-hidden={lots.some(l => l.mark && !l.locked) ? undefined : true} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 100, containerType: 'size' }}>
          {lots.filter(l => (l.mark || l.coin || l.indicator || l.timer) && !l.locked && !lotPintado(areaId, l.id)).map(l => {
            const b = lotArtBounds(areaId, l.id) ?? [0, 0, 1, 1];
            const w = parseFloat(l.width ?? LOT_WIDTH_DEFAULT);
            const bw = `max(${w}cqw, 120px)`;
            const y0 = `(${parseFloat(l.top)}cqh - 0.8 * (${bw} + 22px))`;
            return (
              <span
                key={l.id}
                data-lot-marks-box={l.id}
                data-lot-marks
                style={{
                  position: 'absolute', display: 'flex', alignItems: 'flex-end', gap: LOT_MARK_GAP, pointerEvents: 'none',
                  left: `calc(${parseFloat(l.left)}cqw - ${bw} / 2 + ${(b[0] + b[2]) / 2} * ${bw})`,
                  top: `max(${LOT_MARK_MIN_TOP}px, calc(${y0} + ${b[1]} * ${bw} - ${LOT_MARK_GAP + LOT_MARK_SIZE - lotMarkDrop(areaId, l.id)}px))`,
                  transform: 'translateX(-50%)',
                }}
              >
                {l.mark && <MissionMark kind={l.mark} isPt={isPt} size={LOT_MARK_SIZE} />}
                {l.coin && <LotCoin isPt={isPt} />}
                {l.indicator && <LotIndicator kind={l.indicator} isPt={isPt} />}
                {l.timer && <LotTimer text={l.timer} />}
              </span>
            );
          })}
        </div>
      )}

      {lots.length === 0 && (
        <p
          style={{
            position: 'absolute', top: '18%', left: '50%', transform: 'translateX(-50%)',
            width: '80%', textAlign: 'center',
            color: 'var(--sm2-muted, var(--sm2-ink))', fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-sm)',
          }}
        >
          {tx('Em breve, mais coisas por aqui.', 'More things coming here soon.')}
        </p>
      )}

      {notice && <LockNotice text={notice} onClose={onNoticeClose} closeLabel={tx('Fechar aviso', 'Close notice')} />}

      {children}
    </div>
  );
}
