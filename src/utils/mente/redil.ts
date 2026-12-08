/**
 * REDIL (id `redil`) — minigame de planejamento (pedido do dono, S38b b; regras em `docs/SPEC-S38B-DUNGEON-BOSS-E-MINIGAME-REDE.md`).
 * Um Soulmon SELVAGEM anda num campo hexagonal. A cada turno o jogador coloca UM bloqueio; depois o selvagem anda 1 casa pelo caminho
 * mais curto até a borda (empate sorteado). Ele escapou ao pisar na borda; foi preso quando não há mais caminho até a borda.
 * Tudo aqui é PURO e determinístico pela semente (`rng`); a tela só desenha.
 *
 * Grade "odd-q" (topo plano, colunas ímpares descidas meio passo), índice = linha * w + coluna. É a mesma malha hexagonal de 6 vizinhos das coordenadas
 * axiais; o deslocamento só poupa a conversão. Água (casa escura): o selvagem NÃO entra e o jogador não bloqueia (D-68, dono 07/12). Tronco/pedra/cerca: fixos, já bloqueiam.
 */
export type Rng = () => number;
export type RedilCell = 'grass' | 'water' | 'tree' | 'rock' | 'fence';

export interface RedilBoard {
  w: number;
  h: number;
  cells: readonly RedilCell[];
  /** Casas bloqueadas pelo jogador. */
  blocks: readonly number[];
  /** Casa do Soulmon selvagem. */
  wild: number;
}
export type RedilStatus = 'playing' | 'captured' | 'escaped';

/** Recompensa (decisão do dono): 2 Bits por captura, máx. 20 por sessão (dentro dos 75/dia da categoria jogos, pelo funil do App). */
export const REDIL_BITS_PER_CAPTURE = 2;
export const REDIL_MAX_BITS = 20;
export const redilBits = (captures: number): number => Math.max(0, Math.min(REDIL_MAX_BITS, Math.floor(captures) * REDIL_BITS_PER_CAPTURE));

/** Malha hexagonal "odd-q" (topo plano, colunas ímpares descidas meio passo): casa com a arte isométrica dos tiles. */
export function neighbors(w: number, h: number, i: number): number[] {
  const r = Math.floor(i / w);
  const c = i % w;
  const d = c % 2 === 0
    ? [[1, -1], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 0]]
    : [[1, 0], [1, 1], [0, -1], [0, 1], [-1, 0], [-1, 1]];
  const out: number[] = [];
  for (const [dc, dr] of d) {
    const cc = c + dc;
    const rr = r + dr;
    if (cc >= 0 && cc < w && rr >= 0 && rr < h) out.push(rr * w + cc);
  }
  return out;
}
export const isBorder = (w: number, h: number, i: number): boolean => {
  const r = Math.floor(i / w);
  const c = i % w;
  return r === 0 || r === h - 1 || c === 0 || c === w - 1;
};

/** Onde o selvagem pisa: só grama livre. A água é casa escura na tela e o dono a lê como bloco (D-68). */
const wildCanEnter = (b: RedilBoard, i: number): boolean => b.cells[i] === 'grass' && !b.blocks.includes(i);

/** Próximo passo do selvagem: BFS até a borda mais próxima, empate sorteado. `null` = sem caminho (preso). */
export function wildStep(b: RedilBoard, rng: Rng): number | null {
  const prev = new Map<number, number>([[b.wild, -1]]);
  let frontier = [b.wild];
  while (frontier.length) {
    const hit = frontier.filter(i => i !== b.wild && isBorder(b.w, b.h, i));
    if (hit.length) {
      let t = hit[Math.floor(rng() * hit.length)];
      while (prev.get(t) !== b.wild) t = prev.get(t) as number;
      return t;
    }
    const next: number[] = [];
    for (const i of frontier) {
      // vizinhos em ordem sorteada: desempata entre caminhos de mesmo tamanho
      const ns = neighbors(b.w, b.h, i).filter(n => wildCanEnter(b, n) && !prev.has(n));
      for (let k = ns.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [ns[k], ns[j]] = [ns[j], ns[k]]; }
      for (const n of ns) { prev.set(n, i); next.push(n); }
    }
    frontier = next;
  }
  return null;
}

export const canBlock = (b: RedilBoard, cell: number): boolean =>
  cell >= 0 && cell < b.cells.length && b.cells[cell] === 'grass' && cell !== b.wild && !b.blocks.includes(cell);

/** Um turno: o bloqueio entra, depois o selvagem anda (ou fica preso). Jogada inválida devolve o mesmo tabuleiro. */
export function playTurn(b: RedilBoard, cell: number, rng: Rng): { board: RedilBoard; status: RedilStatus; valid: boolean } {
  if (!canBlock(b, cell)) return { board: b, status: 'playing', valid: false };
  const blocked: RedilBoard = { ...b, blocks: [...b.blocks, cell] };
  const step = wildStep(blocked, rng);
  if (step === null) return { board: blocked, status: 'captured', valid: true };
  const board = { ...blocked, wild: step };
  return { board, status: isBorder(b.w, b.h, step) ? 'escaped' : 'playing', valid: true };
}

/** Tabuleiro do nível: `REDIL_COLS`×`REDIL_ROWS` (8×17) com obstáculos fixos (inclusive na borda, onde fecham saídas); a cada nível entram menos, até o piso. Sempre começa com caminho até a borda. */
export const REDIL_FIXED_START = 30;
export const REDIL_FIXED_FLOOR = 12;
/** Malha vertical (mais linhas que colunas) para aproveitar a tela 9:16; configurável. */
export const REDIL_COLS = 8;
export const REDIL_ROWS = 17;

export function redilForLevel(level: number, rng: Rng, w = REDIL_COLS, h = REDIL_ROWS): RedilBoard {
  const scale = (w * h) / 63; // obstáculos calibrados em 9x7
  const fixed = Math.round(Math.max(REDIL_FIXED_FLOOR, REDIL_FIXED_START - 2 * (level - 1)) * scale);
  const center = Math.floor(h / 2) * w + Math.floor(w / 2);
  const keep = new Set([center, ...neighbors(w, h, center)]);
  for (let attempt = 0; attempt < 50; attempt++) {
    const cells: RedilCell[] = Array(w * h).fill('grass');
    const free = Array.from({ length: w * h }, (_, i) => i).filter(i => !keep.has(i));
    for (let k = free.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [free[k], free[j]] = [free[j], free[k]]; }
    const kinds: RedilCell[] = ['tree', 'rock', 'fence'];
    free.slice(0, fixed).forEach((i, n) => { cells[i] = kinds[n % 3]; });
    free.slice(fixed, fixed + Math.round(3 * scale)).forEach(i => { cells[i] = 'water'; });
    const b: RedilBoard = { w, h, cells, blocks: [], wild: center };
    if (wildStep(b, () => 0) !== null) return b;
  }
  console.warn('redilForLevel: 50 tentativas sem tabuleiro com saída; devolvendo campo vazio');
  return { w, h, cells: Array(w * h).fill('grass'), blocks: [], wild: center };
}
