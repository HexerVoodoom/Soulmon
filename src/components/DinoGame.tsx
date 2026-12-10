import { RankingPanel } from './RankingPanel';
import type { GameChallenge } from '../utils/gameChallenge';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import { useState, useEffect, useRef, useCallback } from 'react';
import { getSpriteForStage, artFacesLeft } from '../utils/sprites';

/** A corrida SEMPRE corre para a DIREITA: arte de perfil esquerdo (`artFacesLeft`, mesma regra da Home) é espelhada. */
export const dinoPetMirrored = (stage: string, demoCharacterId?: string): boolean => artFacesLeft(stage, demoCharacterId);
import { lineIconForStage } from '../utils/lineIcons';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readNumber, writeLocal } from '../utils/safeStorage';
import type { Language } from '../utils/i18n';
import { sm2Button } from './form/FormKit';
import { ResultScreen } from './games/ResultScreen';
import { GameRoot, GameHeader, GAME_VISOR_W, phaseTitle, phaseLine, gameExitConfirm } from './games/GameKit';
import { BitsAmount } from './ui/BitsAmount';
import { DINO_SCENE } from '../utils/dungeonScenes';
import { idlePose, runPose, type PetPose } from '../utils/petBounce';
import obstacle1 from '../assets/soulmon/dino/dino-obstacle-1.png';
import obstacle2 from '../assets/soulmon/dino/dino-obstacle-2.png';
import obstacle3 from '../assets/soulmon/dino/dino-obstacle-3.png';
import obstacle4 from '../assets/soulmon/dino/dino-obstacle-4.png';
import obstacle1b from '../assets/soulmon/dino/dino-obstacle-1b.png';
import obstacle1c from '../assets/soulmon/dino/dino-obstacle-1c.png';
import obstacle2b from '../assets/soulmon/dino/dino-obstacle-2b.png';
import obstacle2c from '../assets/soulmon/dino/dino-obstacle-2c.png';
import obstacle3b from '../assets/soulmon/dino/dino-obstacle-3b.png';
import obstacle3c from '../assets/soulmon/dino/dino-obstacle-3c.png';
import obstacle4b from '../assets/soulmon/dino/dino-obstacle-4b.png';
import obstacle4c from '../assets/soulmon/dino/dino-obstacle-4c.png';
import obstacleR1 from '../assets/soulmon/dino/dino-obstacle-r4-1.png';
import obstacleR2 from '../assets/soulmon/dino/dino-obstacle-r4-2.png';
import obstacleR3 from '../assets/soulmon/dino/dino-obstacle-r4-3.png';
import obstacleR4 from '../assets/soulmon/dino/dino-obstacle-r4-4.png';
import obstacleR5 from '../assets/soulmon/dino/dino-obstacle-r4-5.png';
import obstacleR6 from '../assets/soulmon/dino/dino-obstacle-r4-6.png';
import dinoFundoRupestre from '../assets/soulmon/dino/dino-fundo-rupestre.png';
import dinoPlatMedia from '../assets/soulmon/dino/dino-plat-media.png';
import groundStrip from '../assets/soulmon/dino/dino-ground-strip.png';
import { emitFeat } from '../utils/feats';
import { tx } from '../utils/i18n';
/* Rodada 4 (N2): o porte reduzido por estágio vale só na Home e nos combates; no minigame o bicho tem o tamanho cheio. */
const PET_SCALE_MINIGAME = 1;

/**
 * Corrida com obstáculos (EN Obstacle Run; até 30/09/2026 "Corrida do Dino" / "Dino
 * Runner" — o id `dino`, a pasta `dino/` e as chaves de save NÃO mudaram) — endless
 * runner starring the pet. Obstacles are bones and cold-fire crystals (tema da rodada 3,
 * decisão do dono de 30/09/2026) and get bigger as difficulty ramps; each tier has three
 * VARIANTS (a/b/c) drawn at random, each with its own measured hit box. Tier by elapsed
 * time; speed and spawn rate also scale continuously. Arte própria
 * (`assets/soulmon/dino/`). Jump via the big button BELOW the game
 * box (thumb never covers the action), the box itself, or SPACE.
 * Scoring: 🪙 Bits earned = floor(distance score / 100) per run.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * A FRONTEIRA RETRÔ, nesta tela (canvas Jogos, DECISÕES §25, D-J3/D-J4)
 * ───────────────────────────────────────────────────────────────────────────
 * O jogo é o conteúdo de um VISOR 348×192 (`games/GameKit.tsx`): a cena
 * `minigame-dino` em `cover` atrás, o `<canvas>` transparente na frente com o
 * parallax (512×128) e o chão (384×48) a 1×, o pet 256² a 64 (0,25× — a
 * criatura pequena correndo) e os obstáculos; o placar em Silkscreen 14
 * DENTRO do vidro. FORA dele tudo é aparelho em vetor: o chrome (Cinzel 20 +
 * "Best N" 12 + × 44), as regras, "Start"/"Play again" e o **"Jump" primário
 * de 64 de altura e largura inteira**, sem ícone.
 *
 * ⚠️ Os obstáculos continuam nos tamanhos do balanceamento (38/44/50/56 — a
 * caixa de colisão é medida sobre eles). O canvas os desenhou a 64 (0,5×);
 * regra de jogo vence o canvas — trocar o tamanho muda a dificuldade.
 */

