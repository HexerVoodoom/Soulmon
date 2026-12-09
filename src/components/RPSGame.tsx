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
import { GameRoot, GameHeader, GameVisor, phaseTitle, gameExitConfirm } from './games/GameKit';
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
 * VISOR 348×144 com a cena `minigame-rps` em `cover`, as duas mãos 128² a 64
 * frente a frente e "VS" em Silkscreen 14 sobre placa — a única palavra pixel
 * da tela, DENTRO do vidro; as três jogadas como botões de ÍCONE (os tipos); "Rematch"/"Exit" no fim. O sprite do pet
 * saiu da cena: o duelo é entre as mãos (o pet é quem joga do outro lado).
 */
type Hand = 0 | 1 | 2; // Poder (pedra), Benevolência (papel), Harmonia (tesoura)
import iconPoder from '../assets/soulmon/icons/icon-attr-poder.png';
import iconBenevolencia from '../assets/soulmon/icons/icon-attr-benevolencia.png';
import iconHarmonia from '../assets/soulmon/icons/icon-attr-harmonia.png';
import { emitFeat } from '../utils/feats';
import { tx } from '../utils/i18n';

/* As tres jogadas sao os 3 TIPOS do jogo (icon-attr-*, 128px). Mapeamento (a logica de vitoria `h vence h-1` nao mudou): 0 Poder = pedra,
   1 Benevolencia = papel, 2 Harmonia = tesoura. Ciclo: Harmonia > Benevolencia > Poder > Harmonia.
   Ponto unico de troca de arte: o campo `art` de cada item. Cada peca leva o proprio rotulo PT/EN
   (nome acessivel do botao; `<img>` nao carrega nome). */
