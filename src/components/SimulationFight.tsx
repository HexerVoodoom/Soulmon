/**
 * LUTA SIMULADA ("Try" no pop do Soulmon): o Soulmon do jogador contra o do pop, sem prêmio e sem custo.
 * LÊ o estado do jogo e não escreve NADA (nem save, nem contadores, nem telemetria). O HP vive só aqui.
 * A única saída é "End simulation": Esc e voltar do sistema são consumidos sem efeito.
 */
import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { BattleStage, BATTLE_LAYER_STYLE } from './games/BattleStage';
import { TorcidaLayer } from './games/TorcidaKit';
import { useGroupBattle, type GroupRound, type GroupScene } from './games/useGroupBattle';
import { summonsDoGrupo } from './games/SummonLayer';
import { RING_TAG, DODGE_TAG, PERSONAL_TAG } from './games/pveTags';
import { sm2Button } from './form/FormKit';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { useBackLayer } from '../utils/backStack';
import { useGameState } from '../contexts/GameStateContext';
import { useHexOverrides } from '../hooks/useHexOverrides';
import { usePetScale } from '../hooks/usePetScale';
import { hexFamily, hexIdentity } from '../utils/hexsmith';
import { fighterIdentity } from '../utils/fighterIdentity';
import { dungeonFamily, dungeonFight, dungeonPlayerSide } from '../utils/dungeonFight';
import { dungeonFoe } from '../utils/dungeonBase';
import { soulCombatant } from '../utils/soulXP';
import { typeOfStage } from '../utils/typeAdvantage';
import { tipoDoInimigo, type RosterEntry } from '../utils/enemyRoster';
import { rosterSpriteOf } from '../utils/novosSoulmon';
import { wildFoeLabel } from '../utils/wildFoeLabel';
import { efeitoElementoPve } from '../utils/combate/elementEffects';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { fxElementId, dungeonFoeSpecialLabel, prefersReducedMotion, foeStrikeForm, specialLabel } from '../utils/combatFx';
import { ENERGY_TRIGGER } from '../utils/combate/specials';
import { hpPoints } from '../utils/combate/fight';
import type { GroupResult } from '../utils/combate/group';
import { stageSkillsFor } from '../utils/soulProfile/ficha/stageSkillsFor';
import { comNomeDoEspecial } from '../utils/soulProfile/ficha/especialNome';
import { petElementOf } from '../utils/starterElements';
import { getSpriteForStage } from '../utils/sprites';
import { spriteLineOf } from '../utils/corvoPet';
import { companheiroDoEstado } from '../utils/companheiroInvocado';
import { tx } from '../utils/i18n';
import FUNDO from '../assets/soulmon/bg/drive-simulacao.webp';

// Câmara holográfica do Drive (torre + Glifa). Se a arte falhar, vale a cor do shorthand.
const SCENE = `url(${FUNDO}) center/cover #1d3f45`;
const noop = () => {};

