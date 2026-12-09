import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../oracle/base';
import { botWins, redilForLevel, playTurn, wildStep, neighbors, isBorder, canBlock, redilBits, distToBorder, redilBotMove, REDIL_MAX_BITS, REDIL_COLS, REDIL_ROWS, type RedilBoard, type RedilCell } from './redil';

const vazio = (w = 5, h = 5, over: Record<number, RedilCell> = {}): RedilBoard => {
  const cells = Array<RedilCell>(w * h).fill('active');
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
  it('jogada inválida não muda nada: buraco, inativa, SUPERATIVA, o próprio selvagem e casa já bloqueada', () => {
    const b = vazio(5, 5, { 0: 'hole', 1: 'inactive', 3: 'super' });
    expect(canBlock(b, 0)).toBe(false);
    expect(canBlock(b, 1)).toBe(false);
    expect(canBlock(b, 3)).toBe(false);
    expect(canBlock(b, b.wild)).toBe(false);
    expect(playTurn(b, 0, mulberry32(3))).toEqual({ board: b, status: 'playing', valid: false });
    const c = playTurn(b, 2, mulberry32(3)).board;
    expect(canBlock(c, 2)).toBe(false);
  });
  it('D-68: o selvagem não pula em casa escura (buraco): só buraco até a borda = preso', () => {
    const w = 5, h = 5;
    // só água entre o selvagem e a borda à esquerda; o resto é pedra
    const over: Record<number, RedilCell> = {};
    for (let i = 0; i < w * h; i++) if (i !== 12 && !isBorder(w, h, i)) over[i] = 'inactive';
    over[11] = 'hole';
    const b = vazio(w, h, over);
    expect(wildStep(b, () => 0)).toBeNull();
    for (let s = 1; s <= 50; s++) {
      const lv = redilForLevel(1 + (s % 10), mulberry32(s));
      let board = lv;
      for (let t = 0; t < 20; t++) {
        const free = board.cells.map((_, i) => i).filter(i => canBlock(board, i));
        if (!free.length) break;
        const r = playTurn(board, free[t % free.length], mulberry32(s + t));
        expect(['active', 'super']).toContain(r.board.cells[r.board.wild]);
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
      expect(a.cells[a.wild]).toBe('active');
    }
  });
  it('tabuleiro 9x9 (D-108): 14-16 obstáculos fixos em todo nível, todos buracos (+1 a 2 superativas), só no interior; selvagem no centro a >= 4 passos', () => {
    expect([REDIL_COLS, REDIL_ROWS]).toEqual([9, 9]);
    for (const lv of [1, 2, 3, 4, 6, 10]) for (let sd = 1; sd <= 25; sd++) {
      const b = redilForLevel(lv, mulberry32(sd * 31 + lv));
      expect([b.w, b.h]).toEqual([9, 9]);
      expect(b.wild).toBe(40); // linha 4, coluna 4
      const n = (k: RedilCell) => b.cells.filter(c => c === k).length;
      expect(n('inactive')).toBe(0); // inativa só nasce do bloqueio do jogador
      expect(n('super')).toBe(lv < 4 ? 1 : 2);
      expect(n('hole') + n('super')).toBeGreaterThanOrEqual(14); expect(n('hole') + n('super')).toBeLessThanOrEqual(16);
      b.cells.forEach((c, i) => { if (c === 'hole' || c === 'super') expect(isBorder(b.w, b.h, i)).toBe(false); });
      expect(distToBorder(b)).toBeGreaterThanOrEqual(4);
    }
  });
  it('espalhamento cresce com o nível: no 1 os buracos ficam a até 3 passos do selvagem; do 5 em diante alguns caem mais longe', () => {
    const longe = (lv: number) => { let t = 0; for (let sd = 1; sd <= 40; sd++) { const b = redilForLevel(lv, mulberry32(sd)); b.cells.forEach((c, i) => { if (c === 'hole' && Math.hypot((i % 9) - 4, Math.floor(i / 9) - 4) > 3.5) t++; }); } return t; };
    expect(longe(6)).toBeGreaterThan(longe(1));
  });
  it('D-108b: todo campo, inclusive do nível 6 em diante, é vencível pelo bot guloso (alguma semente do selvagem o prende)', () => {
    for (const lv of [6, 9, 12]) for (let sd = 1; sd <= 8; sd++) {
      const b = redilForLevel(lv, mulberry32(sd * 17 + lv));
      expect(Array.from({ length: 40 }, (_, k) => k).some(k => botWins(b, mulberry32(k + 1)))).toBe(true);
    }
  });
  it('superativa: o selvagem pisa nela, o jogador não a bloqueia; buraco nunca é borda nem entrada', () => {
    const b = vazio(5, 5, { 11: 'super', 13: 'hole' });
    expect(canBlock(b, 11)).toBe(false);
    expect(canBlock(b, 13)).toBe(false);
    const solo: RedilBoard = { ...vazio(5, 5, { 6: 'inactive', 7: 'inactive', 8: 'inactive', 13: 'inactive', 17: 'inactive', 11: 'super' }), blocks: [] };
    expect(wildStep(solo, () => 0)).toBe(11); // única saída é pela superativa (11)
  });
  const guloso = (b: RedilBoard): number => redilBotMove(b)!;
  const taxaVitoria = (lv: number, n: number): number => {
    let ganhou = 0;
    for (let sd = 1; sd <= n; sd++) {
      let b = redilForLevel(lv, mulberry32(sd * 31 + lv));
      const rng = mulberry32(sd);
      for (let t = 0; t < 120; t++) {
        const r = playTurn(b, guloso(b), rng);
        b = r.board;
        if (r.status === 'captured') { ganhou++; break; }
        if (r.status === 'escaped') break;
      }
    }
    return ganhou / n;
  };
  it('balanceamento por simulação: nível 1 vencível na grande maioria; níveis altos mais difíceis', () => {
    const l1 = taxaVitoria(1, 150), l5 = taxaVitoria(5, 150), l9 = taxaVitoria(9, 150);
    expect(l1).toBeGreaterThanOrEqual(0.85);
    expect(l5).toBeLessThan(l1);
    expect(l9).toBeLessThan(l5);
  }, 60_000);
  it('recompensa: 2 Bits por captura, no máximo 20 por sessão', () => {
    expect(redilBits(0)).toBe(0);
    expect(redilBits(3)).toBe(6);
    expect(redilBits(99)).toBe(REDIL_MAX_BITS);
  });
});
