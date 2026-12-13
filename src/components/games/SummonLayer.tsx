/**
 * COMPANHEIRO INVOCADO na cena (PR 2, 16/11/2026): o sprite fixo da criatura aparece um pouco À FRENTE de quem invocou (na
 * direção do oponente) enquanto o contador real de turnos do núcleo (`FighterFx.comp`) é maior que zero. A presença vem SÓ desse
 * contador: nada aqui mede tempo para decidir se o companheiro está em cena (o único timer é o da saída suave, de 200 ms, que não
 * altera a presença). Sem sprite para a criatura (os PNG chegam no PR 1b) = não desenha nada e não quebra.
 *
 * Custo de rede: 1 PNG por companheiro VISÍVEL, só enquanto está em cena (`loading="lazy"`, `decoding="async"`); sem preload.
 * `prefers-reduced-motion` (e o avanço rápido): entra e sai sem transição.
 */
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { spriteDoCompanheiro } from '../../assets/soulmon/companheiros';

/** Um companheiro: de quem (`'me'` ou o índice do inimigo), qual criatura e quantos turnos de ataque faltam (0 = fora de cena). */
export interface StageSummon {
  readonly side: 'me' | number;
  readonly creature: string | null | undefined;
  readonly turns: number;
}

/** Ponto de apoio de um lutador na cena (a mesma forma de `Spot` do `BattleStage`). */
interface SpotLike { readonly x: number; readonly y: number; readonly size: number }

/** Tamanho do companheiro em relação ao invocador, e o quanto ele se adianta (frações do tamanho do invocador). */
export const SUMMON_SIZE = 0.35;
/** Avanço HORIZONTAL (lado do oponente): o companheiro fica no chão ao lado do invocador, não em cima do corpo dele. */
export const SUMMON_ADVANCE = 0.65;
/** Subida leve (profundidade), SEMPRE para cima: o companheiro do inimigo não desce sobre a barra de HP do jogador. */
export const SUMMON_LIFT = 0.02;
const OUT_MS = 200;
/** D-97: duração do golpe do companheiro (investida ou disparo). */
export const SUMMON_ATK_MS = 420;
/** D-97: criaturas que atacam À DISTÂNCIA (magia/projétil); as outras investem corpo a corpo. */
export const SUMMON_RANGED: ReadonlySet<string> = new Set(['falcao', 'coruja', 'fenix_menor', 'fada', 'anjo_menor', 'espectro', 'olho_vil', 'imp', 'demonio_maior', 'arauto_elfico', 'slime_cristalino', 'sombra_rastejante']);
export const summonAttackKind = (creature: string | null | undefined): 'melee' | 'ranged' => (creature && SUMMON_RANGED.has(creature) ? 'ranged' : 'melee');
/** O sprite sai em OUT_MS, mas o clarao de saida dura o dobro: so desmonta depois dele. */
const UNMOUNT_MS = OUT_MS * 2;

/**
 * Onde o companheiro fica: AO LADO do invocador, do lado do oponente e quase na mesma linha do chão (prévia de 16/11: com o vetor
 * reto até o oponente ele subia para o peito do invocador e, no inimigo, caía sobre a barra de HP do jogador). Puro, para teste.
 */
export function summonPlace(from: SpotLike, to: SpotLike): { x: number; y: number; size: number; flip: boolean } {
  const dx = to.x - from.x;
  return {
    x: from.x + (dx < 0 ? -1 : 1) * from.size * SUMMON_ADVANCE,
    y: from.y - from.size * SUMMON_LIFT,
    size: Math.round(from.size * SUMMON_SIZE),
    flip: dx < 0,
  };
}