// Obstacle tiers: unlocked as the run progresses (start time in seconds).
// Cada tier tem 3 variantes (rodada 3, 30/09/2026), sorteadas no spawn. `hit` é a
// fração horizontal OPACA da arte e `top` a fração vazia acima dela (bounding box do
// alfa, medida sobre os PNGs de 128px — MANIFEST da leva `corrida`): a coluna do tier 3
// ocupa só o meio da caixa, e as variantes baixas (1b, 4b) só a metade de baixo — uma
// colisão na caixa inteira mataria o jogador "no ar". `size` é balanceamento e não mudou.
type ObstacleArt = { src: string; hit: readonly [number, number]; top: number };
const OBSTACLE_TIERS: { from: number; size: number; variants: ObstacleArt[] }[] = [
  { from: 0, size: 54, variants: [
    { src: obstacle1, hit: [4 / 128, 124 / 128], top: 1 / 128 },
    { src: obstacle1b, hit: [1 / 128, 127 / 128], top: 65 / 128 },
    { src: obstacle1c, hit: [6 / 128, 122 / 128], top: 1 / 128 },
    // R4-04 (28/10/2026), 256², pés encostados na base (sem folga embaixo); caixa = bbox do alfa binário medida.
    { src: obstacleR4, hit: [0 / 256, 256 / 256], top: 80 / 256 }, // sebe de espinhos (baixa e larga)
    { src: obstacleR2, hit: [0 / 256, 255 / 256], top: 107 / 256 }, // arco de espinhos (só a metade de baixo)
  ] },
  { from: 20, size: 62, variants: [
    { src: obstacle2, hit: [6 / 128, 121 / 128], top: 1 / 128 },
    { src: obstacle2b, hit: [1 / 128, 127 / 128], top: 15 / 128 },
    { src: obstacle2c, hit: [1 / 128, 127 / 128], top: 4 / 128 },
    { src: obstacleR1, hit: [11 / 256, 244 / 256], top: 5 / 256 }, // aglomerado de cristais
    { src: obstacleR6, hit: [9 / 256, 247 / 256], top: 2 / 256 }, // arco em ruínas com tocha
  ] },
  { from: 45, size: 70, variants: [
    { src: obstacle3, hit: [40 / 128, 88 / 128], top: 1 / 128 },
    { src: obstacle3b, hit: [38 / 128, 89 / 128], top: 1 / 128 },
    { src: obstacle3c, hit: [41 / 128, 86 / 128], top: 1 / 128 },
    { src: obstacleR3, hit: [39 / 256, 217 / 256], top: 0 / 256 }, // coluna rúnica
    { src: obstacleR5, hit: [1 / 256, 256 / 256], top: 42 / 256 }, // três obeliscos roxos
  ] },
  { from: 75, size: 78, variants: [
    { src: obstacle4, hit: [1 / 128, 127 / 128], top: 38 / 128 },
    { src: obstacle4b, hit: [1 / 128, 127 / 128], top: 66 / 128 },
    { src: obstacle4c, hit: [1 / 128, 127 / 128], top: 45 / 128 },
  ] },
];
// Chão e silhueta de fundo, repetíveis em X (medidos: costura < 20/765),
// desenhados a 1× (D-J4): a faixa do chão 384×48 e o parallax 512×128.
const GROUND_H = 48;
const GROUND_W = 384;
const BG_SPEED = 0.1;           // fundo rupestre (S45): camada mais lenta que o parallax; arte 684×567, repete em X
const BG_W = 684, BG_H = 567;
function drawBgLayer(ctx: CanvasRenderingContext2D, bg: HTMLImageElement | null, w: number, h: number, off: number) {
  if (!bg?.complete || !bg.naturalWidth) return;
  const bw = Math.round(BG_W * h / BG_H), st = -((off % bw) + bw) % bw;
  for (let x = st; x < w; x += bw) ctx.drawImage(bg, x, 0, bw + 1, h);
}
// TELA CHEIA (rodada 7 · J3, 04/10/2026): o campo ocupa tudo entre o cabeçalho e o "Pular" —
// sangra até as bordas, sem o anel do visor. O tamanho mínimo é o vidro de antes (348×192);
// acima disso o canvas acompanha o campo (ResizeObserver) e o chão desce com ele. A física e o
// balanceamento NÃO mudam: velocidades, pulo e caixas de colisão são em px, e a linha dos pés
// continua 40 px acima do fundo.
const VISOR_W = GAME_VISOR_W * 2;
const STAGE_MIN_H = 192;
/** Distância da linha dos pés ao fundo do campo (canvas `Dino`). */
const GROUND_FROM_BOTTOM = 40;
const DINO_X = 24, DINO_S = 64;

