import { useEffect, useMemo, useRef, useState } from 'react';
import type { EarningGameProps } from './types';
import { sm2Button } from '../form/FormKit';
import { sceneBackground } from '../../utils/fxPackArt';
import { GameRoot, GameHeader, phaseTitle, phaseLine, gameExitConfirm } from '../games/GameKit';
import { BitsAmount } from '../ui/BitsAmount';
import { ResultScreen } from '../games/ResultScreen';
import { lotIconArt, lotIconName } from '../../utils/lotIcons';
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
const PAD = 12; // respiro interno do painel em volta da malha
const HUD_H = 200; // cabeçalho + status + rodapé (medido em 360x800)
const MIN_CW = 28;
const useViewport = () => {
  const get = () => ({ W: typeof window === 'undefined' ? 360 : window.innerWidth, H: typeof window === 'undefined' ? 800 : window.innerHeight });
  const [vp, setVp] = useState(get);
  useEffect(() => { const f = () => setVp(get()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return vp;
};
/** Contraste da leitura: livre claro, obstáculo escuro e dessaturado, água azulada e viva. */
const TILE_FILTER: Record<RedilCell, string> = {
  grass: 'brightness(1.25) saturate(1.1)', water: 'saturate(1.5) brightness(1.1) hue-rotate(-8deg)',
  tree: 'brightness(.6) saturate(.8)', rock: 'brightness(.55) grayscale(.5)', fence: 'brightness(.6) saturate(.8)',
};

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
  const cw = Math.max(MIN_CW, Math.floor(Math.min((Math.min(vp.W, 420) - 32 - 2 * PAD) / (0.75 * w + 0.25), (vp.H - HUD_H - 2 * PAD) / (0.64 * (h - 0.5) + 0.9375))));
  const tf = Math.round(cw * 0.64);
  const ich = Math.round(cw * 0.9375);
  const wildSize = Math.round(cw * 2.1);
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
  const next = () => { const l = level + 1; setLevel(l); setCaptures(c => c + 1); setBoard(redilForLevel(l, Math.random)); setStatus('playing'); };
  const again = () => { paid.current = false; setLevel(1); setCaptures(0); setEarned(0); setBoard(redilForLevel(1, Math.random)); setStatus('playing'); setStarted(false); };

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

      <p role="status" className="sm2-num" style={{ ...phaseTitle, fontSize: 16, fontWeight: 600, color: '#E6FFF8' }} data-redil-status>
        {status === 'captured'
          ? (isPt ? `${wild.name} ficou no redil` : `${wild.name} is penned`)
          : (isPt ? `Campo ${level} · capturas ${captures}` : `Field ${level} · captures ${captures}`)}
      </p>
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
              <img src={exit ? saida : TILE[k]} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: 0, top: -Math.round(ich * 0.04), width: cw, height: 'auto', aspectRatio: '128 / 122', display: 'block', pointerEvents: 'none', filter: TILE_FILTER[exit ? 'grass' : k] }} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                <polygon points="0,50 25,0 75,0 100,50 75,100 25,100" fill="none" stroke={open ? 'rgba(233,245,242,.95)' : exit ? 'rgba(255,214,120,.95)' : 'rgba(233,245,242,.35)'} strokeWidth={open || exit ? 3 : 2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
              {board.blocks.includes(i) && <img src={bloqueio} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: '8%', top: '-30%', width: '84%', height: 'auto', pointerEvents: 'none' }} />}
              {i === board.wild && <img src={wild.sprite} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: Math.round((cw - wildSize) / 2), top: Math.round(tf * 0.9 - wildSize), width: wildSize, height: wildSize, objectFit: 'contain', pointerEvents: 'none', filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.55))' }} />}
            </button>
          );
        })}
        </div>
      </div>
      </div>

      {over && (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'mente')} playAgainArt={lotIconArt('jogos', 'mente')}
          language={language}
          outcome={captures > 0 ? 'win' : 'calm'}
          bannerKind="complete"
          gameName={title}
          title={isPt ? 'O selvagem foi embora' : 'The wild one got away'}
          line={isPt ? 'Cada campo ensina o próximo.' : 'Every field teaches the next.'}
          hero={{ label: isPt ? 'Capturas' : 'Captures', value: captures }}
          strip={[{ key: 'level', label: isPt ? 'Campo' : 'Field', value: level }]}
          ledger={[{ key: 'bits', kind: 'bits', value: earned }]}
          petSrc={wild.sprite}
          playAgainLabel={isPt ? 'Jogar de novo' : 'Play again'}
          againAttrs={{ 'data-redil-again': true }}
          onPlayAgain={again}
          homeLabel={isPt ? 'Sair' : 'Exit'}
          onHome={onExit}
        />
      )}

      {!over && (
        <div style={{ display: 'flex', gap: 8 }}>
          {status === 'captured' ? (
            <>
              <button type="button" onClick={onExit} style={{ ...sm2Button('outline'), flex: 1, minWidth: 0, padding: '0 8px' }}>{isPt ? 'Sair' : 'Exit'}</button>
              <button type="button" onClick={next} style={{ ...sm2Button('primary'), flex: 1, minWidth: 0, padding: '0 8px' }} data-redil-next>{isPt ? 'Próximo campo' : 'Next field'}</button>
            </>
          ) : (
            <p style={{ ...phaseLine, margin: 0, flex: 1, textAlign: 'center', fontSize: 14, color: '#E6FFF8' }}>
              {isPt ? 'Bloqueios usados' : 'Blocks used'}: {board.blocks.length} · <BitsAmount value={redilBits(captures)} sign="+" />
            </p>
          )}
        </div>
      )}
    </GameRoot>
  );
}
