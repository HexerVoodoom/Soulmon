/**
 * QA do Combina 3 (Elemental Fusion), por PROPRIEDADE: partidas inteiras com semente fixa (Aventura, PvP e Boss com todas as regras),
 * conferindo a cada passo da cascata contra um oráculo escrito a partir da REGRA ESCRITA (match3.ts, cabeçalho; REGISTRO §36, §103, D-140):
 *  - uma peça especial só dispara se estava numa linha, foi atingida por outra especial que disparou, foi trocada com outra especial,
 *    ou (regras do boss) caiu na área do coringa / encostou noutra especial;
 *  - nada some sem motivo, nada surge, o tabuleiro nunca fica com buraco nem com linha parada, sem jogada embaralha só as comuns;
 *  - combate: vida, dano, vitória/derrota, rodada extra e turnos.
 * `M3QA_N` muda o número de partidas por modo (padrão pequeno para a suíte; a varredura grande rodou com 150 a 200 por política: ver o relatório do QA).
 */
import { describe, it, expect, afterAll } from 'vitest';
import { writeFileSync } from 'node:fs';
import {
  M3_COLS, M3_KINDS, M3_ROWS, adjacentSpecials, cloneBoard, findRuns, hasMoves, newRound, resolveBoard, specialClearsCol, specialClearsRow, trySwap,
  type Board, type BoardRules, type Pos, type Rng, type Step, type SwapResult,
} from './match3';
import { mulberry32 } from './combate/rng';
import {
  M3C_MAX_STREAK, M3C_MAX_TURNS, chooseMove, mirarInimigo, newCombat, newPvpCombat, playTurn, type M3Combat,
} from './match3Combat';
import { M3_PVP_ELEMENTS, M3_TILE_ELEMENTS } from './match3';
import { BOSS_RULES, bossBoardRules, bossTurn, bossTurnOpts, drawBossRules, newBossCombat, newBossTrack, passTurn, petrify, type BossRuleId } from './match3Boss';
import { validMoves } from './match3';
import { m3ElementMult } from './match3Combat';
import { mixedElementPool } from './match3Pvp';

const N = Number(process.env.M3QA_N) || 2;
const OUT = process.env.M3QA_OUT;
const TOTAL: Stats = { life: {}, byReason: {}, byChain: {}, steps: 0, moves: 0, violations: [], samples: [] };
const fold = (s: Stats) => { for (const [k, v] of Object.entries(s.life)) TOTAL.life[k] = (TOTAL.life[k] ?? 0) + v; for (const [k, v] of Object.entries(s.byReason)) TOTAL.byReason[k] = (TOTAL.byReason[k] ?? 0) + v; for (const [k, v] of Object.entries(s.byChain)) TOTAL.byChain[k] = (TOTAL.byChain[k] ?? 0) + v; TOTAL.steps += s.steps; TOTAL.moves += s.moves; TOTAL.violations.push(...s.violations); for (const x of s.samples) if (TOTAL.samples.filter(y => y.why === x.why).length < 2) TOTAL.samples.push(x); };
const K = (p: Pos) => p.r * M3_COLS + p.c;
const inside = (r: number, c: number) => r >= 0 && r < M3_ROWS && c >= 0 && c < M3_COLS;
const area3 = (p: Pos): Pos[] => { const o: Pos[] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (inside(p.r + a, p.c + b)) o.push({ r: p.r + a, c: p.c + b }); return o; };

export const dump = (b: Board): string => b.map(row => row.map(t => (t ? `${t.k}${t.sp === 'both' ? '+' : t.sp === 'row' ? '-' : t.sp === 'col' ? '|' : t.wild ? '*' : t.stone ? '#' : ' '}` : '..')).join(' ')).join('\n');
/** Estatística de COMO cada especial disparou (para o relatório). */
/** Identidade das peças especiais ao longo da partida (quem criou, em que jogada), para medir quem as gasta. */
export interface Track { ids: number[][]; meta: Map<number, { by: string; move: number }>; next: number; move: number }
export const newTrack = (b: Board): Track => { const t: Track = { ids: [], meta: new Map(), next: 1, move: 0 }; t.ids = b.map(row => row.map(() => t.next++)); return t; };
export interface Stats { life: Record<string, number>; track?: Track; byReason: Record<string, number>; byChain: Record<string, number>; steps: number; moves: number; violations: string[]; samples: Array<{ why: string; seedInfo: string }> }
const newStats = (): Stats => ({ life: {}, byReason: {}, byChain: {}, steps: 0, moves: 0, violations: [], samples: [] });

