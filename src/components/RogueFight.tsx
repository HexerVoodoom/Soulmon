/**
 * LUTA DO CALABOUÇO (beta3 N7) — o combate do `RogueDungeon` deixou de ser um número escondido e virou uma LUTA VISÍVEL na mesma
 * `BattleStage` (tela cheia) que a Masmorra, o Duelo e a Arena usam. O núcleo v3 decide tudo (`groupFightSteps` pela semente de
 * `rogueFightSetup`); o relógio da cena é o `useGroupBattle`, com o especial AUTOMÁTICO (sem anel nem esquiva) como na Fenda.
 *
 * Contrato com o `RogueDungeon`: `onResult(won)` é chamado UMA vez, só depois do jogador tocar em "Continuar" (ou sair da luta, o
 * que conta como derrota). A superfície NASCE MUDA: nenhum som novo aqui (os golpes tocam os sons que a `BattleStage` já tem).
 */
import { tipoDoInimigo } from '../utils/enemyRoster';
import { typeOfStage } from '../utils/typeAdvantage';
import { efeitoElementoPve } from '../utils/combate/elementEffects';
import { useHexOverrides } from '../hooks/useHexOverrides';
import { hexFamily, hexIdentity } from '../utils/hexsmith';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { BattleStage, BATTLE_LAYER_STYLE } from './games/BattleStage';
import { TorcidaLayer } from './games/TorcidaKit';
import { useBattleSpeed, BattleSpeedButton } from './games/BattleSpeed';
import { useGroupBattle, type GroupRound, type GroupScene } from './games/useGroupBattle';
import { RING_TAG, DODGE_TAG, PERSONAL_TAG } from './games/pveTags';
import { sm2Button } from './form/FormKit';
import { fxElementId, dungeonEnemyElement, dungeonFoeSpecialLabel, prefersReducedMotion, elementStrikeForm, foeStrikeForm, specialLabel } from '../utils/combatFx';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { fighterIdentity } from '../utils/fighterIdentity';
import { dungeonFamily, dungeonFight, dungeonPlayerSide } from '../utils/dungeonFight';
import { dungeonWaveOf } from '../utils/dungeonAway';
import { stageSkillsFor, type FichaSkills } from '../utils/soulProfile/ficha/stageSkillsFor';
import { getSpriteForStage } from '../utils/sprites';
import { usePetScale } from '../hooks/usePetScale';
import { DUNGEON_SCENES } from '../utils/dungeonScenes';
import { ENERGY_TRIGGER } from '../utils/combate/specials';
import { hpPoints } from '../utils/combate/fight';
import type { Combatant } from '../utils/combate/curve';
import type { GroupResult } from '../utils/combate/group';
import type { Language } from '../utils/i18n';
import { wildFoeLabel } from '../utils/wildFoeLabel';
import { useStrayPlayerEncounters } from '../utils/strayPlayerEncounter';
import { rogueFightSetup, type RogueRun } from '../utils/rogueDungeon';
import { companheiroDoEstado } from '../utils/companheiroInvocado';
import { summonsDoGrupo } from './games/SummonLayer';

export interface RogueFightProps {
  language: Language;
  run: RogueRun;
  step: number;
  /** `soulCombatant(estado)` do pet (sem os bônus da incursão: `rogueFightSetup` os soma). */
  combatant: Combatant;
  skills?: FichaSkills;
  petElement?: string;
  evolutionStage?: string;
  demoCharacterId?: string;
  /** Andar atual (1..3): escolhe o cenário. */
  floor: number;
  /** Chamado UMA vez, depois de "Continuar" (ou de sair da luta = derrota). */
  onResult: (won: boolean, foeName: string, hpLeft: number) => void;
  /** A luta foi vencida, antes do "Continuar": fechar o app daqui em diante não é derrota. */
  onWon?: () => void;
  /** Bestiário (31/10/2026): a chave do inimigo desta luta. */
  onEnemySeen?: (enemyKey: string) => void;
}

import { useGameStateOptional } from '../contexts/GameStateContext';
import { HEART_ITEM_EMOJI } from '../utils/shop';
import { canOfferRevive, consumeOne, heartsOwned, reviveSeed, reviveStart } from '../utils/dungeonRevive';
import { tx } from '../utils/i18n';

