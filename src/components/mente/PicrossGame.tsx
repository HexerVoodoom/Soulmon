import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { EarningGameProps } from './types';
import { sm2Button, sm2Text } from '../form/FormKit';
import { GameRoot, GameHeader, GameStory, GameVisor, phaseTitle, phaseLine, gameExitConfirm } from '../games/GameKit';
import { BitsReveal } from '../ui/BitsReveal';
import { Icon } from '../ui/Icon';
import { readJson, readLocal, writeJson, writeLocal } from '../../utils/safeStorage';
import { STORAGE_KEYS } from '../../utils/storageKeys';
import { PICROSS_PATTERNS, type PicrossPattern } from '../../utils/mente/picrossPatterns';
import { tx } from '../../utils/i18n';
import { playMenteDesmarcar, playMenteMarcar, playMenteResolvido, prepararSonsDoJogo } from '../../utils/sounds';
import {
  CROSSED, EMPTY, FILLED, cluesOf, dailyPattern, emptyBoard, lineClue, matchesClues,
  parsePattern, picrossBits, type CellMark,
} from '../../utils/mente/picross';

/**
 * PICROSS DA MALHA (benchmark §6.5) — nonograma: as pistas de cada linha e
 * coluna dizem os blocos pintados; resolver revela um desenho no visor.
 *
 * Um desenho do dia (o mesmo para todo mundo, pela chave do dia) e os outros
 * para rejogar em "Outros". Nada é gravado: o estado vive no componente.
 * Sem relógio, sem penalidade, sem contagem do que falta. Som só dos eventos de `docs/SOM.md` §18 (23/12/2026).
 *
 * Alvos: 5×5 e 7×7 com casas de 44; 10×10 com 30 (a grade inteira cabe em
 * 348 sem zoom). Pintar e marcar X existem como BOTÕES de modo (acessível);
 * o toque longo marca X como atalho.
 */

/** Toque longo que marca X (ms). */
const LONG_PRESS_MS = 450;
/** Largura máxima da grade com as pistas (px) — a do visor. */
const GRID_MAX_W = 348;

type Mode = 'fill' | 'cross';

/** Respiro lateral do visor (px) — a grade nunca passa de `innerWidth - 2×` isto (QA L11-14: 320 px). */
const VIEW_GUTTER = 16;
/** Largura da grade com as pistas para uma janela de `viewportW` px. */
export const gridWidthFor = (viewportW: number) =>
  Math.max(240, Math.min(GRID_MAX_W, viewportW - VIEW_GUTTER * 2));
/** Célula: 44 (até 7×7) ou 30 (maior), encolhida só o necessário para a grade caber em `gridW`. */
export const cellSizeFor = (n: number, gridW: number = GRID_MAX_W) => {
  const base = n <= 7 ? 44 : 30;
  const clueMin = n <= 7 ? 40 : 48;
  return Math.min(base, Math.floor((gridW - clueMin) / n));
};
export const clueColFor = (n: number, gridW: number = GRID_MAX_W) => gridW - n * cellSizeFor(n, gridW);

