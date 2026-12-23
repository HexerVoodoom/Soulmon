import { CtaButton } from '../ui/CtaButton';
import { RankingPanel } from '../RankingPanel';
import { useCallback, useEffect, useRef, useState } from 'react';
import { lotIconArt, lotIconName } from '../../utils/lotIcons';
import type { CSSProperties } from 'react';
import { MindTutorialScreen, MindTutorialLink, useMindTutorial } from './MindTutorial';
import type { EarningGameProps } from './types';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { sceneBackground } from '../../utils/fxPackArt';
import { GameRoot, GameHeader, GameStory, GameVisor, VisorSprite, phaseTitle, phaseLine, gameExitConfirm } from '../games/GameKit';
import { BitsAmount } from '../ui/BitsAmount';
import { ResultScreen } from '../games/ResultScreen';
import { usePrefersReducedMotion } from '../ui/Viewport';
import { getSpriteForStage } from '../../utils/sprites';
import { petScaleStyle } from '../../utils/spriteScale';
import { ATELIE_SCENE_SUAVE, MINI_FX } from '../../utils/visorScenes';
import { tx } from '../../utils/i18n';
import { playMenteEco1, playMenteEco2, playMenteEco3, playMenteEco4, prepararSonsDoJogo } from '../../utils/sounds';
import {
  checkTap, ecoBits, growSequence, playbackIntervalMs, startSequence,
  ECO_MAX_BITS, ECO_START_LENGTH, type Stone,
} from '../../utils/mente/eco';
/* Rodada 4 (N2): o porte reduzido por estágio vale só na Home e nos combates; no minigame o bicho tem o tamanho cheio. */
const PET_SCALE_MINIGAME = 1;

/**
 * ECO DO PET (`docs/BENCHMARK-MINIJOGOS.md` §6.2) — o pet acende as pedras
 * numa ordem e você repete. A regra é de `utils/mente/eco.ts`; aqui só tela.
 *
 * Regras de casa: som só dos eventos de `docs/SOM.md` §18 (23/12/2026; nenhum áudio direto); o
 * fim da rodada é o MAIOR ECO, nunca "game over"; nada de vermelho; cada pedra
 * tem FORMA e NOME, não só cor; alvo ≥ 44; ícone pelado (a forma não tem caixa).
 */

