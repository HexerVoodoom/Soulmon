import { useEffect, useMemo, useRef, useState } from 'react';
import type { EarningGameProps } from './types';
import { sm2Button } from '../form/FormKit';
import { sceneBackground } from '../../utils/fxPackArt';
import { GameRoot, GameHeader, phaseTitle, phaseLine, gameExitConfirm } from '../games/GameKit';
import { BitsAmount } from '../ui/BitsAmount';
import { usePrefersReducedMotion } from '../ui/Viewport';
import { getDungeonEnemySprite } from '../../utils/sprites';
import { pickEnemy, type EnemyStage } from '../../utils/enemyRoster';
import { rosterSpriteOf } from '../../utils/novosSoulmon';
import { canBlock, isBorder, playTurn, redilBits, redilForLevel, REDIL_BITS_PER_CAPTURE, REDIL_MAX_BITS, type RedilBoard, type RedilCell, type RedilStatus } from '../../utils/mente/redil';
import grama from '../../assets/redil/tile-grama.webp';
import agua from '../../assets/redil/tile-agua.webp';
import tronco from '../../assets/redil/tile-tronco.webp';
import pedra from '../../assets/redil/tile-pedra.webp';
import cerca from '../../assets/redil/tile-cerca.webp';
import saida from '../../assets/redil/tile-saida.webp';
import bloqueio from '../../assets/redil/bloqueio.webp';
import fundo from '../../assets/redil/fundo.webp';

/**
 * REDIL (id `redil`) — cerque o Soulmon selvagem antes que ele alcance a borda. A regra é de `utils/mente/redil.ts`; aqui só tela.
 * Uma sessão = capturas em sequência (cada uma abre um campo mais difícil); a sessão acaba quando um selvagem escapa.
 * Os Bits (2 por captura, máx. 20) são pagos UMA vez, no fim. Nasce MUDO (R-NOVA). Perder só encerra a sessão.
 */