const HANDS = [
  { art: iconPoder, pt: 'Poder', en: 'Power' },
  { art: iconBenevolencia, pt: 'Benevolência', en: 'Benevolence' },
  { art: iconHarmonia, pt: 'Harmonia', en: 'Harmony' },
] as const;
export const MATCH_POINTS = 5;
export const WINS_NEEDED = 3;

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
  const [matchOver, setMatchOver] = useState<'won' | 'lost' | 'draw' | null>(null);
  const [level, setLevel] = useState<1 | 2 | null>(challenge ? 1 : (initialLevel ?? null));
  const need = challenge ? challenge.goal : WINS_NEEDED;
  const [youInv, setYouInv] = useState<RpsInventory>(freshInventory);
  const [petInv, setPetInv] = useState<RpsInventory>(freshInventory);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const play = (hand: Hand) => {
    if (thinking || matchOver || !level) return;
    if (level === 2 && youInv[hand] <= 0) return;
    setPlayerHand(hand);
    setPetHand(null);
    setThinking(true);
    setRoundMsg('');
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
      } else {
        const playerWon = rpsBeats(hand, pet);
        if (playerWon) {
          pw += 1; setPlayerWins(pw);
          setRoundMsg(tx('Você venceu a rodada!', 'You won the round!'));
        } else {
          ew += 1; setPetWins(ew);
          setRoundMsg(tx('Seu Soulmon venceu a rodada!', 'Your Soulmon won the round!'));
        }
        try { navigator.vibrate?.(15); } catch { /* noop */ }
      }
      if (challenge && (pw >= need || ew >= need)) {
        challenge.onResult(pw >= need);
      } else if (pw >= WINS_NEEDED || (exhausted && pw > ew)) {
        // C-11 (30/09/2026): vencer a partida não é concluir tarefa (R-CAT) — mudo.
        const pedido = bitsForLevel(MATCH_POINTS, level);
        setEarned(onEarnPoints(pedido) ?? pedido);
        if (level === 2) emitFeat('pptNormalWins');
        onMatchEnd?.();
        setMatchOver('won');
      } else if (ew >= WINS_NEEDED || (exhausted && ew > pw)) {
        // C-6 (run `som-01`): derrota de minijogo nao usa o som da perda
        // estrutural. A tela de fim de partida ja diz que perdeu.
        onMatchEnd?.();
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
    setRoundMsg(''); setMatchOver(null);
    setYouInv(freshInventory()); setPetInv(freshInventory());
    setLevel(null);
  };

  /** Inventário de um lado: 3 fileiras (Poder/Benevolência/Harmonia) de 3 peças; usada = escurecida. */
  const inventoryRow = (inv: RpsInventory, who: string) => (
    <div role="group" aria-label={who} style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
      <span style={{ ...sm2Hint, minWidth: 44, textAlign: 'right' }}>{who}</span>
      {HANDS.map((h, t) => (
        <span key={h.en} style={{ display: 'inline-flex', gap: 2 }}>
          {[0, 1, 2].map(n => {
            const used = n >= inv[t];
            return (
              <img key={n} src={h.art} alt="" width={24} height={24} data-piece={used ? 'used' : 'free'}
                style={{ imageRendering: 'pixelated', opacity: used ? 0.2 : 1, filter: used ? 'grayscale(1) brightness(0.5)' : undefined }} />
            );
          })}
        </span>
      ))}
    </div>
  );

  const handStyle = (side: 'left' | 'right'): CSSProperties => ({
    position: 'absolute', top: '50%', marginTop: -32, width: 64, height: 64, maxWidth: 'none',
    imageRendering: 'pixelated', display: 'block',
    ...(side === 'left' ? { left: 56 } : { right: 56, transform: 'scaleX(-1)' }),
  });
  const petSprite = getSpriteForStage(evolutionStage, demoCharacterId, 256);
  /** Botão de jogada: só o ícone (sem caixa); inerte = cinza, nunca opacidade. */
  const handBtn: CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 80, height: 80, padding: 0, background: 'none', border: 'none', cursor: 'pointer',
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
          {/* TOPO: o Soulmon do jogador (o adversário) + as peças que lhe restam (Normal). */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }} data-rps-top>
            {petSprite && <img src={petSprite} alt="" width={96} height={96} style={{ display: 'block', objectFit: 'contain' }} data-rps-pet />}
            {level === 2 && inventoryRow(petInv, 'Soulmon')}
            <p className="sm2-num" style={phaseTitle}>
              {tx('Você', 'You')} {playerWins} × {petWins} Soulmon
            </p>
          </div>

          {/* MEIO: o campo do duelo (as mãos frente a frente). */}
          <GameVisor height={72} scene={`url(${rpsScene}) center/cover`}>
            {playerHand !== null && (
              <img src={HANDS[playerHand].art} alt={isPt ? HANDS[playerHand].pt : HANDS[playerHand].en} width={64} height={64} style={handStyle('left')} data-hand-you />
            )}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', padding: '4px 8px',
                fontFamily: 'var(--sm2-font-pixel)', fontSize: 'var(--sm2-text-sm)', lineHeight: 1.2, letterSpacing: 0,
                textTransform: 'uppercase', WebkitFontSmoothing: 'none', color: 'var(--sm2-viewport-ink)',
                backgroundColor: 'color-mix(in srgb, var(--sm2-viewport-bg) 78%, transparent)',
                borderRadius: 'var(--sm2-radius-sm)',
              }}
            >
              {thinking ? '. . .' : 'VS'}
            </span>
            {petHand !== null && !thinking && (
              <img src={HANDS[petHand].art} alt={isPt ? HANDS[petHand].pt : HANDS[petHand].en} width={64} height={64} style={handStyle('right')} data-hand-pet />
            )}
          </GameVisor>

          {/* O resultado da rodada / da partida — `role=status`. */}
          <p role="status" style={{ ...sm2Text, margin: 0, textAlign: 'center', minHeight: 20 }}>
            {matchOver === 'won'
              ? <>{tx('Você venceu!', 'You won!')} <BitsAmount value={bitsForLevel(MATCH_POINTS, level)} sign="+" /></>
              : matchOver === 'lost'
                ? tx('Seu Soulmon venceu a partida!', 'Your Soulmon won the match!')
                : matchOver === 'draw'
                  ? tx('Partida empatada!', 'Match drawn!')
                  : roundMsg}
          </p>

          {/* BASE: as peças que restam ao usuário (Normal) e os botões de ícone. */}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {matchOver ? null : (
              <>
                {level === 2 && inventoryRow(youInv, tx('Você', 'You'))}
                <div data-rps-legend role="img" aria-label={tx('Harmonia vence Benevolência, Benevolência vence Poder, Poder vence Harmonia.', 'Harmony beats Benevolence, Benevolence beats Power, Power beats Harmony.')}
                  style={{ display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center', color: 'var(--sm2-viewport-ink)' }}>
                  {[2, 1, 0, 2].map((h, k) => (
                    <span key={k} aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <img src={HANDS[h].art} alt="" width={20} height={20} style={{ imageRendering: 'pixelated' }} />
                      {k < 3 && <span style={{ ...sm2Hint, color: 'inherit' }}>›</span>}
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                  {HANDS.map((h, i) => {
                    const off = thinking || (level === 2 && youInv[i] <= 0);
                    return (
                      <button key={h.en} type="button" onClick={() => play(i as Hand)} disabled={off}
                        aria-label={isPt ? h.pt : h.en} data-rps-hand={i} style={{ ...handBtn, cursor: off ? 'default' : 'pointer' }}>
                        <img src={h.art} alt="" width={64} height={64}
                          style={{ imageRendering: 'pixelated', filter: off ? 'grayscale(1) brightness(0.5)' : undefined }} />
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