export function RogueFight({ language, run, step, combatant, skills, petElement, evolutionStage = 'rookie', demoCharacterId, floor, onResult, onWon, onEnemySeen }: RogueFightProps) {
  const isPt = language === 'pt-BR';
  const lang = isPt ? 'pt' : 'en';
  const setup = useMemo(() => rogueFightSetup(run, step, combatant), [run, step, combatant]);
  const par = stageSkillsFor(skills, evolutionStage);
  const hx = useHexOverrides(); // 🔣 Hexsmith: o que os itens equipados reescrevem
  const ident = useMemo(() => hexIdentity(fighterIdentity(par, petElement), hx), [par, petElement, hx]);
  const family = hexFamily(dungeonFamily(par?.especial), hx);
  const enemy = useMemo(() => {
    const wave = dungeonWaveOf(setup.seed, setup.ref.floor, combatant.level, evolutionStage, false);
    return wave[Math.min(wave.length - 1, setup.ref.slot)];
  }, [setup, combatant.level, evolutionStage]);
  const seenKey = enemy?.stage;
  // §213: desgarrado de JOGADOR por cima do inimigo (só arte/rótulo; raro, determinístico pela semente da luta).
  const [wildPlayer] = useStrayPlayerEncounters([enemy ? `rogue|${setup.seed}|${step}` : null]);
  useEffect(() => { if (seenKey) onEnemySeen?.(seenKey); }, [seenKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const petSprite = getSpriteForStage(evolutionStage, demoCharacterId, 256);
  const petScale = usePetScale(evolutionStage, petSprite);
  const petEl = fxElementId(ident.basico.elemento);
  const foeEl = fxElementId(dungeonEnemyElement(enemy));
  const hpMax = hpPoints(dungeonPlayerSide({ combatant: setup.combatant, family }).combatant.hp);
  const foeMax = hpPoints(setup.foe.combatant.hp);
  const bg = DUNGEON_SCENES[(floor - 1) % DUNGEON_SCENES.length].bg;

  const [paused, setPaused] = useState(false);
  const { speed, cycle: cycleSpeed } = useBattleSpeed();
  const [end, setEnd] = useState<GroupResult | null>(null);
  const reportedRef = useRef(false);
  const reduced = useRef(prefersReducedMotion());
  const ctx = useGameStateOptional();
  const inv = ctx?.gameState.foodInventory;
  const companheiro = companheiroDoEstado(ctx?.gameState); // string estável: não refaz a rodada a cada mudança do save
  /** 💗 Continuação após o Coraçãozinho (REGISTRO §191): n-ésima retomada + HP do inimigo na queda; `key` reinicia o relógio da cena. */
  const [cont, setCont] = useState<{ n: number; foeFrac: number; key: number } | null>(null);
  const fightKey = cont?.key ?? 1;
  const contRef = useRef(cont);
  contRef.current = cont;
  const [declined, setDeclined] = useState(false);

  const report = useCallback((won: boolean, hpLeft?: number) => {
    if (reportedRef.current) return;
    reportedRef.current = true;
    onResult(won, wildFoeLabel(enemy.stage, isPt), hpLeft ?? 0);
  }, [onResult, enemy.stage, isPt]);

  const round = useCallback((): GroupRound => {
    const f = dungeonFight({ combatant: setup.combatant, family, tipo: typeOfStage(evolutionStage), startShield: setup.startShield, efeitoElemento: efeitoElementoPve(family, ident.especial.elemento, hx), companheiro }, setup.foe, setup.seed, true, tipoDoInimigo(enemy.stage));
    return {
      player: f.player, foes: f.foes, seed: contRef.current ? reviveSeed(f.seed, contRef.current.n) : f.seed,
      startHp: contRef.current ? reviveStart(contRef.current.foeFrac).hp : setup.startHp, startEnergy: 0,
      ...(contRef.current ? { options: { startFoesHp: reviveStart(contRef.current.foeFrac).foesHp } } : {}),
      hitScale: f.hitScale,
      castScale: ({ who, ring, dodge }) => f.castScale({ who, ring, dodge }),
    };
  }, [setup, family, companheiro]);

  const scene = useCallback((): GroupScene => ({
    playerMaxHp: hpMax,
    foeMaxHp: [foeMax],
    playerElement: sp => fxElementId(sp ? ident.especial.elemento : ident.basico.elemento),
    foeElement: () => foeEl,
    playerKind: sp => (sp ? ident.especial.forma : ident.basico.forma),
    playerImpact: sp => (sp ? ident.especial : ident.basico).impacto || meleeImpactOf({ element: sp ? ident.especial.elemento : ident.basico.elemento, key: chaveDaIdentidade(ident) }),
    foeImpact: (_f, sp) => meleeImpactOf({ element: foeEl, key: foeEl, name: enemy.name, forma: foeStrikeForm(foeEl, sp ? 'especial' : 'basica', seenKey), ...(sp ? {} : { formKey: seenKey }) }),
    foeKind: (_f, sp) => foeStrikeForm(foeEl, sp ? 'especial' : 'basica', seenKey),
    labels: { blocked: tx('Defendeu!', 'Defended!'), ring: RING_TAG[lang], dodge: DODGE_TAG[lang] },
    personalTag: PERSONAL_TAG[lang][family],
    playerSpecialEscola: ident.especial.escola,
    playerSpecialElemento: ident.especial.elemento,
  }), [hpMax, foeMax, ident, foeEl, isPt, lang, family]);

  const battle = useGroupBattle({
    running: !end, paused, reduced: reduced.current, runKey: fightKey, seed: setup.seed,
    round, scene, onEnd: setEnd, torcida: true, speed, // §202: anel e esquiva interativos (sem autoSpecial)
  });

  const won = end?.winner === 'player';
  useEffect(() => { if (won) onWon?.(); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  const pronto = battle.stateKey === fightKey;
  const oferta = !!end && !won && !declined && !!ctx && canOfferRevive(inv);
  // Foco no "Usar", Tab preso nos 2 botões; Esc não decide.
  const reviveDialogRef = useDialogA11y<HTMLDivElement>(oferta, () => {}, { closeOnEscape: false });
  const aceitar = () => {
    if (!oferta || !ctx) return;
    ctx.setGameState(prev => ({ ...prev, foodInventory: consumeOne(prev.foodInventory, HEART_ITEM_EMOJI) }));
    const st = reviveStart(battle.foesHp[0] ?? 1);
    setEnd(null);
    setCont(c => ({ n: (c?.n ?? 0) + 1, foeFrac: st.foesHp[0], key: (c?.key ?? 1) + 1 }));
  };
  const foeHp = pronto ? (battle.foesHp[0] ?? 1) : 1;
  const meHp = pronto ? battle.hp : (cont ? reviveStart(cont.foeFrac).hp : setup.startHp);

  return (
    <TorcidaLayer onTap={battle.cheer} active={!end && !paused && battle.phase === 'idle'} isPt={isPt} style={BATTLE_LAYER_STYLE} mascot swipeActive={battle.phase === 'dodge'} onSwipe={battle.swipe}>
      <div data-rogue-fight style={{ display: 'contents' }} />
      <BattleStage
        summon={summonsDoGrupo(battle.summon, companheiro)}
        specialLabel={specialLabel(isPt, par?.especial, family)}
        foeSpecialLabel={(f) => dungeonFoeSpecialLabel(isPt, enemy, f.element, f.name)}
        isPt={isPt}
        scene={bg}
        me={{
          key: 'me', sprite: petSprite, scale: petScale, stageIcon: evolutionStage, name: tx('Você', 'You'), hp: Math.round(Math.max(0, meHp) * hpMax), maxHp: hpMax,
          element: petEl, energy: (pronto ? battle.petEnergy : 0) / ENERGY_TRIGGER, status: pronto ? battle.status.me : undefined,
        }}
        foes={[{
          key: `rogue-${step}`, sprite: wildPlayer?.spriteUrl ?? enemy.sprite, stage: enemy.stage, caminho: tipoDoInimigo(enemy.stage) ?? undefined, name: wildPlayer ? wildFoeLabel('rookie', isPt) : wildFoeLabel(enemy.stage, isPt), hp: Math.round(Math.max(0, foeHp) * foeMax), maxHp: foeMax,
          element: foeEl, down: foeHp <= 1e-9,
          energy: setup.foe.special && pronto ? (battle.foeEnergy[0] ?? 0) / ENERGY_TRIGGER : undefined,
          status: pronto ? battle.status.foes[0] : undefined,
        }]}
        action={pronto ? battle.action : null}
        hit={pronto ? battle.hits : []}
        charging={pronto && battle.charging}
        ring={pronto ? battle.ring : null}
        onRingGrade={battle.resolveRing}
        dodge={pronto ? battle.dodge : null}
        onDodge={battle.swipe}
        petDodge={pronto ? battle.petDodge : null}
        mechLabels={{ strike: tx('Golpear', 'Strike'), dodgeLeft: tx('Esquivar para a esquerda', 'Dodge left'), dodgeRight: tx('Esquivar para a direita', 'Dodge right') }}
        title={isPt ? `Andar ${floor} · luta` : `Floor ${floor} · fight`}
        fast={speed > 1}
        closeLabel={tx('Sair da luta (conta como derrota)', 'Leave the fight (counts as a defeat)')}
        onClose={() => report(false)}
        exitConfirm={end ? undefined : {
          title: tx('Sair da luta? Ela conta como derrota e o dia no Calabouço acaba.', 'Leave the fight? It counts as a defeat and ends your dungeon day.'),
          stay: tx('Continuar lutando', 'Keep fighting'),
          leave: tx('Sair', 'Leave'),
        }}
        holdSystemBack
        onPauseChange={setPaused}
      >
        {oferta && (
          <div ref={reviveDialogRef} role="dialog" aria-modal="true" data-revive-offer style={{ position: 'absolute', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.6)', padding: 16 }}>
            <div style={{ background: 'var(--sm2-surface, #14221f)', color: 'var(--sm2-ink, #fff)', borderRadius: 12, padding: 16, maxWidth: 320, width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>{tx('Seu Soulmon caiu', 'Your Soulmon went down')}</p>
              <p style={{ margin: 0 }}>{tx('Usar um Coraçãozinho para ele voltar com metade da vida e seguir a luta?', 'Use a Little heart to bring him back with half his HP and keep fighting?')}</p>
              <p style={{ margin: 0 }} data-revive-count>{isPt ? `Você tem: ${heartsOwned(inv)}` : `You have: ${heartsOwned(inv)}`}</p>
              <div className="sm2-acoes">
                <button type="button" data-revive-confirm onClick={aceitar} style={sm2Button('primary')}>{tx('Usar Coraçãozinho', 'Use Little heart')}</button>
                <button type="button" data-revive-decline onClick={() => setDeclined(true)} style={sm2Button('outline')}>{tx('Não usar', "Don't use")}</button>
              </div>
            </div>
          </div>
        )}
        {!end && <BattleSpeedButton speed={speed} onCycle={cycleSpeed} isPt={isPt} corner attr="data-rogue-speed" />}
        {end && !oferta && (
          <div
            role="status" data-rogue-fight-end={won ? 'won' : 'lost'}
            style={{ position: 'absolute', left: 16, right: 16, bottom: 24, zIndex: 6, pointerEvents: 'auto', display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 'var(--sm2-radius-md, 8px)', background: 'var(--sm2-viewport-bg)', border: '1px solid var(--sm2-viewport-ring)', color: 'var(--sm2-viewport-ink)', fontFamily: 'var(--sm2-font-text)', textAlign: 'center' }}
          >
            <p style={{ margin: 0, fontSize: 'var(--sm2-text-md, 16px)', fontWeight: 700 }}>
              {won ? (isPt ? `Você venceu ${wildFoeLabel(enemy.stage, true)}!` : `You defeated ${wildFoeLabel(enemy.stage, false)}!`) : (isPt ? `${wildFoeLabel(enemy.stage, true)} venceu.` : `${wildFoeLabel(enemy.stage, false)} won.`)}
            </p>
            {!won && <p style={{ margin: 0, fontSize: 'var(--sm2-text-sm, 14px)' }}>{tx('O dia no Calabouço acaba — volte amanhã.', 'Your dungeon day ends — come back tomorrow.')}</p>}
            <button type="button" data-rogue-fight-continue onClick={() => report(won, end.hpLeft)} style={sm2Button('primary')}>
              {tx('Continuar', 'Continue')}
            </button>
          </div>
        )}
      </BattleStage>
    </TorcidaLayer>
  );
}