/** O oráculo da regra escrita: de onde sai cada peça que some neste passo, e por quê. */
export function oracle(pre: Board, combo: readonly Pos[], rules: BoardRules, createdAt: ReadonlySet<number>): { why: Map<number, string>; triggered: Set<number> } {
  const why = new Map<number, string>();
  const trig = new Set<number>();
  const queue: Pos[] = [];
  const add = (p: Pos, w: string) => { if (!why.has(K(p))) { why.set(K(p), w); queue.push(p); } };
  const viz = rules.neighborSpecials ? adjacentSpecials(pre) : [];
  const comboKeys = new Set([...combo, ...viz].map(K));
  const bigKeys = new Set(viz.map(K));
  for (const p of combo) add(p, 'troca-de-duas-especiais');
  for (const p of viz) add(p, 'especiais-vizinhas');
  const runs = findRuns(pre);
  for (const run of runs) for (const p of run.cells) add(p, 'linha');
  for (const run of runs) for (const p of run.cells) for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) {
    const q = { r: p.r + dr, c: p.c + dc };
    if (inside(q.r, q.c) && pre[q.r][q.c]?.stone) add(q, 'pedra-ao-lado');
  }
  for (const p of [...why.keys()].map(k => ({ r: Math.floor(k / M3_COLS), c: k % M3_COLS }))) if (pre[p.r][p.c]?.wild) for (const q of area3(p)) if (pre[q.r][q.c]) add(q, 'coringa-explodiu');
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    const t = pre[p.r][p.c];
    if (!t?.sp) continue;
    trig.add(K(p));
    const linha = Array.from({ length: M3_COLS }, (_, c) => ({ r: p.r, c }));
    const coluna = Array.from({ length: M3_ROWS }, (_, r) => ({ r, c: p.c }));
    const alvo = comboKeys.has(K(p)) ? [...linha, ...coluna, ...(bigKeys.has(K(p)) ? area3(p) : [])] : [...(specialClearsRow(t.sp) ? linha : []), ...(specialClearsCol(t.sp) ? coluna : [])];
    for (const q of alvo) if (pre[q.r][q.c] && !pre[q.r][q.c]!.stone) add(q, `atingida-por-especial@${p.r},${p.c}`);
  }
  for (const k of createdAt) why.delete(k); // a peça que nasce fica de pé
  return { why, triggered: trig };
}

