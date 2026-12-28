/**
 * BATTLE STAGE — a CENA de combate em tela cheia (rodada 5 / I10, 02/10/2026; maior e com
 * energia em 04/10/2026).
 *
 * O background do combate ocupa a tela inteira, com PROFUNDIDADE de Game Boy/Pokémon: o seu
 * Soulmon embaixo à ESQUERDA (grande, mais perto), o inimigo em cima à DIREITA (menor, mais
 * longe), uma plataforma/sombra sob cada um. Desde 04/10/2026 os lutadores são BEM maiores
 * (até ~60% da largura) e as barras ficam EM CIMA do personagem, coladas nele: a de HP e,
 * logo abaixo, a de ENERGIA (que, cheia, libera o ESPECIAL — `utils/energia.ts`).
 *
 * Os golpes usam a arte de SKILL do ELEMENTO do lutador (`utils/combatFx.ts`,
 * `utils/attackFxArt.ts`): investida (`melee`), projétil (`ranged`/`special`) e o escudo da
 * defesa automática (`shield`). O JOGO decide o que acontece; esta peça só DESENHA, num relógio
 * em que o dano (barra, número) chega no IMPACTO. O Soulmon faz o "bouncing" idle durante a luta.
 *
 * É reutilizável: Duelo da Arena (`ArenaGame`), duelo fantasma do Torneio (`DuelScreen`), Pesadelo
 * (`NightmareBattle`) e Masmorra (`DungeonGame`) usam a mesma `BattleStage` (props `me`/`foes`/`action`).
 *
 * Contrato de tela (regras do dono):
 *  · NENHUM texto explicativo e NENHUM "?" dentro da luta (A7, rodada 7): a explicação mora no modal anterior;
 *  · o botão de sair é o X no canto superior DIREITO (ícone pelado), com
 *    confirmação quando sair perde progresso (`exitConfirm`);
 *  · o toque em qualquer lugar é da `TorcidaLayer` que envolve esta peça (o mascote da torcida mora lá);
 *  · `prefers-reduced-motion`: sem investida, projétil nem pulo — só o flash no alvo.
 * Som (PR18, pedido do dono): o golpe básico, o especial e a vitória têm som próprio (`docs/SOM.md` §3.1) — o golpe e o
 * especial são disparados AQUI (`playAttack`/`playSpecial`); a torcida e o resto seguem mudos (R-NOVA).
 */
import '../../styles/lazy/BattleStage.css';
import { ATTR_LABEL, type BranchType } from '../../types/attributes';
import { elementIcon } from '../../utils/elementIconArt';
import { EstagioIcone, formaComIcone } from '../ui/EstagioIcone';
import { formStageLabel } from '../../utils/libraryForms';

/** O rótulo do ícone de estágio da plaquinha; sem forma (ovo, tier de bicho selvagem) não há ícone nem rótulo. */
const estagioRotulo = (forma: string | null | undefined, isPt: boolean): string | undefined => (typeof forma === 'string' && forma ? formStageLabel(forma, isPt) : undefined);
import { tileElementName } from '../../utils/match3Pvp';
import { BackCircleButton } from '../ui/BackCircleButton';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useMiraFlash } from './useMiraFlash';
import { useBackLayer } from '../../utils/backStack';
import { SummonLayer, type StageSummon } from './SummonLayer';
import { Icon } from '../ui/Icon';
import { spriteUrlFacesLeft } from '../../utils/sprites';
import { fxMirror, orbPose, travelOf } from '../../utils/fxFacing';
import { petScaleFor, petScaleStyle, scaleStageOf, visibleFillOf } from '../../utils/spriteScale';
import { useFeetShift } from '../../hooks/usePetScale';
import { PixelIcon } from '../ui/PixelIcon';
import { PixelMeter } from '../pixel/PixelKit';
import { sm2Button, sm2Text } from '../form/FormKit';
import {
  especialAcertou, specialLabel as nomeDoMeuEspecial, fxElementId, fxFrame, impactMs, totalMs, introMs, SPECIAL_BANNER_MS, SPECIAL_INTRO_MS, prefersReducedMotion, SPECIAL_LABEL, STATUS_FX, MAX_STATUS_CHIPS, STATUS_LOOP_CROP, STATUS_LOOP_FRAME_PX, statusLoopCropSide, statusLoopId, statusAriaLabel, statusPolarity,
  type StageActionKind, type StageStatus, type StatusPolarity, type StrikeForm,
} from '../../utils/combatFx';
import { useCombatV3Art } from './useCombatV3Art';
import { type RingGrade, type RingSpec } from '../../utils/energia';
import { SpecialRing, DodgeButtons } from './PveMechanics';
import { combatSceneBg, combatDomainSceneBg, combatShield, combatGlowPair, combatGlowColor, combatEspecialCores } from '../../utils/combatArt';
import { playAttack, playAttackRanged, playCharge, playDefend, playImpactoEspecial, playSpecial } from '../../utils/sounds';
import { prepararSonsInterface } from '../../utils/sonsInterfaceCarga';
import { projectileScaleRange } from '../../utils/combate/projetilEscala';
import { prepararSfxCombate } from '../../utils/sfxCombateCarga';
import type { ImpactoMelee } from '../../utils/combate/golpeImpacto';

/** O estilo da `TorcidaLayer` que envolve a cena: a tela inteira, acima das páginas. */
export const BATTLE_LAYER_STYLE: CSSProperties = {
  position: 'fixed', inset: 0, zIndex: 100, display: 'block',
};

export interface StageFighter {
  key: string | number;
  sprite: string;
  /** Porte do bicho do jogador (`utils/spriteScale.ts`); ausente = 1 (inimigos). Escala com origem nos pés. */
  scale?: number;
  /** Estágio do INIMIGO (rookie/champion-…): sem `scale`, o palco aplica a regra de render do rookie a 50% (REGISTRO §181). Ausente = 100%. */
  stage?: string;
  name: string;
  /** Id da forma (ex. `mega-power`) só para o ÍCONE de estágio antes do nome (09/11/2026); bebê/ausente = sem ícone. Cai em `stage` (inimigo). */
  stageIcon?: string;
  /** D-110: tipo sorteado do inimigo de PvE; tinge o ícone de estágio com a cor do caminho. */
  caminho?: BranchType;
  hp: number;
  maxHp: number;
  /** Id de elemento (qualquer um; sem arte cai no neutro). */
  element: string;
  /** Caído: some a barra e o sprite fica apagado. */
  down?: boolean;
  /** Energia 0..1 (a barra logo abaixo da de HP). Ausente = sem barra de energia. */
  energy?: number;
  /**
   * Efeitos de status que o lutador carrega (PR11): buff, debuff, DoT, cura, escudo… com os turnos que faltam.
   * O MOTOR decide (`utils/combatFx.ts` `castStatus`/`tickStatus`); a cena só desenha. Ausente/vazio = sem camada.
   */
  status?: StageStatus[];
  /**
   * Só UI (PR18): a fração da barra de ENERGIA que a torcida em andamento já "pagou" (toques ainda não descarregados).
   * Aparece como um trecho mais claro depois do preenchido — cada toque enche o ponto dele na barra de especial. Não
   * soma energia nenhuma: quem soma é o motor, na descarga.
   */
  cheerPending?: number;
}

export interface StageAction {
  /** Muda a cada ação — é o que reinicia a animação. */
  id: number;
  actor: 'me' | 'foe';
  /** Índice do inimigo (atacante, se `actor` = foe; alvo, se `actor` = me). */
  foe: number;
  kind: StageActionKind;
  /** Só no `special`: a FORMA da skill especial (investida ou projétil). Ausente = à distância. */
  strike?: StrikeForm;
  /** Só no golpe CORPO A CORPO (05/11/2026): `concussao` troca o corte pelo splash do impacto, sem projétil. Só visual; ausente = corte. */
  impacto?: ImpactoMelee;
  /** Só visual: à distância (`ranged`) como CORTE — a lâmina viaja até o alvo (nasce pequena e cresce). Ausente = projétil comum ('concussão'). */
  cut?: boolean;
  /** Elemento de quem ataca. */
  element: string;
  /** Elemento do DEFENSOR quando a defesa automática bloqueou: mostra a barreira dele no lugar do impacto. */
  shield?: string | null;
  /** O golpe ERROU: sem impacto, escudo, tremor nem som de impacto (a esquiva e o "Miss" vêm do `StageHit.miss`). */
  miss?: boolean;
  /** Especial com carga longa (o do inimigo no PvE, que o jogador pode esquivar): o tempo do cast, do impacto e do total. */
  castMs?: number;
  impactMs?: number;
  totalMs?: number;
  /** §198: especial só de benefício (cura/escudo/buff): só o efeito NO CONJURADOR — sem projétil, corte, investida nem impacto no alvo. */
  selfOnly?: boolean;
}

/** O número que sobe do alvo quando o dano CHEGA (o jogo manda no instante do impacto). */
export interface StageHit {
  id: number;
  /** Quem apanhou: o seu Soulmon ('me') ou um inimigo ('foe', índice em `foe`). */
  side: 'me' | 'foe';
  foe: number;
  value: number;
  /** Golpe especial/da torcida: número maior. */
  big?: boolean;
  /** Selo curto de feedback acima do número ("ÓTIMO!", "Defendeu!"). */
  tag?: string;
  /** Golpe errado: o alvo desliza para o lado e o `tag` sobe e desce com fade. */
  miss?: boolean;
}

export interface Spot { x: number; y: number; size: number }
export interface StageLayout {
  me: Spot; foes: Spot[]; plateH: number; platHalf: (s: Spot) => number;
  /** Altura do bloco de barras (HP + energia) que fica EM CIMA de cada lutador. */
  barsH: number;
  /** Só no modo `boss`: onde mora a barra grande do pool do clã (topo do campo). Ausente nos outros modos. */
  boss?: { barTop: number; barH: number; barW: number };
}

const PLATE_H = 14;
/** Quanto os pés do seu Soulmon ficam ABAIXO do fim do campo (px), sobre a faixa do HUD de baixo (dono, 30/10/2026). */
export const ME_BELOW_FIELD = 52;
const BARS_H = 50;
/** Folga entre o bloco de barras e o topo do sprite (px): as barras ficam ACIMA da cabeça, sem cobri-la (QA L11-10; antes entravam 12 px nela). */
const BARS_LIFT = 2;
/** Largura do ícone de elemento ao lado do bloco de barras (a altura é a do bloco). */
const STAGE_EL_ICON_W = 44;
/**
 * MARCADOR DO EFEITO no sprite (dono, 13/11/2026; tamanho por §328): o efeito que antes cobria o Soulmon inteiro (a folha
 * em loop de veneno, queimadura, debuff, reforço… e a cura) vira um marcador no CANTO do sprite, do tamanho que o dono
 * marcou nos prints: 65–80 px num print de 720 px ≈ 10% do campo; no PR #877 o dono pediu ~70% maior, 17% da largura
 * do campo: ~61 px em 360 px), entre 24 e 75 px. O mesmo tamanho com 1 ou 3 inimigos, desde que caibam os 3 marcadores
 * do canto sem sair do campo nem entrar sob uma caixa de HP/especial — se não couberem, encolhe só o necessário, de 1 em
 * 1 px (`fxMarkIconSize`; na prática só o inimigo do MEIO com 3 inimigos, e com 2 inimigos em 360×500). Só o ESCUDO
 * continua sobre o sprite.
 */
