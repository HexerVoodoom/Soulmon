import { RankingPanel } from './RankingPanel';
import { bitsForLevel } from '../utils/minigameDifficulty';
import { lotIconArt, lotIconName } from '../utils/lotIcons';
import type { GameChallenge } from '../utils/gameChallenge';
import { useState, useRef, useEffect } from 'react';
import { RewardPreview } from './ui/RewardPreview';
import { BitsAmount } from './ui/BitsAmount';
import type { CSSProperties } from 'react';
import rpsScene from '../assets/soulmon/bg/minigame-rps.png';
import type { Language } from '../utils/i18n';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { freshInventory, spendPiece, petPick, totalPieces, rpsBeats } from '../utils/rpsLevel2';
import type { RpsInventory } from '../utils/rpsLevel2';
import { ResultScreen } from './games/ResultScreen';
import { SCENE_BG } from '../utils/fxPackArt';
import { GameRoot, GameHeader, phaseTitle, gameExitConfirm } from './games/GameKit';
import { getSpriteForStage } from '../utils/sprites';

/**
 * Rodada 4 (26/10/2026, N4): ao entrar só há o fechar e dois CTAs, "Easy" (nível 1, sem limite de
 * peças) e "Normal" (nível 2, 3 de cada); a jogada é por ÍCONE (Poder/Benevolência/Harmonia), sem texto.
 * Layout em três faixas: em cima o Soulmon do jogador (que é o adversário) e, no Normal, as peças
 * que lhe restam; no meio o campo do duelo; embaixo as peças que restam ao usuário (só no Normal)
 * e os botões de ícone.
 *
 * Rock-Paper-Scissors vs the pet. First to 3 round-wins takes the match.
 * Scoring: 🪙 +5 Bits on a match victory (luck-based game → flat, modest reward).
 *
 * Canvas Jogos (DECISÕES §25, D-J10): o placar em Rubik `tabular-nums`; o
 * 10/12/2026 (dono): sem o visor/"VS"; as escolhas ficam direto sobre as duas plataformas do fundo e as três
 * jogadas são brasões em triângulo, com setas (quem vence → quem perde), que são os próprios botões.
 */
type Hand = 0 | 1 | 2; // Poder (pedra), Benevolência (papel), Harmonia (tesoura)
import { BrasaoAtributo } from './games/BrasaoAtributo';
import { emitFeat } from '../utils/feats';
import { tx } from '../utils/i18n';
import { playPptDerrota, playPptEscolha, playPptVitoria, prepararSonsDoJogo } from '../utils/sounds';
import placaWin from '../assets/soulmon/ui/rps-resultado-win.webp';
import placaDraw from '../assets/soulmon/ui/rps-resultado-draw.webp';
import placaDefeat from '../assets/soulmon/ui/rps-resultado-defeat.webp';
import setaPapelPedra from '../assets/soulmon/rps/seta-papel-pedra.webp';
import setaPedraTesoura from '../assets/soulmon/rps/seta-pedra-tesoura.webp';
import setaTesouraPapel from '../assets/soulmon/rps/seta-tesoura-papel.webp';

/* As tres jogadas sao os 3 TIPOS do jogo, desenhados como brasao (`BrasaoAtributo`). Mapeamento: 0 Poder = pedra,
   1 Benevolencia = papel, 2 Harmonia = tesoura. Ciclo: Harmonia > Benevolencia > Poder > Harmonia.
   `pos` = canto do botao no triangulo: a seta aponta de quem vence para quem perde, no sentido horario
   (Benevolencia, embaixo a esquerda -> Poder, no topo -> Harmonia, embaixo a direita -> Benevolencia). */
const HANDS = [
  { attr: 'power', pt: 'Poder', en: 'Power', pos: { left: 88, top: 0 } },
  { attr: 'benevolence', pt: 'Benevolência', en: 'Benevolence', pos: { left: 0, top: 128 } },
  { attr: 'harmony', pt: 'Harmonia', en: 'Harmony', pos: { left: 176, top: 128 } },
] as const;
/** Setas do triângulo (caixa 264×216), arte P2 (D-131b: metal turquesa, borda de cobre): L→topo, topo→R, R→L. */
const SETAS = [
  { src: setaPapelPedra, left: 28, top: 52, w: 55, h: 70 },
  { src: setaPedraTesoura, left: 184, top: 52, w: 60, h: 70 },
  { src: setaTesouraPapel, left: 93, top: 172, w: 78, h: 32, flipY: true }, // arte nasce arqueada pra cima; espelhada abaula pra fora como as outras
];
/** D-131 (a): tamanho dos sigilos jogados em cada plataforma (era 80). */
export const SIGIL = 112;
export const MATCH_POINTS = 5;
export const WINS_NEEDED = 3;