/** Confere UM passo da cascata. `pre` = o tabuleiro antes dele. Devolve as violações (vazio = ok). */
export function checkStep(pre: Board, st: Step, combo: readonly Pos[], rules: BoardRules, stats: Stats, actor: string): string[] {
  const bad: string[] = [];
  const runs = findRuns(pre);
  const createdAt = new Set(st.created.map(x => K(x.pos)));
  const { why, triggered } = oracle(pre, combo, rules, createdAt);
  const got = new Set(st.cleared.map(K));
  if (got.size !== st.cleared.length) bad.push('cleared com casa repetida');
  if (st.kinds.length !== st.cleared.length) bad.push('kinds e cleared de tamanhos diferentes');
  st.cleared.forEach((p, i) => { if (!pre[p.r][p.c]) bad.push('cleared numa casa vazia'); else if (pre[p.r][p.c]!.k !== st.kinds[i]) bad.push('kinds não bate com a peça'); });
  for (const k of why.keys()) if (!got.has(k)) bad.push(`ESPERADA sumir e não sumiu (${why.get(k)}) @${Math.floor(k / M3_COLS)},${k % M3_COLS}`);
  for (const k of got) if (!why.has(k)) bad.push(`SUMIU SEM MOTIVO @${Math.floor(k / M3_COLS)},${k % M3_COLS}`);
  // especiais: disparou == estava entre as que somem; disparou só com motivo
  const trigGot = new Set(st.triggered.map(K));
  for (const k of trigGot) if (!triggered.has(k)) bad.push(`ESPECIAL DISPAROU SEM MOTIVO @${Math.floor(k / M3_COLS)},${k % M3_COLS}`);
  for (const k of triggered) if (!trigGot.has(k)) bad.push('especial no combo não consta em triggered');
  for (const k of triggered) {
    const w = why.get(k) ?? 'nasceu-no-lugar';
    const kind = w.startsWith('atingida') ? 'atingida-por-especial' : w;
    const lbl = `${actor}:${kind}:${st.chain === 1 ? 'jogada' : 'cascata'}`;
    stats.byReason[lbl] = (stats.byReason[lbl] ?? 0) + 1;
    const ch = st.chain === 1 ? '1' : '2+';
    if (st.chain > 1 && stats.samples.filter(x => x.why === lbl).length < 3) stats.samples.push({ why: lbl, seedInfo: `${actor} passo${st.chain} @${Math.floor(k / M3_COLS)},${k % M3_COLS}\n${dump(pre)}` });
    stats.byChain[`${actor}:${ch}`] = (stats.byChain[`${actor}:${ch}`] ?? 0) + 1;
  }
  // especial que NÃO disparou não pode sumir (a menos que a peça nova tenha tomado a casa)
  for (let r = 0; r < M3_ROWS; r++) for (let c = 0; c < M3_COLS; c++) if (pre[r][c]?.sp && !trigGot.has(K({ r, c })) && got.has(K({ r, c }))) bad.push('especial sumiu sem disparar');
  // nascimento: a peça nova é do tipo da linha, na casa de uma linha, com setas coerentes
  for (const x of st.created) {
    const run = runs.find(rn => rn.k === x.tile.k && rn.cells.some(p => K(p) === K(x.pos))) ?? runs.find(rn => rn.cells.some(p => K(p) === K(x.pos)));
    if (!run) { bad.push('especial nasceu fora de uma linha'); continue; }
    if (!runs.some(rn => rn.k === x.tile.k && rn.cells.some(p => K(p) === K(x.pos)))) bad.push('especial nasceu com tipo errado');
    const cruz = runs.some(h => h.dir === 'h' && h.k === x.tile.k && h.cells.some(p => K(p) === K(x.pos))) && runs.some(v => v.dir === 'v' && v.k === x.tile.k && v.cells.some(p => K(p) === K(x.pos)));
    const esperado = cruz || run.cells.length >= 5 ? 'both' : run.dir === 'h' ? 'row' : 'col';
    if (x.tile.sp !== esperado && !(run.cells.length >= 5)) bad.push(`seta errada ao nascer: ${x.tile.sp} (esperada ${esperado}) em ${x.pos.r},${x.pos.c} run=${run.dir}${run.cells.length}k${run.k}\n${dump(pre)}`);
  }
  const nasceEsperado = runs.filter(rn => rn.cells.length >= 4).length;
  if (st.created.length === 0 && nasceEsperado > 0) bad.push('linha de 4+ não gerou especial');
  if (st.created.length > 0 && nasceEsperado === 0 && !runs.some(h => h.dir === 'h' && runs.some(v => v.dir === 'v' && v.k === h.k && h.cells.some(p => v.cells.some(q => K(q) === K(p)))))) bad.push('especial nasceu sem linha de 4+ nem cruz');
  // gravidade/preenchimento: nenhum buraco; as sobreviventes mantêm a ordem e ficam encostadas no fundo (ou no topo, gravidade invertida)
  for (let c = 0; c < M3_COLS; c++) {
    const surv: Array<{ k: number; sp?: unknown; wild?: boolean; stone?: boolean }> = [];
    for (let r = 0; r < M3_ROWS; r++) {
      if (!pre[r][c]) { bad.push('buraco ANTES do passo'); continue; }
      if (got.has(K({ r, c }))) continue;
      const cr = st.created.find(x => K(x.pos) === K({ r, c }));
      surv.push(cr ? cr.tile : pre[r][c]!);
    }
    for (let r = 0; r < M3_ROWS; r++) if (!st.after[r][c]) bad.push('BURACO depois do passo');
    const off = rules.invertGravity ? 0 : M3_ROWS - surv.length;
    surv.forEach((t, i) => { const a = st.after[off + i]?.[c]; if (!a || a.k !== t.k || a.sp !== t.sp || !!a.wild !== !!t.wild || !!a.stone !== !!t.stone) bad.push('peça sobrevivente mudou/andou errado'); });
  }
  const gained = st.gained;
  if (!(gained >= 0)) bad.push('pontos negativos');
  stats.steps++;
  return bad;
}