/** As quatro pedras: forma + nome + cor do kit. `visor` = a cor sobre o vidro escuro. */
const STONES: ReadonlyArray<{ pt: string; en: string; color: string; visor: string; clip?: string; radius?: string }> = [
  { pt: 'Círculo', en: 'Circle', color: 'var(--sm2-primary-fill)', visor: 'var(--sm2-primary-fill)', radius: '50%' },
  { pt: 'Triângulo', en: 'Triangle', color: 'var(--sm2-gold-fill)', visor: 'var(--sm2-gold-fill)', clip: 'polygon(50% 4%, 100% 96%, 0 96%)' },
  { pt: 'Quadrado', en: 'Square', color: 'var(--sm2-credit-ink)', visor: 'var(--sm2-credit-ink)', radius: '6px' },
  { pt: 'Losango', en: 'Diamond', color: 'var(--sm2-ink)', visor: 'var(--sm2-viewport-ink)', clip: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' },
];

/** A nota de cada pedra (marimba: dó, mi, sol, dó agudo) — a mesma ao cantar a sequência e ao tocar. */
function tocarNota(pedra: Stone): void {
  if (pedra === 0) playMenteEco1();
  else if (pedra === 1) playMenteEco2();
  else if (pedra === 2) playMenteEco3();
  else playMenteEco4();
}

type Phase = 'intro' | 'show' | 'input' | 'done';

/**
 * A pedra é o sprite 48² da leva `visores` (01/10/2026): a FORMA (anel, losango, quadrado,
 * triângulo, todos com engaste de cobre) é o que distingue uma da outra — a cor deixou de
 * ser a pista, e a regra "forma e nome, não só cor" fica cumprida pela própria arte. A
 * cor do kit (`color`) segue só no brilho e no sublinhado do nome.
 */
function StoneShape({ stone, size }: { stone: Stone; size: number }) {
  return (
    <img
      src={MINI_FX.pedras[stone]}
      alt=""
      aria-hidden="true"
      draggable={false}
      data-eco-shape={stone}
      width={size}
      height={size}
      style={{ display: 'block', width: size, height: size, flex: 'none', imageRendering: 'auto' }}
    />
  );
}

export function EcoGame({ language, evolutionStage, demoCharacterId, onEarnPoints, onExit, rankSaveId, challenge, tutorial }: EarningGameProps) {
  const isPt = language === 'pt-BR';
  const tut = useMindTutorial(tutorial);
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('intro');
  const [reverse, setReverse] = useState(false);
  const [seq, setSeq] = useState<Stone[]>([]);
  const [input, setInput] = useState<Stone[]>([]);
  const [lit, setLit] = useState<Stone | null>(null);
  // Acertos desta rodada: cada um dá um pulinho no pet (`VisorSprite hop`).
  const [hits, setHits] = useState(0);
  const [longest, setLongest] = useState(0);
  const [earned, setEarned] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const paid = useRef(false);

  const clearTimers = useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);
  useEffect(() => { prepararSonsDoJogo('mente'); }, []);

  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  /** O pet "canta" a sequência: cada pedra acende por 60% do intervalo. */
  const playback = useCallback((s: Stone[]) => {
    clearTimers();
    setPhase('show');
    setInput([]);
    setLit(null);
    const iv = playbackIntervalMs(s.length);
    const lead = 500;
    s.forEach((st, i) => {
      timers.current.push(setTimeout(() => { setLit(st); tocarNota(st); }, lead + i * iv));
      timers.current.push(setTimeout(() => setLit(null), lead + i * iv + Math.round(iv * 0.6)));
    });
    timers.current.push(setTimeout(() => setPhase('input'), lead + s.length * iv));
  }, [clearTimers]);

  const start = () => {
    paid.current = false;
    setLongest(0);
    setEarned(0);
    const s = startSequence(Math.random);
    setSeq(s);
    playback(s);
  };

  const finish = (best: number) => {
    clearTimers();
    setLit(null);
    if (challenge) { challenge.onResult(false); return; }
    setPhase('done');
    const bits = ecoBits(best);
    setEarned(bits);
    // Uma vez por rodada, e só se houver o que pagar.
    if (bits > 0 && !paid.current) {
      paid.current = true;
      setEarned(onEarnPoints(bits) ?? bits);
    }
  };

  const tap = (stone: Stone) => {
    if (phase !== 'input') return;
    if (!reduced) { try { navigator.vibrate?.(15); } catch { /* noop */ } }
    // Eco visual do toque (mesma tinta para certo e para fora da ordem).
    setLit(stone);
    tocarNota(stone);
    later(() => setLit(null), 180);
    const r = checkTap(seq, input, stone, reverse);
    if (r === 'miss') { finish(longest); return; }
    setHits(h => h + 1);
    if (r === 'continue') { setInput([...input, stone]); return; }
    // Completou: guarda o maior eco e cresce 1.
    const best = Math.max(longest, seq.length);
    if (challenge && seq.length >= challenge.goal) { clearTimers(); challenge.onResult(true); return; }
    setLongest(best);
    setInput([]);
    setPhase('show');
    const next = growSequence(seq, Math.random);
    later(() => { setSeq(next); playback(next); }, 600);
  };

  const pet = getSpriteForStage(evolutionStage, demoCharacterId);
  const petScale = PET_SCALE_MINIGAME;
  const title = tx('Eco do Pet', 'Pet Echo');
  const sub = reverse
    ? tx('Repita as pedras de trás para frente.', 'Repeat the stones backwards.')
    : tx('Repita as pedras na ordem em que o pet cantar.', 'Repeat the stones in the order your pet sings them.');

  const status = phase === 'intro'
    ? tx('Quando quiser', 'Whenever you like')
    : phase === 'show'
      ? tx('Observe o eco…', 'Watch the echo…')
      : phase === 'input'
        ? (isPt ? `Sua vez · ${input.length}/${seq.length}` : `Your turn · ${input.length}/${seq.length}`)
        : (isPt ? `Maior eco: ${longest}` : `Longest echo: ${longest}`);

  const toggle: CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    minHeight: 44, padding: '0 16px', borderRadius: 999, boxSizing: 'border-box', alignSelf: 'center',
    border: `1px solid ${reverse ? 'var(--sm2-primary-ink)' : 'var(--sm2-muted)'}`,
    backgroundColor: reverse ? 'var(--sm2-primary-soft)' : 'var(--sm2-surface-2)',
    color: reverse ? 'var(--sm2-primary-ink)' : 'var(--sm2-ink)',
    fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-sm)', fontWeight: 500,
    lineHeight: 'var(--sm2-leading-body)', cursor: 'pointer',
  };

  if (tut.open) return <MindTutorialScreen game="eco" title={title} language={language} evolutionStage={evolutionStage} demoCharacterId={demoCharacterId} onExit={onExit} onDone={tut.hide} />;

  return (
    <GameRoot full style={{ background: sceneBackground('eco') }}>
      <GameHeader
        title={title}
        language={language}
        infoLabel={tx('Como se joga', 'How to play')}
        info={(
          <>
            <span style={{ display: 'block' }}>{sub}</span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? `Começa com ${ECO_START_LENGTH} pedras e cresce uma a cada eco.` : `Starts with ${ECO_START_LENGTH} stones and grows by one each echo.`}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt ? `1 Bit por pedra além de ${ECO_START_LENGTH}, até ${ECO_MAX_BITS}.` : `1 Bit per stone past ${ECO_START_LENGTH}, up to ${ECO_MAX_BITS}.`}
            </span>
            <MindTutorialLink language={language} onClick={tut.show} />
          </>
        )}
        closeLabel={tx('Sair', 'Exit')}
        onClose={onExit}
        exitConfirm={phase === 'show' || phase === 'input' ? gameExitConfirm(isPt, 'do jogo') : undefined}
      />
      <GameStory id="eco" language={language} />

      {/* O VISOR: o pet no meio e a pedra que ele está cantando ao lado. */}
      <GameVisor height={80} scene={ATELIE_SCENE_SUAVE} label={tx('O pet canta as pedras', 'Your pet sings the stones')}>
        <VisorSprite
          src={pet}
          data-visor-pet
          idle={!reduced}
          hop={hits}
          style={{
            left: 110, top: 24, ...petScaleStyle(petScale, 'center'),
            transform: !reduced && lit !== null && phase === 'show' ? 'translateY(-6px)' : undefined,
          }}
        />
        {lit !== null && (
          <span data-eco-note={lit} style={{ position: 'absolute', left: 258, top: 56 }}>
            <StoneShape stone={lit} size={48} />
          </span>
        )}
      </GameVisor>

      <p role="status" className="sm2-num" style={phaseTitle} data-eco-status>
        {status}
      </p>
      {phase === 'done' && (
        <p style={phaseLine} data-eco-done>
          {earned > 0
            ? <>{tx('Seu pet comemora o eco.', 'Your pet celebrates the echo.')} <BitsAmount value={earned} sign="+" /></>
            : tx('Seu pet comemora o eco. Bora mais uma?', 'Your pet celebrates the echo. Another go?')}
        </p>
      )}

      {/* As pedras: forma pelada + nome, sem caixa (ícone nunca em box). */}
      {phase !== 'intro' && phase !== 'done' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: '100%', maxWidth: 348, alignSelf: 'center' }}>
          {STONES.map((s, i) => {
            const on = lit === i;
            const off = phase !== 'input';
            return (
              <button
                key={s.en}
                type="button"
                data-eco-stone={i}
                aria-label={isPt ? s.pt : s.en}
                disabled={off}
                onClick={() => tap(i as Stone)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
                  minHeight: 88, padding: 4, background: 'none', border: 'none',
                  cursor: off ? 'default' : 'pointer', color: 'var(--sm2-ink)',
                  opacity: on ? 1 : off ? 0.55 : 0.8,
                  borderRadius: 'var(--sm2-radius-md)',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    transform: on && !reduced ? 'scale(1.12)' : undefined,
                    filter: on ? `drop-shadow(0 0 8px ${s.color})` : undefined,
                    transition: 'transform 120ms var(--sm2-ease), filter 120ms var(--sm2-ease)',
                  }}
                >
                  <StoneShape stone={i as Stone} size={48} />
                </span>
                <span
                  style={{
                    ...sm2Hint, color: 'var(--sm2-ink)', fontWeight: on ? 600 : 500,
                    borderBottom: `2px solid ${on ? s.color : 'transparent'}`,
                  }}
                >
                  {isPt ? s.pt : s.en}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'intro' && (
        <>
          <button type="button" aria-pressed={reverse} onClick={() => setReverse(r => !r)} style={toggle} data-eco-reverse>
            {tx('Eco reverso', 'Reverse echo')}{reverse ? tx(' · ligado', ' · on') : ''}
          </button>
          <CtaButton onClick={start} data-eco-start>
            {tx('Começar', 'Start')}
          </CtaButton>
        </>
      )}

      {phase === 'done' && (
        <ResultScreen
          playAgainIcon={lotIconName('jogos', 'mente')} playAgainArt={lotIconArt('jogos', 'mente')} dailyEvent="eco"
          language={language}
          outcome="win"
          gameName={title}
          title={tx('Eco concluído', 'Echo complete')}
          line={tx('Seu pet comemora o eco.', 'Your pet celebrates the echo.')}
          hero={{ label: tx('Sequência mais longa', 'Longest sequence'), value: longest }}
          ledger={[{ key: 'bits', kind: 'bits', value: earned }]}
          emptyLedgerLine={tx('Rodada leve, sem Bits desta vez.', 'A light round, no Bits this time.')}
          petSrc={getSpriteForStage(evolutionStage, demoCharacterId)}
          playAgainLabel={tx('Jogar de novo', 'Play again')}
          againAttrs={{ 'data-eco-again': true }}
          onPlayAgain={start}
          homeLabel={tx('Sair', 'Exit')}
          onHome={onExit}
          below={<RankingPanel key={longest} game="eco" saveId={rankSaveId} language={language} score={longest} />}
        />
      )}

      {phase === 'input' && reverse && (
        <p style={{ ...sm2Text, margin: 0, textAlign: 'center' }}>
          {tx('De trás para frente.', 'Backwards.')}
        </p>
      )}
    </GameRoot>
  );
}