export const STAGE_FX_MARK_MIN = 24;
export const STAGE_FX_MARK_MAX = 75;
const STAGE_FX_MARK_FRAC = 0.17;
const STAGE_FX_MARK_GAP = 4;
/** Margem mínima até a borda do campo e até a caixa de HP/especial de qualquer lutador (px). */
const STAGE_FX_MARK_EDGE = 2;
/** O tamanho-alvo do marcador para um campo de `fieldW` px (17% da largura, entre o piso e o teto). */
export function stageFxMarkSize(fieldW: number): number {
  return Math.round(Math.max(STAGE_FX_MARK_MIN, Math.min(STAGE_FX_MARK_MAX, fieldW * STAGE_FX_MARK_FRAC)));
}
/** Quanto do sprite fica acima dos pés (o resto é a base). */
const SPRITE_TOP = 0.94;
/** Modo `boss` (Feira do Chefe): a barra do pool mora no topo do campo e o chefe começa logo abaixo. */
const BOSS_BAR_TOP = 4;
const BOSS_BAR_H = 54;
/** Tamanhos de caixa do chefe (arte 512×512): 1×, 1/2× e 1/4× — escala INTEIRA, o `pixelated` fica nítido. */
const BOSS_SIZES = [128, 256, 512] as const;
/** Alvo da largura do chefe (fração da largura do campo). */
const BOSS_W_TARGET = 0.68;

/**
 * Onde cada um fica, em px, dentro da CAIXA DO CAMPO de `w × h`. `x,y` é o centro
 * da plataforma (onde os pés pousam). Pura — testada em `BattleStage.test.tsx`.
 * O seu Soulmon: embaixo à esquerda, MUITO maior (até 64% da largura). Os inimigos: em cima à direita,
 * menores (0,6× com um, 0,5× com vários), escalonados no "fundo" da cena. As barras de HP e energia
 * ficam EM CIMA de cada um (`barsH`).
 */
export function stageLayout(w: number, h: number, nFoes: number, boss = false): StageLayout {
  const meSize = Math.round(Math.max(110, Math.min(300, w * 0.64, h * 0.38)));
  const foeSize = Math.round(meSize * (nFoes <= 1 ? 0.66 : 0.5));
  const platHalf = (s: Spot) => Math.round(s.size * 0.065);
  // 30/10/2026 (dono): o seu Soulmon desce até quase o pé da tela — os pés passam do fim do campo e pousam sobre a faixa do HUD de baixo.
  const me: Spot = {
    x: Math.round(Math.max(w * 0.32, meSize / 2 + 4)),
    y: Math.round(h + ME_BELOW_FIELD),
    size: meSize,
  };
  if (boss) {
    // Um só inimigo, enorme (~65-72% da largura, escala inteira da arte 512), centrado e na METADE DE CIMA, abaixo da barra do pool.
    const want = w * BOSS_W_TARGET;
    const bossSize = BOSS_SIZES.reduce((best, c) => (Math.abs(c - want) < Math.abs(best - want) ? c : best), BOSS_SIZES[0]);
    const top = BOSS_BAR_TOP + BOSS_BAR_H + BARS_LIFT;
    const foe: Spot = { x: Math.round(w / 2), y: Math.round(top + bossSize * SPRITE_TOP), size: bossSize };
    // O seu Soulmon fica PEQUENO diante dele (no máx. 62% do chefe), mantendo o canto de baixo à esquerda.
    const meSmall = Math.min(meSize, Math.round(bossSize * 0.62));
    const meBoss: Spot = { x: Math.round(Math.max(w * 0.32, meSmall / 2 + 4)), y: Math.round(h - meSmall * 0.1 - 8), size: meSmall };
    return { me: meBoss, foes: [foe], plateH: PLATE_H, platHalf, barsH: BARS_H, boss: { barTop: BOSS_BAR_TOP, barH: BOSS_BAR_H, barW: Math.round(Math.min(w - 16, 320)) } };
  }
  // 30/10/2026 (dono): os cenários de câmera baixa têm o CHÃO a partir de ~40% da tela; acima é céu, lava ou água.
  // Os pés dos inimigos pousam na faixa do chão do fundo (≈ 55–61% do campo, logo acima da cabeça do seu Soulmon), lado a lado em vez de empilhados no céu.
  const fr: Array<[number, number]> = nFoes <= 1
    ? [[0.68, 0.64]]
    : nFoes === 2
      ? [[0.76, 0.65], [0.36, 0.6]]
      // 3 em TRIÂNGULO (dono, 30/10/2026): os dois das laterais na mesma linha, o do meio um pouco acima/atrás.
      : [[0.83, 0.65], [0.5, 0.58], [0.17, 0.65]];
  const minY = Math.round(foeSize * SPRITE_TOP + BARS_H + 6);
  const foes: Spot[] = fr.slice(0, Math.max(1, nFoes)).map(([fx, fy]) => ({
    x: Math.round(Math.min(w - foeSize / 2 - 2, Math.max(foeSize / 2 + 2, w * fx))),
    y: Math.round(Math.max(minY, h * fy)),
    size: foeSize,
  }));
  return { me, foes, plateH: PLATE_H, platHalf, barsH: BARS_H };
}

/**
 * §200 (dono, 30/10/2026): com 3 inimigos em triângulo, o da ESQUERDA fica à esquerda do seu Soulmon — então ele olha para a
 * DIREITA (para o centro/jogador), espelhado em relação aos outros. Regra geométrica: o inimigo que está à esquerda do jogador.
 */
export const foeFacesRight = (layout: Pick<StageLayout, 'me' | 'foes' | 'boss'>, i: number): boolean =>
  !layout.boss && layout.foes.length >= 3 && (layout.foes[i]?.x ?? Infinity) < layout.me.x;

/** A forma do golpe: a do `kind`, ou — no especial — a da skill (`strike`, padrão à distância). */
export const strikeFormOf = (a: Pick<StageAction, 'kind' | 'strike'>): StrikeForm =>
  a.kind === 'special' ? (a.strike ?? 'ranged') : a.kind;

/** A investida do ESPECIAL físico só começa depois da carga (o círculo de cast): chega no instante do impacto. */
const lungeDelay = (a: StageAction): number =>
  a.kind === 'special' ? introMs('special') + Math.max(0, (a.impactMs ?? impactMs('special', false)) - impactMs('melee', false)) : 0;

/**
 * O TAMANHO do efeito (11/10/2026, pedido do dono): no ESPECIAL a esfera da skill à distância e o corte da skill
 * física saem MAIORES que no golpe básico — a mesma arte, em escala. Os números moram aqui (um lugar só) e o
 * `fxScale` de cada tela multiplica os dois; a animação ainda cresce no trajeto (`.sm-bs-big` no `index.css`).
 */
export const ORB_PX = 60;
export const ORB_PX_SPECIAL = 150;
export const SLASH_SCALE = 0.95;
export const SLASH_SCALE_SPECIAL = 1.75;

/** O centro do corpo (onde o golpe sai e chega). */
const bodyCenter = (s: Spot) => ({ x: s.x, y: s.y - s.size * 0.47 });

/** Mede a caixa do campo (ResizeObserver; sem ele, a janela). */
function useBox(ref: React.RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [box, setBox] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 375,
    h: typeof window !== 'undefined' ? Math.max(300, window.innerHeight - 190) : 600,
  }));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setBox(b => (b.w === Math.round(r.width) && b.h === Math.round(r.height) ? b : { w: Math.round(r.width), h: Math.round(r.height) }));
      }
    };
    read();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(read); ro.observe(el); }
    window.addEventListener('resize', read);
    return () => { ro?.disconnect(); window.removeEventListener('resize', read); };
  }, [ref]);
  return box;
}

const SCRIM = 'color-mix(in srgb, var(--sm2-surface) 78%, transparent)';

/** A fração (0..1) da barra de energia que a torcida em andamento ocupa, limitada ao que falta para encher. */
function energyPendingOf(f: StageFighter): number {
  const e = f.energy;
  if (e === undefined || !(f.cheerPending && f.cheerPending > 0)) return 0;
  return Math.max(0, Math.min(f.cheerPending, 1 - Math.min(1, Math.max(0, e))));
}

/**
 * As barras EM CIMA do lutador, coladas nele (indicando que são DELE): nome (+ HP numérico quando
 * `numeric`), a barra de HP e, logo abaixo, a de ENERGIA — cheia, ela pulsa (o especial é o próximo golpe).
 */
/** Um retângulo no campo (px). */
export interface StageRect { left: number; top: number; width: number; height: number }

/**
 * Onde fica a caixa de HP/especial (as barras + o ícone do elemento) de um lutador — a MESMA conta que o `FighterBars`
 * desenha (pura; é a régua de que os marcadores de efeito nunca entram por baixo dela).
 */
export function stageBarsRect(spot: Spot, tone: 'cyan' | 'gold', hasElementIcon: boolean, barsH: number, fieldW: number, minWidth = 0): StageRect & { blockWidth: number } {
  const base = Math.round(Math.max(124, Math.min(200, spot.size * 0.95)));
  // `minWidth` = o que o nome + HP pedem (1v1): a caixa alarga para não cortar o nome, até caber no campo.
  const teto = fieldW > 0 ? fieldW - (hasElementIcon ? STAGE_EL_ICON_W : 0) - 4 : minWidth;
  const width = Math.max(base, Math.min(minWidth, teto));
  const iconOnLeft = tone === 'cyan';
  const total = width + (hasElementIcon ? STAGE_EL_ICON_W : 0);
  const blockLeft = Math.round(spot.x - width / 2);
  const ownLeft = hasElementIcon && iconOnLeft ? blockLeft - STAGE_EL_ICON_W : blockLeft;
  const left = fieldW > 0 ? Math.max(2, Math.min(ownLeft, fieldW - total - 2)) : ownLeft;
  return { left, top: Math.round(spot.y - spot.size * SPRITE_TOP - barsH - BARS_LIFT), width: total, height: barsH, blockWidth: width };
}

/**
 * Largura que a caixa precisa para o nome inteiro (12px) ao lado do ícone de estágio e do HP.
 * shortcut: estimativa por caractere (7px; CJK 12px), sem medir o DOM; trocar por medição se uma fonte mais larga cortar.
 */