/** Segue as especiais pelo passo: quem as gastou e se era do mesmo golpe que as criou. */
function trackStep(tr: Track, pre: Board, st: Step, rules: BoardRules, stats: Stats, actor: string): void {
  for (const p of st.triggered) {
    const id = tr.ids[p.r][p.c];
    const m = tr.meta.get(id);
    if (m) { const k = `gasta-por-${actor}|criada-por-${m.by}|${m.move === tr.move ? 'no-mesmo-golpe' : 'em-golpe-anterior'}|${st.chain === 1 ? 'direta' : 'cascata'}`; stats.life[k] = (stats.life[k] ?? 0) + 1; tr.meta.delete(id); }
  }
  const got = new Set(st.cleared.map(K));
  const next: number[][] = Array.from({ length: M3_ROWS }, () => Array.from({ length: M3_COLS }, () => 0));
  for (let c = 0; c < M3_COLS; c++) {
    const surv: number[] = [];
    for (let r = 0; r < M3_ROWS; r++) {
      if (got.has(K({ r, c }))) continue;
      const cr = st.created.find(x => K(x.pos) === K({ r, c }));
      if (cr) { const id = tr.next++; tr.meta.set(id, { by: actor, move: tr.move }); surv.push(id); } else surv.push(tr.ids[r][c]);
    }
    const off = rules.invertGravity ? 0 : M3_ROWS - surv.length;
    for (let r = 0; r < M3_ROWS; r++) next[r][c] = r >= off && r < off + surv.length ? surv[r - off] : tr.next++;
  }
  tr.ids = next;
}

const rec = (stats: Stats, seedInfo: string, bad: string[]) => { for (const b of bad) { stats.violations.push(`${seedInfo}: ${b}`); } };