const TILE: Record<RedilCell, string> = { grass: grama, water: agua, tree: tronco, rock: pedra, fence: cerca };
const NAME: Record<RedilCell, [string, string]> = {
  grass: ['livre', 'open'], water: ['água', 'water'], tree: ['tronco', 'trunk'], rock: ['pedra', 'rock'], fence: ['cerca', 'fence'],
};
const PAD = 6; // respiro interno do painel em volta da malha
const HUD_H = 200; // cabeçalho + status + rodapé (medido em 360x800)
const MIN_CW = 38; // alvo de toque mínimo; em tela baixa o tabuleiro rola
const useViewport = () => {
  const get = () => ({ W: typeof window === 'undefined' ? 360 : window.innerWidth, H: typeof window === 'undefined' ? 800 : window.innerHeight });
  const [vp, setVp] = useState(get);
  useEffect(() => { const f = () => setVp(get()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return vp;
};
/** Contraste da leitura: livre claro, obstáculo escuro e dessaturado, água azulada e viva. */
const TILE_FILTER: Record<RedilCell, string> = { grass: 'none', water: 'none', tree: 'none', rock: 'none', fence: 'none' }; // arte v2: o valor vem da própria arte
const BLOCKED_FILTER = 'none';

export function RedilGame({ language, demoCharacterId, onEarnPoints, onExit }: EarningGameProps) {
  const isPt = language === 'pt-BR';
  const reduced = usePrefersReducedMotion();
  const [level, setLevel] = useState(1);
  const [captures, setCaptures] = useState(0);
  const [board, setBoard] = useState<RedilBoard>(() => redilForLevel(1, Math.random));
  const [status, setStatus] = useState<RedilStatus>('playing');
  const [started, setStarted] = useState(false);
  const [earned, setEarned] = useState(0);
  const paid = useRef(false);
  const [round, setRound] = useState(0); // remonta o selvagem ao trocar de campo: sem pulo entre tabuleiros
  const stage: EnemyStage = level <= 2 ? 'rookie' : level <= 5 ? 'champion' : level <= 8 ? 'ultimate' : 'mega';
  // O selvagem sai do MESMO roster dos inimigos da Arena e do Rift (`pickEnemy` + `rosterSpriteOf`), nunca do pet do jogador.
  const wild = useMemo(() => {
    const e = pickEnemy(99, Math.random, { stage });
    const sprite = rosterSpriteOf(e);
    return sprite ? { sprite, name: e.name } : getDungeonEnemySprite(stage, demoCharacterId);
  }, [stage, level, demoCharacterId]); // eslint-disable-line react-hooks/exhaustive-deps

  const { w, h } = board;
  // Tile isométrico 128×120: a face de cima é um hexágono de topo plano (largura cw, altura tf) e a parede cai por baixo.
  const vp = useViewport();
  // cabe na largura E na altura úteis (320x568 inclusive); abaixo do mínimo a malha rola dentro do painel
  const cw = Math.max(MIN_CW, Math.floor(Math.min((Math.min(vp.W, 420) - 16 - 2 * PAD) / (0.75 * w + 0.25), (vp.H - HUD_H - 2 * PAD) / (0.64 * (h - 0.5) + 0.9375))));
  const tf = Math.round(cw * 0.64);
  const ich = Math.round(cw * 0.9375);
  const wildSize = Math.round(cw * 3.0); // o sprite tem margem transparente; centrado no hexágono
  const bw = Math.round(cw * (0.75 * (w - 1) + 1));
  const bh = tf * (h - 1) + Math.round(tf / 2) + ich;
  const pos = (i: number) => { const c = i % w; return { left: Math.round(c * 0.75 * cw), top: Math.floor(i / w) * tf + (c % 2 ? Math.round(tf / 2) : 0) }; };
  const order = useMemo(() => Array.from({ length: w * h }, (_, i) => i).sort((a, b2) => (pos(a).top - pos(b2).top) || (a - b2)), [w, h]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = status === 'escaped';
  // A sessão fecha quando o selvagem escapa: paga uma vez (trava em `paid`, à prova de StrictMode).
  useEffect(() => {
    if (!over || paid.current) return;
    paid.current = true;
    const bits = redilBits(captures);
    setEarned(bits);
    if (bits > 0) setEarned(onEarnPoints(bits) ?? bits);
  }, [over, captures, onEarnPoints]);

  const press = (i: number) => {
    if (status !== 'playing' || !canBlock(board, i)) return;
    setStarted(true);
    const r = playTurn(board, i, Math.random);
    setBoard(r.board);
    setStatus(r.status);
  };
  const next = () => { const l = level + 1; setLevel(l); setCaptures(c => c + 1); setBoard(redilForLevel(l, Math.random)); setStatus('playing'); setRound(r => r + 1); };
  const again = () => { paid.current = false; setLevel(1); setCaptures(0); setEarned(0); setBoard(redilForLevel(1, Math.random)); setStatus('playing'); setStarted(false); setRound(r => r + 1); };

  const title = isPt ? 'Redil' : 'Pen';
  const label = (i: number): string => {
    const k = board.cells[i];
    const pos1 = isPt ? `Linha ${Math.floor(i / w) + 1}, coluna ${(i % w) + 1}` : `Row ${Math.floor(i / w) + 1}, column ${(i % w) + 1}`;
    const what = i === board.wild ? (isPt ? 'Soulmon selvagem' : 'wild Soulmon')
      : board.blocks.includes(i) ? (isPt ? 'bloqueio' : 'block') : NAME[k][isPt ? 0 : 1];
    return `${pos1}, ${what}`;
  };

  return (
    <GameRoot full style={{ background: sceneBackground('zip') }}>
      <GameHeader
        title={title}
        language={language}
        infoLabel={isPt ? 'Como se joga' : 'How to play'}
        info={(
          <>
            <span style={{ display: 'block' }}>
              {isPt ? 'Toque numa casa livre para colocar UM bloqueio. Depois de cada bloqueio o Soulmon selvagem anda uma casa, rumo à borda mais próxima.'
                : 'Tap an open cell to place ONE block. After each block the wild Soulmon moves one cell toward the nearest edge.'}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? 'Cerque-o, sem caminho até a borda, e ele fica no redil. A água ele atravessa e você não bloqueia; tronco, pedra e cerca já bloqueiam.'
                : 'Seal every path to the edge and it stays in the pen. It can cross water and you cannot block it; trunks, rocks and fences already block.'}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? `Cada captura paga ${REDIL_BITS_PER_CAPTURE} Bits, até ${REDIL_MAX_BITS} por sessão.` : `Each capture pays ${REDIL_BITS_PER_CAPTURE} Bits, up to ${REDIL_MAX_BITS} per session.`}
            </span>
          </>
        )}
        closeLabel={isPt ? 'Sair' : 'Exit'}
        onClose={onExit}
        exitConfirm={started && !over ? gameExitConfirm(isPt, 'do jogo') : undefined}
      />

      <div role="status" className="sm2-num" data-redil-status style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontSize: 16, fontWeight: 600, color: '#E6FFF8', textShadow: '0 1px 3px #000, 0 0 6px rgba(0,0,0,.8)' }}>
        {status === 'captured'
          ? <span>{isPt ? `${wild.name} ficou no redil` : `${wild.name} is penned`}</span>
          : (
            <>
              <span>{isPt ? `Campo ${level}` : `Field ${level}`}</span>
              <span>{isPt ? 'Capturas' : 'Captures'} {captures}</span>
              <BitsAmount value={redilBits(captures)} sign="+" />
            </>
          )}
      </div>
      {status === 'captured' && (
        <p style={phaseLine} data-redil-done>{isPt ? 'Sem caminho até a borda.' : 'No way out to the edge.'}</p>
      )}

      <div style={{ flex: '1 1 0', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div data-redil-board role="group" aria-label={isPt ? 'Campo hexagonal. Toque numa casa livre para bloquear.' : 'Hex field. Tap an open cell to block it.'}
        style={{ flex: 'none', padding: PAD, boxSizing: 'content-box', width: bw, height: bh, position: 'relative', backgroundImage: `url(${fundo})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 12, border: '1px solid rgba(200,150,80,.45)', boxShadow: 'inset 0 0 18px rgba(0,0,0,.45)' }}>
        <div style={{ position: 'relative', width: bw, height: bh }}>
        {order.map(i => {
          const k = board.cells[i];
          const p = pos(i);
          const open = status === 'playing' && canBlock(board, i);
          const exit = k === 'grass' && isBorder(w, h, i) && i !== board.wild && !board.blocks.includes(i);
          return (
            <button key={i} type="button" data-redil-cell={i} data-redil-open={open ? '' : undefined} aria-label={label(i)} disabled={!open} onClick={() => press(i)}
              style={{ position: 'absolute', left: p.left, top: p.top, width: cw, height: tf, padding: 0, border: 0, background: 'none', cursor: open ? 'pointer' : 'default', touchAction: 'manipulation', overflow: 'visible', clipPath: 'none' }}>
              <div style={{ position: 'absolute', inset: 0, transform: 'scale(.97)', transformOrigin: '50% 45%', pointerEvents: 'none' }}>
                <img src={board.blocks.includes(i) ? bloqueio : exit ? saida : TILE[k]} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: 0, top: -Math.round(ich * 0.04), width: cw, height: 'auto', aspectRatio: '128 / 122', display: 'block', filter: board.blocks.includes(i) ? BLOCKED_FILTER : TILE_FILTER[exit ? 'grass' : k] }} />
                {(open || exit) && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                    <polygon points="0,50 25,0 75,0 100,50 75,100 25,100" fill="none" stroke={exit ? 'rgba(255,205,90,1)' : 'rgba(233,245,242,.85)'} strokeWidth={exit ? 3 : 1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
        {/* O selvagem é UM elemento solto: desliza de casa em casa (pulo em arco curto) e quica parado (idle). Movimento reduzido: sem pulo e sem quique. */}
        <div key={round} aria-hidden="true" style={{ position: 'absolute', left: pos(board.wild).left, top: pos(board.wild).top, width: cw, height: tf, zIndex: 5, pointerEvents: 'none', transition: reduced ? 'none' : 'left 260ms ease-in-out, top 260ms ease-in-out' }}>
          <div key={board.wild} style={{ position: 'absolute', inset: 0, animation: reduced || !started ? 'none' : `redil-hop 260ms ease-in-out` }}>
            <img src={wild.sprite} alt="" draggable={false} style={{ position: 'absolute', left: Math.round((cw - wildSize) / 2), top: Math.round(tf / 2 - wildSize / 2), width: wildSize, height: wildSize, objectFit: 'contain', filter: 'drop-shadow(0 0 3px #000) drop-shadow(0 3px 2px rgba(0,0,0,.6))', animation: reduced ? 'none' : 'redil-bounce 1.1s ease-in-out infinite' }} />
          </div>
        </div>
        </div>
      </div>
      </div>

      {over && (
        <div data-redil-end style={{ position: 'fixed', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 16px max(16px, env(safe-area-inset-bottom))', background: 'rgba(6,23,26,.96)', boxSizing: 'border-box' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, width: '100%', maxWidth: 320 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#E6FFF8', textAlign: 'center' }}>{isPt ? 'O selvagem foi embora' : 'The wild one got away'}</h2>
            <img src={wild.sprite} alt="" aria-hidden="true" draggable={false} style={{ width: 'min(60%, 180px)', height: 'auto', aspectRatio: '1 / 1', objectFit: 'contain', imageRendering: 'pixelated' }} />
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 16, color: '#E6FFF8' }}>
              {[
                [isPt ? 'Capturas' : 'Captures', <span key="c" className="sm2-num">{captures}</span>],
                [isPt ? 'Campo' : 'Field', <span key="f" className="sm2-num">{level}</span>],
                [isPt ? 'Bloqueios' : 'Blocks', <span key="b" className="sm2-num">{board.blocks.length}</span>],
                [isPt ? 'Recompensa' : 'Reward', <BitsAmount key="r" value={earned} sign="+" />],
              ].map(([l, v], n) => (
                <div key={n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 4px', borderBottom: '1px solid rgba(200,150,80,.3)' }}><span>{l}</span>{v}</div>
              ))}
            </div>
            <p style={{ ...phaseLine, margin: 0, color: '#E6FFF8', opacity: .8 }}>{isPt ? 'Cada campo ensina o próximo.' : 'Every field teaches the next.'}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 320 }}>
            <button type="button" onClick={again} data-redil-again style={{ ...sm2Button('primary'), width: '100%' }}>{isPt ? 'Jogar de novo' : 'Play again'}</button>
            <button type="button" onClick={onExit} style={{ ...sm2Button('outline'), width: '100%' }}>{isPt ? 'Sair' : 'Exit'}</button>
          </div>
        </div>
      )}

      {!over && (
        <div style={{ display: 'flex', gap: 8 }}>
          {status === 'captured' ? (
            <>
              <button type="button" onClick={onExit} style={{ ...sm2Button('outline'), flex: 1, minWidth: 0, padding: '0 8px' }}>{isPt ? 'Sair' : 'Exit'}</button>
              <button type="button" onClick={next} style={{ ...sm2Button('primary'), flex: 1, minWidth: 0, padding: '0 8px' }} data-redil-next>{isPt ? 'Próximo campo' : 'Next field'}</button>
            </>
          ) : (
            <p style={{ ...phaseLine, margin: 0, flex: 1, textAlign: 'center', fontSize: 16, fontWeight: 600, color: '#E6FFF8', textShadow: '0 1px 3px #000' }}>
              {!started
                ? (isPt ? 'Bloqueie casas até ele não alcançar a borda dourada.' : 'Block cells so it cannot reach the gold edge.')
                : <>{isPt ? 'Bloqueios' : 'Blocks'}: {board.blocks.length}</>}
            </p>
          )}
        </div>
      )}
    </GameRoot>
  );
}
