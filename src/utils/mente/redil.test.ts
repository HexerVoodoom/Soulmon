import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../oracle/base';
import { redilForLevel, playTurn, wildStep, neighbors, isBorder, canBlock, redilBits, REDIL_MAX_BITS, type RedilBoard, type RedilCell } from './redil';

const vazio = (w = 5, h = 5, over: Record<number, RedilCell> = {}): RedilBoard => {
  const cells = Array<RedilCell>(w * h).fill('grass');
  for (const [i, k] of Object.entries(over)) cells[Number(i)] = k;
  return { w, h, cells, blocks: [], wild: Math.floor(h / 2) * w + Math.floor(w / 2) };
};

describe('Redil — regras puras', () => {
  it('cada casa interior tem 6 vizinhos (malha hexagonal) e a borda é reconhecida', () => {
    expect(neighbors(9, 7, 3 * 9 + 4)).toHaveLength(6);
    expect(neighbors(9, 7, 4 * 9 + 4)).toHaveLength(6);
    expect(isBorder(9, 7, 0)).toBe(true);
    expect(isBorder(9, 7, 3 * 9 + 4)).toBe(false);
  });
  it('o selvagem segue o caminho mais curto até a borda e escapa ao pisar nela', () => {
    let b = vazio();
    const rng = mulberry32(1);
    let status = 'playing';
    for (let i = 0; i < 6 && status === 'playing'; i++) {
      // bloqueia sempre uma casa longe do selvagem (que não atrapalha)
      const alvo = [0, 1, 2, 3, 4].find(c => canBlock(b, c))!;
      const r = playTurn(b, alvo, rng);
      b = r.board; status = r.status;
    }
    expect(status).toBe('escaped');
  });
  it('cada passo do selvagem reduz em exatamente 1 a distância até a borda mais próxima', () => {
    const dist = (b: RedilBoard, from: number): number => {
      const seen = new Set([from]);
      let fr = [from];
      for (let d = 0; fr.length; d++) {
        if (fr.some(i => isBorder(b.w, b.h, i))) return d;
        const nx: number[] = [];
        for (const i of fr) for (const n of neighbors(b.w, b.h, i)) if (!seen.has(n)) { seen.add(n); nx.push(n); }
        fr = nx;
      }
      return Infinity;
    };
    let b = vazio(9, 9);
    const rng = mulberry32(7);
    let d = dist(b, b.wild);
    expect(d).toBe(4);
    while (d > 0) {
      const s = wildStep(b, rng)!;
      expect(neighbors(b.w, b.h, b.wild)).toContain(s);
      expect(dist(b, s)).toBe(d - 1);
      b = { ...b, wild: s };
      d -= 1;
    }
  });
  it('vitória por isolamento: sem caminho até a borda = preso', () => {
    const b = vazio(5, 5);
    // cerca o selvagem (centro 12) com blocos em todos os vizinhos menos um e fecha o último
    const ns = neighbors(5, 5, b.wild);
    const quase: RedilBoard = { ...b, blocks: ns.slice(1) };
    const r = playTurn(quase, ns[0], mulberry32(2));
    expect(r.status).toBe('captured');
  });
  it('jogada inválida não muda nada: água, fixo, o próprio selvagem e casa já bloqueada', () => {
    const b = vazio(5, 5, { 0: 'water', 1: 'tree' });
    expect(canBlock(b, 0)).toBe(false);
    expect(canBlock(b, 1)).toBe(false);
    expect(canBlock(b, b.wild)).toBe(false);
    expect(playTurn(b, 0, mulberry32(3))).toEqual({ board: b, status: 'playing', valid: false });
    const c = playTurn(b, 2, mulberry32(3)).board;
    expect(canBlock(c, 2)).toBe(false);
  });
  it('D-68: o selvagem não pula em casa escura (água): só água até a borda = preso', () => {
    const w = 5, h = 5;
    // só água entre o selvagem e a borda à esquerda; o resto é pedra
    const over: Record<number, RedilCell> = {};
    for (let i = 0; i < w * h; i++) if (i !== 12 && !isBorder(w, h, i)) over[i] = 'rock';
    over[11] = 'water';
    const b = vazio(w, h, over);
    expect(wildStep(b, () => 0)).toBeNull();
    for (let s = 1; s <= 50; s++) {
      const lv = redilForLevel(1 + (s % 10), mulberry32(s));
      let board = lv;
      for (let t = 0; t < 20; t++) {
        const free = board.cells.map((_, i) => i).filter(i => canBlock(board, i));
        if (!free.length) break;
        const r = playTurn(board, free[t % free.length], mulberry32(s + t));
        expect(r.board.cells[r.board.wild]).toBe('grass');
        board = r.board;
        if (r.status !== 'playing') break;
      }
    }
  });
  it('é determinístico pela semente e o nível sempre começa com caminho até a borda', () => {
    for (let lv = 1; lv <= 12; lv++) {
      const a = redilForLevel(lv, mulberry32(lv * 7));
      expect(a).toEqual(redilForLevel(lv, mulberry32(lv * 7)));
      expect(wildStep(a, () => 0)).not.toBeNull();
      expect(a.cells[a.wild]).toBe('grass');
    }
  });
  it('dificuldade progressiva: menos obstáculos fixos a cada nível até o piso', () => {
    const n = (lv: number) => redilForLevel(lv, mulberry32(5)).cells.filter(c => c === 'tree' || c === 'rock' || c === 'fence').length;
    expect(n(1)).toBeGreaterThan(n(8));
    expect(n(12)).toBe(n(30));
  });
  it('recompensa: 2 Bits por captura, no máximo 20 por sessão', () => {
    expect(redilBits(0)).toBe(0);
    expect(redilBits(3)).toBe(6);
    expect(redilBits(99)).toBe(REDIL_MAX_BITS);
  });
});