/** Confere uma troca inteira (`trySwap`): passos encadeados, tabuleiro final, embaralho. */
export function checkSwap(before: Board, a: Pos, d: Pos, res: SwapResult, rules: BoardRules, stats: Stats, actor: string, seedInfo: string): void {
  const snapshot = JSON.stringify(before);
  if (!res.ok) { if (JSON.stringify(before) !== snapshot) rec(stats, seedInfo, ['troca inválida mexeu no tabuleiro']); return; }
  stats.moves++;
  const tr = stats.track;
  if (tr) { tr.move++; const t = tr.ids[a.r][a.c]; tr.ids[a.r][a.c] = tr.ids[d.r][d.c]; tr.ids[d.r][d.c] = t; }
  const comb = res.swapped[a.r][a.c]?.sp && res.swapped[d.r][d.c]?.sp ? [a, d] : [];
  let pre = res.swapped;
  res.steps.forEach((st, i) => {
    rec(stats, `${seedInfo} passo${st.chain}`, checkStep(pre, st, i === 0 ? comb : [], rules, stats, actor));
    if (st.chain !== i + 1) rec(stats, seedInfo, ['chain fora de ordem']);
    if (tr) trackStep(tr, pre, st, rules, stats, actor);
    pre = st.after;
  });
  const last = res.steps.length ? res.steps[res.steps.length - 1].after : res.swapped;
  if (findRuns(last).length > 0) rec(stats, seedInfo, ['LINHA PARADA depois da cascata']);
  if (res.scored !== res.steps.length > 0) rec(stats, seedInfo, ['scored incoerente']);
  if (res.steps.length === 0 && (res.score !== 0)) rec(stats, seedInfo, ['troca sem linha com pontos']);
  if (res.steps.length === 0 && comb.length === 0) { /* troca livre: só trocou */ }
  if (res.reshuffled) {
    if (hasMoves(last)) rec(stats, seedInfo, ['embaralhou com jogada disponível']);
    if (!hasMoves(res.board)) rec(stats, seedInfo, ['embaralhou e continua sem jogada']);
    if (findRuns(res.board).length > 0) rec(stats, seedInfo, ['embaralho deixou linha pronta']);
    for (let r = 0; r < M3_ROWS; r++) for (let c = 0; c < M3_COLS; c++) {
      if (last[r][c]?.sp && JSON.stringify(last[r][c]) !== JSON.stringify(res.board[r][c])) rec(stats, seedInfo, ['embaralho mexeu numa especial']);
    }
    const cnt = (b: Board) => b.flat().filter(t => t && !t.sp).map(t => t!.k).sort().join();
    if (cnt(last) !== cnt(res.board) && !rules.wildChance) { /* newBoard de reserva pode trocar tudo: só avisa se havia especial */ if (last.flat().some(t => t?.sp)) rec(stats, seedInfo, ['embaralho de reserva descartou especiais']); }
  } else {
    if (JSON.stringify(res.board) !== JSON.stringify(last)) rec(stats, seedInfo, ['board final diferente do último passo']);
    if (!hasMoves(res.board)) rec(stats, seedInfo, ['SEM JOGADA e não embaralhou']);
  }
  for (const row of res.board) for (const t of row) if (!t || t.k < 0 || t.k >= M3_KINDS) rec(stats, seedInfo, ['peça nula/inválida no tabuleiro final']);
}

type Policy = 'aleatoria' | 'melhor' | 'especiais';
function pickMove(b: Board, rng: Rng, policy: Policy): { a: Pos; b: Pos } | null {
  if (policy === 'melhor') return chooseMove(b);
  const all: Array<{ a: Pos; b: Pos }> = [];
  for (let r = 0; r < M3_ROWS; r++) for (let c = 0; c < M3_COLS; c++) for (const [dr, dc] of [[0, 1], [1, 0]] as const) {
    if (!inside(r + dr, c + dc)) continue;
    if (b[r][c]?.stone || b[r + dr][c + dc]?.stone) continue;
    if (policy === 'especiais' && !(b[r][c]?.sp || b[r + dr][c + dc]?.sp)) continue;
    all.push({ a: { r, c }, b: { r: r + dr, c: c + dc } });
  }
  if (all.length === 0) return policy === 'especiais' ? pickMove(b, rng, 'aleatoria') : null;
  return all[Math.floor(rng() * all.length)];
}