export function plateTextWidth(name: string, hp = ''): number {
  const px = [...name].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e80 ? 12 : 7), 0);
  return px + 20 + (hp ? 6 + hp.length * 7 : 0) + 14; // ícone 16 + gap 4; padding + borda 14
}

function FighterBars({ fighter, spot, tone, numeric, barsH, fieldW, isPt, minWidth }: {
  fighter: StageFighter; spot: Spot; tone: 'cyan' | 'gold'; numeric: boolean; barsH: number; fieldW: number; isPt: boolean; minWidth?: number;
}) {
  const pending = energyPendingOf(fighter);
  const energy = fighter.energy;
  const full = energy !== undefined && energy >= 0.999;
  // O ícone do ELEMENTO fica FORA do bloco, encostado na borda externa (o seu: à esquerda; o do oponente: à direita),
  // pelado (sem caixa) e com a MESMA altura do bloco. Elemento sem arte = nada (o bloco não muda).
  const iconSrc = elementIcon(fighter.element);
  const iconOnLeft = tone === 'cyan';
  const { left, top, width: total, blockWidth: width } = stageBarsRect(spot, tone, !!iconSrc, barsH, fieldW, minWidth);
  return (
    <div
      data-stage-bars-row
      style={{
        position: 'absolute', left, top, width: total,
        display: 'flex', flexDirection: iconOnLeft ? 'row' : 'row-reverse', alignItems: 'stretch', zIndex: 3, pointerEvents: 'none',
      }}
    >
      {iconSrc && (
        <div role="img" aria-label={tileElementName(fighter.element, isPt)} data-stage-element={fighter.element} style={{ position: 'relative', width: STAGE_EL_ICON_W, flex: 'none' }}>
          <img src={iconSrc} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' }} />
        </div>
      )}
    <div
      data-stage-plate={tone === 'cyan' ? 'me' : 'foe'}
      data-stage-energy-full={energy === undefined ? undefined : full ? '1' : '0'}
      style={{
        width, flex: 'none',
        boxSizing: 'border-box', padding: '3px 6px 4px', borderRadius: 8,
        backgroundColor: SCRIM, border: '1px solid var(--sm2-line)',
        display: 'flex', flexDirection: 'column', gap: 3,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontSize: 12, lineHeight: 1.2, color: 'var(--sm2-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          {/* QA r4: nome acessível = estágio + caminho ("Apotheosis · Power"), pelo dono único `formStageLabel`; antes era aria-hidden e o
              vizinho só dizia o nome do lutador. Sem mudança visual. */}
          {fighter.caminho
            ? <EstagioIcone forma={formaComIcone(fighter.stage)} caminho={fighter.caminho} size={16} label={ATTR_LABEL[fighter.caminho][isPt ? 'pt' : 'en']} />
            : <EstagioIcone forma={fighter.stageIcon ?? fighter.stage} size={16} label={estagioRotulo(fighter.stageIcon ?? fighter.stage, isPt)} />}
          <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{fighter.name}</span>
        </span>
        {numeric && (
          <span className="sm2-num" style={{ fontSize: 12, lineHeight: 1.2, color: 'var(--sm2-ink)', flex: 'none' }}>
            {Math.max(0, Math.round(fighter.hp))}/{fighter.maxHp}
          </span>
        )}
      </div>
      <PixelMeter ratio={fighter.maxHp > 0 ? fighter.hp / fighter.maxHp : 0} tone={tone} height={8} label={fighter.name} />
      {energy !== undefined && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(1, Math.max(0, energy)) * 100)}
          aria-label={`${fighter.name} · energy`}
          data-stage-energy
          className={full ? 'sm-bs-energy sm-bs-energy-full' : 'sm-bs-energy'}
        >
          <i style={{ width: `${Math.round(Math.min(1, Math.max(0, energy)) * 100)}%` }} />
          {pending > 0 && <b aria-hidden="true" data-stage-energy-pending style={{ width: `${Math.round(pending * 100)}%` }} />}
        </div>
      )}
    </div>
    </div>
  );
}

/** A sombra sob os pés: elipse preta ~58% de opacidade no núcleo e borda suave (gradiente radial), ~78% da largura antiga. */
function Platform({ spot, half }: { spot: Spot; half: number }) {
  const w = Math.round(spot.size * 0.82);
  return (
    <div
      aria-hidden="true"
      data-stage-platform
      style={{
        position: 'absolute', left: spot.x - w / 2, top: spot.y - half, width: w, height: half * 2,
        zIndex: 1, pointerEvents: 'none', borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.58) 40%, rgba(0,0,0,0) 100%)',
      }}
    />
  );
}

function Fighter({ f, spot, flip, role, zIndex, lunge, hitKey, hitDelay, missKey, missMs, charged }: {
  f: StageFighter; spot: Spot; flip: boolean; role?: 'me' | 'foe'; zIndex: number;
  lunge: { key: number; dx: number; dy: number; dur: number; delay: number } | null;
  hitKey: number; hitDelay: number; missKey: number; missMs: number; charged: boolean;
}) {
  // O palco fixa os lados (eu à esquerda olhando à direita; inimigo à direita olhando à esquerda). Arte de perfil ESQUERDO
  // (`spriteUrlFacesLeft`) inverte o espelho — senão o bicho luta de costas. Os efeitos (`--flip`, idle) seguem o mesmo valor.
  const espelha = flip !== spriteUrlFacesLeft(f.sprite);
  // Ancora pelo PÉ: o PNG pode ter padding transparente embaixo (o bicho "flutua"); mede a base visível e desce o canvas.
  // Inimigo de estágio rookie: 50% pela regra de render (só rookie; os demais ficam a 100%, como sempre foram).
  const foeRookie = f.scale === undefined && f.stage !== undefined && scaleStageOf(f.stage) === 'rookie';
  const scale = foeRookie ? petScaleFor('rookie', String(f.key), visibleFillOf(f.sprite)) : f.scale;
  const feetDy = useFeetShift(f.sprite, scale, spot.size);
  return (
    <div
      style={{ position: 'absolute', left: spot.x - spot.size / 2, top: spot.y - spot.size * SPRITE_TOP + feetDy, width: spot.size, height: spot.size, zIndex, pointerEvents: 'none', opacity: f.down ? 0.28 : 1, filter: f.down ? 'grayscale(1)' : undefined, transition: 'opacity 300ms' }}
    >
      <div
        key={lunge ? `l${lunge.key}` : 'l-'}
        className={lunge ? 'sm-bs-lunge' : undefined}
        style={lunge ? ({ ['--dx' as string]: `${lunge.dx}px`, ['--dy' as string]: `${lunge.dy}px`, ['--bs-dur' as string]: `${lunge.dur}ms`, ['--bs-delay' as string]: `${lunge.delay}ms` } as CSSProperties) : undefined}
      >
        <div
          key={missKey ? `m${missKey}` : 'm-'}
          className={missKey ? 'sm-bs-miss' : undefined}
          style={missKey ? ({ ['--bs-miss-dur' as string]: `${missMs}ms` } as CSSProperties) : undefined}
        >
          <div
            key={hitKey ? `h${hitKey}` : 'h-'}
            className={hitKey ? 'sm-bs-hit' : undefined}
            style={hitKey ? ({ ['--bs-delay' as string]: `${hitDelay}ms` } as CSSProperties) : undefined}
          >
            <img
              src={f.sprite}
              alt={f.name}
              width={spot.size}
              height={spot.size}
              className={charged && !f.down ? 'sm-bs-bounce sm-bs-charged' : 'sm-bs-bounce'}
              data-stage-sprite={role ?? (flip ? 'foe' : 'me')}
              data-stage-faces={flip ? 'left' : 'right'}
              data-stage-charged={charged ? '1' : '0'}
              style={{
                display: 'block', width: spot.size, height: spot.size, maxWidth: 'none',
                objectFit: 'contain', imageRendering: 'pixelated',
                // O squash do bounce cresce a partir dos PÉS (origem no meio levantava o bicho da sombra a cada ciclo).
                transformOrigin: '50% 100%',
                ['--flip' as string]: espelha ? '-1' : '1',
                ...(charged ? { ['--bs-glow' as string]: combatGlowPair(f.element)[0] } : null),
                ['--bs-bounce' as string]: `${Math.max(5, Math.round(spot.size * 0.045))}px`,
                ['--sm-idle-dur' as string]: (role ?? (flip ? 'foe' : 'me')) === 'foe' ? '1.25s' : '1.05s',
                // O palco fixa os lados; a arte de perfil ESQUERDO inverte o espelho (`spriteUrlFacesLeft`), senão luta de costas.
                ...(espelha ? { transform: 'scaleX(-1)' } : null),
                ...(scale !== undefined ? petScaleStyle(scale) : null),
              } as CSSProperties}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Uma figura de FX centrada num ponto. `anim` = a classe; `delay`/`dur` em ms. */
function Fx({ src, x, y, size, anim, delay, dur, rot = 0, flipX = false, extra, z = 4, big = false, persp = false }: {
  src: string | undefined; x: number; y: number; size: number; anim: string; delay: number; dur: number;
  rot?: number; flipX?: boolean; extra?: CSSProperties; z?: number; big?: boolean; persp?: boolean;
}) {
  if (!src) return null;
  return (
    <div
      aria-hidden="true"
      data-stage-fx={anim}
      data-stage-fx-big={big ? '1' : undefined}
      className={`${anim}${big ? ' sm-bs-big' : ''}${persp ? ' sm-bs-persp' : ''}`}
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: z, pointerEvents: 'none',
        ['--bs-delay' as string]: `${delay}ms`, ['--bs-dur' as string]: `${dur}ms`,
        ...extra,
      } as CSSProperties}
    >
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        style={{ display: 'block', width: size, height: size, maxWidth: 'none', imageRendering: 'pixelated', transform: `rotate(${rot}deg)${flipX ? ' scaleX(-1)' : ''}` }}
      />
    </div>
  );
}

/** Acima do véu da cena do especial e do diálogo de pausa: quem conjura e a aura ficam POR CIMA do fundo escurecido. */
const Z_CUTSCENE_VEIL = 7;
/** A aura, o círculo e a carga do especial: sobre o véu, mas ATRÁS de quem conjura (o pet não some dentro da própria aura). */
const Z_CUTSCENE_AURA = 8;
const Z_CUTSCENE_ACTOR = 9;
const Z_CUTSCENE_NAME = 10;
/**
 * Os MARCADORES de efeito ficam SEMPRE na frente (dono, 13/11/2026): acima do sprite, do véu e da aura do especial, de
 * quem conjura e do nome do golpe. Só o diálogo de saída fica por cima. O campo (`data-stage-field`) não cria contexto
 * de empilhamento (sem z-index/transform), então este número compete direto com o véu e o nome, que moram fora dele.
 */
export const Z_FX_MARK = 11;
const Z_CONFIRM = 12;