// Velocidade (E3): antes min(620, 260 + 9·t); agora min(1300, 260 + 24·t) — chega ao dobro do teto antigo e mais rápido.
export const RUN_SPEED_START = 260;
export const RUN_SPEED_ACCEL = 24;
export const RUN_SPEED_CAP = 1300;
export const runSpeedAt = (t: number) => Math.min(RUN_SPEED_CAP, RUN_SPEED_START + t * RUN_SPEED_ACCEL);
/** S42 (dono, 06/12/2026): a revanche recomeça a 20% da velocidade FINAL da corrida anterior e sobe até a velocidade normal em ~10 s. Sair do jogo zera (o valor vive só na tela montada). */
export const REMATCH_START_FRACTION = 0.2;
export const REMATCH_RAMP_S = 10;
export const rematchSpeedAt = (t: number, finalSpeed: number): number => {
  const from = REMATCH_START_FRACTION * finalSpeed;
  const k = Math.min(1, Math.max(0, t / REMATCH_RAMP_S));
  return from + (runSpeedAt(t) - from) * k;
};
// Plataformas suspensas (arte aprovada em 06/12): caminho de cima opcional, de mão única (só pousa descendo).
export const JUMP_VY = 660, GRAVITY = 1900;
export const PLAT_H = 70, PLAT_W = 260;
const PLAT_SRC_W = 408, PLAT_SRC_H = 108, PLAT_TUFT = 8; // dino-plat-media 408×212: só a laje (linhas 0..108)
/** Folga depois da borda, em segundos de corrida: cobre a queda e um pulo dado na própria borda (~0,79 s). */
export const PLAT_EXIT_S = 0.9;
/** Justiça: obstáculo que nasceria na saída de uma plataforma não nasce. Tudo anda junto, então a posição relativa não muda depois do spawn. */
export const blocksPlatformExit = (obstacleX: number, platX: number, speed: number): boolean => {
  const rel = obstacleX - (platX + PLAT_W);
  return rel > -90 && rel < speed * PLAT_EXIT_S + 46;
};
/** Mantém só os itens que passam em `keep`, SEM criar array novo (o loop de 60 fps não gera lixo para o GC). */
function keepIf<T>(list: T[], keep: (x: T) => boolean): void {
  let w = 0;
  for (let i = 0; i < list.length; i++) { const x = list[i]; if (keep(x)) list[w++] = x; }
  list.length = w;
}

function newRun(rampFrom?: number) {
  return { rampFrom, h: 0, vy: 0, obstacles: [] as { x: number; size: number; tier: number; v: number; jumped?: boolean }[], plats: [] as { x: number }[], platIn: 3, floor: 0, speed: RUN_SPEED_START, t: 0, spawnIn: 1.1, score: 0, gx: 0, bx: 0, dust: [] as Dust[], sinceLand: 9, dustIn: 0, wasAir: false };
}