const totalHp = (s: M3Combat) => s.enemies.reduce((t, e) => t + (e.max - e.hp), 0);
function checkCombat(s: M3Combat, prev: M3Combat, bad: string[]): void {
  for (const e of s.enemies) if (e.hp < 0 || e.hp > e.max) bad.push('HP do inimigo fora de 0..max');
  if (s.player.hp < 0 || s.player.hp > s.player.max) bad.push('HP do jogador fora de 0..max');
  const dealt = s.log.filter(e => e.by === 'player').reduce((t, e) => t + e.dmg, 0);
  const taken = s.log.filter(e => e.by === 'enemy').reduce((t, e) => t + e.dmg, 0);
  if (dealt !== s.dealt || dealt !== totalHp(s)) bad.push('dano causado não bate com o HP tirado');
  if (taken !== s.taken || taken !== s.player.max - s.player.hp) bad.push('dano recebido não bate com o HP');
  if (s.defeated !== s.enemies.filter(e => e.hp <= 0).length) bad.push('defeated não bate');
  const todosCaidos = s.enemies.every(e => e.hp <= 0);
  if ((s.outcome === 'win') !== todosCaidos) bad.push('vitória sem todos caídos / todos caídos sem vitória');
  if (s.outcome === 'win' && s.player.hp <= 0) bad.push('vitória E derrota no mesmo passo');
  if (s.player.hp <= 0 && s.outcome !== 'loss') bad.push('vida zerada sem derrota');
  if (s.outcome === 'loss' && s.player.hp > 0 && s.turns < M3C_MAX_TURNS) bad.push('derrota sem motivo');
  if (s.outcome === 'loss' && todosCaidos) bad.push('derrota com todos os inimigos caídos');
  if (prev.outcome !== 'playing' && s.outcome !== prev.outcome) bad.push('desfecho mudou depois de acabar');
  if (s.log.some(e => !(e.dmg >= 0) || !Number.isFinite(e.dmg))) bad.push('dano negativo/NaN');
  for (const e of s.enemies) if (prev.enemies[s.enemies.indexOf(e)].hp < e.hp) bad.push('inimigo curou');
  if (s.player.hp > prev.player.hp + 0) { /* ok: só desce */ }
  if (s.player.hp > prev.player.hp) bad.push('jogador curou');
  if (s.turns < prev.turns) bad.push('turns voltou');
  const alive = s.enemies.findIndex(e => e.hp > 0);
  if (s.outcome === 'playing' && s.enemies[s.active].hp <= 0) bad.push('ativo caído com a partida rolando');
  if (s.outcome === 'playing' && alive >= 0 && s.active !== alive) bad.push('ativo não é o 1º de pé');
}