/**
 * A CENA DO ESPECIAL (PR18, pedido do dono, 06/10/2026). Quando um especial entra, por `SPECIAL_INTRO_MS`:
 *  · o fundo ESCURECE (o véu, `data-stage-cutscene`, z abaixo de quem conjura);
 *  · o NOME do ataque aparece GRANDE no centro (`data-stage-special`, fonte display);
 *  · quem conjura e os efeitos da carga (círculo, aura) ficam por cima do véu (z-index maior).
 * Passada a introdução o nome some, o fundo volta e SÓ ENTÃO o golpe sai (os atrasos do `ActionFx`, da investida e do
 * número de dano somam `introMs`). Movimento reduzido tira o movimento (o nome não cresce nem sobe, só aparece e
 * some), nunca a pausa. O véu não captura toque (`pointerEvents: none`): a torcida segue valendo por baixo.
 * A frase para o leitor de tela mora em `SpecialAnnounce` (região viva), não aqui (esta parte é `aria-hidden`).
 */
export function SpecialCutscene({ label, foe, element }: { label: string; foe: boolean; element: string }) {
  // N1 (PR1b): o nome próprio da skill pode ser longo — quebra em até 2 linhas e só então trunca; nunca quebra a cena.
  const nome = <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', overflowWrap: 'anywhere', padding: '4px .16em' }}>{label}</span>;
  const glitch = fxElementId(element) === 'neutro'; // o neutro é a exceção (dono, 22/12/2026): preto e branco com glitch
  const cores = combatEspecialCores(glitch ? 'neutro' : element); // as cores do ÍCONE do elemento do ATAQUE (externas e internas)
  return (
    <>
      <div
        aria-hidden="true"
        data-stage-cutscene
        className="sm-bs-cutdim"
        style={{ position: 'absolute', inset: 0, zIndex: Z_CUTSCENE_VEIL, pointerEvents: 'none', backgroundColor: 'rgba(0,0,0,.72)', ['--bs-dur' as string]: `${SPECIAL_INTRO_MS}ms` } as CSSProperties}
      />
      {/* A faixa (dono, 21 e 22/12/2026): o especial dos dois lados; o do inimigo entra pela direita com contorno vermelho (`sm-bs-slam-foe`). Desenho e movimento em `index.css` (FAIXA ÉPICA); nenhum enfeite é texto. */}
      <div
        aria-hidden="true"
        data-stage-special
        className={foe ? 'sm-bs-slam sm-bs-slam-foe' : 'sm-bs-slam'}
        style={{ position: 'absolute', left: 0, right: 0, top: '34%', zIndex: Z_CUTSCENE_NAME, pointerEvents: 'none', ['--bs-dur' as string]: `${SPECIAL_BANNER_MS}ms`, ...(cores ? { ['--bs-glow' as string]: cores.fora, ['--bs-glow2' as string]: cores.fora2, ['--bs-core' as string]: cores.dentro, ['--bs-core2' as string]: cores.dentro2 } : null) } as CSSProperties}
      >
        <div className="sm-bs-slam-fx sm-bs-rays">{[0, 1, 2, 3, 4].map(i => <i key={i} />)}</div>
        <div className="sm-bs-stage">
          <div className="sm-bs-streak">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <i key={i} />)}</div>
          <div className="sm-bs-slam-text" style={{ fontSize: label.length > 12 || label.split(' ').some(p => p.length > 9) ? 'clamp(28px, 10vw, 44px)' : 'clamp(36px, 12.8vw, 56px)' }}>{nome}</div>
          {glitch && <div className="sm-bs-slam-fx sm-bs-glitch" data-stage-glitch>{[0, 1, 2, 3, 4, 5].map(i => <i key={i} />)}</div>}
        </div>
        <div className="sm-bs-slam-fx sm-bs-burst" />
        <div className="sm-bs-slam-fx sm-bs-sparks">
          {[[-150, -62], [-92, -80], [-20, -70], [70, -86], [140, -58], [-130, 66], [-46, 84], [40, 72], [118, 80], [168, 30]].map(([x, y], i) => <i key={i} style={{ ['--x' as string]: `${x}px`, ['--y' as string]: `${y}px` } as CSSProperties} />)}
        </div>
      </div>
    </>
  );
}

/** A frase do especial para o leitor de tela: região viva, sempre montada (só o texto muda), EN primeiro e PT-BR. */
export function SpecialAnnounce({ label, isPt }: { label: string | null; isPt: boolean }) {
  return (
    <p role="status" aria-live="polite" data-stage-announce className="sm2-sr-only" style={{ margin: 0 }}>
      {label ? (isPt ? `Especial: ${label}` : `Special attack: ${label}`) : ''}
    </p>
  );
}

/**
 * O CÍRCULO DE CAST do especial (PR11): o selo no chão de quem conjura, igual na Arena, Masmorra, Pesadelo e Duelo
 * (`data-stage-cast="special"`). A arte é `combate-v3/fx/fx-cast-circle.png`, carregada sob demanda; sem ela
 * (ou até ela chegar) sai um anel em CSS com os tokens do design system. Com movimento reduzido não gira nem cresce:
 * aparece como flash único (`sm-bs-pop`), e o selo `SPECIAL!` carrega o texto.
 */
function CastCircle({ x, y, size, dur, reduced }: { x: number; y: number; size: number; dur: number; reduced: boolean }) {
  const art = useCombatV3Art(['fx-cast-circle'])['fx-cast-circle'];
  return (
    <div
      aria-hidden="true"
      data-stage-cast="special"
      data-stage-cast-art={art ? 'img' : 'css'}
      data-stage-cast-motion={reduced ? 'flash' : 'ring'}
      className={reduced ? 'sm-bs-pop' : 'sm-bs-circle'}
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: Z_CUTSCENE_AURA, pointerEvents: 'none',
        ['--bs-delay' as string]: '0ms', ['--bs-dur' as string]: `${dur}ms`,
      } as CSSProperties}
    >
      {art ? (
        <img src={art} alt="" width={size} height={size} style={{ display: 'block', width: size, height: size, maxWidth: 'none', imageRendering: 'pixelated' }} />
      ) : (
        <div style={{
          position: 'absolute', left: '6%', right: '6%', top: '20%', bottom: '20%', boxSizing: 'border-box', borderRadius: '50%',
          border: '3px solid var(--sm2-gold-ink)', boxShadow: '0 0 12px var(--sm2-gold-fill), inset 0 0 10px var(--sm2-gold-fill)',
        }} />
      )}
    </div>
  );
}

/**
 * A camada de STATUS de um lutador (PR11): (1) o ESCUDO sobre o corpo (a peça estática `fx-shield`, como sempre foi) e
 * (2) os MARCADORES DE EFEITO nos cantos do sprite. Desde §331 (dono, 13/11/2026) é a ÚNICA leitura do efeito: o selo
 * de 22 px com o contador de turnos ao lado da barra de HP/especial saiu (o efeito aparecia duas vezes). Cada marcador
 * (e o escudo) leva o `aria-label` EN/PT com efeito + turnos (`statusAriaLabel`), para o leitor de tela não perder nada.
 *
 * O desenho dos cantos (§328, dono, 13/11/2026, prints marcados): UM marcador por efeito, o ícone ANIMADO do efeito (a
 * folha em loop DO EFEITO e da variante, `statusLoopId` — desde §336 cada efeito tem a sua, inclusive lento, defesa em
 * baixa, ataque/velocidade em alta e cura —, recortada no conteúdo, `STATUS_LOOP_CROP`; sem folha, a peça estática):
 *  · INIMIGO (em cima): DEBUFF no canto de CIMA à ESQUERDA, o 1º encostado na borda esquerda do sprite e os seguintes à
 *    direita dele; BUFF no canto de BAIXO à DIREITA, o 1º encostado na borda direita e os seguintes à esquerda;
 *  · SEU SOULMON (embaixo), espelhado: DEBUFF em CIMA à DIREITA (1º na borda direita, seguintes à esquerda); BUFF em
 *    BAIXO à ESQUERDA (1º na borda esquerda, seguintes à direita);
 *  · "1º" = o efeito que começou primeiro (`status` já chega nessa ordem, `stageStatusOf`); polaridade por `statusPolarity`;
 *  · até `MAX_STATUS_CHIPS` (3) por canto, sem "+k";
 *  · nunca sai do campo nem entra por baixo de uma caixa de HP/especial (a própria ou a do vizinho) (`fxMarkRowPlacement`);
 *  · SEMPRE na frente (`Z_FX_MARK`), inclusive durante o especial.
 * Movimento reduzido: o marcador fica no 1º quadro da folha, parado — a mesma informação, sem loop.
 */
export type StatusSide = 'me' | 'foe';
export interface FxMarkRowPlace {
  left: number; top: number; width: number; icon: number;
  /** De que borda do sprite a fileira parte: o 1º marcador fica nela e os seguintes vão para dentro. */
  anchor: 'left' | 'right';
  dir: 'row' | 'row-reverse';
  fits: boolean;
}

const overlaps = (a: StageRect, b: StageRect) =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

/** A borda de onde a fileira parte (§328): inimigo — debuff à esquerda, buff à direita; o seu Soulmon, espelhado. */
export const fxMarkAnchor = (side: StatusSide, zone: StatusPolarity): 'left' | 'right' =>
  (side === 'foe') === (zone === 'debuff') ? 'left' : 'right';

type FxMarkOpts = { icon?: number; avoid?: readonly StageRect[]; fieldW?: number; fieldH?: number };

/**
 * Onde fica a fileira de `n` marcadores de uma zona (pura; testada em `BattleStage.lado.test.tsx` em todas as contagens).
 * `icon` = o lado do marcador (sem ele, `fxMarkIconSize`); `avoid` = as caixas de HP/especial desenhadas;
 * `fieldW`/`fieldH` = o campo (0 = ainda não medido: sem trava de borda).
 * `fits` = a fileira coube dentro da altura do sprite e do campo sem cruzar nenhuma caixa (falso = a geometria não
 * deixou; a fileira fica na frente da caixa, nunca atrás dela).
 */
