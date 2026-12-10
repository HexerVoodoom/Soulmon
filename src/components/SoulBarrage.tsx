import { useState, useEffect, useRef } from 'react';
import { RankingPanel } from './RankingPanel';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import { getSpriteForStage } from '../utils/sprites';
import { lineIconForStage } from '../utils/lineIcons';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readNumber, writeLocal } from '../utils/safeStorage';
import type { Language } from '../utils/i18n';
import { sm2Button } from './form/FormKit';
import { ResultScreen } from './games/ResultScreen';
import { SCENE_BG } from '../utils/fxPackArt';
import heartFull from '../assets/soulmon/hud/bars/heart-full.png';
import heartEmpty from '../assets/soulmon/hud/bars/heart-empty.png';
import { GameRoot, GameHeader, phaseTitle, phaseLine, gameExitConfirm } from './games/GameKit';
import { BitsAmount } from './ui/BitsAmount';
import { RewardPreview } from './ui/RewardPreview';
import { fxFrame, prefersReducedMotion } from '../utils/combatFx';
import type { GameChallenge } from '../utils/gameChallenge';
import { temaSpriteOf } from '../utils/temaInimigosArt';
import { BARRAGE_ROSTER } from '../utils/temaInimigos';
import {
  FIELD_W, FIELD_H, PLAYER_SPEED, PLAYER_SIZE, SHOT_R, SHOT_DRAW, BARRAGE_ELEMENT, BARRAGE_POINTS_PER_BIT, BIG_SHOT_R, SPECIAL_COST,
  newBarrage, stepBarrage, barrageBits, activateSpecial, specialKindOf, isTap, registerTap, type TapPoint, type BarrageState, type BarrageSpecial,
} from '../utils/soulBarrage';
import { BARRAGE_ART } from '../assets/soulmon/barrage';
import { emitFeat } from '../utils/feats';
import { BossSplash } from './games/BossSplash';
import { barrageSpecialMonster } from '../utils/bossSplash';
import { entrarNaSuperficie } from '../utils/musica';
import { advancedFactorLabel, bitsForLevel } from '../utils/minigameDifficulty';
import { tx } from '../utils/i18n';

/**
 * Soul Barrage (EN) / Chuva de Almas (PT) — bullet hell vertical do Salão de Jogos (BETA3 M9).
 * Toda a regra mora em `utils/soulBarrage.ts`; aqui só há canvas, toque/mouse e copy.
 * Superfície NASCE MUDA (R-NOVA): nenhum som. Bits pelo MESMO funil dos minigames
 * (`onEarnPoints`, teto diário aplicado fora). Score semanal: ranking genérico `soul-barrage-2`
 * (o antigo `soul-barrage` era o modo Comum, removido em 10/12/2026; id e recorde mantidos para não zerar quem jogou o Avançado).
 */