/** Poeira dos pés: quadradinhos de 2–3 px (grade nítida), poucos, 3 cores do visor. */
type Dust = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; c: number };
const MAX_DUST = 14;
const reducedMotionNow = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
const readDustColors = (el: Element): string[] => {
  const cs = getComputedStyle(el);
  const v = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
  return [v('--sm2-viewport-ink', '#E9F5F2'), v('--sm2-viewport-ring', '#B0722F'), v('--sm2-viewport-ring-deep', '#5E3612')];
};
function spawnDust(list: Dust[], x: number, y: number, speed: number, n: number) {
  for (let i = 0; i < n && list.length < MAX_DUST; i++) {
    const max = 0.28 + Math.random() * 0.2;
    list.push({ x: x + Math.random() * 6, y: y - Math.random() * 3, vx: -speed * (0.25 + Math.random() * 0.3), vy: -(8 + Math.random() * 26), life: max, max, size: Math.random() < 0.6 ? 2 : 3, c: Math.floor(Math.random() * 3) });
  }
}
function stepDust(list: Dust[], dt: number) {
  for (const d of list) { d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 60 * dt; }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
}
function drawDust(ctx: CanvasRenderingContext2D, list: Dust[], colors: string[]) {
  for (const d of list) {
    ctx.globalAlpha = Math.max(0, d.life / d.max) * 0.85;
    ctx.fillStyle = colors[d.c];
    ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
  }
  ctx.globalAlpha = 1;
}
/** Plataformas vão ATRÁS dos obstáculos: a laje nunca esconde o que está no chão. */
function drawPlats(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, plats: { x: number }[], groundY: number) {
  if (!img?.complete || !img.naturalWidth) return;
  for (const p of plats) ctx.drawImage(img, 0, 0, PLAT_SRC_W, PLAT_SRC_H, Math.round(p.x), groundY - PLAT_H - PLAT_TUFT, PLAT_W, Math.round(PLAT_SRC_H * PLAT_W / PLAT_SRC_W));
}
/** Desenha o pet com a pose (origem nos pés, centro da base); sprite sempre nítido. */
function drawPet(ctx: CanvasRenderingContext2D, img: HTMLImageElement, groundY: number, h: number, pose: PetPose, mirror = false, vis = 1) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(DINO_X + DINO_S / 2, groundY - h + pose.dy);
  if (pose.rot) ctx.rotate(pose.rot);
  // `vis` = porte do bicho (utils/spriteScale.ts): só o DESENHO encolhe, com origem nos pés; a caixa de colisão não muda.
  ctx.scale((mirror ? -pose.sx : pose.sx) * vis, pose.sy * vis);
  ctx.drawImage(img, -DINO_S / 2, -DINO_S, DINO_S, DINO_S);
  ctx.restore();
}