export function fxMarkRowPlacement(spot: Spot, side: StatusSide, zone: StatusPolarity, n: number, opts: FxMarkOpts = {}): FxMarkRowPlace {
  const { avoid = [], fieldW = 0, fieldH = 0 } = opts;
  const icon = opts.icon ?? fxMarkIconSize(spot, side, opts);
  const width = Math.max(0, n * icon + (n - 1) * STAGE_FX_MARK_GAP);
  const anchor = fxMarkAnchor(side, zone);
  const boxL = spot.x - spot.size / 2;
  const boxR = spot.x + spot.size / 2;
  const boxTop = spot.y - spot.size * SPRITE_TOP;
  // o 1º marcador encosta na borda do sprite e a fileira cresce para dentro; a borda do campo empurra de volta
  let left = anchor === 'left' ? boxL : boxR - width;
  if (fieldW > 0) left = Math.min(left, fieldW - width - STAGE_FX_MARK_EDGE);
  left = Math.round(Math.max(STAGE_FX_MARK_EDGE, left));
  let top = zone === 'debuff' ? boxTop + STAGE_FX_MARK_EDGE : spot.y - spot.size * 0.06 - icon;
  // o seu Soulmon pisa ABAIXO do campo (ME_BELOW_FIELD): os buffs dele sobem até caber no campo, sem descer sobre o HUD do pé
  if (fieldH > 0) top = Math.min(top, fieldH - icon - STAGE_FX_MARK_EDGE);
  // desvia das caixas de HP/especial: o debuff DESCE para baixo da caixa que cruza; o buff SOBE para cima dela
  const pad = STAGE_FX_MARK_EDGE;
  for (let k = 0; k < avoid.length + 1; k++) {
    const r = { left, top, width, height: icon };
    const hit = avoid.find((b) => overlaps(r, { left: b.left - pad, top: b.top - pad, width: b.width + 2 * pad, height: b.height + 2 * pad }));
    if (!hit) break;
    top = zone === 'debuff' ? hit.top + hit.height + pad : hit.top - icon - pad;
  }
  top = Math.round(top);
  const rect = { left, top, width, height: icon };
  const fits = !avoid.some((b) => overlaps(rect, b)) && top >= Math.floor(boxTop) && top + icon <= Math.ceil(spot.y)
    && (fieldW <= 0 || left + width <= fieldW - STAGE_FX_MARK_EDGE);
  return { left, top, width, icon, anchor, dir: anchor === 'left' ? 'row' : 'row-reverse', fits };
}

/**
 * O lado do marcador de um lutador (§328): o alvo do campo (`stageFxMarkSize`), encolhido de 1 em 1 px até os
 * `MAX_STATUS_CHIPS` marcadores caberem nos DOIS cantos (sem sair do campo nem entrar sob caixa de HP/especial). O
 * mesmo tamanho nos dois cantos, com 1 marcador ou com 3: o canto não muda de escala quando um efeito entra.
 */
export function fxMarkIconSize(spot: Spot, side: StatusSide, opts: Omit<FxMarkOpts, 'icon'> = {}): number {
  const fieldW = opts.fieldW ?? 0;
  let icon = stageFxMarkSize(fieldW > 0 ? fieldW : 360);
  for (; icon > STAGE_FX_MARK_MIN; icon--) {
    const ok = (['debuff', 'buff'] as const).every((z) => fxMarkRowPlacement(spot, side, z, MAX_STATUS_CHIPS, { ...opts, icon }).fits);
    if (ok) break;
  }
  return icon;
}

/**
 * Um marcador ANIMADO (§328): a folha 3×2 em loop, recortada na caixa que tem conteúdo (`STATUS_LOOP_CROP`) e escalada
 * para o lado `icon` (`statusLoopCropSide`: arte alta e fina usa o miolo) — a moldura `icon × icon` corta o resto; dentro dela, o quadro inteiro corre os 6 passos
 * (`.sm-bs-sheet`). Sem recorte medido, o quadro inteiro (como antes).
 */
function LoopMark({ sheet, src, icon, reduced, loopKind, a11y }: {
  sheet: string; src: string; icon: number; reduced: boolean; loopKind: string;
  a11y: Record<string, string | number | undefined>;
}) {
  const F = STATUS_LOOP_FRAME_PX;
  const crop = STATUS_LOOP_CROP[sheet] ?? { x: 0, y: 0, w: F, h: F };
  const k = icon / statusLoopCropSide(crop);
  const frame = F * k;
  const left = icon / 2 - (crop.x + crop.w / 2) * k;
  const top = icon / 2 - (crop.y + crop.h / 2) * k;
  return (
    <div
      role="img"
      {...a11y}
      data-stage-fx-loop={reduced ? undefined : loopKind}
      data-stage-fx-sheet={sheet}
      data-stage-fx-crop={`${crop.x},${crop.y},${crop.w},${crop.h}`}
      style={{ position: 'relative', flex: 'none', width: icon, height: icon, overflow: 'hidden', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.75))' }}
    >
      <div
        aria-hidden="true"
        className={reduced ? undefined : 'sm-bs-sheet'}
        style={{
          position: 'absolute', left, top, width: frame, height: frame,
          backgroundImage: `url("${src}")`, backgroundSize: '300% 200%', backgroundPosition: '0 0', backgroundRepeat: 'no-repeat', imageRendering: 'pixelated',
        }}
      />
    </div>
  );
}

function StatusLayer({ status, spot, side, avoid, fieldW, fieldH, isPt, reduced }: {
  status: StageStatus[]; spot: Spot; side: StatusSide; avoid: readonly StageRect[]; fieldW: number; fieldH: number; isPt: boolean; reduced: boolean;
}) {
  const shield = status.find((st) => st.kind === 'escudo');
  // um marcador por efeito que tem arte de cena (a folha em loop ou a peça estática) — menos o escudo, que segue sobre o corpo
  const markArt = (st: StageStatus) => statusLoopId(st.kind, st.variant) ?? STATUS_FX[st.kind].still;
  const zones = (['debuff', 'buff'] as const).map((zone) => ({
    zone,
    marks: status.filter((st) => st.kind !== 'escudo' && markArt(st) && statusPolarity(st.kind) === zone).slice(0, MAX_STATUS_CHIPS),
  }));
  const ids = [
    ...zones.flatMap((z) => z.marks.map(markArt)),
    shield ? STATUS_FX.escudo.still : null,
  ];
  const art = useCombatV3Art(ids);
  const c = bodyCenter(spot);
  const shieldSrc = shield ? art[STATUS_FX.escudo.still ?? ''] : undefined;
  const shieldSize = Math.round(spot.size * 1.05);
  const geo = { avoid, fieldW, fieldH };
  const icon = fxMarkIconSize(spot, side, geo);
  return (
    <>
      {shield && shieldSrc && (
        <img
          src={shieldSrc}
          alt={statusAriaLabel('escudo', shield.turns, isPt, shield.variant)}
          data-stage-fx-still="escudo"
          data-stage-fx-turns={shield.turns}
          width={shieldSize}
          height={shieldSize}
          style={{
            position: 'absolute', left: c.x - shieldSize / 2, top: c.y - shieldSize / 2, width: shieldSize, height: shieldSize, maxWidth: 'none',
            zIndex: 4, pointerEvents: 'none', imageRendering: 'pixelated', opacity: 0.6,
          }}
        />
      )}
      {zones.map(({ zone, marks }) => {
        // só entra na fileira o marcador cuja arte já chegou (carga sob demanda)
        const ready = marks.filter((st) => art[markArt(st) ?? '']);
        if (!ready.length) return null;
        const p = fxMarkRowPlacement(spot, side, zone, ready.length, { ...geo, icon });
        return (
          <div
            key={zone}
            data-stage-fx-row
            data-stage-fx-zone={zone}
            data-stage-fx-side={side}
            data-stage-fx-anchor={p.anchor}
            data-stage-fx-order={p.dir === 'row' ? 'ltr' : 'rtl'}
            data-stage-fx-fits={p.fits ? '1' : '0'}
            style={{
              position: 'absolute', left: p.left, top: p.top, width: p.width, height: icon,
              display: 'flex', flexDirection: p.dir, alignItems: 'center', gap: STAGE_FX_MARK_GAP, zIndex: Z_FX_MARK, pointerEvents: 'none',
            }}
          >
            {ready.map((st, i) => {
              const sheet = statusLoopId(st.kind, st.variant);
              const src = art[markArt(st) ?? ''] as string;
              // o marcador é a ÚNICA leitura do efeito (o selo com contador saiu, §331): o leitor de tela ouve efeito + turnos
              const a11y = { 'aria-label': statusAriaLabel(st.kind, st.turns, isPt, st.variant), 'data-stage-fx-mark': st.kind, 'data-stage-fx-variant': st.variant, 'data-stage-fx-turns': st.turns };
              const key = `${st.kind}-${st.variant ?? ''}-${i}`;
              return sheet ? (
                <LoopMark key={key} sheet={sheet} src={src} icon={icon} reduced={reduced} loopKind={st.kind} a11y={a11y} />
              ) : (
                <img key={key} src={src} alt={a11y['aria-label']} data-stage-fx-mark={st.kind} data-stage-fx-variant={st.variant} data-stage-fx-turns={st.turns} width={icon} height={icon} style={{ flex: 'none', width: icon, height: icon, display: 'block', maxWidth: 'none', imageRendering: 'pixelated', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.75))' }} />
              );
            })}
          </div>
        );
      })}
    </>
  );
}