export function SoulBarrage({ evolutionStage, demoCharacterId, petElement, playerLevel = 1, onReplayRound, specialFamily, language, onEarnPoints, rankSaveId, onExit, challenge }: {
  /** Modo desafio (Calabouço): vence sobrevivendo `goal` segundos; sem Bits/recorde/ranking. */
  challenge?: GameChallenge;
  evolutionStage: string;
  demoCharacterId?: string;
  /** Elemento dominante do Soulmon: escolhe o sprite `fx-<el>-orb` do tiro. */
  petElement?: string;
  playerLevel?: number;
  /** Sessão de diversão: jogar de novo conta uma rodada. `false` = sem energia. */
  onReplayRound?: () => boolean;
  /** Família do especial do Soulmon (`StageSkills.especial.familia`): escolhe o efeito do botão Especial. */
  specialFamily?: string;
  language: Language;
  onEarnPoints: (pts: number) => number | void;
  rankSaveId?: string;
  onExit: () => void;
}) {
  const isPt = language === 'pt-BR';
  const special: BarrageSpecial = specialKindOf(specialFamily);
  const challengeRef = useRef(challenge);
  challengeRef.current = challenge;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [paused, setPaused] = useState(false);
  // boss ESPECIAL: splash (a partida espera) e música de chefe enquanto ele vive
  const [splash, setSplash] = useState(false);
  const [bossMusic, setBossMusic] = useState(false);
  const specialMonster = barrageSpecialMonster(isPt);
  useEffect(() => (bossMusic ? entrarNaSuperficie('chefe-minigame') : undefined), [bossMusic]);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.visibilityState === 'hidden');
  const [finalScore, setFinalScore] = useState(0);
  const [earned, setEarned] = useState(0);
  const [prevBest, setPrevBest] = useState(0);
  const [best, setBest] = useState(() => readNumber(STORAGE_KEYS.BARRAGE_BEST_2, 0));
  const onEarnRef = useRef(onEarnPoints);
  onEarnRef.current = onEarnPoints;
  const bestRef = useRef(best);
  bestRef.current = best;
  const reduced = useRef(prefersReducedMotion());
  const dirRef = useRef(0);
  const keysRef = useRef({ left: false, right: false });
  const g = useRef<BarrageState>(newBarrage());
  const targetX = useRef(FIELD_W / 2);
  const targetY = useRef(FIELD_H - 70);
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const tapDown = useRef<TapPoint | null>(null);
  const lastTap = useRef<TapPoint | null>(null);
  /** Carga do Especial em % (0–100): o React só redesenha quando o inteiro muda. */
  const [charge, setCharge] = useState(0);
  const ready = charge >= 100;
  const hudRef = useRef<HTMLSpanElement>(null);
  const heartsRef = useRef<HTMLSpanElement>(null);
  const imgs = useRef<{ pet?: HTMLImageElement; orb?: HTMLImageElement; foeOrb?: HTMLImageElement; boss?: HTMLImageElement; foes: Map<string, HTMLImageElement>; foeOrbs: Map<string, HTMLImageElement> }>({ foes: new Map(), foeOrbs: new Map() });

  const loadImg = (src: string | undefined) => { if (!src) return undefined; const i = new Image(); i.src = src; return i; };

  useEffect(() => {
    imgs.current.pet = loadImg(lineIconForStage(evolutionStage, 64, demoCharacterId) ?? getSpriteForStage(evolutionStage, demoCharacterId, 256));
    imgs.current.orb = loadImg(fxFrame(petElement, 'orb'));
    // o tiro dos inimigos é o FX de ESPAÇO (todos os inimigos são do espaço)
    imgs.current.foeOrb = loadImg(fxFrame(BARRAGE_ELEMENT, 'orb'));
  }, [evolutionStage, demoCharacterId, petElement]);

  const syncDir = () => {
    const k = keysRef.current;
    dirRef.current = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  };

  // A aba oculta pausa a partida (essencial no desafio por tempo).
  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Teclado: setas / A-D.
  useEffect(() => {
    if (phase !== 'playing') return;
    const set = (e: KeyboardEvent, on: boolean) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keysRef.current.left = on; e.preventDefault(); }
      else if (k === 'arrowright' || k === 'd') { keysRef.current.right = on; e.preventDefault(); }
      else return;
      syncDir();
    };
    const down = (e: KeyboardEvent) => set(e, true);
    const up = (e: KeyboardEvent) => set(e, false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      keysRef.current = { left: false, right: false };
      dirRef.current = 0;
    };
  }, [phase]);

  const start = () => {
    g.current = newBarrage();
    setSplash(false);
    setBossMusic(false);
    targetX.current = FIELD_W / 2;
    targetY.current = g.current.py;
    setEarned(0);
    setCharge(0);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing' || paused || hidden || splash) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const s = g.current;
    let raf = 0;
    let last = performance.now();
    let hudText = '';
    const calm = reduced.current;
    const foeImg = (e: BarrageState['enemies'][number]) => {
      let i = imgs.current.foes.get(e.entry.key);
      if (!i) { i = loadImg(temaSpriteOf(e.entry)); if (i) imgs.current.foes.set(e.entry.key, i); }
      return i;
    };
    const ready = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (dirRef.current !== 0) {
        targetX.current = Math.min(FIELD_W, Math.max(0, targetX.current + dirRef.current * PLAYER_SPEED * Math.min(dt, 0.05)));
      }
      const ev = stepBarrage(s, dt, targetX.current, Math.random, targetY.current);
      if (ev.bossSpawned) { setBossMusic(true); imgs.current.boss = undefined; if (ev.bossSpecial) setSplash(true); }
      if (ev.bossDefeated) setBossMusic(false);
      if (ev.hit && !calm) { try { navigator.vibrate?.(30); } catch { /* noop */ } }

      // fundo: faixas que rolam para cima
      // o cenário (`SCENE_BG.barrage`) fica ATRÁS do canvas (CSS); o canvas só escurece um pouco e desenha as estrelas sutis
      ctx.clearRect(0, 0, FIELD_W, FIELD_H);
      ctx.fillStyle = 'rgba(233,245,242,0.18)';
      for (let i = 0; i < 40; i++) {
        const x = (i * 97) % FIELD_W;
        const y = (((i * 53) % FIELD_H) - (calm ? 0 : s.scroll) * (0.5 + (i % 3) * 0.4)) % FIELD_H;
        ctx.fillRect(x, y < 0 ? y + FIELD_H : y, 2, 2 + (i % 3));
      }
      // inimigos
      for (const e of s.enemies) {
        const img = foeImg(e);
        if (ready(img)) ctx.drawImage(img!, e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
        else { ctx.fillStyle = '#B0722F'; ctx.fillRect(e.x - e.size / 3, e.y - e.size / 3, e.size * 0.66, e.size * 0.66); }
        if (e.hp < e.maxHp) {
          const bw = e.size * 0.6;
          ctx.fillStyle = '#5E3612'; ctx.fillRect(e.x - bw / 2, e.y - e.size / 2 - 4, bw, 4);
          ctx.fillStyle = '#E9F5F2'; ctx.fillRect(e.x - bw / 2, e.y - e.size / 2 - 4, bw * (e.hp / e.maxHp), 4);
        }
      }
      // Boss: o maior dos ultimates da Chuva, com barra de vida larga no topo
      if (s.boss) {
        const bo = s.boss;
        if (!imgs.current.boss) { if (bo.special) imgs.current.boss = loadImg(specialMonster.art); else { const ent = BARRAGE_ROSTER.find(e => e.stage === 'ultimate') ?? BARRAGE_ROSTER[BARRAGE_ROSTER.length - 1]; imgs.current.boss = loadImg(ent ? temaSpriteOf(ent) : undefined); } }
        const bi = imgs.current.boss;
        if (ready(bi)) ctx.drawImage(bi!, bo.x - bo.size / 2, bo.y - bo.size / 2, bo.size, bo.size);
        else { ctx.fillStyle = '#7a2fb0'; ctx.fillRect(bo.x - bo.size / 3, bo.y - bo.size / 3, bo.size * 0.66, bo.size * 0.66); }
        const bw = FIELD_W - 32;
        ctx.fillStyle = '#2a1238'; ctx.fillRect(16, 6, bw, 8);
        ctx.fillStyle = '#e9f5f2'; ctx.fillRect(16, 6, bw * Math.max(0, bo.hp / bo.maxHp), 8);
      }
      // tiros
      const orb = imgs.current.orb;
      for (const b of s.shots) {
        if (ready(orb)) {
          // a arte do orbe aponta para a DIREITA: gira −90° para sair para CIMA
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(-Math.PI / 2);
          ctx.drawImage(orb!, -SHOT_DRAW / 2, -SHOT_DRAW / 2, SHOT_DRAW, SHOT_DRAW);
          ctx.restore();
        } else { ctx.fillStyle = '#E9F5F2'; ctx.fillRect(b.x - SHOT_R, b.y - SHOT_R, SHOT_R * 2, SHOT_R * 2); }
      }
      const foeOrb = imgs.current.foeOrb;
      for (const b of s.enemyShots) {
        if (ready(foeOrb)) {
          // o FX de espaço, virado para onde o tiro vai
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.drawImage(foeOrb!, -SHOT_DRAW / 2, -SHOT_DRAW / 2, SHOT_DRAW, SHOT_DRAW);
          ctx.restore();
        } else { ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, Math.PI * 2); ctx.fill(); }
      }
      // Especial: feixe, pulso e escudo
      // O projétil grande do especial: o MESMO orbe do especial de combate, enorme, subindo pela tela
      for (const g of s.bigShots) {
        const sz = BIG_SHOT_R * 4;
        if (ready(orb)) { ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(-Math.PI / 2); ctx.drawImage(orb!, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
        else { ctx.fillStyle = 'rgba(120,230,240,0.8)'; ctx.beginPath(); ctx.arc(g.x, g.y, BIG_SHOT_R, 0, Math.PI * 2); ctx.fill(); }
      }
      if (s.pulse > 0) {
        ctx.strokeStyle = 'rgba(120,230,240,' + (s.pulse * 1.6).toFixed(2) + ')'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(s.px, s.py, (0.5 - s.pulse) * 2 * FIELD_H, 0, Math.PI * 2); ctx.stroke();
      }
      if (s.slow > 0) { ctx.fillStyle = 'rgba(80,140,255,0.08)'; ctx.fillRect(0, 0, FIELD_W, FIELD_H); }
      // jogador (pisca na invulnerabilidade)
      const pet = imgs.current.pet;
      if (calm && s.invuln > 0) ctx.globalAlpha = 0.5;
      if (calm || !(s.invuln > 0 && Math.floor(s.t * 12) % 2 === 0)) {
        if (ready(pet)) ctx.drawImage(pet!, s.px - PLAYER_SIZE / 2, s.py - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
        else { ctx.fillStyle = '#E9F5F2'; ctx.fillRect(s.px - 12, s.py - 12, 24, 24); }
      }
      ctx.globalAlpha = 1;
      if (s.shield > 0) { ctx.strokeStyle = 'rgba(120,230,240,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.px, s.py, PLAYER_SIZE * 0.62, 0, Math.PI * 2); ctx.stroke(); }
      if (s.overdrive > 0) { ctx.strokeStyle = 'rgba(255,200,90,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.px, s.py, PLAYER_SIZE * 0.55, 0, Math.PI * 2); ctx.stroke(); }
      setCharge(Math.floor((s.charge / SPECIAL_COST) * 100));
      const nextHud = `${tx('Fase', 'Phase')} ${s.phase} · ${s.score}`;
      const livesNow = Math.max(0, s.lives);
      if (heartsRef.current && heartsRef.current.dataset.lives !== String(livesNow)) {
        heartsRef.current.dataset.lives = String(livesNow);
        heartsRef.current.querySelectorAll('img').forEach((im, i) => { im.src = i < livesNow ? heartFull : heartEmpty; });
      }
      if (hudRef.current && nextHud !== hudText) {
        hudText = nextHud;
        hudRef.current.textContent = nextHud;
        const hearts = hudRef.current.parentElement;
        if (hearts) hearts.setAttribute('aria-label', `${tx('Fase', 'Phase')} ${s.phase}, ${s.score} ${tx('pontos', 'points')}, ${Math.max(0, s.lives)} ${tx('vidas', 'lives')}`);
      }

      const ch = challengeRef.current;
      const survived = !!ch && !s.over && s.t >= ch.goal;
      if (!s.over && !survived) { raf = requestAnimationFrame(tick); return; }
      if (ch) { ch.onResult(survived); return; }
      const score = s.score;
      const pts = bitsForLevel(barrageBits(score), 2);
      setFinalScore(score);
      setPrevBest(bestRef.current);
      setEarned(pts > 0 ? (onEarnRef.current(pts) ?? pts) : 0);
      emitFeat('barrageBest', Math.floor(score));
      const nb = Math.max(bestRef.current, score);
      writeLocal(STORAGE_KEYS.BARRAGE_BEST_2, String(nb));
      setBest(nb);
      setBossMusic(false);
      setPhase('over');
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, paused, hidden, splash, isPt]); // eslint-disable-line react-hooks/exhaustive-deps -- specialMonster é derivado de isPt

  const moveTo = (e: React.PointerEvent<HTMLElement>) => {
    const r = canvasRef.current?.getBoundingClientRect();
    if (!r) return;
    if (r.width <= 0) return;
    // arrasto RELATIVO (o dedo não cobre o Soulmon), em X e Y.
    const d = drag.current;
    if (!d) return;
    targetX.current = Math.min(FIELD_W, Math.max(0, d.tx + ((e.clientX - d.x) / r.width) * FIELD_W));
    targetY.current = Math.min(FIELD_H, Math.max(0, d.ty + ((e.clientY - d.y) / r.height) * FIELD_H));
  };
  const fireSpecial = () => { if (phase === 'playing' && !paused) activateSpecial(g.current, special); };
  /* Double tap na área: o toque curto e parado conta; o arrasto de movimento nunca conta. Sem carga, `activateSpecial` não faz nada. */
  const tapDownAt = (e: React.PointerEvent<HTMLElement>) => { tapDown.current = { t: e.timeStamp, x: e.clientX, y: e.clientY }; };
  const tapUpAt = (e: React.PointerEvent<HTMLElement>) => {
    const d = tapDown.current; tapDown.current = null;
    if (!d) return;
    const up = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    if (!isTap(d, up)) { lastTap.current = null; return; }
    const r = registerTap(lastTap.current, up);
    lastTap.current = r.last;
    if (r.double) fireSpecial();
  };

  return (
    // Tela cheia (04/11/2026, dono): o fundo da área do jogo cobre a tela toda; o campo não fica mais numa "janela" com outro fundo atrás.
    <GameRoot style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 10px)', background: `linear-gradient(rgba(5,18,24,.35), rgba(5,18,24,.35)), url(${SCENE_BG.barrage}) center/cover #0b1220` }}>
      <GameHeader
        title={tx('Chuva de Almas', 'Soul Barrage')}
        sub={<span className="sm2-num">{tx('Recorde', 'Best')} {best}</span>}
        language={language}
        infoLabel={tx('Como se joga', 'How to play')}
        info={isPt
          ? `Arraste o dedo para mover o Soulmon em qualquer direção (ou setas/A/D): ele atira sozinho. Desvie dos tiros e barre os inimigos (3 vidas; 1 s invulnerável ao perder uma). Desviar e abater enche o botão Especial (o efeito é o do especial dele). ${BARRAGE_POINTS_PER_BIT} pontos = 1 Bit, com Bits ${advancedFactorLabel(true)}`
          : `Drag a finger to move the Soulmon in any direction (or arrows/A/D): it fires on its own. Dodge shots and stop the enemies (3 lives; 1 s invulnerable after losing one). Defeating foes fills the Special button (its effect matches the Soulmon's special). ${BARRAGE_POINTS_PER_BIT} points = 1 Bit, with Bits ${advancedFactorLabel(false)}`}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        exitConfirm={phase === 'playing' || (phase === 'ready' && challenge) ? gameExitConfirm(isPt, tx('da partida', 'this run')) : undefined}
        onPauseChange={setPaused}
      />
      <div data-barrage-area style={{ position: 'relative', flex: '1 1 0', minHeight: 240, display: 'flex', justifyContent: 'center', overflow: 'hidden', touchAction: 'none' }}
        onPointerDown={e => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ } drag.current = { x: e.clientX, y: e.clientY, tx: g.current.px, ty: g.current.py }; tapDownAt(e); moveTo(e); }}
        onPointerUp={e => { drag.current = null; tapUpAt(e); }}
        onPointerCancel={() => { drag.current = null; tapDown.current = null; }}
        onPointerMove={moveTo}>
        <canvas
          ref={canvasRef}
          data-barrage-canvas
          width={FIELD_W}
          height={FIELD_H}
          role="application"
          aria-label={tx('Campo da Chuva de Almas. Arraste para mover em qualquer direção.', 'Soul Barrage field. Drag to move in any direction.')}
          style={{ display: 'block', height: '100%', maxWidth: '100%', aspectRatio: `${FIELD_W} / ${FIELD_H}`, touchAction: 'none', imageRendering: 'pixelated', background: 'transparent' }}
        />
        <span
          aria-live="off"
          role="img"
          aria-label={tx('Fase 1, 0 pontos, 3 vidas', 'Phase 1, 0 points, 3 lives')}
          style={{ position: 'absolute', left: 8, top: 8, padding: '2px 6px', fontFamily: 'var(--sm2-font-pixel)', fontSize: 'var(--sm2-text-sm)', color: 'var(--sm2-viewport-ink)', backgroundColor: 'color-mix(in srgb, var(--sm2-viewport-bg) 78%, transparent)', borderRadius: 'var(--sm2-radius-sm)' }}
        >
          <span ref={hudRef}>{tx('Fase', 'Phase')} 1 · 0</span>
          <span ref={heartsRef} data-lives="3" aria-hidden="true" style={{ display: 'inline-flex', gap: 2, marginLeft: 6, verticalAlign: 'middle' }}>
            {[0, 1, 2].map(i => <img key={i} src={heartFull} alt="" width={14} height={11} style={{ display: 'block' }} />)}
          </span>
        </span>
        {phase === 'playing' && (
          // Nativamente `disabled` até encher: leitor de tela anuncia o estado e o rótulo leva a %. O enchimento é o fundo.
          <button
            type="button"
            data-barrage-special={special}
            data-ready={ready}
            disabled={!ready}
            onPointerDown={e => { e.preventDefault(); e.stopPropagation(); fireSpecial(); }}
            onPointerUp={e => e.stopPropagation()}
            onClick={e => { if (e.detail === 0) fireSpecial(); /* teclado */ }}
            aria-label={ready ? tx('Especial pronto', 'Special ready') : `${tx('Especial carregando', 'Special charging')} ${charge}%`}
            // sem `sm2Button`: a arte própria é o botão. 132×51 = proporção do PNG.
            style={{ position: 'absolute', right: 10, bottom: 10, width: 132, height: 51, padding: '0 0 0 24px', border: 0, background: 'transparent', touchAction: 'none', cursor: ready ? 'pointer' : 'default',
              fontFamily: 'inherit', fontWeight: 700, color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 2px #000, 0 0 4px #000',
              filter: ready ? 'drop-shadow(0 0 8px var(--sm2-accent, #3fd0c9))' : 'none',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.1 }}
          >
            <img src={BARRAGE_ART.vazio} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
            {/* o miolo da arte vai de 22% a 92% da largura e de 20% a 80% da altura: a carga enche só ele, da esquerda para a direita */}
            <img src={BARRAGE_ART.pronto} alt="" data-barrage-fill style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', clipPath: ready ? 'none' : `inset(20% ${78 - charge * 0.7}% 20% 22%)` }} />
            <span style={{ position: 'relative' }}>{tx('Especial', 'Special')}</span>
            {ready
              ? <span data-barrage-doubletap style={{ position: 'relative', fontSize: 'var(--sm2-text-xs, 11px)' }}>{tx('Toque duplo', 'Double tap')}</span>
              : <span className="sm2-num" style={{ position: 'relative', fontSize: 'var(--sm2-text-xs, 11px)' }}>{charge}%</span>}
          </button>
        )}
      </div>
      {phase === 'playing' && splash && (
        <BossSplash
          monster={specialMonster.name}
          art={specialMonster.art}
          portrait={specialMonster.portrait}
          kicker={tx('Boss especial', 'Special Boss')}
          title={tx('Um Boss especial chegou!', 'A Special Boss has arrived!')}
          intro={tx('Muita vida, mais tiros e ele se move de um lado a outro. Aguente firme.', 'Lots of health, more shots, and it sweeps from side to side. Hold on.')}
          okLabel={tx('Vamos lá', "Let's go")}
          tapHint={tx('Toque em qualquer lugar para continuar', 'Tap anywhere to continue')}
          onDone={() => setSplash(false)}
        />
      )}
      {phase === 'ready' && (<>
        <div style={{ display: 'flex', justifyContent: 'center' }}><RewardPreview mode="before" language={isPt ? 'pt-BR' : 'en-US'} items={[{ kind: 'bits' }]} /></div>
        <button type="button" data-barrage-start onClick={start} style={{ ...sm2Button('primary'), width: '100%', maxWidth: 240, alignSelf: 'center' }}>
          {tx('Começar', 'Start')}
        </button>
      </>)}
      {phase === 'over' && (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'salao')} playAgainArt={lotIconArt('jogos', 'salao')} dailyEvent="barrage"
          language={language}
          outcome={prevBest > 0 && finalScore > prevBest ? 'record' : 'calm'}
          bannerKind={prevBest > 0 && finalScore > prevBest ? undefined : 'complete'}
          gameName={tx('Chuva de Almas', 'Soul Barrage')}
          title={tx('Chuva encerrada', 'Barrage over')}
          line={prevBest > 0 && finalScore > prevBest
            ? tx('Nunca passou tanta chuva por ele. Ele está orgulhoso.', 'Never has this much rain passed him by. He is proud.')
            : tx('Ele está pronto quando você estiver.', 'He is ready when you are.')}
          hero={{ label: tx('Pontos', 'Score'), value: finalScore }}
          recordNote={isPt ? `Novo recorde, antes ${prevBest}` : `New best, was ${prevBest}`}
          strip={[...(prevBest > 0 ? [{ key: 'best', label: tx('Recorde', 'Best'), value: best, hideOnRecord: true }] : [])]}
          ledger={[{ key: 'bits', kind: 'bits', value: earned }]}
          emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={getSpriteForStage(evolutionStage, demoCharacterId, 256)}
          playAgainLabel={tx('Jogar de novo', 'Play again')}
          onPlayAgain={() => { if (onReplayRound && !onReplayRound()) return; start(); }}
          homeLabel={tx('Sair', 'Exit')}
          onHome={onExit}
          below={<RankingPanel key={finalScore} game="soul-barrage-2" saveId={rankSaveId} language={language} score={finalScore} />}
        />
      )}
    </GameRoot>
  );
}