const PLACAS = { you: placaWin, draw: placaDraw, pet: placaDefeat } as const;

export function RPSGame({ evolutionStage, demoCharacterId, language, onEarnPoints, onMatchEnd, onExit, rankSaveId, challenge, initialLevel, onReplayRound }: {
  /** Dificuldade já escolhida na pergunta do NPC (`MinigameModeGate`). */
  /** Sessão de diversão: a revanche volta à escolha de nível e a rodada conta ao ESCOLHER (quem sai dali não gasta). `false` = sem energia. */
  onReplayRound?: () => boolean;
  initialLevel?: 1 | 2;
  /** Modo desafio (Calabouço): nível 1 direto, vence com `goal` rodadas ganhas; sem Bits/ranking. */
  challenge?: GameChallenge;
  rankSaveId?: string;
  evolutionStage: string;
  /** Modo demo (utils/monetization.ts). Sem uso visual desde o canvas Jogos
   *  (o pet não aparece na cena do PPT — só as mãos), mantido pela assinatura
   *  comum dos minijogos. */
  demoCharacterId?: string;
  language: Language;
  onEarnPoints: (pts: number) => number | void;
  /** A partida chegou ao fim (vitória OU derrota) — a missão do dia conta o jogo, não o resultado (REGISTRO §52). */
  onMatchEnd?: () => void;
  onExit: () => void;
}) {
  const isPt = language === 'pt-BR';
  const [earned, setEarned] = useState(0);
  const [playerWins, setPlayerWins] = useState(0);
  const [petWins, setPetWins] = useState(0);
  const [playerHand, setPlayerHand] = useState<Hand | null>(null);
  const [petHand, setPetHand] = useState<Hand | null>(null);
  const [thinking, setThinking] = useState(false);
  const [roundMsg, setRoundMsg] = useState('');
  /** D-131 (c): quem venceu a rodada, mostrado no retângulo do topo entre os sigilos. */
  const [roundWinner, setRoundWinner] = useState<'you' | 'pet' | 'draw' | null>(null);
  const rotulo = roundWinner === 'you' ? tx('Você venceu!', 'You win!') : roundWinner === 'pet' ? tx('Soulmon venceu!', 'Soulmon wins!') : tx('Empate!', 'Draw!');
  const [matchOver, setMatchOver] = useState<'won' | 'lost' | 'draw' | null>(null);
  const [level, setLevel] = useState<1 | 2 | null>(challenge ? 1 : (initialLevel ?? null));
  const need = challenge ? challenge.goal : WINS_NEEDED;
  const [youInv, setYouInv] = useState<RpsInventory>(freshInventory);
  const [petInv, setPetInv] = useState<RpsInventory>(freshInventory);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
  useEffect(() => { prepararSonsDoJogo('ppt'); }, []);

  const play = (hand: Hand) => {
    if (thinking || matchOver || !level) return;
    if (level === 2 && youInv[hand] <= 0) return;
    playPptEscolha();
    setPlayerHand(hand);
    setPetHand(null);
    setThinking(true);
    setRoundMsg('');
    setRoundWinner(null);
    // Nível 2: peça usada some do inventário dos dois lados; o inimigo só escolhe do que resta.
    const nextYou = level === 2 ? spendPiece(youInv, hand) : youInv;
    const pet: Hand = level === 2 ? (petPick(petInv) ?? 0) : (Math.floor(Math.random() * 3) as Hand);
    const nextPet = level === 2 ? spendPiece(petInv, pet) : petInv;
    timerRef.current = setTimeout(() => {
      setPetHand(pet);
      setThinking(false);
      if (level === 2) { setYouInv(nextYou); setPetInv(nextPet); }
      const exhausted = level === 2 && totalPieces(nextYou) === 0;
      let pw = playerWins;
      let ew = petWins;
      if (pet === hand) {
        // C-2 (run `som-01`): empate e nao-evento — nada mudou de estado, e a UI
        // ja escreve "Empate!". Som para nada acontecer e ruido.
        setRoundMsg(tx('Empate!', 'Draw!'));
        setRoundWinner('draw');
      } else {
        const playerWon = rpsBeats(hand, pet);
        if (playerWon) {
          pw += 1; setPlayerWins(pw);
          setRoundMsg(tx('Você venceu a rodada!', 'You won the round!'));
          setRoundWinner('you');
        } else {
          ew += 1; setPetWins(ew);
          setRoundMsg(tx('Seu Soulmon venceu a rodada!', 'Your Soulmon won the round!'));
          setRoundWinner('pet');
        }
        try { navigator.vibrate?.(15); } catch { /* noop */ }
      }
      if (challenge && (pw >= need || ew >= need)) {
        if (pw >= need) playPptVitoria(); else playPptDerrota();
        challenge.onResult(pw >= need);
      } else if (pw >= WINS_NEEDED || (exhausted && pw > ew)) {
        // C-11 (30/09/2026): vencer a partida não é concluir tarefa (R-CAT) — mudo.
        const pedido = bitsForLevel(MATCH_POINTS, level);
        setEarned(onEarnPoints(pedido) ?? pedido);
        if (level === 2) emitFeat('pptNormalWins');
        onMatchEnd?.();
        playPptVitoria();
        setMatchOver('won');
      } else if (ew >= WINS_NEEDED || (exhausted && ew > pw)) {
        // C-6 (run `som-01`): derrota de minijogo nao usa o som da perda
        // estrutural. A tela de fim de partida ja diz que perdeu.
        onMatchEnd?.();
        playPptDerrota();
        setMatchOver('lost');
      } else if (exhausted) {
        onMatchEnd?.();
        setMatchOver('draw');
      }
    }, 650);
  };

  const restart = () => {
    setPlayerWins(0); setPetWins(0);
    setPlayerHand(null); setPetHand(null);
    setRoundMsg(''); setRoundWinner(null); setMatchOver(null);
    setYouInv(freshInventory()); setPetInv(freshInventory());
    setLevel(null);
  };

  /** Inventário de um lado: 3 fileiras (Poder/Benevolência/Harmonia) de 3 peças; usada = escurecida. */
  const inventoryRow = (inv: RpsInventory, who: string) => (
    <div role="group" aria-label={`${who}: ${HANDS.map((h, t) => `${isPt ? h.pt : h.en} ${inv[t]}`).join(', ')}`} style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
      <span style={{ ...sm2Hint, minWidth: 44, textAlign: 'right', color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 3px #04211f' }}>{who}</span>
      {HANDS.map((h, t) => (
        <span key={h.en} style={{ display: 'inline-flex', gap: 2 }}>
          {[0, 1, 2].map(n => {
            const used = n >= inv[t];
            return (
              <span key={n} data-piece={used ? 'used' : 'free'} style={{ opacity: used ? 0.45 : 1, filter: used ? 'grayscale(1)' : undefined }}>
                <BrasaoAtributo attr={h.attr} size={24} />
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );

  /** A escolha de um lado, em pé na plataforma de pedra da cena (x/y em % da própria arte). */
  const naPlataforma = (x: string): CSSProperties => ({
    position: 'absolute', left: x, top: '53.5%', transform: 'translate(-50%, -100%)', display: 'flex', justifyContent: 'center', width: SIGIL, height: SIGIL, filter: 'drop-shadow(0 6px 4px #04211fcc)',
  });
  const escolha = (hand: Hand, side: 'you' | 'pet') => (
    <div role="img" aria-label={`${side === 'you' ? tx('Você', 'You') : 'Soulmon'}: ${isPt ? HANDS[hand].pt : HANDS[hand].en}`}
      {...{ [`data-hand-${side}`]: HANDS[hand].attr }} style={naPlataforma(side === 'you' ? '24%' : '76%')}>
      <BrasaoAtributo attr={HANDS[hand].attr} size={SIGIL} />
      <span aria-hidden="true" style={{ ...sm2Hint, position: 'absolute', bottom: '100%', color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 3px #04211f, 0 0 2px #04211f' }}>
        {side === 'you' ? tx('Você', 'You') : 'Soulmon'}
      </span>
    </div>
  );
  const petSprite = getSpriteForStage(evolutionStage, demoCharacterId, 256);
  /** Botão de jogada: só o brasão (sem caixa); inerte = cinza, nunca opacidade. */
  const handBtn: CSSProperties = {
    position: 'absolute', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 88, height: 88, padding: 0, background: 'none', border: 'none', cursor: 'pointer',
    touchAction: 'manipulation',
  };

  return (
    <GameRoot full style={{ background: `linear-gradient(to top, rgba(3, 38, 44, .92) 0%, rgba(4, 52, 58, .55) 30%, transparent 58%), url(${SCENE_BG.duelo}) center/cover var(--sm2-bg)` }}>
      <GameHeader
        title={tx('Pedra · Papel · Tesoura', 'Rock · Paper · Scissors')}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        activity={!!level && !matchOver}
        exitConfirm={!matchOver && playerWins + petWins > 0 ? gameExitConfirm(isPt, 'da partida') : undefined}
      />

      {!level ? (
        <>
        <p data-rps-rule style={{
          ...sm2Hint, margin: '0 auto', textAlign: 'center', padding: '6px 10px', color: 'var(--sm2-viewport-ink)',
          backgroundColor: 'color-mix(in srgb, var(--sm2-viewport-bg) 78%, transparent)', borderRadius: 'var(--sm2-radius-sm)',
        }}>
          {tx('Harmonia vence Benevolência, Benevolência vence Poder, Poder vence Harmonia.', 'Harmony beats Benevolence, Benevolence beats Power, Power beats Harmony.')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}><RewardPreview mode="before" language={isPt ? 'pt-BR' : 'en-US'} items={[{ kind: 'bits', amount: MATCH_POINTS }]} /></div>
        <div style={{ display: 'flex', gap: 8, marginTop: 'auto', marginBottom: 'auto' }}>
          <button type="button" data-rps-start={1} onClick={() => { if (onReplayRound && !onReplayRound()) return; setLevel(1); }} style={{ ...sm2Button('primary', false, 'lg'), flex: 1, minWidth: 0, minHeight: 64, padding: '0 8px' }}>
            {tx('Jogar', 'Play')}
          </button>
        </div>
        </>
      ) : (
        <>
          {/* CENA: a camada repete o `center/cover` do fundo (720×1280), então as % caem sobre as plataformas em qualquer tela. */}
          <div data-rps-arena style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', containerType: 'size' }}>
            <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 'max(100cqw, 56.25cqh)', aspectRatio: '720 / 1280' }}>
              {playerHand !== null && escolha(playerHand, 'you')}
              {thinking && <span aria-hidden="true" style={{ ...naPlataforma('76%'), ...phaseTitle, alignItems: 'center' }}>. . .</span>}
              {petHand !== null && !thinking && escolha(petHand, 'pet')}
              {/* D-131 (c): o retângulo do topo, entre os sigilos: quem venceu a rodada. A PLACA é arte própria por resultado (sem texto embutido: o texto vem no idioma do app). */}
              {roundWinner && !thinking && (
                <div data-rps-round-winner={roundWinner} role="img" aria-label={rotulo} style={{ position: 'absolute', left: '50%', top: '33%', transform: 'translate(-50%, -50%)', width: '50%', aspectRatio: '3 / 1', display: 'grid', placeItems: 'center', backgroundImage: `url(${PLACAS[roundWinner]})`, backgroundSize: '100% 100%' }}>
                  <span aria-hidden="true" style={{ ...phaseTitle, textShadow: '0 2px 4px #04211f', color: 'var(--sm2-viewport-ink)', padding: '0 14%' }}>{rotulo}</span>
                </div>
              )}
            </div>
          </div>

          {/* TOPO: o Soulmon do jogador (o adversário) + as peças que lhe restam (Normal). */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }} data-rps-top>
            {petSprite && <img src={petSprite} alt="" width={96} height={96} style={{ display: 'block', objectFit: 'contain' }} data-rps-pet />}
            {level === 2 && inventoryRow(petInv, 'Soulmon')}
            <p className="sm2-num" style={phaseTitle}>
              {tx('Você', 'You')} {playerWins} × {petWins} Soulmon
            </p>
          </div>

          {/* O resultado da rodada / da partida — `role=status`. */}
          <p role="status" style={{ ...sm2Text, position: 'relative', margin: 'auto 0 0', textAlign: 'center', minHeight: 20, color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 3px #04211f' }}>
            {matchOver === 'won'
              ? <>{tx('Você venceu!', 'You won!')} <BitsAmount value={bitsForLevel(MATCH_POINTS, level)} sign="+" /></>
              : matchOver === 'lost'
                ? tx('Seu Soulmon venceu a partida!', 'Your Soulmon won the match!')
                : matchOver === 'draw'
                  ? tx('Partida empatada!', 'Match drawn!')
                  : roundMsg || (thinking ? '' : tx('Escolha um brasão', 'Pick a crest'))}
          </p>

          {/* BASE: as peças que restam ao usuário (Normal) e o triângulo de brasões: regra e botões na mesma peça. */}
          <div style={{ position: 'relative', flex: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {matchOver ? null : (
              <>
                {level === 2 && inventoryRow(youInv, tx('Você', 'You'))}
                <div data-rps-triangle style={{ position: 'relative', width: 264, height: 216, alignSelf: 'center' }}>
                  <svg data-rps-legend role="img" width={264} height={216} viewBox="0 0 264 216" fill="none"
                    aria-label={tx('Harmonia vence Benevolência, Benevolência vence Poder, Poder vence Harmonia.', 'Harmony beats Benevolence, Benevolence beats Power, Power beats Harmony.')}
                    style={{ position: 'absolute', inset: 0, color: 'var(--sm2-viewport-ink)', filter: 'drop-shadow(0 1px 2px #04211f)' }}>
                    <text x={132} y={134} textAnchor="middle" fill="currentColor" style={{ fontSize: 'var(--sm2-text-sm)' }}>{tx('vence', 'beats')}</text>
                  </svg>
                  {SETAS.map(a => <img key={a.src} data-rps-arrow src={a.src} alt="" aria-hidden width={a.w} height={a.h}
                    style={{ position: 'absolute', left: a.left, top: a.top, pointerEvents: 'none', transform: 'flipY' in a ? 'scaleY(-1)' : undefined, filter: 'drop-shadow(0 1px 2px #04211f)' }} />)}
                  {HANDS.map((h, i) => {
                    const off = thinking || (level === 2 && youInv[i] <= 0);
                    return (
                      <button key={h.en} type="button" onClick={() => play(i as Hand)} disabled={off}
                        aria-label={isPt ? h.pt : h.en} data-rps-hand={i} style={{ ...handBtn, ...h.pos, cursor: off ? 'default' : 'pointer' }}>
                        <span style={{ filter: level === 2 && youInv[i] <= 0 ? 'grayscale(1) brightness(0.5)' : undefined }}><BrasaoAtributo attr={h.attr} size={80} /></span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </>
      )}
      {matchOver && (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'salao')} playAgainArt={lotIconArt('jogos', 'salao')} dailyEvent="ppt"
          language={language}
          outcome={matchOver === 'won' ? 'win' : matchOver === 'draw' ? 'calm' : 'tired'}
          gameName={tx('Pedra, Papel, Tesoura', 'Rock Paper Scissors')}
          title={matchOver === 'won' ? tx('Você venceu', 'You won') : matchOver === 'draw' ? tx('Empate', 'Draw') : tx('Partida encerrada', 'Match over')}
          line={matchOver === 'won'
            ? tx('Uma boa partida contra o seu Soulmon.', 'A good match against your Soulmon.')
            : matchOver === 'draw'
              ? tx('Ninguém cedeu. Vocês estão no mesmo passo.', 'Neither gave way. You are in step.')
              : tx('Seu Soulmon levou esta. Nada foi cobrado.', 'Your Soulmon took this one. Nothing was charged.')}
          hero={{ label: tx('Você × Soulmon', 'You × Soulmon'), value: `${playerWins} × ${petWins}` }}
          ledger={[{ key: 'bits', kind: 'bits', value: matchOver === 'won' ? earned : 0 }]}
          emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={petSprite}
          scene={`url(${rpsScene}) center/cover`}
          playAgainLabel={tx('Revanche', 'Rematch')}
          onPlayAgain={restart}
          homeLabel={tx('Sair', 'Exit')}
          onHome={onExit}
          below={<RankingPanel game="ppt" saveId={rankSaveId} language={language} score={matchOver === 'lost' ? null : playerWins * 10 + (matchOver === 'won' ? 10 : 0)} /> /* derrota não pontua (QA beta3 R4): só mostra o ranking */}
        />
      )}
    </GameRoot>
  );
}