function ActionFx({ action, layout, reduced }: { action: StageAction; layout: StageLayout; reduced: boolean }) {
  const meSpot = layout.me;
  const foeSpot = layout.foes[Math.min(action.foe, layout.foes.length - 1)] ?? layout.foes[0];
  const from = bodyCenter(action.actor === 'me' ? meSpot : foeSpot);
  const toSpot = action.actor === 'me' ? foeSpot : meSpot;
  const to = bodyCenter(toSpot);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const impact = action.impactMs ?? impactMs(action.kind, reduced);
  const total = action.totalMs ?? totalMs(action.kind, reduced);
  const el = action.element;
  const blocked = !!action.shield;
  // O escudo do bloqueio é o `defended` da folha de FX do elemento do defensor (pedido do dono, 13/11/2026);
  // só sem essa arte cai no `combate/escudo-*` (reserva).
  const defendedArt = blocked ? fxFrame(action.shield, 'defended') : undefined;
  const landing = blocked
    ? defendedArt ?? combatShield(action.shield)
    : fxFrame(el, 'impact');
  const big = action.kind === 'special';
  /** PR18: a cena do especial vem ANTES — o golpe (e tudo que viaja até o alvo) só sai depois dela. */
  const intro = introMs(action.kind);
  const form = strikeFormOf(action);
  const landSize = Math.round(toSpot.size * (blocked ? 0.9 : big ? 1.1 : 0.8));
  // Espelho de TODO FX: sai de (para onde a arte olha) × (para onde o golpe vai) — `utils/fxFacing.ts`, dono único. Nunca "inimigo = espelha".
  // §200: a direção vem da GEOMETRIA (o inimigo da esquerda no triângulo ataca para a DIREITA); sem deslocamento, a do lado
  const travel = Math.abs(dx) < 1 ? travelOf(action.actor) : dx > 0 ? 'right' : 'left';
  const slashFlip = fxMirror(el, 'slash', travel);
  const orb = orbPose(el, travel, ang);
  const fxScale = Math.max(1, meSpot.size / 190);
  const cutRanged = form === 'ranged' && (action.cut ?? action.impacto === 'corte'); // dono 08/11: por elemento — o `impacto` (peso de corte do elemento) decide; `cut` explícito vence

  const layers: ReactNode[] = [];
  // PR11: o círculo de cast do ESPECIAL vale nas duas modalidades (movimento reduzido: flash único); o básico não tem.
  if (big) {
    layers.push(
      <CastCircle key="castcircle" x={from.x} y={from.y + (action.actor === 'me' ? 18 : 10) + Math.round(meSpot.size * 0.12)} size={Math.round(150 * fxScale)} dur={Math.max(700, intro + (action.impactMs ?? impactMs('special', reduced)) + 200)} reduced={reduced} />,
    );
  }
  if (action.selfOnly) {
    // §198: benefício próprio — o círculo de cast e a aura no conjurador, e nada viaja até o inimigo
    if (!reduced) layers.push(
      <Fx key="aura" src={fxFrame(el, 'aura')} x={from.x} y={from.y} size={Math.round((action.actor === 'me' ? meSpot : foeSpot).size * 1.3)} anim="sm-bs-pop" delay={0} dur={intro + Math.max(1000, action.castMs ?? 0)} z={Z_CUTSCENE_AURA} />,
    );
    return <>{layers}</>;
  }
  if (!reduced) {
    // O círculo de cast (e a aura) é SÓ do especial carregado — o golpe básico não carrega nada.
    if (big) {
      const cast = action.castMs ?? 900;
      layers.push(
        <Fx key="cast" src={fxFrame(el, 'cast')} x={from.x} y={from.y + (action.actor === 'me' ? 18 : 10)} size={Math.round(124 * fxScale)} anim="sm-bs-cast" delay={0} dur={intro + cast} z={Z_CUTSCENE_AURA} />,
        <Fx key="aura" src={fxFrame(el, 'aura')} x={from.x} y={from.y} size={Math.round((action.actor === 'me' ? meSpot : foeSpot).size * 1.3)} anim="sm-bs-pop" delay={0} dur={intro + Math.max(1000, action.castMs ?? 0)} z={Z_CUTSCENE_AURA} />,
      );
    }
    if (form === 'ranged') {
      const baseFly = action.castMs ?? (big ? 320 : 180);
      const flyDelay = intro + baseFly;
      // Perspectiva (câmera baixa): o jogador está mais perto. `projetilEscala.ts` é o dono dos extremos.
      const dir = action.actor === 'me' ? 'toFoe' : 'toMe';
      const sc = projectileScaleRange(cutRanged ? 'cut' : 'orb', dir);
      const persp = { ['--s0' as string]: String(sc.from), ['--s1' as string]: String(sc.to) };
      const vec = { ['--dx' as string]: `${Math.round(dx)}px`, ['--dy' as string]: `${Math.round(dy)}px` };
      layers.push(cutRanged ? (
        <Fx
          key="slashfly" src={fxFrame(el, 'slash')} x={from.x} y={from.y} size={Math.round(toSpot.size * (big ? SLASH_SCALE_SPECIAL : SLASH_SCALE))}
          anim="sm-bs-fly" persp delay={flyDelay} dur={Math.max(200, impact - baseFly)} flipX={slashFlip}
          extra={{ ...vec, ...persp } as CSSProperties}
        />
      ) : (
        <Fx
          key="orb" src={fxFrame(el, 'orb')} x={from.x} y={from.y} size={Math.round((big ? ORB_PX_SPECIAL : ORB_PX) * fxScale)}
          anim="sm-bs-fly" big={big} persp={!big} delay={flyDelay} dur={Math.max(200, impact - baseFly)} rot={orb.rot} flipX={orb.flip}
          extra={{ ...vec, ...persp } as CSSProperties}
        />
      ));
    } else if (action.impacto !== 'concussao') {
      layers.push(
        <Fx key="slash" src={fxFrame(el, 'slash')} x={to.x} y={to.y} size={Math.round(toSpot.size * (big ? SLASH_SCALE_SPECIAL : SLASH_SCALE))} anim="sm-bs-pop" big={big} delay={intro + Math.max(0, impact - 240)} dur={big ? 520 : 400} flipX={slashFlip} />,
      );
    }
  }
  // A5 (rodada 7): o golpe FÍSICO (investida) é só o CORTE — sem o splash/"crash" do impacto. O splash é do dano à
  // distância/mágico (projétil, especial à distância). O escudo (bloqueio) e o movimento reduzido (sem corte, só o flash) mantêm o frame.
  // Concussão (05/11/2026): a investida é a mesma, mas o acabamento é o splash do impacto no lugar do corte (`utils/combate/golpeImpacto.ts`).
  if (!action.miss && (reduced || blocked || (form !== 'melee' && !cutRanged) || action.impacto === 'concussao')) layers.push(
    <Fx key="land" src={landing} x={to.x} y={to.y} size={landSize} anim="sm-bs-pop" delay={intro + Math.max(0, impact - 60)} dur={reduced ? total - impact : Math.min(700, total - impact + 60)} flipX={blocked && !!defendedArt && fxMirror(action.shield, 'defended', travel)} />,
  );
  return <>{layers}</>;
}

export interface BattleStageProps {
  /** `background` shorthand do cenário (ex.: `ARENA_SCENE.bg`). */
  scene?: string;
  /**
   * Elemento que escolhe o CENÁRIO (`combate/bg-*`, um por elemento base). Quando tem arte, vence `scene`.
   * Regra (04/10/2026): Arena e Duelo passam o elemento do INIMIGO (luta-se no terreno dele); o Pesadelo e a
   * Masmorra não passam (cena fixa / cenário por andar).
   */
  sceneElement?: string | null;
  /**
   * Arena por tema (27/10/2026): o DOMÍNIO do elemento do jogador (`utils/arenaTema.ts`) e qual dos 3 cenários dele. Quando tem arte,
   * vence `sceneElement` (a Arena deixou de pintar o terreno do inimigo: inimigo e cenário são do tema do jogador).
   */
  sceneDomain?: string | null;
  sceneVariant?: number;
  me: StageFighter;
  foes: StageFighter[];
  /** Índice do inimigo mirado (mostra o HP numérico dele). */
  target?: number;
  /**
   * ALVO POR TOQUE (03/11/2026, dono): com 2+ inimigos, cada inimigo vivo vira um botão ("Mirar em <nome>") e o toque
   * escolhe o alvo a partir do PRÓXIMO golpe do pet. `picked` = a escolha atual (`null` = regra automática): ganha o marcador.
   */
  onPickFoe?: (foe: number) => void;
  picked?: number | null;
  /** A ação em curso (investida/projétil/escudo). `null` = parado. */
  action?: StageAction | null;
  /** Título curto no canto superior esquerdo ("Arena · 2/5", "Duelo"). */
  title: string;
  closeLabel: string;
  /** Glifo do botão do canto: `close` (X, padrão) ou `map` (o ícone ilustrado do mapa, sem círculo — Masmorra, 14/10/2026). */
  closeIcon?: 'close' | 'map';
  onClose: () => void;
  /** Sem o botão redondo do canto: a tela que envolve desenha a própria saída (simulação). */
  hideClose?: boolean;
  /** Sair perde progresso? Então o X pede confirmação antes. */
  exitConfirm?: { title: string; stay: string; leave: string; /** Uma terceira saída (Masmorra: "Retirar da masmorra"), em largura cheia abaixo das duas. */ alt?: { label: string; onClick: () => void } };
  /** O voltar do sistema fica na luta: abre/fecha a confirmação de saída (sem `exitConfirm`, é engolido). */
  holdSystemBack?: boolean;
  /** A cena pausa a luta enquanto a confirmação está aberta. */
  onPauseChange?: (paused: boolean) => void;
  /** A barra de CHEER (no pé da cena, ao lado do mascote). */
  hud?: ReactNode;
  /** O número do dano que chega (um ou vários: o especial em área acerta mais de um). */
  hit?: StageHit | StageHit[] | null;
  /** Um selo ao lado do título (ex.: a carga do especial) — sem texto na tela. */
  badge?: ReactNode;
  /** AVANÇO RÁPIDO (Masmorra, REGISTRO §36): o golpe vira flash no alvo (sem investida/projétil) para a arte acompanhar o relógio acelerado; esquiva e status continuam animados. */
  fast?: boolean;
  /** Uma etiqueta de ESTADO (não explicativa) no pé da cena, ex.: "Conferindo…". */
  status?: string;
  /** PvE: o pet está carregando o especial (a aura fica ligada). */
  charging?: boolean;
  /** PvE: o ANEL que encolhe sobre o alvo (a mecânica do especial do pet). */
  ring?: { key: number; spec: RingSpec; foe: number } | null;
  onRingGrade?: (grade: RingGrade, tapMs: number | null) => void;
  /** PvE: a janela da ESQUIVA do especial do inimigo (setas de cada lado do pet). */
  dodge?: { key: number } | null;
  onDodge?: (dir: -1 | 1) => void;
  /** PvE: o pet desliza (a esquiva aconteceu). */
  petDodge?: { id: number; dir: -1 | 1 } | null;
  /** Nomes acessíveis das mecânicas (sem texto na tela). */
  mechLabels?: { strike: string; dodgeLeft: string; dodgeRight: string };
  /** O texto do selo do especial (`specialLabel(isPt)` de `utils/combatFx.ts`); sem ele, o EN. */
  specialLabel?: string;
  /** PR9: o selo do especial de um INIMIGO (nome por regra do elemento dele). Sem ele, cai em `specialLabel`. */
  foeSpecialLabel?: (foe: { name: string; element?: string }, index?: number) => string;
  /** Língua dos selos de status (aria-label e legenda): `true` = PT-BR, padrão EN. */
  isPt?: boolean;
  /**
   * Feira do Chefe: liga o modo `boss` do layout (um chefe enorme no alto, centrado). Só o AGREGADO do clã
   * (`poolPct` 0..100); nenhuma contribuição individual passa por aqui.
   */
  boss?: { poolPct: number; name: string; levelLabel: string };
  /**
   * COMPANHEIRO INVOCADO (PR 2): quem tem companheiro em cena e quantos turnos de ataque faltam (o contador REAL do núcleo, `FighterFx.comp`).
   * Ausente/vazio = nada muda. Sem sprite para a criatura = não desenha nada. Aditivo: os outros chamadores não passam.
   */
  summon?: readonly StageSummon[];
  children?: ReactNode;
}

