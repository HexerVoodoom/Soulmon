import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import type { EarningGameProps } from './types';
import { sm2Button } from '../form/FormKit';
import { sceneBackground } from '../../utils/fxPackArt';
import { GameRoot, GameHeader, phaseTitle, phaseLine, gameExitConfirm } from '../games/GameKit';
import { BitsAmount } from '../ui/BitsAmount';
import { usePrefersReducedMotion } from '../ui/Viewport';
import { getDungeonEnemySprite } from '../../utils/sprites';
import { pickEnemy, type EnemyStage } from '../../utils/enemyRoster';
import { rosterSpriteOf } from '../../utils/novosSoulmon';
import { Z_ABOVE_BACK } from '../../utils/modalLayer';
import { canBlock, isBorder, playTurn, redilBits, redilForLevel, REDIL_BITS_PER_CAPTURE, REDIL_MAX_BITS, type RedilBoard, type RedilCell, type RedilStatus } from '../../utils/mente/redil';
import { huntTileArt, type HuntTile } from './huntTileArt';

/**
 * HUNT (ex-Redil; id interno `redil`) — cerque o Soulmon selvagem antes que ele alcance a borda. A regra é de `utils/mente/redil.ts`; aqui só tela.
 * Uma sessão = capturas em sequência (cada uma abre um campo mais difícil); a sessão acaba quando um selvagem escapa.
 * Os Bits (2 por captura, máx. 20) são pagos UMA vez, no fim. Nasce MUDO (R-NOVA). Perder só encerra a sessão.
 */
/** Placeholders em SVG até a arte chegar (`huntTileArt.ts`). Revisão 09/12: o brilho é do SUPERATIVO; o livre é "vivo" (verde-turquesa
 *  chapado), o inativo/bloqueado é escuro, o buraco é um vazio com borda rachada; o bloqueio do jogador leva um cabo de cobre. */
