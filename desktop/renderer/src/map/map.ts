// MAPA 3D FLUTUANTE — a casca padrão do Soulmon no desktop.
//
// A ilha do Mapa do app, por enquanto em blocos provisórios (`world.ts`),
// flutua sobre a área de trabalho numa janela transparente. Arrastar gira,
// a roda aproxima, clicar num distrito ENTRA no mapa interno dele, clicar num
// prédio abre esse prédio no Soulmon completo, clicar no Soulmon abre o menu
// de cuidado; Esc ou a seta da barra voltam à ilha. O que está FORA da ilha deixa o clique
// atravessar para o que estiver atrás (mesmo recurso da faixa do overlay).
//
// R-NOVA (docs/SOM.md): superfície nova nasce MUDA — não há som aqui.
import './map.css';
import { areaLabel, type AreaId } from '../../../../src/navigation';
import { mirrorSprite } from '../../../../src/utils/spritePose';
import { loadState, type DesktopState } from '../state';
import { petSprite, facesLeft } from '../sprites';
import { mercadoLots, arenaLots, laboratorioLots, hallLots } from '../../../../src/utils/areaSheetCopy';
import { exploracaoLots, forjaLots, jogosLots } from '../../../../src/utils/playAreaLots';
import { buildWorld, buildDistrict, PLAZA_OWNER, type Spot, type World } from './world';
import { MapRenderer, type Camera } from './renderer';

let state: DesktopState = loadState();
const isPt = () => state.language === 'pt-BR';
const t = (pt: string, en: string) => (isPt() ? pt : en);
document.documentElement.lang = isPt() ? 'pt-BR' : 'en';

const canvas = document.getElementById('map') as HTMLCanvasElement;
const areasEl = document.getElementById('areas')!;
const bar = document.getElementById('bar')!;
const hint = document.getElementById('hint')!;
const api = window.soulmonDesktop;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// --------------------------------------------------------------- o mundo
const GRAIN_KEY = 'soulmon_desktop_map_grain';
/** Px de tela por pixel do desenho: 1 = fino, 2 = pixel (padrão), 3 = bem granulado. */
let grain = Math.min(3, Math.max(1, Number(localStorage.getItem(GRAIN_KEY)) || 2));

/** O mapa na tela: a ilha principal (`district` nulo) ou o interior de um distrito. */
let district: AreaId | null = null;
let world: World = buildWorld();
let renderer: MapRenderer;
try {
  renderer = new MapRenderer(canvas);
  renderer.setMesh(world.mesh);
} catch (erro) {
  // Sem WebGL2 o mapa não existe: volta sozinho para a UI clássica em vez de uma janela vazia.
  console.error('[mapa 3D]', erro);
  api?.setUiMode?.('classic');
  throw erro;
}
renderer.resize(grain);
window.addEventListener('resize', () => renderer.resize(grain));

/** Distância que enquadra o mapa atual inteiro. */
const fit = () => 5 + world.extent * 3.8;
const cam: Camera = { yaw: 0.55, pitch: 0.56, distance: fit(), targetX: 0, targetY: -0.35, targetZ: 0 };
let yawVel = 0;

// ---------------------------------------------------------------- rótulos
const LOTES = { mercado: mercadoLots, jogos: jogosLots, arena: arenaLots, exploracao: exploracaoLots, forja: forjaLots, laboratorio: laboratorioLots, hall: hallLots };
/** Só o nome: a dica do app (`areaHint`) cita atividade que nada fora do app pode citar (R-38). */
function spotLabel(id: string): string {
  if (!district) return areaLabel(id as AreaId, isPt());
  const lotes: ReadonlyArray<{ id: string; label: string }> = LOTES[district](isPt() ? 'pt-BR' : 'en-US');
  return lotes.find(l => l.id === id)?.label ?? id;
}
const labels = new Map<string, HTMLButtonElement>();
function buildLabels() {
  labels.clear();
  focused = null;
  areasEl.replaceChildren(...world.spots.map(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.hit = '1';
    b.dataset.spot = s.id;
    b.addEventListener('click', () => choose(s));
    b.addEventListener('focus', () => { focused = s; });
    b.addEventListener('blur', () => { if (focused === s) focused = null; });
    labels.set(s.id, b);
    return b;
  }));
}
function paintLabels() {
  for (const [id, b] of labels) b.textContent = spotLabel(id);
  areasEl.setAttribute('aria-label', district ? areaLabel(district, isPt()) : t('Mapa', 'Map'));
}