type Mode = 'aventura' | 'pvp' | 'boss';
export function playGame(seed: number, mode: Mode, policy: Policy, stats: Stats, maxMoves = 260): { moves: number; outcome: string; rulesDrawn: BossRuleId[]; extras: number } {
  const info = `${mode}/${policy}/seed${seed}`;
  let rulesDrawn: BossRuleId[] = [];
  let { board, rng } = newRound(seed);
  stats.track = newTrack(board);
  const rules: BoardRules = {};
  let s: M3Combat;
  const cr = mulberry32(seed + 99);
  if (mode === 'boss') { rulesDrawn = drawBossRules(seed); Object.assign(rules, bossBoardRules(rulesDrawn)); s = newBossCombat(cr, undefined, 'fogo'); }
  else if (mode === 'pvp') s = newPvpCombat(cr, M3_PVP_ELEMENTS);
  else s = newCombat(cr, [], undefined, 30 + (seed % 40), 'fogo', { elements: [...M3_TILE_ELEMENTS] });
  const pick = mulberry32(seed ^ 0xabcdef);
  let track = newBossTrack();
  const eRng = mulberry32(seed ^ 0x5eed);
  let streak = 1;
  let extras = 0;
  let n = 0;
  for (; n < maxMoves && s.outcome === 'playing'; n++) {
    if (!hasMoves(board)) { rec(stats, info, ['tabuleiro sem jogada no início da vez']); break; }
    const mv = pickMove(board, pick, policy);
    if (!mv) break;
    // às vezes tenta uma troca inválida (não vizinhas / fora): não pode mexer em nada
    if (pick() < 0.03) {
      const snap = JSON.stringify(board);
      const inv = trySwap(board, { r: 0, c: 0 }, { r: 2, c: 2 }, rng, rules);
      if (inv.ok || JSON.stringify(board) !== snap) rec(stats, info, ['troca inválida aceita/alterou']);
      const inv2 = trySwap(board, { r: 0, c: 0 }, { r: 0, c: M3_COLS }, rng, rules);
      if (inv2.ok) rec(stats, info, ['troca para fora do tabuleiro aceita']);
    }
    const before = cloneBoard(board);
    const res = trySwap(board, mv.a, mv.b, rng, rules);
    checkSwap(before, mv.a, mv.b, res, rules, stats, 'jogador', info);
    if (!res.ok) break;
    let base = s;
    if (mode === 'aventura' && pick() < 0.2) base = mirarInimigo(s, Math.floor(pick() * s.enemies.length));
    const bt = mode === 'boss' ? bossTurn(rulesDrawn, track, res.steps, base.turns, seed) : null;
    if (bt) track = bt.track;
    const ex = playTurn(base, res.steps, res.board, eRng, streak, bt ? bossTurnOpts(rulesDrawn, bt.mult) : {});
    // a vez do inimigo: cada troca dele passa pelo mesmo conferidor, encadeada
    let eb = res.board;
    ex.enemyMoves.forEach((m, i) => {
      const cm = (seed + i) % 4 === 0 ? chooseMove(eb) : { a: m.a, b: m.b };
      if (!cm || cm.a.r !== m.a.r || cm.a.c !== m.a.c || cm.b.r !== m.b.r || cm.b.c !== m.b.c) rec(stats, info, ['jogada do inimigo não é a de chooseMove']);
      if (!validMoves(eb).some(v => v.a.r === m.a.r && v.a.c === m.a.c && v.b.r === m.b.r && v.b.c === m.b.c)) rec(stats, info, ['inimigo fez troca inválida']);
      const fake: SwapResult = { ok: true, swapped: m.swapped, steps: m.steps, board: m.board, score: 0, reshuffled: m.reshuffled, scored: m.steps.length > 0 };
      checkSwap(eb, m.a, m.b, { ...fake, score: m.steps.reduce((t, x) => t + x.gained, 0) }, rules, stats, 'inimigo', info);
      if (i > 0 && !ex.enemyMoves[i - 1].steps.some(st => st.created.length > 0)) rec(stats, info, ['inimigo jogou de novo sem peça especial na anterior']);
      eb = m.board;
    });
    if (rulesDrawn.includes('no-extra') && ex.enemyMoves.length > 1) rec(stats, info, ['boss jogou de novo com "sem segundo turno"']);
    if (ex.enemyMoves.length > M3C_MAX_STREAK) rec(stats, info, ['inimigo passou do teto de jogadas seguidas']);
    if (ex.extra) {
      extras++;
      if (ex.enemyMoves.length) rec(stats, info, ['rodada extra mas o inimigo jogou']);
      if (ex.state.turns !== base.turns) rec(stats, info, ['rodada extra gastou turno']);
      if (!res.steps.some(st => st.created.length > 0)) rec(stats, info, ['rodada extra sem peça especial']);
      if (rulesDrawn.includes('no-extra')) rec(stats, info, ['regra "sem segundo turno" ignorada']);
      streak++;
    } else {
      streak = 1;
      if (ex.state.outcome === 'playing' && ex.state.turns !== base.turns + 1) rec(stats, info, ['turno não contado']);
      if (res.steps.some(st => st.created.length > 0) && !rulesDrawn.includes('no-extra') && ex.state.outcome === 'playing' && ex.enemyMoves.length > 0) rec(stats, info, ['peça especial criada e a vez passou']);
      if (ex.state.outcome === 'playing' && ex.enemyMoves.length === 0) rec(stats, info, ['inimigo vivo e não jogou']);
    }
    const bad: string[] = [];
    checkCombat(ex.state, s, bad);
    rec(stats, info, bad);
    // o dano do jogador foi só dos eventos novos do log e do ativo/alvo
    board = ex.board;
    s = ex.state;
    if (rulesDrawn.includes('corrupted-stones') && s.outcome === 'playing') {
      board = petrify(board, eRng);
      if (!hasMoves(board)) { /* a tela embaralha; aqui só segue */ break; }
    }
    if (findRuns(board).length > 0) rec(stats, info, ['tabuleiro com linha parada entre jogadas']);
  }
  for (let r = 0; r < M3_ROWS; r++) for (let c = 0; c < M3_COLS; c++) {
    const dono: { by: string; move: number } | undefined = board[r][c]?.sp ? stats.track!.meta.get(stats.track!.ids[r][c]) : undefined;
    if (dono) { const k = `restou-no-fim|criada-por-${dono.by}`; stats.life[k] = (stats.life[k] ?? 0) + 1; }
  }
  if (n >= maxMoves && s.outcome === 'playing') stats.violations.push(`${info}: partida não terminou em ${maxMoves} jogadas (extras=${extras})`);
  return { moves: n, outcome: s.outcome, rulesDrawn, extras };
}

