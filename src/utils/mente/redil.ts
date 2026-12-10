/**
 * HUNT (id `redil`) — minigame de planejamento (pedido do dono, S38b b; revisão 09/12/2026 em `D:\Orquestracao\HUNT-REVISAO.md`).
 * Um Soulmon SELVAGEM anda num campo hexagonal. A cada turno o jogador desativa UMA casa; depois o selvagem anda 1 casa pelo caminho
 * mais curto até a borda (empate sorteado; SEMPRE a melhor rota). Ele escapou ao pisar na borda; foi preso quando não há mais caminho até a borda.
 * Tudo aqui é PURO e determinístico pela semente (`rng`); a tela só desenha.
 *
 * Grade "odd-q" (topo plano, colunas ímpares descidas meio passo), índice = linha * w + coluna. Quatro tipos de casa:
 *  active   livre: o selvagem anda e o jogador pode bloquear;
 *  inactive bloqueada (fixa, ou colocada pelo jogador em `blocks`);
 *  super    fixa que o jogador NÃO bloqueia, mas o selvagem pisa normalmente;
 *  hole     buraco, só no interior (nunca é borda): age como inativa.
 */
export type Rng = () => number;
export type RedilCell = 'active' | 'inactive' | 'super' | 'hole';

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

/** Onde o selvagem pisa: casa ativa ou superativa, não bloqueada (D-68: nunca em inativa nem buraco). */
const wildCanEnter = (b: RedilBoard, i: number): boolean => (b.cells[i] === 'active' || b.cells[i] === 'super') && !b.blocks.includes(i);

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
  cell >= 0 && cell < b.cells.length && b.cells[cell] === 'active' && cell !== b.wild && !b.blocks.includes(cell);

/** Um turno: o bloqueio entra, depois o selvagem anda (ou fica preso). Jogada inválida devolve o mesmo tabuleiro. */
export function playTurn(b: RedilBoard, cell: number, rng: Rng): { board: RedilBoard; status: RedilStatus; valid: boolean } {
  if (!canBlock(b, cell)) return { board: b, status: 'playing', valid: false };
  const blocked: RedilBoard = { ...b, blocks: [...b.blocks, cell] };
  const step = wildStep(blocked, rng);
  if (step === null) return { board: blocked, status: 'captured', valid: true };
  const board = { ...blocked, wild: step };
  return { board, status: isBorder(b.w, b.h, step) ? 'escaped' : 'playing', valid: true };
}

/** Tabuleiro 9×9 (D-108, como os 6 prints do Dolly); o selvagem nasce no centro (>= 4 passos de qualquer borda). */
export const REDIL_COLS = 9;
export const REDIL_ROWS = 9;
export const REDIL_MIN_START_DIST = 4;
/** Obstáculos fixos por campo (buracos + superativas): 14..16 em TODOS os níveis (os prints do Dolly têm 15 a 17 de 81 casas). Decisão do dono (D-108):
 *  o obstáculo fixo é BURACO (casa sem tile); as inativas só existem como bloqueio do jogador. A dificuldade sobe pelo ESPALHAMENTO: superativas 1 (níveis 1-3) -> 2 e a
 *  fração de buracos soltos pelo campo todo sobe 25% por nível; o resto fica a até 3 passos do selvagem, onde forma paredes parciais. Buracos nunca na borda. */
export const REDIL_OBSTACLES = [14, 16] as const;

/** Passos até a borda mais próxima (Infinity = sem caminho). */
export function distToBorder(b: RedilBoard): number {
  const seen = new Set([b.wild]);
  let fr = [b.wild];
  for (let d = 0; fr.length; d++) {
    if (d > 0 && fr.some(i => isBorder(b.w, b.h, i))) return d;
    const nx: number[] = [];
    for (const i of fr) for (const n of neighbors(b.w, b.h, i)) if (wildCanEnter(b, n) && !seen.has(n)) { seen.add(n); nx.push(n); }
    fr = nx;
  }
  return Infinity;
}