// ------------------------------------------------------- entrar e sair
const MERGULHO_MS = 380;
/** A câmera a caminho: aproxima de `spot`, troca o mapa no meio e abre de novo. */
let dive: { start: number; swapped: boolean; to: AreaId | null; from: { x: number; y: number; z: number; d: number }; x: number; y: number; z: number } | null = null;

function show(to: AreaId | null) {
  const comFoco = areasEl.contains(document.activeElement) || document.activeElement === backBtn;
  district = to;
  world = to ? buildDistrict(to) : buildWorld();
  renderer.setMesh(world.mesh);
  hovered = null;
  buildLabels();
  paintLabels();
  paintBar();
  // Pelo teclado, o foco segue para o mapa novo em vez de se perder com os botões que saíram.
  if (comFoco) areasEl.querySelector('button')?.focus();
}
function goInto(to: AreaId | null, spot?: Spot) {
  if (dive || to === district) return;
  yawVel = 0;
  dive = { start: performance.now(), swapped: false, to, from: { x: cam.targetX, y: cam.targetY, z: cam.targetZ, d: cam.distance }, x: spot?.x ?? 0, y: spot?.y ?? cam.targetY, z: spot?.z ?? 0 };
}
/** Um passo da viagem; com "reduzir movimento" a troca é seca. */
function stepDive(now: number, motion: boolean) {
  if (!dive) return;
  const k = motion ? Math.min(1, (now - dive.start) / MERGULHO_MS) : 1;
  const e = k * k * (3 - 2 * k);
  if (!dive.swapped) {
    // Entrando, mergulha; saindo, recua.
    const f = dive.from, longe = dive.to ? f.d * 0.35 : f.d * 1.4;
    cam.targetX = f.x + (dive.x - f.x) * e; cam.targetY = f.y + (dive.y - f.y) * e; cam.targetZ = f.z + (dive.z - f.z) * e;
    cam.distance = f.d + (longe - f.d) * e;
    if (k < 1) return;
    show(dive.to);
    dive.swapped = true; dive.start = now;
    cam.targetX = 0; cam.targetY = -0.35; cam.targetZ = 0;
    // De dentro, quase de frente e mais do alto: os prédios de trás não somem atrás dos da frente.
    cam.yaw = dive.to ? 0.3 : 0.55; cam.pitch = dive.to ? 0.78 : 0.56;
    if (motion) { cam.distance = fit() * (dive.to ? 1.4 : 0.45); return; }
  }
  const de = fit() * (dive.to ? 1.4 : 0.45);
  cam.distance = de + (fit() - de) * (motion ? e : 1);
  if (k >= 1) dive = null;
}