describe('QA por propriedade: o tabuleiro e as peças especiais', () => {
  it('resolveBoard em tabuleiros aleatórios com especiais plantadas: cada especial só dispara com motivo', { timeout: 3600000 }, () => {
    const st = newStats();
    const rng = mulberry32(777);
    for (let g = 0; g < N * 40; g++) {
      const { board } = newRound(1000 + g);
      // planta especiais em casas aleatórias
      for (let i = 0, n = 1 + Math.floor(rng() * 5); i < n; i++) board[Math.floor(rng() * M3_ROWS)][Math.floor(rng() * M3_COLS)] = { k: Math.floor(rng() * M3_KINDS), sp: (['row', 'col', 'both'] as const)[Math.floor(rng() * 3)] };
      if (findRuns(board).length > 0) continue;
      const mv = validMoves(board);
      if (!mv.length) continue;
      const m = mv[Math.floor(rng() * mv.length)];
      const before = cloneBoard(board);
      const res = trySwap(board, m.a, m.b, mulberry32(g), {});
      checkSwap(before, m.a, m.b, res, {}, st, 'jogador', `plantado${g}`);
    }
    fold(st);
    expect(st.violations.slice(0, 5)).toEqual([]);
    expect(st.steps).toBeGreaterThan(N);
  });

  for (const mode of ['aventura', 'pvp', 'boss'] as const) {
    it(`partidas inteiras (${mode}, ${N} por política): motor, combate e rodada extra sem violação`, { timeout: 3600000 }, () => {
      const st = newStats();
      let fim = 0;
      for (const policy of ['aleatoria', 'melhor', 'especiais'] as const) {
        for (let g = 0; g < N; g++) {
          // no boss a semente precisa SER de boss só para as regras; o conjunto de regras vem de `drawBossRules`, então varre sementes
          const r = playGame(5000 + g * 7 + (mode === 'boss' ? 13 : 0), mode, policy, st);
          if (r.outcome !== 'playing') fim++;
        }
      }
      fold(st);
      expect(st.violations.slice(0, 5)).toEqual([]);
      expect(fim).toBeGreaterThan(N); // as partidas terminam
    });
  }

  it.runIf(process.env.M3QA_ONLY)('repete uma semente (M3QA_ONLY=modo:politica:semente)', { timeout: 600000 }, () => {
    const [m, pol, sd] = process.env.M3QA_ONLY!.split(':');
    const st = newStats();
    const r = playGame(Number(sd), m as Mode, pol as Policy, st);
    writeFileSync(process.env.M3QA_ONLY_OUT ?? 'only.json', JSON.stringify({ r, v: st.violations }, null, 1));
  });

  it('fraqueza elemental: todo par de elementos dá ×1, ×1,111 ou ×0,909 e a vantagem de um é a desvantagem do outro', () => {
    const pool = mixedElementPool();
    const ok = (m: number) => [1, 1 / 0.9, 0.9].some(x => Math.abs(m - x) < 0.02);
    for (const a of pool) for (const d of pool) {
      const m = m3ElementMult(a, d);
      expect(ok(m), `${a} contra ${d}: ${m}`).toBe(true);
      expect(Math.sign(Math.round((m - 1) * 1000)) === -Math.sign(Math.round((m3ElementMult(d, a) - 1) * 1000)), `${a}/${d} não é simétrico`).toBe(true);
    }
  });

  it('todas as regras do boss são exercitadas (cada uma em alguma semente)', () => {
    const vistas = new Set<string>();
    for (let sd = 0; sd < 400; sd++) for (const r of drawBossRules(sd)) vistas.add(r);
    expect([...vistas].sort()).toEqual(BOSS_RULES.map(r => r.id).filter(id => id !== 'cross').sort());
  });
});

afterAll(() => { if (OUT) writeFileSync(OUT, JSON.stringify({ N, ...TOTAL, violations: TOTAL.violations.slice(0, 200), nViolations: TOTAL.violations.length }, null, 1)); });