/** A barra grande do pool do clã (modo `boss`): nome + nível e a barra; sem ícone, sem dado por membro. */
function BossPoolBar({ boss, layout }: { boss: NonNullable<BattleStageProps['boss']>; layout: StageLayout }) {
  const b = layout.boss;
  if (!b) return null;
  const pct = Math.round(Math.min(100, Math.max(0, boss.poolPct)));
  return (
    <div
      data-stage-boss-bar
      data-stage-boss-pct={pct}
      style={{
        position: 'absolute', left: '50%', top: b.barTop, width: b.barW, height: b.barH, transform: 'translateX(-50%)', boxSizing: 'border-box',
        padding: '5px 10px 7px', borderRadius: 'var(--sm2-radius-md)', backgroundColor: SCRIM, border: '1px solid var(--sm2-line)',
        display: 'flex', flexDirection: 'column', gap: 4, zIndex: 3, pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-sm)', fontWeight: 600, color: 'var(--sm2-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
          {boss.name}
        </span>
        <span style={{ fontSize: 'var(--sm2-text-xs)', color: 'var(--sm2-muted)', flex: 'none' }}>{boss.levelLabel}</span>
      </div>
      <PixelMeter ratio={pct / 100} tone="gold" height={14} label={boss.name} style={{ transition: 'width 300ms' }} />
    </div>
  );
}

/** O texto do selo: o nome do pet quando ele conjura; o do inimigo (por regra do elemento) quando é ele. */
function bannerLabel(
  action: StageAction, foes: ReadonlyArray<{ name: string; element?: string }>,
  specialLabel: string | undefined, foeLabel: BattleStageProps['foeSpecialLabel'], isPt: boolean,
): string {
  if (action.actor === 'foe' && foeLabel) {
    const f = foes[Math.min(action.foe, foes.length - 1)];
    if (f) return foeLabel(f, Math.max(0, Math.min(action.foe, foes.length - 1)));
  }
  // sem rótulo da tela: o especial do JOGADOR leva o nome da skill dele; o de um inimigo, o selo genérico
  return specialLabel ?? (action.actor === 'foe' ? SPECIAL_LABEL[isPt ? 'pt' : 'en'] : nomeDoMeuEspecial(isPt));
}

/** A cena inteira. Envolva-a numa `TorcidaLayer style={BATTLE_LAYER_STYLE} mascot`. */
export function BattleStage({
  scene, sceneElement, sceneDomain, sceneVariant = 0, me, foes, target = 0, onPickFoe, picked = null, action, hit, badge, title, closeLabel, hideClose = false, closeIcon = 'close', onClose, exitConfirm, holdSystemBack = false, onPauseChange, hud, status,
  charging = false, fast = false, ring, onRingGrade, dodge, onDodge, petDodge, mechLabels, specialLabel, foeSpecialLabel, isPt = false, boss, summon, children,
}: BattleStageProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const { w, h } = useBox(fieldRef);
  const layout = stageLayout(w, h, foes.length, !!boss);
  const reducedRef = useRef(prefersReducedMotion());
  /** Só a preferência do sistema: esquiva e efeitos de status continuam animando no avanço rápido. */
  const still = reducedRef.current;
  /** O ESPECIAL não acelera (dono, 22/12/2026): no avanço rápido ele mantém projétil, investida, tremor e clarão. */
  const reduced = still || (fast && action?.kind !== 'special');
  const missMs = fast ? 300 : 460;
  const [miraFlash, flashMira] = useMiraFlash();
  const [confirmingRaw, setConfirming] = useState(false);
  // Sem `exitConfirm` (a luta acabou com a confirmação aberta) o diálogo some: a pausa tem que sumir junto.
  const confirming = confirmingRaw && !!exitConfirm;

  // Os 7 efeitos de combate são um chunk à parte (orçamento de bytes): puxa já na montagem, antes do 1º golpe.
  useEffect(() => { void prepararSfxCombate(); void prepararSonsInterface(['playSpecial', 'playVictory', 'playDefeat']); void document.fonts?.load?.("italic 900 32px Kanit"); }, []); // a fonte da faixa já pronta no 1º especial
  useEffect(() => { if (!exitConfirm) setConfirming(false); }, [exitConfirm]);
  useEffect(() => { onPauseChange?.(confirming); }, [confirming, onPauseChange]);
  useBackLayer(holdSystemBack, () => { if (exitConfirm) setConfirming(c => !c); });

  const tryClose = () => {
    if (exitConfirm) setConfirming(true);
    else onClose();
  };

  const actor = action?.actor;
  const foeSpotOf = (i: number) => layout.foes[Math.min(i, layout.foes.length - 1)] ?? layout.foes[0];
  const meLunge = petDodge && !still
    ? { key: 100000 + petDodge.id, dx: petDodge.dir * Math.round(layout.me.size * 0.45), dy: 0, dur: 800, delay: 0 }
    : action && actor === 'me' && !action.selfOnly && strikeFormOf(action) === 'melee' && !reduced
      ? (() => {
          const t = foeSpotOf(action.foe);
          const a = bodyCenter(layout.me); const b = bodyCenter(t);
          return { key: action.id, dx: Math.round((b.x - a.x) * 0.78), dy: Math.round((b.y - a.y) * 0.78), dur: totalMs('melee', false), delay: lungeDelay(action) };
        })()
      : null;
  const foeLunge = (i: number) => action && actor === 'foe' && action.foe === i && !action.selfOnly && strikeFormOf(action) === 'melee' && !reduced
    ? (() => {
        const a = bodyCenter(layout.foes[i] ?? layout.foes[0]); const b = bodyCenter(layout.me);
        return { key: action.id, dx: Math.round((b.x - a.x) * 0.78), dy: Math.round((b.y - a.y) * 0.78), dur: totalMs('melee', false), delay: lungeDelay(action) };
      })()
    : null;
  const hitOn = (side: 'me' | number) => {
    if (!action || action.shield || action.miss || action.selfOnly) return { key: 0, delay: 0 };
    const isTarget = side === 'me' ? action.actor === 'foe' : action.actor === 'me' && action.foe === side;
    return isTarget && !reduced ? { key: action.id, delay: introMs(action.kind) + (action.impactMs ?? impactMs(action.kind, false)) } : { key: 0, delay: 0 };
  };

  const hits = hit ? (Array.isArray(hit) ? hit : [hit]) : [];
  const missOn = (side: 'me' | number) => (still ? 0 : hits.find((h) => h.miss && (side === 'me' ? h.side === 'me' : h.side === 'foe' && h.foe === side))?.id ?? 0);
  /** Os sons do combate (PR18; D-86..D-90). O golpe básico soa no IMPACTO — corte (físico) ou mágico (à distância) — e, se
      foi BLOQUEADO, o que soa é a DEFESA. O especial é ANUNCIADO na entrada da faixa (`playSpecial`); no impacto, o baque
      ou a defesa. A carga toca só enquanto o jogador mira o anel (`charging`).
      Só toca a partir de uma luta que o jogador abriu (D11); o gate de mudo e a R-EX moram em `sounds.ts`/`audioBus.ts`. */
  const actionRef = useRef(action);
  actionRef.current = action;
  const actionId = action?.id;
  const mecanicaRef = useRef(false);
  mecanicaRef.current = !!ring; // a esquiva acaba no instante do impacto: não segura o tremor do especial do inimigo
  /** Conta os impactos de especial já desenhados; a paridade alterna a classe para a animação recomeçar. */
  const [impacto, setImpacto] = useState(0);
  const tremor = impacto > 0 ? (impacto % 2 ? 'a' : 'b') : null;
  useEffect(() => {
    if (!charging) return;
    playCharge();
  }, [charging]);
  useEffect(() => {
    const a = actionRef.current;
    if (!a) return undefined;
    const special = a.kind === 'special';
    const bloqueado = !!a.shield;
    const impacto = (a.impactMs ?? impactMs(a.kind, reduced)) + introMs(a.kind);
    const ids: number[] = [];
    const agendar = (fn: () => void, ms: number) => { ids.push(window.setTimeout(fn, Math.max(0, ms))); };
    if (special) {
      agendar(() => playSpecial(), 0); // o ANÚNCIO, junto com a entrada da faixa (dono, 22/12/2026)
      if (bloqueado) agendar(() => playDefend(), impacto);
      // O IMPACTO (dono, 21/12/2026): baque + tremor curto + clarão único no instante em que o especial ACERTA. O tremor e o
      // clarão só existem sem movimento reduzido e fora da mecânica do anel (o alvo dela não sai do lugar).
      else if (especialAcertou(a)) agendar(() => {
        playImpactoEspecial();
        if (!reduced && !mecanicaRef.current) setImpacto(n => n + 1);
      }, impacto);
    } else if (bloqueado) {
      agendar(() => playDefend(), impacto);
    } else if (!a.miss) {
      // O som do golpe básico acompanha o TIPO do ataque (físico = corte, à distância = mágico).
      agendar(() => { if (strikeFormOf(a) === 'ranged') playAttackRanged(); else playAttack(); }, impacto);
    }
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [actionId, reduced]);
  const cutActor = action?.kind === 'special' ? action.actor : null;
  const meBody = bodyCenter(layout.me);
  /** As caixas de HP/especial desenhadas agora (as dos inimigos de pé e a do pet): os marcadores de efeito desviam de todas. */
  // Só no 1v1: com 2+ inimigos, alargar empilharia as caixas vizinhas.
  const nameW = (f: StageFighter) => (foes.length === 1 ? plateTextWidth(f.name, `${Math.max(0, Math.round(f.maxHp))}/${f.maxHp}`) : 0);
  const barsRects: StageRect[] = [
    ...(boss ? [] : foes.flatMap((f, i) => (layout.foes[i] && !f.down ? [stageBarsRect(layout.foes[i], 'gold', !!elementIcon(f.element), layout.barsH, w, nameW(f))] : []))),
    stageBarsRect(layout.me, 'cyan', !!elementIcon(me.element), layout.barsH, w, nameW(me)),
  ];
  const domainScene = combatDomainSceneBg(sceneDomain, sceneVariant);
  const elementScene = domainScene ?? combatSceneBg(sceneElement);

  return (
    <div
      data-battle-stage
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        background: elementScene ? 'var(--sm2-viewport-bg)' : scene ?? 'var(--sm2-viewport-bg)',
        color: 'var(--sm2-ink)', fontFamily: 'var(--sm2-font-text)',
      }}
    >
      {/* O cenário do elemento: arte PINTADA 360×640, ampliada COM suavização (dono, 18/10/2026); só os sprites seguem pixelados. */}
      {elementScene && (
        <div aria-hidden="true" className={tremor ? `sm-bs-shake-bg-${tremor}` : undefined} data-stage-scene={domainScene ? `dominio:${sceneDomain}` : sceneElement ?? ''} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: elementScene, imageRendering: 'auto' }} />
      )}
      {/* O véu: escurece o topo e o pé para o HUD e as barras lerem sobre a arte. */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to bottom, rgba(0,0,0,.5), rgba(0,0,0,0) 20%, rgba(0,0,0,0) 76%, rgba(0,0,0,.45))' }} />

      {/* O HUD do topo: voltar em círculo à ESQUERDA, título à DIREITA (L2, rodada 6). */}
      <div
        data-stage-hud
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 4,
          padding: 'calc(env(safe-area-inset-top, 0px) + 4px) 12px 0', boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 44 }}>
          {!hideClose && <BackCircleButton
            onClick={tryClose}
            label={closeLabel}
            icon={closeIcon === 'map' ? 'map' : 'arrow_back'}
            overScene
            data-stage-close=""
          />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, marginLeft: 'auto', justifyContent: 'flex-end', textAlign: 'right' }}>
            <p style={{ ...sm2Text, margin: 0, fontWeight: 500, color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 2px rgba(0,0,0,.8)' }}>{title}</p>
            {badge}
          </div>
        </div>
      </div>

      {/* O campo: tudo que luta mora aqui, em px medidos. Usa quase a viewport inteira. */}
      <div
        ref={fieldRef}
        data-stage-field
        className={tremor ? `sm-bs-shake-${tremor}` : undefined}
        style={{
          position: 'absolute', left: 0, right: 0,
          top: 'calc(env(safe-area-inset-top, 0px) + 48px)',
          bottom: 'calc(var(--sm-corner-h, 68px) + env(safe-area-inset-bottom, 0px) + 54px)',
        }}
      >
        {foes.map((f, i) => {
          const s = layout.foes[i];
          if (!s) return null;
          return <Platform key={`pl${f.key}`} spot={s} half={layout.platHalf(s)}  />;
        })}
        <Platform spot={layout.me} half={layout.platHalf(layout.me)}  />

        {foes.map((f, i) => {
          const s = layout.foes[i];
          if (!s) return null;
          const ht = hitOn(i);
          return (
            <Fighter key={`f${f.key}`} f={f} spot={s} flip={!foeFacesRight(layout, i)} role="foe" zIndex={cutActor === 'foe' && action?.foe === i ? Z_CUTSCENE_ACTOR : 2} lunge={foeLunge(i)} hitKey={ht.key} hitDelay={ht.delay} missKey={missOn(i)} missMs={missMs} charged={(f.energy ?? 0) >= 0.999} />
          );
        })}
        <Fighter f={me} spot={layout.me} flip={false} zIndex={cutActor === 'me' ? Z_CUTSCENE_ACTOR : 3} lunge={meLunge} hitKey={hitOn('me').key} hitDelay={hitOn('me').delay} missKey={missOn('me')} missMs={missMs} charged={charging || (me.energy ?? 0) >= 0.999} />

        {!!summon?.length && <SummonLayer summons={summon} me={layout.me} foes={layout.foes} reduced={reduced} />}

        {/* As barras EM CIMA de cada lutador: HP e, logo abaixo, energia. */}
        {foes.map((f, i) => {
          const s = layout.foes[i];
          if (!s || f.down || boss) return null;
          return <FighterBars key={`p${f.key}`} fighter={f} spot={s} tone="gold" numeric={i === target} barsH={layout.barsH} fieldW={w} isPt={isPt} minWidth={nameW(f)} />;
        })}
        <FighterBars fighter={me} spot={layout.me} tone="cyan" numeric barsH={layout.barsH} fieldW={w} isPt={isPt} minWidth={nameW(me)} />
        {boss && <BossPoolBar boss={boss} layout={layout} />}

        {/* PR11: os efeitos de status de cada lutador (vazio = nenhuma camada); alvo derrubado não carrega nada. */}
        {foes.map((f, i) => {
          const s = layout.foes[i];
          if (!s || f.down || !f.status?.length) return null;
          return <StatusLayer key={`st${f.key}`} status={f.status} spot={s} side="foe" avoid={barsRects} fieldW={w} fieldH={h} isPt={isPt} reduced={still} />;
        })}
        {!me.down && !!me.status?.length && <StatusLayer key="st-me" status={me.status} spot={layout.me} side="me" avoid={barsRects} fieldW={w} fieldH={h} isPt={isPt} reduced={still} />}

        {/* ALVO POR TOQUE: o botão invisível sobre cada inimigo vivo + o marcador do escolhido (anel dourado). */}
        {onPickFoe && foes.length > 1 && !boss && foes.map((f, i) => {
          const s = layout.foes[i];
          if (!s || f.down) return null;
          const c = bodyCenter(s);
          const d = Math.max(44, Math.round(s.size * 0.9));
          const on = picked === i;
          const marca = miraFlash === i; // marcador só por 1 s após o toque
          return (
            <button
              key={`alvo${f.key}`}
              type="button"
              data-stage-target={i}
              data-stage-target-on={on ? '1' : '0'}
              aria-pressed={on}
              aria-label={isPt ? `Mirar em ${f.name}` : `Target ${f.name}`}
              data-stage-target-ring={marca ? '1' : '0'}
              onClick={() => { onPickFoe(i); flashMira(i); }}
              style={{
                position: 'absolute', left: c.x - d / 2, top: c.y - d / 2, width: d, height: d, zIndex: 3,
                padding: 0, margin: 0, background: 'none', cursor: 'pointer', borderRadius: '50%', boxSizing: 'border-box',
                border: marca ? '2px dashed var(--sm2-gold-fill)' : '2px solid transparent',
                boxShadow: marca ? '0 0 10px var(--sm2-gold-fill)' : 'none',
              }}
            />
          );
        })}
        {action && <ActionFx key={action.id} action={action} layout={layout} reduced={reduced} />}
        {charging && !action?.shield && (
          <div key="charge" aria-hidden="true" data-stage-charging className="sm-bs-charge" style={{ position: 'absolute', left: layout.me.x - layout.me.size * 0.7, top: meBody.y - layout.me.size * 0.7, width: layout.me.size * 1.4, height: layout.me.size * 1.4, zIndex: 2, pointerEvents: 'none', borderRadius: '50%', ...(combatGlowPair(me.element)[1] ? { ['--bs-glow2' as string]: combatGlowPair(me.element)[1] } : null) } as CSSProperties} />
        )}

        {ring && onRingGrade && (() => {
          const s = foeSpotOf(ring.foe);
          const c = bodyCenter(s);
          return (
            <SpecialRing
              key={ring.key}
              spec={ring.spec}
              x={c.x} y={c.y} size={s.size}
              onGrade={onRingGrade}
              paused={confirming}
              label={mechLabels?.strike ?? 'Strike'}
            />
          );
        })()}
        {dodge && onDodge && (
          <DodgeButtons
            key={dodge.key}
            x={meBody.x} y={meBody.y} size={layout.me.size}
            onDodge={onDodge}
            labelLeft={mechLabels?.dodgeLeft ?? 'Dodge left'}
            labelRight={mechLabels?.dodgeRight ?? 'Dodge right'}
          />
        )}

        {hits.map(ht => {
          const spot = ht.side === 'me' ? layout.me : foeSpotOf(ht.foe);
          const c = bodyCenter(spot);
          return (
            <span
              key={ht.id}
              aria-hidden="true"
              className={ht.miss ? 'sm-bs-miss-text' : 'sm-duel-dmg'}
              data-stage-dmg
              style={{
                position: 'absolute', left: c.x, top: c.y - spot.size * (ht.miss ? 0.2 : 0.5), transform: 'translateX(-50%)', zIndex: ht.miss ? 6 : 5, pointerEvents: 'none',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, whiteSpace: 'nowrap',
                fontFamily: 'Silkscreen, monospace', color: 'var(--sm2-ink)',
                textShadow: '0 1px 0 rgba(0,0,0,.7), 0 0 4px rgba(0,0,0,.6)',
              }}
            >
              {ht.tag && <span data-stage-tag style={{ fontSize: ht.miss ? 30 : 13, fontWeight: ht.miss ? 700 : undefined, textTransform: ht.miss ? 'uppercase' : undefined, color: ht.miss ? 'var(--sm2-viewport-ink)' : 'var(--sm2-gold-ink)', WebkitTextStroke: ht.miss ? '4px rgba(0,0,0,.85)' : undefined, paintOrder: 'stroke fill' }}>{ht.tag}</span>}
              {ht.value > 0 && <span style={{ fontSize: ht.big ? 26 : 20 }}>−{ht.value}</span>}
            </span>
          );
        })}
      </div>

      {/* O clarão do impacto: um só por especial (nunca mais de 1 a cada ~1,5 s), por cima da cena e sem pegar toque (pointer-events: none). */}
      {impacto > 0 && <div key={impacto} aria-hidden="true" data-stage-impact-flash className="sm-bs-impact-flash" style={{ position: 'absolute', inset: 0, zIndex: Z_CUTSCENE_VEIL, pointerEvents: 'none', backgroundColor: `color-mix(in srgb, ${combatGlowPair(action?.element)[1] ?? '#ebfffa'} 25%, #fff)` }} />}
      {action?.kind === 'special' && <SpecialCutscene key={`sp${action.id}`} foe={action.actor === 'foe'} element={action.element} label={bannerLabel(action, foes, specialLabel, foeSpecialLabel, isPt)} />}
      <SpecialAnnounce isPt={isPt} label={action?.kind === 'special' ? bannerLabel(action, foes, specialLabel, foeSpecialLabel, isPt) : null} />

      {/* O HUD do pé da cena (já sem a barra de CHEER: o ícone da torcida mora no canto, na `TorcidaLayer`, e o que ele já encheu aparece na barra de ENERGIA). */}
      {hud && (
        <div
          data-stage-footer
          style={{
            position: 'absolute', left: 12, right: 74, zIndex: 4,
            bottom: 'calc(var(--sm-corner-h, 68px) + env(safe-area-inset-bottom, 0px) + 10px)',
            padding: '2px 8px', borderRadius: 12, backgroundColor: SCRIM, border: '1px solid var(--sm2-line)', boxSizing: 'border-box',
          }}
        >
          {hud}
        </div>
      )}

      {status && (
        <p
          role="status"
          style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(var(--sm-corner-h, 68px) + env(safe-area-inset-bottom, 0px) + 60px)', margin: 0, textAlign: 'center', fontSize: 12, color: 'var(--sm2-ink)', textShadow: '0 1px 2px rgba(0,0,0,.85)', zIndex: 4, pointerEvents: 'none' }}
        >
          {status}
        </p>
      )}

      {children}

      {confirming && exitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={exitConfirm.title}
          data-stage-confirm
          style={{ position: 'absolute', inset: 0, zIndex: Z_CONFIRM, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,.6)' }}
        >
          <div style={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 12, padding: 16, boxSizing: 'border-box', backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)' }}>
            <p style={{ ...sm2Text, margin: 0, fontWeight: 500, textAlign: 'center' }}>{exitConfirm.title}</p>
            <div className="sm2-acoes">
              <button type="button" autoFocus onClick={() => setConfirming(false)} style={sm2Button('primary')}>
                {exitConfirm.stay}
              </button>
              <button type="button" onClick={onClose} data-stage-confirm-leave style={sm2Button('outline')}>
                {exitConfirm.leave}
              </button>
            </div>
            {exitConfirm.alt && (
              <button type="button" onClick={exitConfirm.alt.onClick} data-stage-confirm-alt style={{ ...sm2Button('outline'), width: '100%' }}>
                {exitConfirm.alt.label}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