export function DinoGame({ evolutionStage, demoCharacterId, language, onEarnPoints, onScore, onExit, rankSaveId, challenge, autoStart, onReplayRound }: {
  /** Sessão de diversão (`utils/funSession.ts`): jogar de novo conta uma rodada. `false` = sem energia (o AreaView fecha o jogo). Ausente = sem custo. */
  onReplayRound?: () => boolean;
  /** O NPC já perguntou "Jogar" (`MinigameModeGate`): começa direto, sem o botão de dentro. */
  autoStart?: boolean;
  /** Modo desafio (Calabouço): vence ao atingir `goal` de score; sem Bits/recorde/ranking. */
  challenge?: GameChallenge;
  rankSaveId?: string;
  evolutionStage: string;
  /** Modo demo (utils/monetization.ts): personagem pré-pronto — sobrepõe o sprite do pet (nunca dos obstáculos). */
  demoCharacterId?: string;
  language: Language;
  onEarnPoints: (pts: number) => number | void;
  /** Mission counter: reports the final score of each run. */
  onScore: (score: number) => void;
  onExit: () => void;
}) {
  const isPt = language === 'pt-BR';
  const challengeRef = useRef(challenge);
  challengeRef.current = challenge;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreElRef = useRef<HTMLSpanElement>(null);
  const petImgRef = useRef<HTMLImageElement | null>(null);
  const petUrl = lineIconForStage(evolutionStage, 64, demoCharacterId) ?? getSpriteForStage(evolutionStage, demoCharacterId, 256);
  const petScaleRef = useRef(1);
  petScaleRef.current = PET_SCALE_MINIGAME;
  const tierImgsRef = useRef<HTMLImageElement[][]>([]);
  const groundImgRef = useRef<HTMLImageElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const platImgRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** Tamanho do campo em px de CSS (= px do canvas, escala 1× nítida). */
  const [stage, setStage] = useState({ w: VISOR_W, h: STAGE_MIN_H });
  const groundYRef = useRef(STAGE_MIN_H - GROUND_FROM_BOTTOM);
  groundYRef.current = stage.h - GROUND_FROM_BOTTOM;
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  /** I3: a confirmação de sair pausa a corrida (o laço é por `dt`, retoma sem salto). */
  const [paused, setPaused] = useState(false);
  // Aba oculta pausa a corrida (o rAF para sozinho, mas o relógio do desafio e o dt não podem "pular").
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.visibilityState === 'hidden');
  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [finalScore, setFinalScore] = useState(0);
  const [earned, setEarned] = useState(0);
  /** Recorde anterior desta corrida (0 = primeira partida: sem festa de recorde). */
  const [prevBest, setPrevBest] = useState(0);
  const [best, setBest] = useState(() => readNumber(STORAGE_KEYS.DINO_BEST, 0));

  // O campo acompanha a tela (rotação, barra do sistema); piso = o vidro de antes.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(VISOR_W, Math.round(el.clientWidth));
      const h = Math.max(STAGE_MIN_H, Math.round(el.clientHeight));
      setStage(p => (p.w === w && p.h === h ? p : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A corrida vai para a DIREITA: arte de perfil ESQUERDO (`artFacesLeft`, como na Home) é espelhada.
  const petMirror = dinoPetMirrored(evolutionStage, demoCharacterId);

  // Physics/game state lives in a ref — the loop never re-renders React.
  const g = useRef(newRun());

  useEffect(() => {
    const pet = new Image();
    // O ícone-ficha 64² da linha (rodada 2, D-J13: bbox cheia, pés no chão) ou
    // o sprite 256² a 0,25× quando o estágio não é de linha.
    pet.src = lineIconForStage(evolutionStage, 64, demoCharacterId) ?? getSpriteForStage(evolutionStage, demoCharacterId, 256);
    petImgRef.current = pet;
    tierImgsRef.current = OBSTACLE_TIERS.map(t => t.variants.map(v => {
      const img = new Image();
      img.src = v.src;
      return img;
    }));
    const ground = new Image(); ground.src = groundStrip; groundImgRef.current = ground;
    const bg = new Image(); bg.src = dinoFundoRupestre; bgImgRef.current = bg;
    const plat = new Image(); plat.src = dinoPlatMedia; platImgRef.current = plat;
    // O quadro parado do vidro antes de começar: chão, parallax e o pet na
    // linha dos pés — a criatura pequena esperando, não um vidro vazio.
    // Parado (antes de começar / depois de perder) o pet respira — a curva da Home
    // (`utils/petBounce.idlePose`). Depois de perder, os obstáculos da última cena e o
    // chão ficam onde estavam; só a respiração continua (30 fps, pausa com a aba oculta).
    const t0 = performance.now();
    const drawStatic = () => {
      if (phaseRef.current === 'playing') return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      const s = g.current;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const strip = (img: HTMLImageElement, off: number, y: number, w: number, h: number) => { const st = -((off % w) + w) % w; for (let x = st; x < canvas.width; x += w) ctx.drawImage(img, x, y, w, h); };
      drawBgLayer(ctx, bg, canvas.width, canvas.height, s.bx);
      drawPlats(ctx, plat, s.plats, groundYRef.current);
      for (const o of s.obstacles) {
        const img = tierImgsRef.current[o.tier]?.[o.v];
        if (!img?.complete || !img.naturalWidth) continue;
        ctx.drawImage(img, o.x, groundYRef.current - o.size, o.size, o.size);
      }
      if (ground.complete && ground.naturalWidth) strip(ground, s.gx, canvas.height - GROUND_H, GROUND_W, GROUND_H);
      if (pet.complete && pet.naturalWidth) {
        const pose = idlePose((performance.now() - t0) / 1000, reducedMotionNow());
        drawPet(ctx, pet, groundYRef.current, 0, pose, petMirror, petScaleRef.current);
      }
    };
    for (const img of [pet, ground, bg]) img.addEventListener('load', drawStatic);
    drawStatic();
    let raf = 0;
    let lastDraw = 0;
    const idleLoop = (now: number) => {
      raf = requestAnimationFrame(idleLoop);
      if (phaseRef.current === 'playing' || document.hidden || now - lastDraw < 33) return;
      lastDraw = now;
      drawStatic();
    };
    raf = requestAnimationFrame(idleLoop);
    return () => { cancelAnimationFrame(raf); for (const img of [pet, ground, bg]) img.removeEventListener('load', drawStatic); };
  }, [evolutionStage, demoCharacterId, petMirror]);

  const jump = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const s = g.current;
    if (s.h <= 0 || s.floor > 0) {
      s.floor = 0;
      s.vy = JUMP_VY;
      try { navigator.vibrate?.(8); } catch { /* noop */ }
    }
  }, []);

  /** Velocidade em que a última corrida terminou (só a revanche lê; some ao sair). */
  const finalSpeed = useRef(0);
  const start = (rematch = false) => {
    g.current = newRun(rematch && finalSpeed.current > 0 ? finalSpeed.current : undefined);
    setEarned(0);
    setPhase('playing');
  };
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!autoStart || autoStarted.current) return;
    autoStarted.current = true;
    start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'playing' || paused || hidden) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    let GROUND = groundYRef.current;
    const s = g.current;
    let raf = 0;
    let last = performance.now();
    let dead = false;
    const reduced = reducedMotionNow();
    const dustColors = readDustColors(canvas);

    // Faixa repetível em X: desenha cópias lado a lado a partir do offset.
    const drawStrip = (img: HTMLImageElement, offset: number, y: number, w: number, h: number) => {
      const start = -((offset % w) + w) % w;
      for (let x = start; x < canvas.width; x += w) ctx.drawImage(img, x, y, w, h);
    };

    const currentTier = () => {
      let tier = 0;
      for (let i = 0; i < OBSTACLE_TIERS.length; i++) if (s.t >= OBSTACLE_TIERS[i].from) tier = i;
      return tier;
    };

    const tick = (now: number) => {
      GROUND = groundYRef.current; // o campo pode ter mudado de tamanho (rotação)
      ctx.imageSmoothingEnabled = false; // redimensionar o canvas zera o contexto
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.t += dt;
      s.speed = s.rampFrom === undefined ? runSpeedAt(s.t) : rematchSpeedAt(s.t, s.rampFrom);
      s.score += dt * 10;

      // Jump physics
      const onPlat = (p: { x: number }) => DINO_X + DINO_S - 10 > p.x && DINO_X + 8 < p.x + PLAT_W;
      const mv = s.speed;
      if (s.h > 0 || s.vy > 0) {
        const prevH = s.h;
        s.vy -= GRAVITY * dt;
        s.h = Math.max(0, s.h + s.vy * dt);
        if (s.h === 0) s.vy = 0;
        if (s.vy <= 0 && prevH >= PLAT_H - 1 && s.h <= PLAT_H && s.plats.some(onPlat)) { s.h = PLAT_H; s.vy = 0; s.floor = PLAT_H; }
      }
      if (s.floor > 0 && !s.plats.some(onPlat)) s.floor = 0; // saiu da borda: cai

      // Poeira: uma lufada a cada passada no chão; maior no pouso. Só desenho — não
      // mexe em física, colisão, pontuação nem tempo.
      const air = (s.h > 0 || s.vy > 0) && s.floor === 0;
      s.sinceLand += dt;
      if (s.wasAir && !air) {
        s.sinceLand = 0;
        if (!reduced) spawnDust(s.dust, DINO_X + 10, GROUND - 1, s.speed, 4);
      }
      s.wasAir = air;
      if (!air && !reduced) {
        s.dustIn -= dt;
        if (s.dustIn <= 0) { spawnDust(s.dust, DINO_X + 6, GROUND - 1, s.speed, 1 + (Math.random() < 0.4 ? 1 : 0)); s.dustIn = 0.11 + Math.random() * 0.05; }
      }
      stepDust(s.dust, dt);

      s.platIn -= dt;
      if (s.platIn <= 0) { s.plats.push({ x: canvas.width + 20 }); s.platIn = 4 + Math.random() * 4; }
      for (const p of s.plats) p.x -= mv * dt;
      keepIf(s.plats, p => p.x + PLAT_W > -10);

      // Obstacles — tier can also roll one level below for variety
      s.spawnIn -= dt;
      if (s.spawnIn <= 0) {
        const maxTier = currentTier();
        const tier = maxTier > 0 && Math.random() < 0.35 ? maxTier - 1 : maxTier;
        const v = Math.floor(Math.random() * OBSTACLE_TIERS[tier].variants.length);
        const x = canvas.width + 20;
        if (!s.plats.some(p => blocksPlatformExit(x, p.x, runSpeedAt(s.t + 3)))) s.obstacles.push({ x, size: OBSTACLE_TIERS[tier].size, tier, v });
        s.spawnIn = (0.95 + Math.random() * 0.85) * (340 / s.speed) + 0.34;
      }
      for (const o of s.obstacles) o.x -= mv * dt;
      keepIf(s.obstacles, o => o.x + o.size > -10);
      s.gx += mv * dt;
      s.bx += mv * dt * BG_SPEED;

      // Collision (AABB with generous padding — sprites have transparent margins)
      const dTop = GROUND - DINO_S - s.h + 10;
      const dBot = GROUND - s.h - 2;
      const dL = DINO_X + 8, dR = DINO_X + DINO_S - 10;
      for (const o of s.obstacles) {
        const { hit: [hl, hr], top } = OBSTACLE_TIERS[o.tier].variants[o.v];
        const oL = o.x + o.size * hl + 2, oR = o.x + o.size * hr - 2, oT = GROUND - o.size * (1 - top) + 6;
        if (dR > oL && dL < oR && dBot > oT && dTop < GROUND) {
          dead = true; break;
        }
        // Ficou para trás sem bater = pulado. A chave `dinoDashSmashed` é a antiga: manter preserva o progresso salvo.
        if (!o.jumped && oR <= dL) { o.jumped = true; emitFeat('dinoDashSmashed'); }
      }

      // Draw — fundo distante, obstáculos, chão, pet (ordem de profundidade)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBgLayer(ctx, bgImgRef.current, canvas.width, canvas.height, s.bx);
      drawPlats(ctx, platImgRef.current, s.plats, GROUND);
      for (const o of s.obstacles) {
        const img = tierImgsRef.current[o.tier]?.[o.v];
        if (!img?.complete) continue;
        ctx.drawImage(img, o.x, GROUND - o.size, o.size, o.size);
      }
      const ground = groundImgRef.current;
      if (ground?.complete) drawStrip(ground, s.gx, canvas.height - GROUND_H, GROUND_W, GROUND_H);
      const pet = petImgRef.current;
      // Poeira atrás dos pés (some em movimento reduzido), depois o pet com a pose
      // da corrida: quique da passada, estica no impulso, achata no pouso.
      drawDust(ctx, s.dust, dustColors);
      if (pet?.complete) {
        const pose = runPose({ t: s.t, speed: s.speed, h: s.h, vy: s.vy, sinceLand: s.sinceLand, reduced });
        drawPet(ctx, pet, GROUND, s.h, pose, petMirror, petScaleRef.current);
      }
      if (scoreElRef.current) scoreElRef.current.textContent = String(Math.floor(s.score));

      const ch = challengeRef.current;
      const reached = !dead && !!ch && s.score >= ch.goal; // morrer no mesmo frame da meta NÃO é vitória
      if (!dead && !reached) { raf = requestAnimationFrame(tick); return; }
      if (ch) { ch.onResult(reached); return; }

      // Game over
      const score = Math.floor(s.score);
      finalSpeed.current = s.speed;
      const pts = Math.floor(score / 100);
      setFinalScore(score);
      setPrevBest(readNumber(STORAGE_KEYS.DINO_BEST, 0));
      // O que a tela mostra é o que entrou: o funil devolve o creditado (teto diário), não o pedido.
      setEarned(pts > 0 ? (onEarnPoints(pts) ?? pts) : 0);
      // C-6 (run `som-01`): `pts === 0` significa score ABAIXO de 100 — ou seja,
      // a primeira partida de quem esta aprendendo o minijogo recebia o som de
      // perder a forma. Fim de partida sem ponto e silencioso; o placar final
      // na tela e o canal.
      // C-11 (decisão do dono, 30/09/2026): vencer um minijogo NÃO é concluir
      // uma tarefa — pela R-CAT a categoria vem do EVENTO, e `playTaskComplete`
      // é a categoria de conclusão. Fica mudo até existir a categoria arcade.
      emitFeat('dinoNormalBest', score);
      onScore(score);
      setBest(prev => {
        const nb = Math.max(prev, score);
        // Recorde do jogador: é progresso, a falha AVISA.
        writeLocal(STORAGE_KEYS.DINO_BEST, String(nb));
        return nb;
      });
      try { navigator.vibrate?.(60); } catch { /* noop */ }
      setPhase('over');
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); };
  }, [phase, paused, hidden, jump, onEarnPoints, onScore, petMirror]);

  return (
    <GameRoot style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 10px)' }}>
      <GameHeader
        title={tx('Corrida com obstáculos', 'Obstacle Run')}
        sub={<span className="sm2-num">{tx('Recorde', 'Best')} {best}</span>}
        language={language}
        infoLabel={tx('Como se joga', 'How to play')}
        info={tx('Pule os inimigos! Eles ficam mais fortes com o tempo. 100 de score = 1 Bit', 'Jump the enemies! They get scarier over time. 100 score = 1 Bit')}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        exitConfirm={phase === 'playing' ? gameExitConfirm(isPt, 'da corrida') : undefined}
        onPauseChange={setPaused}
      />

      {/* O VISOR 348×192 (D-J3): a cena `minigame-dino` em `cover` atrás, o
          `<canvas>` transparente na frente desenhando o parallax e o chão a
          1×, o pet a 64 e os obstáculos. Tocar no vidro também pula. */}
      <div
        ref={stageRef}
        data-dino-stage
        style={{
          position: 'relative', flex: '1 1 0', minHeight: STAGE_MIN_H, overflow: 'hidden',
          // sangra até as bordas (o `GameRoot` tem 16 px de gutter lateral)
          margin: '0 -16px',
          background: `${DINO_SCENE.bg.replace('center/cover', 'center 40%/cover')}`,
          imageRendering: 'auto',
        }}
      >
        <canvas
          ref={canvasRef}
          width={stage.w}
          height={stage.h}
          onPointerDown={jump}
          style={{ display: 'block', width: stage.w, height: stage.h, touchAction: 'manipulation', imageRendering: 'pixelated' }}
        />
        {/* O placar é DOM, em Silkscreen 14 DENTRO do vidro, sobre a placa
            `color-mix(viewport-bg 78%)` — a voz do aparelho (D-J10 idem). */}
        <span
          aria-live="off"
          style={{
            position: 'absolute', left: 8, top: 8, padding: '2px 6px', zIndex: 2,
            fontFamily: 'var(--sm2-font-pixel)', fontSize: 'var(--sm2-text-sm)', lineHeight: 1.2,
            textTransform: 'uppercase', letterSpacing: 0, WebkitFontSmoothing: 'none',
            color: 'var(--sm2-viewport-ink)',
            backgroundColor: 'color-mix(in srgb, var(--sm2-viewport-bg) 78%, transparent)',
            borderRadius: 'var(--sm2-radius-sm)',
          }}
        >
          <span ref={scoreElRef}>0</span>
        </span>
      </div>


      {phase === 'ready' && (
        <button type="button" data-dino-start={1} onClick={() => start()}
          style={{ ...sm2Button('primary', false, 'lg'), width: '100%', minHeight: 64 }}>
          {tx('Correr', 'Run')}
        </button>
      )}
      {phase === 'over' && (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'salao')} playAgainArt={lotIconArt('jogos', 'salao')} dailyEvent="dino"
          language={language}
          outcome={prevBest > 0 && finalScore > prevBest ? 'record' : 'calm'}
          gameName={tx('Corrida com obstáculos', 'Obstacle Run')}
          title={tx('Corrida encerrada', 'Run over')}
          line={prevBest > 0 && finalScore > prevBest
            ? tx('Um novo ponto mais longe. Ele está orgulhoso.', 'A new farthest point. He is proud.')
            : tx('Ele está pronto quando você estiver.', 'He is ready when you are.')}
          hero={{ label: tx('Pontos', 'Score'), value: finalScore }}
          recordNote={isPt ? `Novo recorde, antes ${prevBest}` : `New best, was ${prevBest}`}
          strip={[
            // Primeira partida (sem recorde anterior): a célula repetiria o próprio placar.
            ...(prevBest > 0 ? [{ key: 'best', label: tx('Recorde', 'Best'), value: best, hideOnRecord: true }] : []),
          ]}
          ledger={[{ key: 'bits', kind: 'bits', value: earned }]}
          emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={getSpriteForStage(evolutionStage, demoCharacterId, 256)}
          scene={DINO_SCENE.bg}
          playAgainLabel={tx('Correr de novo', 'Run again')}
          onPlayAgain={() => { if (onReplayRound && !onReplayRound()) return; start(true); }}
          homeLabel={tx('Sair', 'Exit')}
          onHome={onExit}
          below={<RankingPanel key={finalScore} game="dino-1" saveId={rankSaveId} language={language} score={finalScore} />}
        />
      )}

      {/* O PULAR é aparelho: primário de 64 de altura e largura inteira, sem
          ícone, `onPointerDown` (reflexo — não espera o `click`). Inerte
          antes de começar: `surface-2` + `muted`, nunca opacidade. */}
      {phase === 'playing' && (
      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
      <button
        type="button"
        onPointerDown={jump}
        disabled={phase !== 'playing'}
        aria-label={tx('Pular', 'Jump')}
        style={{ ...sm2Button('primary', phase !== 'playing', 'lg'), minHeight: 64, flex: 1, touchAction: 'manipulation', userSelect: 'none' }}
      >
        {tx('Pular', 'Jump')}
      </button>
      </div>
      )}
    </GameRoot>
  );
}