function SummonSprite({ summon, from, to, reduced, z }: { summon: StageSummon; from: SpotLike; to: SpotLike; reduced: boolean; z: number }) {
  const src = spriteDoCompanheiro(summon.creature);
  // D-97: cada turno a menos no contador é um golpe do companheiro; o último golpe segura a saída até a animação acabar.
  const prevTurns = useRef(summon.turns);
  // D-139: entrar em cena já é um golpe (o companheiro ataca NO TURNO da invocação); depois, um por turno a menos no contador
  const [atk, setAtk] = useState(reduced ? 0 : 1);
  useEffect(() => { if (reduced) return undefined; const tm = setTimeout(() => setAtk(0), SUMMON_ATK_MS); return () => clearTimeout(tm); }, [reduced]);
  useEffect(() => {
    const before = prevTurns.current;
    prevTurns.current = summon.turns;
    if (reduced || summon.turns >= before) return undefined;
    setAtk((n) => n + 1);
    const tm = setTimeout(() => setAtk(0), SUMMON_ATK_MS);
    return () => clearTimeout(tm);
  }, [summon.turns, reduced]);
  const present = (summon.turns > 0 || atk > 0) && !!src;
  const [mounted, setMounted] = useState(present);
  const [shown, setShown] = useState(false);
  const [flashKind, setFlashKind] = useState<'in' | 'out' | null>(null);
  useEffect(() => {
    if (present) {
      setMounted(true);
      if (reduced) { setShown(true); return undefined; }
      const id = requestAnimationFrame(() => { setShown(true); setFlashKind('in'); });
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    if (reduced) { setMounted(false); return undefined; }
    setFlashKind((k) => (k ? 'out' : k));
    const tm = setTimeout(() => { setMounted(false); setFlashKind(null); }, UNMOUNT_MS);
    return () => clearTimeout(tm);
  }, [present, reduced]);
  if (!mounted || !src) return null;
  const p = summonPlace(from, to);
  const style: CSSProperties = {
    position: 'absolute', left: p.x - p.size / 2, top: p.y - p.size, width: p.size, height: p.size, zIndex: z, pointerEvents: 'none',
    opacity: shown ? 1 : 0,
    transform: `${p.flip ? 'scaleX(-1) ' : ''}translateY(${shown ? 0 : 10}px) scale(${shown ? 1 : 0.7})`,
    transformOrigin: '50% 100%',
    // Surge/some embebido em luz branca: o sprite nasce e morre estourado de brilho.
    filter: shown ? 'none' : 'brightness(6)',
    transition: reduced ? 'none' : `opacity ${OUT_MS}ms ease-out, transform ${OUT_MS}ms ease-out, filter ${OUT_MS}ms ease-out`,
  };
  const flash: CSSProperties = {
    position: 'absolute', left: p.x - p.size, top: p.y - p.size * 1.5, width: p.size * 2, height: p.size * 1.5, zIndex: z + 1, pointerEvents: 'none',
    background: 'radial-gradient(ellipse at 50% 60%, #fff 0%, rgba(255,255,255,.85) 30%, rgba(255,255,255,0) 70%)',
    animation: `sm-summon-flash ${OUT_MS * 2}ms ease-out both`,
  };
  const kind = summonAttackKind(summon.creature);
  const dist = Math.abs(to.x - p.x) - p.size / 2;
  const shot: CSSProperties = {
    position: 'absolute', left: p.x - 6, top: p.y - p.size * 0.6 - 6, width: 12, height: 12, borderRadius: '50%', zIndex: z + 1, pointerEvents: 'none',
    background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,.7) 45%, rgba(255,255,255,0) 70%)',
    ['--sm-summon-dx' as string]: `${(p.flip ? -1 : 1) * Math.max(0, dist)}px`, ['--sm-summon-dy' as string]: `${to.y - to.size * 0.5 - (p.y - p.size * 0.6)}px`,
    animation: `sm-summon-shot ${SUMMON_ATK_MS}ms ease-in both`,
  } as CSSProperties;
  const lunge: CSSProperties = atk > 0 && kind === 'melee'
    ? { ['--sm-summon-dx' as string]: `${Math.max(0, dist) * 0.6}px`, animation: `sm-summon-lunge ${SUMMON_ATK_MS}ms ease-in-out both` } as CSSProperties
    : atk > 0 ? { animation: `sm-summon-recoil ${SUMMON_ATK_MS}ms ease-out both` } : {};
  return (
    <>
      <div data-stage-summon={String(summon.side)} data-stage-summon-turns={summon.turns} data-stage-summon-attack={atk > 0 ? kind : undefined} style={style}>
        <div key={atk} style={{ width: '100%', height: '100%', ...lunge }}>
        {/* Mesmo "bounce" idle do Soulmon (squash a partir dos pés); o espelho fica no wrapper. */}
        <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} className="sm-bs-bounce"
          style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', ['--sm-idle-dur' as string]: summon.side === 'me' ? '1.05s' : '1.25s' } as CSSProperties} />
        </div>
      </div>
      {atk > 0 && kind === 'ranged' && <div key={`shot-${atk}`} aria-hidden="true" data-stage-summon-shot style={shot} />}
      {!reduced && flashKind && <div key={flashKind} aria-hidden="true" data-stage-summon-flash={flashKind} style={flash} />}
    </>
  );
}

/** A camada: um sprite por companheiro (no máximo 1 por combatente, `COMPANHEIROS_POR_COMBATENTE`). */
export function SummonLayer({ summons, me, foes, reduced }: { summons: readonly StageSummon[]; me: SpotLike; foes: readonly SpotLike[]; reduced: boolean }) {
  return (
    <>
      {summons.map((s) => {
        const from = s.side === 'me' ? me : foes[s.side];
        const to = s.side === 'me' ? (foes[0] ?? me) : me;
        if (!from) return null;
        return <SummonSprite key={`sm-${String(s.side)}`} summon={s} from={from} to={to} reduced={reduced} z={s.side === 'me' ? 3 : 2} />;
      })}
    </>
  );
}

/** Os companheiros em cena de uma luta de grupo (`GroupBattle.summon`: índice 0 = pet, 1+i = inimigo i). Vazio sem companheiro. */
export function summonsDoGrupo(turns: readonly number[], pet: string | null | undefined, foes: ReadonlyArray<string | null | undefined> = []): StageSummon[] {
  if (turns.length === 0) return [];
  const out: StageSummon[] = [];
  if ((turns[0] ?? 0) > 0) out.push({ side: 'me', creature: pet, turns: turns[0] });
  foes.forEach((c, i) => { if ((turns[i + 1] ?? 0) > 0) out.push({ side: i, creature: c, turns: turns[i + 1] }); });
  return out;
}