/** Jogador "razoável" (guloso): bloqueia a casa que mais afasta o selvagem da borda (captura, se der); empate = a mais perto dele. `null` = nada a bloquear. */
export function redilBotMove(b: RedilBoard): number | null {
  let best: number | null = null, bd = -1, bp = -Infinity;
  for (let i = 0; i < b.cells.length; i++) {
    if (!canBlock(b, i)) continue;
    const d = distToBorder({ ...b, blocks: [...b.blocks, i] });
    const perto = -Math.hypot((i % b.w) - (b.wild % b.w), (Math.floor(i / b.w) - Math.floor(b.wild / b.w)) * 0.8);
    if (d > bd || (d === bd && perto > bp)) { bd = d; bp = perto; best = i; }
  }
  return best;
}
/** O bot prende o selvagem deste tabuleiro? (selvagem sorteado pela `rng`). */
export function botWins(b: RedilBoard, rng: Rng): boolean {
  for (let t = 0; t < b.cells.length; t++) {
    const m = redilBotMove(b);
    if (m === null) return false;
    const r = playTurn(b, m, rng);
    if (r.status !== 'playing') return r.status === 'captured';
    b = r.board;
  }
  return false;
}
/** Semente curta e determinística para os testes do gerador (não depende do `rng` do jogador, que não deve ser consumido de forma diferente). */
const lcg = (seed: number): Rng => { let a = seed >>> 0; return () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296); };

/** Nível 1 só vale se o bot vence 3 vezes (sementes diferentes); 2-3, 2; do 4 em diante, 1. */
export function redilForLevel(level: number, rng: Rng, w = REDIL_COLS, h = REDIL_ROWS): RedilBoard {
  const pick = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const center = Math.floor(h / 2) * w + Math.floor(w / 2);
  const keep = new Set([center, ...neighbors(w, h, center)]);
  const d1 = new Set(keep), ring = new Set<number>();
  for (const i of [...d1]) for (const n of neighbors(w, h, i)) if (!d1.has(n)) ring.add(n); // 2 passos
  for (const i of [...ring]) for (const n of neighbors(w, h, i)) if (!d1.has(n) && !ring.has(n)) ring.add(n); // 3 passos
  const runs = level === 1 ? 3 : level <= 3 ? 2 : 1; // D-108b: TODO campo é vencível pelo bot guloso, inclusive do nível 6 em diante
  for (let attempt = 0; attempt < 300; attempt++) {
    const supers = level < 4 ? 1 : 2;
    const holes = pick(...REDIL_OBSTACLES) - supers; // D-108: obstáculo fixo = buraco (casa sem tile)
    const cells: RedilCell[] = Array(w * h).fill('active');
    const shuffled = (xs: number[]) => { for (let k = xs.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [xs[k], xs[j]] = [xs[j], xs[k]]; } return xs; };
    const inner = Array.from({ length: w * h }, (_, i) => i).filter(i => !keep.has(i) && !isBorder(w, h, i));
    shuffled(inner.filter(i => !ring.has(i))).slice(0, supers).forEach(i => { cells[i] = 'super'; });
    const far = Math.round(holes * Math.min(1, (level - 1) * 0.25)); // soltos pelo campo todo
    shuffled(inner.filter(i => ring.has(i) && cells[i] === 'active')).slice(0, holes - far).forEach(i => { cells[i] = 'hole'; });
    shuffled(inner.filter(i => cells[i] === 'active')).slice(0, far).forEach(i => { cells[i] = 'hole'; });
    const b: RedilBoard = { w, h, cells, blocks: [], wild: center };
    if (distToBorder(b) >= REDIL_MIN_START_DIST && Array.from({ length: runs }, (_, k) => k).every(k => botWins(b, lcg(attempt * 7 + k + 1)))) return b;
  }
  if (level > 1) return redilForLevel(level - 1, rng, w, h); // limite de tentativas: cai para o nível anterior (validado)
  console.warn('redilForLevel: 300 tentativas sem tabuleiro com saída no nível 1; devolvendo campo vazio');
  return { w, h, cells: Array(w * h).fill('active'), blocks: [], wild: center };
}