const HEX = '0,50 25,0 75,0 100,50 75,100 25,100';
const FILL = { active: '#2BA889', inactive: '#33403D', hole: '#040B0A', super: '#8FF5D6' } as const;
const COPPER = '#D08A4E';
const NAME: Record<RedilCell, [string, string]> = {
  active: ['livre', 'open'], inactive: ['inativa', 'inactive'], super: ['superativa, não bloqueável', 'super, cannot be blocked'], hole: ['buraco', 'hole'],
};
const PAD = 6; // respiro em volta da malha
const HUD_H = 200; // cabeçalho + status + rodapé (medido em 360x800)
const MIN_CW = 40; // D-108: tile maior (47 px em 360, os prints têm 37); mínimo em 320 de largura
// Centro do sprite sobre a FACE do tile (não o retângulo): a face em perspectiva tem centro a ~44% da altura da arte (a espessura fica embaixo);
// os sprites do roster têm os pés a ~90% da altura da própria imagem. Pés = centro da face + 15% da casa (o corpo sobe para cima da face).
const FACE_Y = 0.44, FEET_Y = 0.9, STAND = 0.15;
/** Mede a caixa visível (alfa) do sprite: centro horizontal e pés, em fração da imagem. Sem canvas (teste) ou sem alfa: padrão 0,5 / 0,9. */
const measureSprite = (src: string, done: (m: { cx: number; feet: number }) => void) => {
  const img = new Image();
  img.onload = () => {
    const c = typeof document === 'undefined' ? null : document.createElement('canvas');
    const g = c?.getContext('2d', { willReadFrequently: true });
    if (!c || !g) return;
    c.width = c.height = 64;
    g.drawImage(img, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data;
    let x0 = 64, x1 = -1, y1 = -1;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (d[(y * 64 + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = y; }
    if (x1 >= 0) done({ cx: (x0 + x1 + 1) / 128, feet: (y1 + 1) / 64 });
  };
  img.src = src;
};
const ROW = 0.94; // altura da casa / largura: a arte é 25:16 (0,64) e é esticada na vertical p/ dar ~44 px de toque (decisão do dono, D-108)
const useViewport = () => {
  const get = () => ({ W: typeof window === 'undefined' ? 360 : window.innerWidth, H: typeof window === 'undefined' ? 800 : window.innerHeight });
  const [vp, setVp] = useState(get);
  useEffect(() => { const f = () => setVp(get()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return vp;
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
  const [showResult, setShowResult] = useState(false); // D-69: "Sair" do pop-up de fuga leva à tela de resultado
  const [round, setRound] = useState(0); // remonta o selvagem ao trocar de campo: sem pulo entre tabuleiros
  const stage: EnemyStage = level <= 2 ? 'rookie' : level <= 5 ? 'champion' : level <= 8 ? 'ultimate' : 'mega';
  // O selvagem sai do MESMO roster dos inimigos da Arena e do Rift (`pickEnemy` + `rosterSpriteOf`), nunca do pet do jogador.
  const wild = useMemo(() => {
    const e = pickEnemy(99, Math.random, { stage });
    const sprite = rosterSpriteOf(e);
    return sprite ? { sprite, name: e.name } : getDungeonEnemySprite(stage, demoCharacterId);
  }, [stage, level, demoCharacterId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [anchor, setAnchor] = useState({ cx: 0.5, feet: FEET_Y }); // centro horizontal e pés do sprite atual
  useEffect(() => { setAnchor({ cx: 0.5, feet: FEET_Y }); measureSprite(wild.sprite, setAnchor); }, [wild.sprite]);
  const { w, h } = board;
  const [caught, setCaught] = useState<{ sprite: string; name: string }[]>([]); // D-108: os capturados da partida saltam na tela final
  const [doneBlocks, setDoneBlocks] = useState(0); // bloqueios dos campos já fechados (H9: o resultado soma a sessão toda)
  // Hexágono de topo plano chapado: largura cw, altura tf.
  const vp = useViewport();
  // cabe na largura E na altura úteis (320x568 inclusive); abaixo do mínimo a malha rola dentro do painel
  const cw = Math.max(MIN_CW, Math.floor(Math.min((Math.min(vp.W, 420) - 16 - 2 * PAD) / (0.75 * w + 0.25), (vp.H - HUD_H - 2 * PAD) / (ROW * (h + 0.5)))));
  const tf = Math.round(cw * ROW);
  const wildSize = Math.round(cw * 1.6); // H8: ~1,6x a casa (era 3x e cobria as vizinhas); o sprite tem margem transparente; centrado no hexágono
  const bw = Math.round(cw * (0.75 * (w - 1) + 1));
  const bh = tf * h + Math.round(tf / 2);
  const pos = (i: number) => { const c = i % w; return { left: Math.round(c * 0.75 * cw), top: Math.floor(i / w) * tf + (c % 2 ? Math.round(tf / 2) : 0) }; };
  const order = useMemo(() => Array.from({ length: w * h }, (_, i) => i).sort((a, b2) => (pos(a).top - pos(b2).top) || (a - b2)), [w, h]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = status === 'escaped';
  // Captura em curso (campo fechado, "Próximo campo" ainda não tocado) já conta: sair agora não pode perdê-la.
  const total = captures + (status === 'captured' ? 1 : 0);
  // Paga UMA vez (trava em `paid`, à prova de StrictMode): ao escapar ou ao sair com capturas.
  const settle = () => {
    if (paid.current) return;
    paid.current = true;
    const bits = redilBits(total);
    if (bits > 0) setEarned(onEarnPoints(bits) ?? bits);
  };
  const leave = () => { settle(); onExit(); };
  // D-69: paga ao entrar em `over`, não no clique: fechar o app com o pop-up aberto não perde as capturas.
  useEffect(() => { if (over) settle(); }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const press = (i: number) => {
    if (status !== 'playing' || !canBlock(board, i)) return;
    setStarted(true);
    const r = playTurn(board, i, Math.random);
    setBoard(r.board);
    setStatus(r.status);
    if (r.status === 'captured') setCaught(c => [...c, wild]);
  };
  const next = () => { const l = level + 1; setDoneBlocks(n => n + board.blocks.length); setLevel(l); setCaptures(c => c + 1); setBoard(redilForLevel(l, Math.random)); setStatus('playing'); setRound(r => r + 1); };
  const toResult = () => setShowResult(true);
  // D-69: "Jogar de novo" do pop-up de fuga reinicia direto; as capturas já foram pagas ao entrar em `over`.
  const again = () => { paid.current = false; setShowResult(false); setLevel(1); setCaptures(0); setDoneBlocks(0); setCaught([]); setEarned(0); setBoard(redilForLevel(1, Math.random)); setStatus('playing'); setStarted(false); setRound(r => r + 1); };

  const title = 'Hunt'; // D-65: mesmo nome nas duas línguas (pedido do dono)
  const label = (i: number): string => {
    const k = board.cells[i];
    const pos1 = isPt ? `Linha ${Math.floor(i / w) + 1}, coluna ${(i % w) + 1}` : `Row ${Math.floor(i / w) + 1}, column ${(i % w) + 1}`;
    const what = i === board.wild ? (isPt ? 'Soulmon selvagem' : 'wild Soulmon')
      : board.blocks.includes(i) ? (isPt ? 'bloqueio' : 'block') : NAME[k][isPt ? 0 : 1];
    return `${pos1}, ${what}`;
  };

  return (
    <GameRoot full style={{ background: `linear-gradient(rgba(2,10,12,.6), rgba(2,10,12,.6)), ${sceneBackground('zip')}` }}>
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
              {isPt ? 'Cerque-o: se não sobrar NENHUM caminho até a borda dourada, ele está preso, mesmo que ainda tenha casas livres ao redor. Se ele pisar na borda, foge.'
                : 'Seal him in: if NO path to the gold edge is left, he is caught, even with open cells around him. If he steps on the edge, he escapes.'}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? 'Casa viva e lisa: livre, você pode bloquear. Casa brilhante: superativa, ele pisa nela e você NÃO bloqueia. Casa escura: inativa. Buraco: vazio, ninguém pisa. Bloqueio seu: casa escura com um cabo de cobre.'
                : 'Flat vivid cell: open, you can block it. Glowing cell: super, he can step on it and you can NOT block it. Dark cell: inactive. Hole: empty, no one steps on it. Your block: a dark cell with a copper cable.'}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? `Cada captura paga ${REDIL_BITS_PER_CAPTURE} Bits, até ${REDIL_MAX_BITS} por sessão.` : `Each capture pays ${REDIL_BITS_PER_CAPTURE} Bits, up to ${REDIL_MAX_BITS} per session.`}
            </span>
          </>
        )}
        closeLabel={isPt ? 'Sair' : 'Exit'}
        onClose={leave}
        exitConfirm={started && !over ? gameExitConfirm(isPt, 'do jogo') : undefined}
      />

      <div role="status" className="sm2-num" data-redil-status style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontSize: 'var(--sm2-text-md)', fontWeight: 600, color: '#E6FFF8', textShadow: '0 1px 3px #000, 0 0 6px rgba(0,0,0,.8)' }}>
        <span>{isPt ? `Campo ${level}` : `Field ${level}`}</span>
        <span>{isPt ? 'Capturas' : 'Captures'} {total}</span>
        <BitsAmount value={redilBits(total)} sign="+" />
      </div>

      <div style={{ flex: '1 1 0', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', display: 'flex', justifyContent: 'center', alignItems: 'safe center' }}>
      <div data-redil-board role="group" aria-label={isPt ? 'Campo hexagonal. Toque numa casa livre para bloquear.' : 'Hex field. Tap an open cell to block it.'}
        style={{ flex: 'none', padding: PAD, boxSizing: 'content-box', width: bw, height: bh, position: 'relative' }}>
        <div style={{ position: 'relative', width: bw, height: bh }}>
        {order.map(i => {
          const k = board.cells[i];
          const p = pos(i);
          const open = status === 'playing' && canBlock(board, i);
          const blocked = board.blocks.includes(i);
          const exit = isBorder(w, h, i) && (k === 'active' || k === 'super') && i !== board.wild && !blocked; // saída = borda passável
          const base: HuntTile = blocked || k === 'inactive' ? 'inativo' : k === 'active' ? 'ativo' : k === 'super' ? 'superativo' : 'faltante';
          return (
            <button key={i} type="button" data-redil-cell={i} data-redil-kind={k} data-redil-open={open ? '' : undefined} data-redil-blocked={blocked ? '' : undefined} aria-label={label(i)} disabled={!open} onClick={() => press(i)}
              style={{ position: 'absolute', left: p.left, top: p.top, width: cw, height: tf, padding: 0, border: 0, background: 'none', cursor: open ? 'pointer' : 'default', touchAction: 'manipulation', overflow: 'visible', clipPath: 'none' }}>
              {huntTileArt(base) ? (
                <>
                  {base !== 'faltante' && <img src={huntTileArt(base)} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />} {/* buraco = casa SEM tile */}
                  {blocked && huntTileArt('bloqueio') && <img src={huntTileArt('bloqueio')} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />}
                  {exit && !huntTileArt('saida') && ( // sem a arte da saída: contorno dourado em código (a ajuda fala em "borda dourada")
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
                      <polygon points={HEX} transform="translate(5 4) scale(.9 .84)" fill="none" stroke="rgba(255,205,90,1)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </svg>
                  )}
                  {exit && huntTileArt('saida') && <img src={huntTileArt('saida')} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />}
                </>
              ) : (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
                  <polygon points={HEX} transform="translate(4 4) scale(.92)" fill={blocked ? FILL.inactive : FILL[k]}
                    stroke={exit ? 'rgba(255,205,90,1)' : k === 'hole' ? '#1B2B28' : 'none'} strokeWidth={exit ? 3 : k === 'hole' ? 2 : 0} strokeLinejoin="round" vectorEffect="non-scaling-stroke"
                    style={k === 'super' ? { filter: 'drop-shadow(0 0 6px rgba(160,255,225,.9))' } : undefined} />
                  {k === 'super' && <polygon points={HEX} transform="translate(22 22) scale(.56)" fill="#E9FFF8" opacity={.75} />}
                  {k === 'hole' && <polygon points={HEX} transform="translate(26 26) scale(.48)" fill="#000" opacity={.85} />}
                  {blocked && <path data-redil-cable="" d="M30 70 Q50 30 70 70 M34 50 H66" fill="none" stroke={COPPER} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
                </svg>
              )}
            </button>
          );
        })}
        {/* O selvagem é UM elemento solto: desliza de casa em casa (pulo em arco curto) e quica parado (idle). Movimento reduzido: sem pulo e sem quique. */}
        <div key={round} aria-hidden="true" style={{ position: 'absolute', left: pos(board.wild).left, top: pos(board.wild).top, width: cw, height: tf, zIndex: 5, pointerEvents: 'none', transition: reduced ? 'none' : 'left 260ms ease-in-out, top 260ms ease-in-out' }}>
          <div key={board.wild} style={{ position: 'absolute', inset: 0, animation: reduced || !started ? 'none' : `redil-hop 260ms ease-in-out` }}>
            <img src={wild.sprite} alt="" draggable={false} style={{ position: 'absolute', left: Math.round(cw / 2 - anchor.cx * wildSize), top: Math.round(tf * (FACE_Y + STAND) - anchor.feet * wildSize), width: wildSize, height: wildSize, maxWidth: 'none', objectFit: 'contain', filter: 'drop-shadow(0 0 3px #000) drop-shadow(0 3px 2px rgba(0,0,0,.6))', animation: reduced ? 'none' : status === 'captured' ? 'redil-caught 520ms ease-in-out 2' : 'redil-bounce 1.1s ease-in-out infinite' }} />
          </div>
        </div>
        </div>
      </div>
      </div>

      {status === 'captured' && (
        <Popup data-redil-caught delay={reduced ? 0 : 1100} title={isPt ? 'Você conseguiu prender!' : 'You caught it!'}>
          <p style={{ ...phaseLine, margin: 0, color: '#CFEDE6' }}>{isPt ? `${wild.name} ficou sem caminho até a borda.` : `${wild.name} has no way out to the edge.`}</p>
          <button type="button" onClick={next} data-autofocus style={{ ...sm2Button('primary'), width: '100%' }} data-redil-next>{isPt ? 'Próximo campo' : 'Next field'}</button>
          <button type="button" onClick={leave} style={{ ...sm2Button('outline'), width: '100%' }}>{isPt ? 'Sair' : 'Exit'}</button>
        </Popup>
      )}

      {over && !showResult && (
        <Popup data-redil-fled delay={reduced ? 0 : 400} title={isPt ? 'Ele fugiu' : 'It got away'}>
          <p style={{ ...phaseLine, margin: 0, color: '#CFEDE6' }}>{isPt ? `${wild.name} alcançou a borda.` : `${wild.name} reached the edge.`}</p>
          {earned > 0 && <p data-redil-paid style={{ ...phaseLine, margin: 0, color: '#E6FFF8', display: 'flex', alignItems: 'center', gap: 6 }}>{isPt ? 'Você recebeu' : 'You got'} <BitsAmount value={earned} sign="+" /></p>}
          <button type="button" onClick={again} data-autofocus style={{ ...sm2Button('primary'), width: '100%' }} data-redil-again>{isPt ? 'Jogar de novo' : 'Play again'}</button>
          <button type="button" onClick={toResult} style={{ ...sm2Button('outline'), width: '100%' }} data-redil-to-result>{isPt ? 'Sair' : 'Exit'}</button>
        </Popup>
      )}

      {over && showResult && (
        <div data-redil-end style={{ position: 'fixed', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 16px max(40px, calc(env(safe-area-inset-bottom) + 24px))', background: 'linear-gradient(#244a2c, #1b3a22)', boxSizing: 'border-box' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, width: '100%', maxWidth: 320 }}>
            <h2 style={{ margin: 0, fontSize: 'var(--sm2-text-xl)', fontWeight: 700, color: '#E6FFF8', textAlign: 'center' }}>{isPt ? 'O selvagem foi embora' : 'The wild one got away'}</h2>
            <p data-redil-score className="sm2-num" style={{ margin: 0, fontSize: 'var(--sm2-text-lg)', fontWeight: 600, color: '#CFEDE6', textAlign: 'center' }}>{isPt ? `Você capturou ${total} de ${level}` : `You captured ${total} out of ${level}`}</p>
            <div data-redil-leap aria-hidden="true" style={{ position: 'relative', width: '100%', height: 190 }}>
              {(caught.length ? caught : [wild]).slice(-14).map((c, n) => (
                <img key={n} data-redil-leaper src={c.sprite} alt="" draggable={false}
                  style={{ position: 'absolute', left: `${4 + ((n * 53 + 17) % 70)}%`, top: `${25 + ((n * 37 + 11) % 37)}%`, width: 56, height: 56, objectFit: 'contain', filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.6))', animation: reduced ? 'none' : `redil-leap ${700 + ((n * 97) % 400)}ms ease-in-out ${(n * 137) % 900}ms infinite` }} />
              ))}
            </div>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--sm2-text-md)', color: '#E6FFF8' }}>
              {[
                [isPt ? 'Capturas' : 'Captures', <span key="c" className="sm2-num">{total}</span>],
                [isPt ? 'Campo' : 'Field', <span key="f" className="sm2-num">{level}</span>],
                [isPt ? 'Bloqueios' : 'Blocks', <span key="b" className="sm2-num">{doneBlocks + board.blocks.length}</span>],
                [isPt ? 'Recompensa' : 'Reward', <BitsAmount key="r" value={earned} sign="+" />],
              ].map(([l, v], n) => (
                <div key={n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 4px', borderBottom: '1px solid rgba(200,150,80,.3)' }}><span>{l}</span>{v}</div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 320 }}>
            <button type="button" onClick={again} data-redil-end-again style={{ ...sm2Button('primary'), width: '100%' }}>{isPt ? 'Jogar de novo' : 'Play again'}</button>
            <button type="button" onClick={leave} style={{ ...sm2Button('ghost'), width: '100%' }}>{isPt ? 'Sair' : 'Exit'}</button>
          </div>
        </div>
      )}

      {!over && (
        <div style={{ display: 'flex', gap: 8 }}>
          <p style={{ ...phaseLine, margin: 0, flex: 1, textAlign: 'center', fontSize: 'var(--sm2-text-md)', fontWeight: 600, color: '#E6FFF8', textShadow: '0 1px 3px #000' }}>
              {!started
                ? (isPt ? 'Bloqueie casas até ele não alcançar a borda dourada.' : 'Block cells so it cannot reach the gold edge.')
                : <>{isPt ? 'Bloqueios' : 'Blocks'}: {board.blocks.length}</>}
            </p>
        </div>
      )}
    </GameRoot>
  );
}

const popTitle = { margin: 0, fontSize: 'var(--sm2-text-xl)', fontWeight: 700, color: '#E6FFF8', textAlign: 'center' } as const;
/** Pop-up central sobre o fundo escurecido (D-67 captura, D-69 fuga). `delay` deixa ver o pulinho antes. */
function Popup({ children, title, delay = 0, ...data }: { children: ReactNode; title: string; delay?: number } & Record<`data-${string}`, boolean>) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // D-67: enquanto invisível (delay), o véu já segura o toque no tabuleiro e os botões não respondem; o foco só vai depois que aparece.
  const [shown, setShown] = useState(delay === 0);
  useEffect(() => { if (delay) { const t = setTimeout(() => setShown(true), delay); return () => clearTimeout(t); } }, [delay]);
  useEffect(() => { if (shown) box.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(); }, [shown]);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby={id} aria-hidden={shown ? undefined : true} data-shown={shown ? '' : undefined} {...data} style={{ position: 'fixed', inset: 0, zIndex: Z_ABOVE_BACK, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(3,14,16,.72)', boxSizing: 'border-box', animation: delay ? `redil-pop-in 240ms ease-out ${delay}ms both` : undefined }}>
      <div ref={box} style={{ pointerEvents: shown ? 'auto' : 'none', width: '100%', maxWidth: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 20, borderRadius: 'var(--sm2-radius-lg)', background: 'var(--sm2-bg)', border: '1px solid var(--sm2-gold-ink)', boxShadow: '0 12px 32px rgba(0,0,0,.6)' }}>
        <h2 id={id} data-redil-done style={popTitle}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