export function PicrossGame({ language, onEarnPoints, onExit, todayKey }: EarningGameProps & { todayKey: string }) {
  const isPt = language === 'pt-BR';
  const daily = useMemo(() => dailyPattern(todayKey), [todayKey]);

  const [pattern, setPattern] = useState<PicrossPattern>(daily);
  const [board, setBoard] = useState<CellMark[][]>(() => emptyBoard(daily));
  const [history, setHistory] = useState<CellMark[][][]>([]);
  const [mode, setMode] = useState<Mode>('fill');
  const [solved, setSolved] = useState(false);
  const [earned, setEarned] = useState(0);
  const [picking, setPicking] = useState(false);
  const [focus, setFocus] = useState<[number, number]>([0, 0]);
  // Desenhos resolvidos NESTA visita (não persiste) e se o do dia já pagou.
  const [done, setDone] = useState<Set<string>>(() => new Set());
  const dailyPaid = useRef(false);

  const boardRef = useRef(board);
  boardRef.current = board;
  const solvedRef = useRef(false);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => { if (pressTimer.current) clearTimeout(pressTimer.current); }, []);
  useEffect(() => { prepararSonsDoJogo('mente'); }, []);

  const clues = useMemo(() => cluesOf(parsePattern(pattern.rows)), [pattern]);
  const n = pattern.rows.length;
  const [viewportW, setViewportW] = useState(() => (typeof window === 'undefined' ? GRID_MAX_W + VIEW_GUTTER * 2 : window.innerWidth));
  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const gridW = gridWidthFor(viewportW);
  const cell = cellSizeFor(n, gridW);
  const clueW = clueColFor(n, gridW);
  const isDaily = pattern.id === daily.id;

  const load = (p: PicrossPattern) => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    const b = emptyBoard(p);
    boardRef.current = b;
    solvedRef.current = false;
    setPattern(p); setBoard(b); setHistory([]);
    setSolved(false); setEarned(0); setMode('fill'); setFocus([0, 0]); setPicking(false);
  };

  // Aplica uma nova grade: guarda a anterior no desfazer e confere a solução
  // (pagamento fora de updater — footgun 6).
  const somDaCasa = (v: CellMark) => { if (v === EMPTY) playMenteDesmarcar(); else playMenteMarcar(); };
  // `som`: o toque da casa (marcar/desmarcar); fechar o desenho toca só o "resolvido" (a R-EX deixaria um dos dois de fora).
  const commit = (next: CellMark[][], som?: () => void) => {
    if (solvedRef.current) return;
    const prev = boardRef.current;
    boardRef.current = next;
    setHistory(h => [...h, prev]);
    setBoard(next);
    if (matchesClues(next, clues)) {
      solvedRef.current = true;
      // O bônus do dia vale UMA vez por dia do jogador: o ref cobre a tela
      // aberta e a chave local cobre sair e voltar (sem ela, reabrir o jogo
      // repagava o bônus). O teto diário de Bits segue sendo do funil do App.
      const payDaily = isDaily && !dailyPaid.current && readLocal(STORAGE_KEYS.PICROSS_DAILY_PAID) !== todayKey;
      if (payDaily) { dailyPaid.current = true; writeLocal(STORAGE_KEYS.PICROSS_DAILY_PAID, todayKey); }
      // A BASE paga na 1ª vez DO DIA por desenho (QA L04-02, decisão do dono 21/10/2026): são desenhos fixos que dá para
      // decorar, e sem isto repetir o 5×5 virava a forma mais rápida de fazer Bits. Persistido por dia (sair e voltar não
      // repaga); o bônus do dia segue como era (uma vez por dia, no desenho do dia).
      const jaPagos = readJson<{ day?: string; ids?: string[] }>(STORAGE_KEYS.PICROSS_BASE_PAID, {});
      const idsHoje = jaPagos.day === todayKey && Array.isArray(jaPagos.ids) ? jaPagos.ids : [];
      const repetido = idsHoje.includes(pattern.id) && !payDaily;
      if (!idsHoje.includes(pattern.id)) writeJson(STORAGE_KEYS.PICROSS_BASE_PAID, { day: todayKey, ids: [...idsHoje, pattern.id] });
      const bits = repetido ? 0 : picrossBits(n, payDaily);
      setSolved(true);
      setEarned(bits > 0 ? (onEarnPoints(bits) ?? bits) : 0);
      setDone(s => new Set(s).add(pattern.id));
      playMenteResolvido();
    } else som?.();
  };

  const setCell = (r: number, c: number, as: Mode) => {
    if (solvedRef.current) return;
    const cur = boardRef.current[r][c];
    const v: CellMark = as === 'fill'
      ? (cur === FILLED ? EMPTY : FILLED)
      : (cur === CROSSED ? EMPTY : CROSSED);
    const next = boardRef.current.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row));
    commit(next, () => somDaCasa(v));
  };

  const undo = () => {
    if (solvedRef.current || history.length === 0) return;
    const prev = history[history.length - 1];
    boardRef.current = prev;
    setBoard(prev);
    setHistory(h => h.slice(0, -1));
  };

  const clear = () => {
    if (solvedRef.current) return;
    if (boardRef.current.every(r => r.every(v => v === EMPTY))) return;
    commit(emptyBoard(pattern), () => playMenteDesmarcar());
  };

  // Toque longo = marcar X (atalho; o botão de modo é o caminho acessível).
  const onDown = (r: number, c: number) => {
    longFired.current = false;
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => {
      longFired.current = true;
      setCell(r, c, 'cross');
    }, LONG_PRESS_MS);
  };
  const cancelPress = () => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } };

  // ARRASTAR PARA PINTAR (QA L06-08): o dedo que passa por várias casas pinta todas com o valor da PRIMEIRA (se ela
  // ficou cheia, as outras enchem; se ficou vazia, esvaziam), como todo nonograma de celular. A 1ª casa só decide o valor.
  const drag = useRef<{ value: CellMark; last: string; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  // arrastar: só a 1ª casa soa (`som`); as outras pintam em silêncio, senão o dedo viraria uma metralhadora
  const paintCell = (r: number, c: number, v: CellMark, som = false) => {
    if (solvedRef.current || boardRef.current[r][c] === v) return;
    commit(boardRef.current.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)), som ? () => somDaCasa(v) : undefined);
  };
  const onGridDown = (r: number, c: number) => {
    onDown(r, c);
    const cur = boardRef.current[r][c];
    const target = mode === 'fill' ? (cur === FILLED ? EMPTY : FILLED) : (cur === CROSSED ? EMPTY : CROSSED);
    drag.current = { value: target, last: `${r}-${c}`, moved: false };
    suppressClick.current = false;
  };
  const onGridMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || solvedRef.current) return;
    const el = (typeof document !== 'undefined' && typeof document.elementFromPoint === 'function'
      ? document.elementFromPoint(e.clientX, e.clientY) : null) as HTMLElement | null;
    const key = el?.closest<HTMLElement>('[data-cell]')?.getAttribute('data-cell');
    if (!key || key === d.last) return;
    if (!d.moved) {
      // saiu da casa inicial: é arrasto, não toque — a 1ª casa também recebe o valor e o clique seguinte é descartado
      d.moved = true; suppressClick.current = true; cancelPress();
      const [r0, c0] = d.last.split('-').map(Number);
      paintCell(r0, c0, d.value, true);
    }
    d.last = key;
    const [r, c] = key.split('-').map(Number);
    paintCell(r, c, d.value);
  };
  const onGridUp = () => { cancelPress(); drag.current = null; };
  const onCellClick = (r: number, c: number) => {
    cancelPress();
    setFocus([r, c]);
    if (suppressClick.current) { suppressClick.current = false; return; }
    if (longFired.current) { longFired.current = false; return; }
    setCell(r, c, mode);
  };

  // Setas movem o foco (tabindex itinerante: um Tab entra, um Tab sai).
  const onGridKey = (e: ReactKeyboardEvent) => {
    const [r, c] = focus;
    let nr = r; let nc = c;
    if (e.key === 'ArrowUp') nr = Math.max(0, r - 1);
    else if (e.key === 'ArrowDown') nr = Math.min(n - 1, r + 1);
    else if (e.key === 'ArrowLeft') nc = Math.max(0, c - 1);
    else if (e.key === 'ArrowRight') nc = Math.min(n - 1, c + 1);
    else return;
    e.preventDefault();
    setFocus([nr, nc]);
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${nr}-${nc}"]`);
    el?.focus();
  };

  const stateWord = (v: CellMark) => v === FILLED
    ? tx('pintada', 'filled')
    : v === CROSSED ? tx('marcada com X', 'marked X') : tx('vazia', 'empty');

  const lineDone = (line: CellMark[], clue: number[]) => {
    const got = lineClue(line.map(v => v === FILLED));
    return got.length === clue.length && got.every((v, i) => v === clue[i]);
  };

  const clueText: CSSProperties = {
    fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-xs)', lineHeight: 1.15,
    fontVariantNumeric: 'tabular-nums',
  };
  // Linha grossa a cada 5 casas nas grades 10×10 (leitura por blocos).
  const sep = (i: number) => (n === 10 && i === 4 ? 2 : 0);

  const cellStyle = (v: CellMark, r: number, c: number): CSSProperties => ({
    width: cell, height: cell, padding: 0, margin: 0, boxSizing: 'border-box',
    border: '1px solid var(--sm2-line)',
    borderRightWidth: 1 + sep(c), borderBottomWidth: 1 + sep(r),
    borderRadius: 0, cursor: 'pointer',
    backgroundColor: v === FILLED ? 'var(--sm2-primary-fill)' : 'var(--sm2-surface)',
    // X = duas diagonais desenhadas no fundo (marca, não ícone em caixa).
    backgroundImage: v === CROSSED
      ? 'linear-gradient(45deg, transparent 44%, var(--sm2-muted) 44% 56%, transparent 56%), linear-gradient(-45deg, transparent 44%, var(--sm2-muted) 44% 56%, transparent 56%)'
      : undefined,
    backgroundSize: v === CROSSED ? '60% 60%' : undefined,
    backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
    touchAction: 'manipulation', WebkitUserSelect: 'none', userSelect: 'none',
  });

  const modeBtn = (m: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => setMode(m)}
      data-picross-mode={m}
      style={{ ...sm2Button(mode === m ? 'primary' : 'outline'), flex: 1, minWidth: 0, padding: '0 8px' }}
    >
      {label}
    </button>
  );

  // O desenho revelado em pixel dentro do visor (348×160).
  const px = Math.floor(144 / n);
  const picture = (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        display: 'grid', gridTemplateColumns: `repeat(${n}, ${px}px)`, gridAutoRows: `${px}px`,
      }}
    >
      {pattern.rows.flatMap((row, r) => Array.from(row, (ch, c) => (
        <span key={`${r}-${c}`} style={{ backgroundColor: ch === '#' ? 'var(--sm2-viewport-ink)' : 'transparent' }} />
      )))}
    </div>
  );

  const nameOf = (p: PicrossPattern) => (isPt ? p.namePt : p.nameEn);

  // "Outros": por tamanho; nome só aparece para o que já foi revelado.
  const picker = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} data-picross-picker>
      {[5, 7, 10].map(size => {
        const list = PICROSS_PATTERNS.filter(p => p.rows.length === size);
        return (
          <div key={size} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <p style={{ ...sm2Text, margin: 0, fontWeight: 500 }}>{`${size}×${size}`}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {list.map((p, i) => {
                const seen = done.has(p.id);
                const label = p.id === daily.id
                  ? tx('Do dia', "Today's")
                  : seen ? nameOf(p) : `${tx('Desenho', 'Picture')} ${i + 1}`;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-picross-pick={p.id}
                    onClick={() => load(p)}
                    style={{ ...sm2Button('outline', false, 'sm'), minHeight: 44, padding: '0 12px', gap: 6 }}
                  >
                    {seen && <Icon name="check" size={20} tone="primary" />}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {/* I3 (01/10/2026): o "Voltar" de baixo saiu — é a seta do `GameHeader`. */}
    </div>
  );

  return (
    <GameRoot>
      <GameHeader
        title={tx('Nonograma da Malha', 'Mesh Nonogram')}
        sub={isDaily
          ? (isPt ? `Desenho do dia · ${n}×${n}` : `Today's picture · ${n}×${n}`)
          : (isPt ? `Outro desenho · ${n}×${n}` : `Another picture · ${n}×${n}`)}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        activity={!solved && !picking}
        exitConfirm={!solved && !picking && history.length > 0 ? gameExitConfirm(isPt, 'do desenho') : undefined}
        onBack={picking ? () => setPicking(false) : undefined}
        backLabel={tx('Voltar ao desenho', 'Back to the picture')}
        language={language}
        infoLabel={tx('Como se joga', 'How to play')}
        info={(
          <>
            <span style={{ display: 'block' }}>
              {tx('Os números dizem os blocos pintados de cada linha e coluna, em ordem.', 'The numbers give the filled runs of each row and column, in order.')}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {tx('Toque longo numa casa também marca X.', 'A long press on a square also marks X.')}
            </span>
          </>
        )}
      />
      <GameStory id="picross" language={language} />

      {picking ? picker : solved ? (
        <>
          <GameVisor
            height={80}
            label={isPt ? `Você revelou: ${pattern.namePt}` : `You revealed: ${pattern.nameEn}`}
          >
            {picture}
          </GameVisor>
          <p role="status" style={phaseTitle} data-picross-solved>
            {isPt ? `Você revelou: ${pattern.namePt}` : `You revealed: ${pattern.nameEn}`}
          </p>
          <p style={phaseLine}><BitsReveal value={earned} /></p>
          <div className="sm2-acoes">
            <button type="button" onClick={() => setPicking(true)} style={sm2Button('primary')}>
              {tx('Outros', 'More')}
            </button>
            <button type="button" onClick={onExit} style={sm2Button('outline')}>
              {tx('Sair', 'Exit')}
            </button>
          </div>
        </>
      ) : (
        <>

          <div style={{ display: 'flex', gap: 8 }}>
            {modeBtn('fill', tx('Pintar', 'Fill'))}
            {modeBtn('cross', tx('Marcar X', 'Mark X'))}
          </div>

          {/* A grade com as pistas: coluna de pistas à esquerda, linha em cima. */}
          <div style={{ alignSelf: 'center', width: gridW, flex: 'none' }}>
            <div style={{ display: 'flex' }}>
              <div style={{ width: clueW, flex: 'none' }} />
              {clues.cols.map((cl, c) => (
                <div
                  key={c}
                  aria-hidden="true"
                  style={{
                    ...clueText, width: cell, flex: 'none', boxSizing: 'border-box',
                    display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center',
                    paddingBottom: 4, gap: 1,
                    color: lineDone(board.map(row => row[c]), cl) ? 'var(--sm2-muted)' : 'var(--sm2-ink)',
                  }}
                >
                  {(cl.length ? cl : [0]).map((v, i) => <span key={i}>{v}</span>)}
                </div>
              ))}
            </div>
            <div
              ref={gridRef}
              role="group"
              aria-label={isPt ? `Grade ${n} por ${n}` : `${n} by ${n} grid`}
              onKeyDown={onGridKey}
              onPointerMove={onGridMove}
              onPointerUp={onGridUp}
              onPointerCancel={onGridUp}
              style={{ touchAction: 'none' }}
            >
              {board.map((row, r) => (
                <div key={r} style={{ display: 'flex' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      ...clueText, width: clueW, height: cell, flex: 'none', boxSizing: 'border-box',
                      display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 3, paddingRight: 3,
                      color: lineDone(row, clues.rows[r]) ? 'var(--sm2-muted)' : 'var(--sm2-ink)',
                    }}
                  >
                    {(clues.rows[r].length ? clues.rows[r] : [0]).map((v, i) => <span key={i}>{v}</span>)}
                  </div>
                  {row.map((v, c) => (
                    <button
                      key={c}
                      type="button"
                      data-cell={`${r}-${c}`}
                      data-state={v}
                      tabIndex={focus[0] === r && focus[1] === c ? 0 : -1}
                      aria-label={isPt
                        ? `Linha ${r + 1}, coluna ${c + 1}: ${stateWord(v)}. Pistas ${clues.rows[r].join(' ') || '0'} e ${clues.cols[c].join(' ') || '0'}`
                        : `Row ${r + 1}, column ${c + 1}: ${stateWord(v)}. Clues ${clues.rows[r].join(' ') || '0'} and ${clues.cols[c].join(' ') || '0'}`}
                      onPointerDown={() => onGridDown(r, c)}
                      onContextMenu={e => e.preventDefault()}
                      onClick={() => onCellClick(r, c)}
                      style={cellStyle(v, r, c)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={undo}
              disabled={history.length === 0}
              data-picross-undo
              style={{ ...sm2Button('outline', history.length === 0), flex: 1, minWidth: 0, padding: '0 8px' }}
            >
              {tx('Desfazer', 'Undo')}
            </button>
            <button type="button" onClick={clear} style={{ ...sm2Button('outline'), flex: 1, minWidth: 0, padding: '0 8px' }}>
              {tx('Limpar', 'Clear')}
            </button>
            <button type="button" onClick={() => setPicking(true)} style={{ ...sm2Button('ghost'), flex: 1, minWidth: 0, padding: '0 8px' }}>
              {tx('Outros', 'More')}
            </button>
          </div>
        </>
      )}
    </GameRoot>
  );
}

export default PicrossGame;