export function SimulationFight({ entry, seed, isPt, onEnd }: { entry: RosterEntry; seed: number; isPt: boolean; onEnd: () => void }) {
  const lang = isPt ? 'pt' : 'en';
  const dialogRef = useDialogA11y<HTMLDivElement>(true, noop);
  useBackLayer(true, noop);
  const { gameState: gs } = useGameState();
  const hx = useHexOverrides();
  const [{ combatant, family, ident, par, companheiro, enemy, petSprite }] = useState(() => {
    const par = stageSkillsFor(comNomeDoEspecial(gs.soulmonSkills, gs.especialNome), gs.evolutionStage);
    const combatant = soulCombatant(gs);
    return {
      par,
      combatant,
      ident: hexIdentity(fighterIdentity(par, petElementOf(gs)), hx),
      family: hexFamily(dungeonFamily(par?.especial), hx),
      companheiro: companheiroDoEstado(gs),
      enemy: dungeonFoe(combatant.level, 5, 1), // slot 5 = o que tem especial; a força segue o level do jogador
      petSprite: getSpriteForStage(gs.evolutionStage, spriteLineOf(gs), 256),
    };
  });
  const petScale = usePetScale(gs.evolutionStage, petSprite);
  const petEl = fxElementId(ident.basico.elemento);
  const foeEl = fxElementId(entry.element);
  const hpMax = hpPoints(dungeonPlayerSide({ combatant, family }).combatant.hp);
  const foeMax = hpPoints(enemy.combatant.hp);
  const nome = wildFoeLabel(entry.stage, isPt);
  const [end, setEnd] = useState<GroupResult | null>(null);
  const [reduced] = useState(prefersReducedMotion);

  const round = useCallback((): GroupRound => {
    const f = dungeonFight({ combatant, family, tipo: typeOfStage(gs.evolutionStage), efeitoElemento: efeitoElementoPve(family, ident.especial.elemento, hx), companheiro }, enemy, seed, true, tipoDoInimigo(entry.key));
    return {
      player: f.player, foes: f.foes, seed: f.seed, startHp: 1, startEnergy: 0, hitScale: f.hitScale,
      castScale: ({ who, ring, dodge }) => f.castScale({ who, ring, dodge }),
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const scene = useCallback((): GroupScene => ({
    playerMaxHp: hpMax,
    foeMaxHp: [foeMax],
    playerElement: sp => fxElementId(sp ? ident.especial.elemento : ident.basico.elemento),
    foeElement: () => foeEl,
    playerKind: sp => (sp ? ident.especial.forma : ident.basico.forma),
    playerImpact: sp => (sp ? ident.especial : ident.basico).impacto || meleeImpactOf({ element: sp ? ident.especial.elemento : ident.basico.elemento, key: chaveDaIdentidade(ident) }),
    foeImpact: (_f, sp) => meleeImpactOf({ element: foeEl, key: foeEl, name: entry.name, forma: foeStrikeForm(foeEl, sp ? 'especial' : 'basica', entry.key), ...(sp ? {} : { formKey: entry.key }) }),
    foeKind: (_f, sp) => foeStrikeForm(foeEl, sp ? 'especial' : 'basica', entry.key),
    labels: { blocked: tx('Defendeu!', 'Defended!'), ring: RING_TAG[lang], dodge: DODGE_TAG[lang] },
    personalTag: PERSONAL_TAG[lang][family],
    playerSpecialEscola: ident.especial.escola,
    playerSpecialElemento: ident.especial.elemento,
  }), [isPt]); // eslint-disable-line react-hooks/exhaustive-deps

  const battle = useGroupBattle({ running: !end, paused: false, reduced, runKey: 1, seed, round, scene, onEnd: setEnd, torcida: true, speed: 1 });

  const pronto = battle.stateKey === 1;
  const won = end?.winner === 'player';
  const foeHp = pronto ? (battle.foesHp[0] ?? 1) : 1;
  const meHp = pronto ? battle.hp : 1;

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={tx('Simulação', 'Simulation')} data-simulation style={{ ...BATTLE_LAYER_STYLE, zIndex: 130 }}>
      <TorcidaLayer onTap={battle.cheer} active={!end && battle.phase === 'idle'} isPt={isPt} style={{ position: 'absolute', inset: 0 }} mascot swipeActive={battle.phase === 'dodge'} onSwipe={battle.swipe}>
        <BattleStage
          hideClose closeLabel="" onClose={noop}
          title={tx('Simulação', 'Simulation')}
          scene={SCENE}
          isPt={isPt}
          summon={summonsDoGrupo(battle.summon, companheiro)}
          specialLabel={specialLabel(isPt, par?.especial, family)}
          foeSpecialLabel={(f) => dungeonFoeSpecialLabel(isPt, { especial: entry.especial }, f.element, f.name)}
          me={{
            key: 'me', sprite: petSprite, scale: petScale, stageIcon: gs.evolutionStage, name: tx('Você', 'You'), hp: Math.round(Math.max(0, meHp) * hpMax), maxHp: hpMax,
            element: petEl, down: meHp <= 1e-9, energy: (pronto ? battle.petEnergy : 0) / ENERGY_TRIGGER, status: pronto ? battle.status.me : undefined,
          }}
          foes={[{
            key: entry.key, sprite: rosterSpriteOf(entry) ?? '', stage: entry.stage, caminho: tipoDoInimigo(entry.key) ?? undefined, name: nome,
            hp: Math.round(Math.max(0, foeHp) * foeMax), maxHp: foeMax, element: foeEl, down: foeHp <= 1e-9,
            energy: pronto ? (battle.foeEnergy[0] ?? 0) / ENERGY_TRIGGER : undefined,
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
        >
          {end && (
            <p role="status" data-simulation-end={won ? 'won' : 'lost'}
              style={{ position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 72px)', zIndex: 20, margin: 0, padding: 12, borderRadius: 'var(--sm2-radius-md, 8px)', background: 'var(--sm2-viewport-bg)', border: '1px solid var(--sm2-viewport-ring)', color: 'var(--sm2-viewport-ink)', fontWeight: 700, textAlign: 'center' }}>
              {won ? tx('Você venceu a simulação.', 'You won the simulation.') : tx('{name} venceu a simulação.', '{name} won the simulation.').replace('{name}', nome)}
            </p>
          )}
          <button type="button" data-simulation-exit onClick={onEnd}
            style={{ ...sm2Button('primary', false, 'md'), position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)', height: 48, zIndex: 20 }}>
            {tx('Encerrar simulação', 'End simulation')}
          </button>
        </BattleStage>
      </TorcidaLayer>
    </div>,
    document.body,
  );
}