// ------------------------------------------------------------------ barra
const ICON = {
  grain: '<path d="M4 4h4v4H4zM10 10h4v4h-4zM16 16h4v4h-4zM16 4h4v4h-4zM4 16h4v4H4z"/>',
  pin: '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',
  classic: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M3 20h18"/>',
  app: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  min: '<path d="M5 18h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
let pinned = false;
const barButtons: Array<{ el: HTMLButtonElement; pt: string; en: string }> = [];
function barButton(icon: keyof typeof ICON, pt: string, en: string, run: (el: HTMLButtonElement) => void): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`;
  el.addEventListener('click', () => run(el));
  bar.appendChild(el);
  barButtons.push({ el, pt, en });
  return el;
}
const grip = document.createElement('span');
grip.className = 'grip';
const backBtn = barButton('back', 'Voltar para o mapa', 'Back to the map', () => goInto(null));
bar.appendChild(grip);
barButton('grain', 'Mudar o grão do desenho', 'Change drawing grain', () => {
  grain = grain >= 3 ? 1 : grain + 1;
  localStorage.setItem(GRAIN_KEY, String(grain));
  renderer.resize(grain);
});
const pinBtn = barButton('pin', 'Manter por cima das janelas', 'Keep above other windows', () => {
  pinned = !pinned;
  pinBtn.setAttribute('aria-pressed', String(pinned));
  api?.setPinned?.(pinned);
});
pinBtn.setAttribute('aria-pressed', 'false');
barButton('app', 'Abrir o Soulmon completo', 'Open full Soulmon', () => api?.openFullApp());
barButton('classic', 'Voltar para a interface clássica', 'Switch to classic interface', () => api?.setUiMode?.('classic'));
barButton('min', 'Minimizar', 'Minimize', () => api?.windowControl?.('minimize'));
barButton('close', 'Fechar o Soulmon', 'Close Soulmon', () => api?.quit());
function paintBar() {
  backBtn.hidden = !district;
  grip.textContent = district ? areaLabel(district, isPt()) : 'SOULMON';
  grip.title = t('Arraste para mover a janela', 'Drag to move the window');
  for (const b of barButtons) { const s = t(b.pt, b.en); b.el.title = s; b.el.setAttribute('aria-label', s); }
}

// Mover a janela: arrasto manual (e não `-webkit-app-region`), porque região de
// arrasto engole o mousemove e a janela, que é atravessável, nunca saberia que
// o ponteiro chegou nela.
let moving: { x: number; y: number } | null = null;
grip.addEventListener('pointerdown', e => { moving = { x: e.screenX, y: e.screenY }; grip.setPointerCapture(e.pointerId); });
grip.addEventListener('pointermove', e => {
  if (!moving) return;
  api?.moveWindowBy?.(e.screenX - moving.x, e.screenY - moving.y);
  moving = { x: e.screenX, y: e.screenY };
});
const stopMoving = () => { moving = null; };
grip.addEventListener('pointerup', stopMoving);
grip.addEventListener('pointercancel', stopMoving);

// ---------------------------------------------------------------- Soulmon
const PET_HEIGHT = 1.3;
const pet = { ang: 1.2, dir: 1 as 1 | -1, walking: true, until: 0, x: 0, z: 0 };
function applyPet() { renderer.setSprite(petSprite(state.stage, state.demoCharacterId)); }

// ------------------------------------------------------------ interação
let pointer: { x: number; y: number } | null = null;
let drag: { x: number; y: number; moved: boolean } | null = null;
let hovered: Spot | 'pet' | null = null;
let focused: Spot | null = null;
let lastInput = -1e9;
let interactive = false;

function pick(x: number, y: number): Spot | 'pet' | null {
  const p = renderer.project(pet.x, PET_HEIGHT / 2, pet.z);
  const half = (PET_HEIGHT / 2) * p.scale;
  if (Math.abs(x - p.x) < half * 0.8 && Math.abs(y - p.y) < half) return 'pet';
  // O lugar cujo CENTRO está mais perto do ponteiro, e não o mais próximo da câmera: assim o prédio de trás segue clicável.
  let best: Spot | null = null, menor = 1;
  for (const s of world.spots) {
    const c = renderer.project(s.x, s.y + s.top * 0.5, s.z);
    const r = Math.max(s.radius, s.top * 0.6) * c.scale;
    const d = Math.hypot(x - c.x, y - c.y) / r;
    if (d < menor) { menor = d; best = s; }
  }
  return best;
}

function choose(s: Spot) {
  if (dive) return;
  if (!district) { goInto(s.id as AreaId, s); return; }
  api?.openArea?.(`${district}/${s.id}`);
  // O Soulmon corre para o lado do prédio escolhido.
  const target = Math.atan2(s.z - world.walk.z, s.x - world.walk.x);
  const diff = Math.atan2(Math.sin(target - pet.ang), Math.cos(target - pet.ang));
  pet.dir = diff >= 0 ? 1 : -1;
  pet.walking = true;
  pet.until = performance.now() + Math.min(4000, (Math.abs(diff) / 0.5) * 1000);
}

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, moved: false };
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('dragging');
  yawVel = 0;
});
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  drag.moved = true;
  cam.yaw -= dx * 0.008;
  cam.pitch = Math.min(1.05, Math.max(0.22, cam.pitch + dy * 0.005));
  yawVel = -dx * 0.008 * 30;
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e: PointerEvent) => {
  if (!drag) return;
  const wasClick = !drag.moved;
  drag = null;
  canvas.classList.remove('dragging');
  if (!wasClick || e.type === 'pointercancel') return;
  const hit = pick(e.clientX, e.clientY);
  if (hit === 'pet') api?.openMenu(e.clientX);
  else if (hit) choose(hit);
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (!dive) cam.distance = Math.min(fit() * 1.4, Math.max(fit() * 0.55, cam.distance + Math.sign(e.deltaY) * 1.2));
  lastInput = performance.now();
}, { passive: false });

document.addEventListener('mousemove', e => {
  pointer = { x: e.clientX, y: e.clientY };
  lastInput = performance.now();
  document.body.classList.add('inside');
});
document.addEventListener('mouseleave', () => {
  pointer = null;
  document.body.classList.remove('inside');
  if (interactive && !drag && !moving) { interactive = false; api?.setInteractive(false); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && district) goInto(null);
  else if (e.key === 'ArrowLeft') cam.yaw -= 0.15;
  else if (e.key === 'ArrowRight') cam.yaw += 0.15;
  else if (e.key === 'ArrowUp') cam.pitch = Math.min(1.05, cam.pitch + 0.06);
  else if (e.key === 'ArrowDown') cam.pitch = Math.max(0.22, cam.pitch - 0.06);
  else return;
  lastInput = performance.now();
});

// -------------------------------------------------------------- o quadro
let last = performance.now();
let skip = false;
function frame(now: number) {
  // Parado (sem ponteiro, sem arrasto, sem foco) o mapa desenha quadro sim, quadro não: é um enfeite da área
  // de trabalho ligado o dia inteiro, e não deve disputar a GPU com o que a pessoa está fazendo.
  skip = !skip && !drag && !dive && !moving && !focused && now - lastInput > 2000;
  if (skip) { requestAnimationFrame(frame); return; }
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const motion = !reduced.matches;

  stepDive(now, motion);

  // Câmera: inércia do arrasto; parada há um tempo, gira devagar sozinha.
  if (!drag) {
    cam.yaw += yawVel * dt;
    yawVel *= Math.pow(0.04, dt);
    // Com o ponteiro na janela ela fica parada: nenhum distrito foge de baixo do cursor.
    if (motion && !focused && !pointer && now - lastInput > 4000) cam.yaw += 0.07 * dt;
  }

  // Soulmon passeando em volta do cristal.
  if (now > pet.until) {
    pet.walking = motion && !state.sleeping && Math.random() < 0.6;
    if (Math.random() < 0.4) pet.dir = pet.dir === 1 ? -1 : 1;
    pet.until = now + 2500 + Math.random() * 5000;
  }
  if (pet.walking && !state.sleeping) pet.ang += pet.dir * 0.45 * dt;
  pet.x = world.walk.x + Math.cos(pet.ang) * world.walk.r;
  pet.z = world.walk.z + Math.sin(pet.ang) * world.walk.r;
  // Para onde ele anda NA TELA: a tangente do círculo projetada no eixo direito da câmera.
  const r = renderer.screenRight;
  const goingLeft = (-Math.sin(pet.ang) * r[0] + Math.cos(pet.ang) * r[2]) * pet.dir < 0;
  const flip = mirrorSprite(goingLeft, facesLeft(state.stage, state.demoCharacterId), state.spritePose.flipX);
  const hop = pet.walking && motion ? Math.abs(Math.sin(now * 0.012)) * 0.05 : 0;

  const target = focused ?? (hovered && hovered !== 'pet' ? hovered : null);
  const hoverIndex = target ? world.spots.indexOf(target) + 1 : hovered === 'pet' ? PLAZA_OWNER : 0;
  const alpha = renderer.render(cam, now / 1000, hoverIndex, motion,
    { x: pet.x, y: 0.02 + hop, z: pet.z, height: PET_HEIGHT, flip, dim: state.sleeping ? 0.55 : 1 }, pointer);

  // Quem está sob o ponteiro, e se o clique é nosso ou do que está atrás.
  const overUi = pointer ? !!document.elementFromPoint(pointer.x, pointer.y)?.closest('[data-hit]') : false;
  hovered = pointer && !drag && !dive && !overUi ? pick(pointer.x, pointer.y) : drag ? hovered : null;
  canvas.classList.toggle('over-area', !!hovered && !drag);
  const want = !!drag || !!moving || overUi || alpha > 0 || !!hovered;
  if (want !== interactive) { interactive = want; api?.setInteractive(want); }

  for (const s of world.spots) {
    const b = labels.get(s.id)!;
    const p = renderer.project(s.x, s.y + s.top + 0.08, s.z);
    b.style.transform = `translate(-50%, -100%) translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    b.classList.toggle('on', s === target);
    b.style.zIndex = s === target ? '3' : String(1000 - Math.round(p.depth * 10));
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------- boot
function repaint() {
  document.documentElement.lang = isPt() ? 'pt-BR' : 'en';
  paintLabels();
  paintBar();
  applyPet();
}
buildLabels();
repaint();
requestAnimationFrame(frame);

api?.onStateChanged(() => { state = loadState(); repaint(); });
void api?.uiInfo?.().then(info => {
  pinned = info.pinned;
  pinBtn.setAttribute('aria-pressed', String(pinned));
});

const HINT_KEY = 'soulmon_desktop_map_hint';
if (!localStorage.getItem(HINT_KEY)) {
  hint.textContent = t('Arraste para girar. Clique num distrito para entrar nele.', 'Drag to rotate. Click a district to step inside.');
  window.setTimeout(() => hint.classList.add('open'), 800);
  window.setTimeout(() => { hint.classList.remove('open'); localStorage.setItem(HINT_KEY, '1'); }, 9000);
}
