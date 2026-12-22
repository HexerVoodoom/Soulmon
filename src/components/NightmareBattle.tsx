/**
 * COMBATE DO PESADELO — o Soulmon defendendo o descanso do dono.
 *
 * Camada de APRESENTAÇÃO de `utils/nightmares.ts`. Recebe a onda já montada
 * (`buildNightmareWave`) e a raridade por props: não lê GameState, não toca
 * localStorage, não chama `Date.now()` para regra nenhuma. Quem persiste
 * (`markFought`) e quem credita (`nightmareRewards`) é o App, pelos callbacks.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * TOM — regra, não enfeite
 * ───────────────────────────────────────────────────────────────────────────
 * O pesadelo NÃO é uma ameaça ao jogador: é o Soulmon ficando na frente de
 * alguma coisa boba enquanto o dono dorme. Nada de horror, nada de susto, nada
 * de vermelho de perigo — os nomes e as descrições vêm de `nightmareName` /
 * `nightmareFlavor`, que são fofos de propósito. Um app que assusta perto da
 * hora de dormir é o oposto exato do que a Janela de Descanso existe para ser.
 *
 * E **PERDER NÃO CUSTA NADA** (nightmares.ts, seção 4 — mesma regra da
 * Masmorra). A tela de derrota diz isso com todas as letras, em EN e PT-BR:
 * "o sonho passou, você acorda bem". Nenhum número diminui aqui.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * A LUTA (04/10/2026, REGISTRO §20.10)
 * ───────────────────────────────────────────────────────────────────────────
 * O convite, a vitória e a derrota são o diálogo de sempre; a LUTA é a tela cheia da
 * `BattleStage` (a mesma do Duelo e da Masmorra): o Soulmon grande, HP e ENERGIA em cima de cada
 * um. COM torcida (15/10/2026, o dono reverteu o §2.19 só para o Pesadelo: mascote no canto, toque na tela, descarga de
 * energia no pet) e REGRA DE VITÓRIA (`nightmareVerdict`): zerar o HP do pesadelo só o EXTINGUE se houve cheer e o anel dos
 * especiais acertou ao menos parcialmente; senão ele desvanece e continua à espreita. UMA fase (um combate). Combate v3 (PR4, contexto §2.18): o MOTOR é o
 * núcleo (`groupFightSteps` com 1 inimigo por vez, HP e energia carregados), com as regras da Masmorra
 * (`utils/dungeonFight.ts`), e o relógio da cena é `games/useGroupBattle.ts`. A onda é SEMPRE do andar 1
 * (`buildNightmareWave`). A `TimingBar` de esquiva saiu daqui (`TIMING_DODGE_ENABLED = false`).
 *
 * ───────────────────────────────────────────────────────────────────────────
 * POR QUE O `DungeonGame` NÃO FOI REUTILIZADO (para quem for refatorar)
 * ───────────────────────────────────────────────────────────────────────────
 * Ele não aceita uma onda pronta (a entrada de inimigos é interna), é uma RUN de 5 andares (andar,
 * bônus, Glitchtama) e escreve no localStorage direto (recorde e dificuldade semanal da Masmorra) —
 * misturaria duas economias que a regra mantém separadas. O que não podia continuar duplicado era a
 * MECÂNICA, e essa agora tem dono: `utils/dungeonFight.ts` + `useGroupBattle` + `BattleStage`.
 */
import { tipoDoInimigo } from '../utils/enemyRoster';
import { typeOfStage } from '../utils/typeAdvantage';
import { efeitoElementoPve } from '../utils/combate/elementEffects';
import { useHexOverrides } from '../hooks/useHexOverrides';
import { hexFamily, hexIdentity } from '../utils/hexsmith';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { RitualDialog } from './ritual/RitualKit';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { VisorFx, VisorSparks, phaseTitle } from './games/GameKit';
import { nightmareScene } from '../utils/dungeonScenes';
import { entrarNaSuperficie } from '../utils/musica';
import { getSpriteForStage, DUNGEON_LINE_SPRITES } from '../utils/sprites';
import { usePetScale } from '../hooks/usePetScale';
import { petScaleStyle } from '../utils/spriteScale';
import { TorcidaLayer } from './games/TorcidaKit';
import { useBattleSpeed, BattleSpeedButton } from './games/BattleSpeed';
import { CHEER_TAPS_FULL, type RingGrade } from '../utils/energia';
import { BattleStage, BATTLE_LAYER_STYLE } from './games/BattleStage';
import { useGroupBattle, type GroupRound, type GroupScene } from './games/useGroupBattle';
import { RING_TAG, DODGE_TAG, PERSONAL_TAG } from './games/pveTags';
import { newDefenseSeed } from '../utils/autoDefesa';
import { CHEER, ENERGY_TRIGGER } from '../utils/combate/specials';
import { hpPoints } from '../utils/combate/fight';
import type { GroupResult } from '../utils/combate/group';
import { useGameStateOptional } from '../contexts/GameStateContext';
import { companheiroDoEstado } from '../utils/companheiroInvocado';
import { summonsDoGrupo } from './games/SummonLayer';
import { dungeonFamily, nightmareFight, NIGHTMARE_OPENING_WINDOW_S, dungeonFightSeed, dungeonPlayerSide, type DungeonPlayerCfg } from '../utils/dungeonFight';
import { jeitoDaProfissao } from '../utils/profissaoMasmorra';
import { soulCombatant, type SoulXPState } from '../utils/soulXP';
import { useTalentBonus, useRiftTalents } from '../contexts/useTalentBonus';
import { stageSkillsFor, type FichaSkills } from '../utils/soulProfile/ficha/stageSkillsFor';
import { fighterIdentity } from '../utils/fighterIdentity';
import { fxElementId, prefersReducedMotion, elementStrikeForm, pesadeloGolpe, specialLabel, foeSpecialLabel, familiaDoNomeInimigo } from '../utils/combatFx';
import { meleeImpactOf, chaveDaIdentidade } from '../utils/combate/golpeImpacto';
import { playAvisoPesadelo, playDefeat, playVictory } from '../utils/sounds';
import {
  EMPTY_TALLY,
  NIGHTMARE_INTRO_TITLE,
  nightmareFlavorShort,
  nightmareEndText,
  nightmareName,
  nightmareRewards,
  specialLanded,
  type NightmareRewards,
  type NightmareTally,
} from '../utils/nightmares';
import { NIGHTMARE_ELEMENT } from '../utils/nightmareElement';
import { shadowSource } from '../utils/nightmareShadows';
import popupArt from '../assets/brand/combate/popup-pesadelo-v3.webp';
import type { DungeonEnemy } from '../utils/dungeon';
import type { DreamRarity } from '../utils/restWindow';
import type { Language } from '../utils/i18n';
import { RewardLine } from './ui/RewardLine';
import { EntradaCombate } from './loading/EntradaCombate';
import { AoMontar } from './AoMontar';
import { nightmareIcon } from '../utils/nightmareElement';
import { RewardPreview } from './ui/RewardPreview';
import { bondXP } from '../utils/bond';
import '../styles/lazy/NightmareBattle.css';
import { tx } from '../utils/i18n';

export interface NightmareBattleProps {
  open: boolean;
  /** A onda pronta de `buildNightmareWave`. Vazia = não há o que enfrentar. */
  wave: DungeonEnemy[];
  /** Raridade da noite (`nightmaresFor().rarity`) — decide nome, texto e prêmio. */
  rarity: DreamRarity;
  /** Estágio do pet, para o sprite e o sorteio de skills (as stats vêm de `soul`). */
  petStage: string;
  /** Personagem de demo, quando houver (mesma prop do DungeonGame). */
  demoCharacterId?: string;
  /** Elemento dominante do Soulmon: a arte dos golpes dele. Sem ele, o neutro. */
  petElement?: string;
  /** As skills da ficha (o mesmo `skills` da Arena). Com elas, a escola decide o golpe e o selo leva o nome do especial (PR1b B2/N1); sem elas, o elemento. */
  skills?: FichaSkills;
  /** O estado do save que o level lê (`soulCombatant`): level e ramo do Soulmon. Sem ele, cai no estágio do pet. */
  soul?: SoulXPState;
  /** O ofício da ficha (`manifestacao.profissao`): o jeito dele vale aqui como na Masmorra (`jeitoParaPve`). */
  profissao?: string | null;
  language: Language;
  /** Venceu: as recompensas de `nightmareRewards(rarity, true)`. */
  onWin: (rewards: NightmareRewards) => void;
  /** Perdeu. **Não custa nada** — o callback existe só para marcar a noite. */
  onLose: () => void;
  onClose: () => void;
}

/* C1 (02/10/2026): o convite do pesadelo mostrava `dungeon-spirit.png` (bolha
   roxa com brilhos, uma bolinha roxa solta e franja clara). Agora é uma
   criatura que já existe no repo, com alfa limpo (binário, sem borda clara). */
/** O convite mostra o próprio pesadelo da noite (a sombra `dino-shadow-*`); sem onda, a sombra do degrau 2. */
const INTRO_FALLBACK = shadowSource(1, 0).src;

/** Convite e fim de luta (REGISTRO §88): a arte do Pesadelo é a moldura do cartão (dono, 01/12); a cena em cima, o texto na janela escura. */
const NIGHTMARE_ART_CARD: CSSProperties = {
  background: 'none', boxShadow: 'none', padding: 0, borderRadius: 0, overflow: 'visible', maxHeight: 'none',
  width: 'min(100%, 360px, calc(90vh * 742 / 1010))',
};

type Phase = 'intro' | 'fight' | 'won' | 'lost';


export function NightmareBattle({
  open, wave, rarity, petStage, demoCharacterId, petElement, skills, soul, profissao, language, onWin, onLose, onClose,
}: NightmareBattleProps) {
  const isPt = language === 'pt-BR';
  const lang = isPt ? 'pt' : 'en';
  const par = stageSkillsFor(skills, petStage);
  // O cenário do dia (3 cenários de pesadelo, sorteio determinístico pelo dia local; fallback: a Forja das Almas).
  const sceneBg = useMemo(() => nightmareScene().bg, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  /* O jogador do núcleo (PR4): `soulCombatant` do estado (level e ramo) e o jeito do OFÍCIO, o MESMO da
     Masmorra (`jeitoParaPve`). Antes o Pesadelo usava o `base.dmg` cru e ignorava o jeito: era uma divergência
     entre as duas telas, resolvida aqui — o Pesadelo aplica o jeito. Sem estado (testes), cai no estágio. */
  const estado = useMemo<SoulXPState>(() => soul ?? { evolutionStage: petStage }, [soul, petStage]);
  const ctxGs = useGameStateOptional()?.gameState; // só o companheiro invocado (PR 2) lê daqui
  const bonusTalento = useTalentBonus('nightmare'); // canal único de bônus (teto 5%), PR7; `tal-pve-05` soma só aqui (Tarefa B)
  const rift = useRiftTalents();
  const hx = useHexOverrides(); // 🔣 Hexsmith: o que os itens equipados reescrevem
  const ident = useMemo(() => hexIdentity(fighterIdentity(par, petElement), hx), [par, petElement, hx]);
  const jogador = useMemo<DungeonPlayerCfg>(() => ({
    tipo: typeOfStage(petStage), // D-110
    combatant: soulCombatant(estado, bonusTalento),
    family: hexFamily(dungeonFamily(par?.especial), hx),
    efeitoElemento: efeitoElementoPve(hexFamily(dungeonFamily(par?.especial), hx), ident.especial.elemento, hx),
    pesadelo: true,
    companheiro: companheiroDoEstado(ctxGs), // PR 2: sempre `null` com a flag desligada
    jeito: jeitoDaProfissao(profissao),
    startShield: rift.startShield,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [hx, estado, ctxGs, bonusTalento, rift.startShield, par?.especial?.escolaId, par?.especial?.familia, profissao, ident.especial.elemento]);
  const jogadorRef = useRef(jogador);
  jogadorRef.current = jogador;
  const hpMax = hpPoints(dungeonPlayerSide(jogador).combatant.hp);

  /* Trap + Escape + devolução de foco vêm do `RitualDialog` (SIS-06, canvas
     Rituais): o × 44 pelado é o primeiro focável, Escape fecha. */

  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [rewards, setRewards] = useState<NightmareRewards | null>(null);
  /** O placar da luta para a tela: especiais lançados e acertados (o veredito é só o HP). */
  const tallyRef = useRef<NightmareTally>({ ...EMPTY_TALLY });
  /** A SEMENTE da luta: a defesa automática, o anel e a esquiva (determinísticos dentro da noite). */
  const runSeedRef = useRef(newDefenseSeed());
  const [seedLuta, setSeedLuta] = useState(() => runSeedRef.current);
  /** Muda a cada inimigo: reinicia o relógio da cena. */
  const [fightKey, setFightKey] = useState(0);
  /** O que passa de um inimigo para o outro: HP (fração) e energia do pet. */
  const hpCarryRef = useRef(1);
  const energyCarryRef = useRef(0);
  const [hpFrac, setHpFrac] = useState(1);
  /** A confirmação de sair está aberta: a luta espera. */
  const [pausado, setPausado] = useState(false);
  const reduced = useRef(prefersReducedMotion());
  const idxRef = useRef(0);
  const waveRef = useRef(wave);
  waveRef.current = wave;

  const enemy = wave[idx];
  // A identidade de combate (dono único): o mesmo golpe básico/especial da Arena, do Torneio e do PvP.
  const petEl = fxElementId(ident.basico.elemento);
  // O elemento do pesadelo é o PRÓPRIO (`pesadelo`, exclusivo da mecânica); sem arte instalada cai no FX procedural.
  const enemyEl = fxElementId(NIGHTMARE_ELEMENT);
  const foeMax = enemy ? hpPoints(enemy.foe.combatant.hp) : 1;

  const novaSemente = () => {
    runSeedRef.current = newDefenseSeed();
    setSeedLuta(runSeedRef.current);
  };

  // A música "Stone Hall Nightmare" (streaming, via diretor) toca só enquanto o Pesadelo está aberto — convite e luta; fecha com fade.
  useEffect(() => (open ? entrarNaSuperficie('pesadelo') : undefined), [open]);

  // Reabrir com outra noite recomeça limpo (o modal fica montado no App).
  useEffect(() => {
    if (!open) return;
    setIdx(0);
    idxRef.current = 0;
    hpCarryRef.current = 1;
    energyCarryRef.current = 0;
    setHpFrac(1);
    setPhase('intro');
    setRewards(null);
    tallyRef.current = { ...EMPTY_TALLY };
    novaSemente();
    setFightKey(k => k + 1);
  }, [open, wave]);

  const win = () => {
    playVictory(); // PR18: vitória (era `playFeed`, o som de COMER — R-CAT: o evento decide)
    const got = nightmareRewards(rarity, true);
    setRewards(got);
    setPhase('won');
    onWin(got);
  };

  const lose = () => {
    // Sem som de degeneração de propósito: perder aqui não é uma perda. D-92: só o som NEUTRO de fim de luta.
    playDefeat();
    setHpFrac(0);
    setPhase('lost');
    onLose();
  };

  /* A luta é o núcleo v3 (`groupFightSteps` com 1 inimigo por vez; HP e energia passam de um para o outro) e
     o relógio da cena é o `useGroupBattle`. As regras de cada luta são as da Masmorra (`dungeonFight`): defesa
     perfeita = sem dano + contra-ataque do ofício, e o especial do pesadelo (do slot mega) pode ser esquivado. */
  const rodadaDoNucleo = useCallback((): GroupRound => {
    const e = waveRef.current[idxRef.current];
    const f = nightmareFight(jogadorRef.current, e.foe, dungeonFightSeed(runSeedRef.current, e.floor, e.slot), () => batteryRef.current?.cheersUsed() ?? 0, undefined, tipoDoInimigo(e.stage));
    return {
      player: f.player, foes: f.foes, seed: f.seed,
      startHp: hpCarryRef.current, startEnergy: energyCarryRef.current,
      hitScale: f.hitScale,
      options: f.options, // §413: a janela de abertura (o Pesadelo ainda não ataca)
      castScale: ({ who, ring, dodge }) => {
        // a regra de vitória: cada especial do Soulmon lançado e se o anel acertou ao menos parcialmente
        if (who === 0) tallyRef.current = { ...tallyRef.current, casts: tallyRef.current.casts + 1, landed: tallyRef.current.landed + (specialLanded(ring as RingGrade | null) ? 1 : 0) };
        return f.castScale({ who, ring, dodge });
      },
    };
  }, []);

  const cena = useCallback((): GroupScene => {
    const e = waveRef.current[idxRef.current];
    const p = jogadorRef.current;
    const foeEl = fxElementId(NIGHTMARE_ELEMENT);
    return {
      playerMaxHp: hpPoints(dungeonPlayerSide(p).combatant.hp),
      foeMaxHp: [hpPoints(e?.foe.combatant.hp ?? 1)],
      playerElement: sp => fxElementId(sp ? ident.especial.elemento : ident.basico.elemento),
      foeElement: () => foeEl,
      playerKind: sp => (sp ? ident.especial.forma : ident.basico.forma),
      playerImpact: sp => (sp ? ident.especial : ident.basico).impacto || meleeImpactOf({ element: sp ? ident.especial.elemento : ident.basico.elemento, key: chaveDaIdentidade(ident) }),
      foeImpact: () => pesadeloGolpe(idxRef.current).impacto,
      foeKind: () => pesadeloGolpe(idxRef.current).forma,
      labels: { blocked: tx('Defendeu!', 'Defended!'), ring: RING_TAG[lang], dodge: DODGE_TAG[lang] },
      personalTag: PERSONAL_TAG[lang][p.family],
      playerSpecialEscola: ident.especial.escola,
      playerSpecialElemento: ident.especial.elemento,
    };
  }, [ident, par, isPt, lang]);

  const aoFimDaLuta = useCallback((res: GroupResult) => {
    if (res.winner !== 'player') { lose(); return; } // derrota ou empate: não custa nada

    // C-1 (run `som-01`): morte de inimigo nao usa o som de conclusao.
    hpCarryRef.current = res.hpLeft;
    energyCarryRef.current = res.energyLeft;
    setHpFrac(res.hpLeft);
    const n = idxRef.current + 1;
    if (n >= waveRef.current.length) { win(); return; }
    idxRef.current = n;
    setIdx(n);
    setFightKey(k => k + 1); // a energia segue para o próximo
  // O relógio chama sempre a versão mais nova (`optsRef` do hook); `win`/`lose` só leem props e refs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rarity, onWin, onLose]);

  /** O loading do Pesadelo (dentro de `EntradaCombate`) cobre a cena depois do "Encarar": o relógio só anda quando ela saiu. */
  const [entrou, setEntrou] = useState(false);
  const { speed, cycle: cycleSpeed } = useBattleSpeed();
  const battle = useGroupBattle({
    running: open && phase === 'fight' && !!enemy && entrou,
    paused: pausado, reduced: reduced.current, runKey: fightKey, seed: seedLuta,
    round: rodadaDoNucleo, scene: cena, onEnd: aoFimDaLuta, torcida: true, speed,
  });
  const [abertura, setAbertura] = useState(true); // §413: "dá tempo de torcer" dura a janela de abertura (relógio da cena ÷ velocidade); só UI, o núcleo já atrasa o inimigo
  useEffect(() => {
    setAbertura(true); if (!(open && phase === 'fight') || pausado) return undefined;
    const id = setTimeout(() => setAbertura(false), (NIGHTMARE_OPENING_WINDOW_S * 1000) / Math.max(1, speed)); return () => clearTimeout(id);
  }, [fightKey, open, phase, pausado, speed]);
  const batteryRef = useRef<typeof battle | null>(null);
  batteryRef.current = battle;

  if (!open) return null;

  const petSprite = getSpriteForStage(petStage, demoCharacterId, 256);
  const petScale = usePetScale(petStage, petSprite);
  const title = nightmareName(rarity, language);
  const flavor = nightmareFlavorShort(rarity, language);

  const start = () => {
    if (wave.length === 0) return;
    playAvisoPesadelo(); // dono, 21/12/2026: o tropeço digital do trailer ao encarar (sai de um toque: D11)
    setIdx(0);
    idxRef.current = 0;
    hpCarryRef.current = 1;
    energyCarryRef.current = 0;
    setHpFrac(1);
    tallyRef.current = { ...EMPTY_TALLY };
    novaSemente();
    setFightKey(k => k + 1);
    setEntrou(false);
    setPhase('fight');
  };

  const goodMorning = tx('Bom dia!', 'Good morning!');

  /* A LUTA: a tela cheia (a mesma cena do Duelo e da Masmorra). */
  if (phase === 'fight' && enemy) {
    // Entre o começo da luta nova e o 1º passo do relógio, o estado do hook ainda é o do inimigo anterior: a cena pinta o novo cheio.
    const pronto = battle.stateKey === fightKey;
    const foeHpFrac = pronto ? (battle.foesHp[0] ?? 1) : 1;
    const meHpFrac = pronto ? battle.hp : hpFrac;
    // Os dois apoios da noite, sempre à vista: a torcida (guarda do Soulmon) e os especiais.
    const t = tallyRef.current;
    const cond = { cheer: pronto && battle.cheersUsed() >= 1, special: t.landed >= 1 };
    const chip = (ok: boolean, label: string, key: string) => (
      <span key={key} data-nightmare-objective={key} data-done={ok ? 'true' : 'false'} className="sm2-num"
        style={{ fontSize: 'var(--sm2-text-sm)', color: 'var(--sm2-viewport-ink)', textShadow: '0 1px 2px rgba(0,0,0,.8)', opacity: ok ? 1 : 0.8 }}>
        {ok ? '✓ ' : '○ '}{label}
      </span>
    );
    const objectives = (
      <span style={{ display: 'inline-flex', gap: 10 }} role="status">
        {abertura && chip(true, tx('Torça já!', 'Cheer now!'), 'opening')}
        {chip(cond.cheer, tx('Torcida', 'Cheer'), 'cheer')}
        {chip(cond.special, isPt ? `Especial ${t.landed}/${t.casts}` : `Special ${t.landed}/${t.casts}`, 'special')}
      </span>
    );
    const luta = (
      <TorcidaLayer
        onTap={battle.cheer}
        active={!pausado && battle.phase === 'idle'}
        isPt={isPt}
        style={{ ...BATTLE_LAYER_STYLE, zIndex: 220 }}
        mascot
        cheerRatio={pronto ? battle.meter / CHEER_TAPS_FULL : 0}
        swipeActive={battle.phase === 'dodge'}
        onSwipe={battle.swipe}
      >
        <BattleStage
          summon={summonsDoGrupo(battle.summon, jogador.companheiro)}
          specialLabel={specialLabel(isPt, par?.especial, hexFamily(dungeonFamily(par?.especial), hx))}
          foeSpecialLabel={(f) => foeSpecialLabel(isPt, f.element, f.name, familiaDoNomeInimigo(enemy?.foe.special))}
          isPt={isPt}
          scene={sceneBg}
          me={{
            key: 'me', sprite: petSprite, scale: petScale, stageIcon: petStage, name: tx('Seu Soulmon', 'Your Soulmon'), hp: Math.round(Math.max(0, meHpFrac) * hpMax), maxHp: hpMax,
            element: petEl, energy: (pronto ? battle.petEnergy : energyCarryRef.current) / ENERGY_TRIGGER,
            status: pronto ? battle.status.me : undefined,
            // o trecho da barra de especial que a torcida em andamento já encheu (só UI; o núcleo soma na descarga)
            cheerPending: pronto ? (battle.meter / CHEER_TAPS_FULL) * (CHEER.energyPerDischarge / ENERGY_TRIGGER) : 0,
          }}
          foes={[{
            key: idx, sprite: enemy.sprite, stage: enemy.stage, caminho: tipoDoInimigo(enemy.stage) ?? undefined, name: tx('Pesadelo', 'Nightmare'), hp: Math.round(Math.max(0, foeHpFrac) * foeMax), maxHp: foeMax,
            element: enemyEl, down: foeHpFrac <= 1e-9,
            // só quem tem especial (o slot mega) mostra a barra de energia
            energy: enemy.foe.special && pronto ? (battle.foeEnergy[0] ?? 0) / ENERGY_TRIGGER : undefined,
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
          fast={speed > 1}
          mechLabels={{
            strike: tx('Golpear', 'Strike'),
            dodgeLeft: tx('Esquivar para a esquerda', 'Dodge left'),
            dodgeRight: tx('Esquivar para a direita', 'Dodge right'),
          }}
          title={title}
          badge={objectives}
          closeLabel={tx('Sair do pesadelo', 'Leave the nightmare')}
          onClose={onClose}
          exitConfirm={{
            title: tx('Deixar o pesadelo? Nada se perde — ele só passa.', 'Leave the nightmare? Nothing is lost — it just passes.'),
            stay: tx('Continuar', 'Keep going'),
            leave: tx('Sair', 'Leave'),
          }}
          onPauseChange={setPausado}
        >
          <BattleSpeedButton speed={speed} onCycle={cycleSpeed} isPt={isPt} corner />
        </BattleStage>
      </TorcidaLayer>
    );
    return (
      <EntradaCombate tela="pesadelo" language={language} carregar={() => Promise.resolve()}>
        <AoMontar avisar={setEntrou} />
        {luta}
      </EntradaCombate>
    );
  }

  /* A criatura na cena da arte: o pet no fim da luta (a faísca na vitória, nunca sobre ele; na derrota ele está inteiro, JOGO-25). */
  const petNaCena = (extra: React.ReactNode) => (
    <div className="sm2-pesadelo-cena">
      {extra}
      <img src={petSprite} alt="" draggable={false} data-visor-pet style={{ width: 128, height: 128, objectFit: 'contain', imageRendering: 'pixelated', ...petScaleStyle(petScale) }} />
    </div>
  );
  const btn = (variant: 'primary' | 'outline'): CSSProperties => ({ ...sm2Button(variant), width: '100%', maxWidth: 220, alignSelf: 'center', flexShrink: 0 });

  return (
    <RitualDialog
      label={title}
      onClose={onClose}
      zIndex={210}
      maxWidth={360}
      closeLabel={tx('Fechar', 'Close')}
      closeSide="end"
      theme="dark"
      semMoldura
      style={NIGHTMARE_ART_CARD}
    >
      <div className="sm2-pesadelo-popup" data-nightmare-popup={phase}>
      <img className="sm2-pesadelo-arte" src={popupArt} alt="" draggable={false} />
      {/* ── Convite ─────────────────────────────────────────────────── */}
      {phase === 'intro' && (
        <>
          {wave.length > 0 && (
            <div className="sm2-pesadelo-cena">
              <div className="nm-glitch" data-nightmare-shadow aria-hidden="true">
                <img className="nm-glitch__img" data-visor-enemy src={wave[0]?.sprite ?? INTRO_FALLBACK} alt="" width={160} height={160} draggable={false} />
              </div>
            </div>
          )}
          <div className="sm2-pesadelo-texto">
          {wave.length > 0 && (
            <>
              <h2 style={{ margin: 0, fontFamily: 'var(--sm2-font-display)', fontWeight: 600, fontSize: 'var(--sm2-text-lg)', lineHeight: 'var(--sm2-leading-title)', color: 'var(--sm2-ink)' }}>{isPt ? NIGHTMARE_INTRO_TITLE.pt : NIGHTMARE_INTRO_TITLE.en}</h2>
              <p style={{ ...sm2Text, margin: 0, fontWeight: 600 }} data-nightmare-name>{title}</p>
              <p style={{ ...sm2Text, margin: 0 }} data-nightmare-flavor>{flavor}</p>
            </>
          )}

          {wave.length > 0 ? (
            <>
              <button type="button" onClick={start} style={btn('primary')}>
                {tx('Encarar o pesadelo', 'Face the nightmare')}
              </button>
            </>
          ) : (
            <>
              {/* Estado VAZIO: noite sem registro. Nada foi perdido. */}
              <p style={{ ...sm2Text, margin: 0 }}>
                {tx('A noite passou tranquila — nada apareceu para enfrentar. Está tudo certo.', 'The night went by quietly — nothing showed up to face. All is well.')}
              </p>
              <button type="button" onClick={onClose} style={btn('primary')}>{goodMorning}</button>
            </>
          )}
          </div>
        </>
      )}

      {/* ── Vitória: a faísca no lugar do pesadelo, nunca sobre o pet ── */}
      {phase === 'won' && rewards && (
        <div aria-live="polite" style={{ display: 'contents' }}>
          {petNaCena(<><VisorFx icon="✨" style={{ right: 8, top: 8 }} data-visor-fx="sparkle" /><VisorSparks /></>)}
          <div className="sm2-pesadelo-texto">
          <p style={phaseTitle}>{tx('Seu Soulmon cuidou da sua noite!', 'Your Soulmon looked after your night!')}</p>
          <p style={sm2Hint} data-nightmare-end="extinct">{nightmareEndText('extinct', language)}</p>
          <p style={{ ...sm2Text, margin: 0 }}>
            <RewardLine bits={rewards.bits} energy={rewards.energy} hearts={rewards.hearts} language={language} />
            {(rewards.essence ?? 0) > 0 && (
              <span data-nightmare-essence style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 8 }}>
                {nightmareIcon() && <img src={nightmareIcon()} alt="" aria-hidden="true" width={20} height={20} draggable={false} style={{ imageRendering: 'pixelated' }} />}
                <span className="sm2-num">+{rewards.essence}</span>
                <span className="sm2-sr-only">{tx('Essência de Pesadelo', 'Nightmare Essence')}</span>
              </span>
            )}
            {' '}<RewardPreview mode="after" language={language} items={[{ kind: 'xp', amount: bondXP({ kind: 'nightmareCleared' }) }]} />
          </p>
          <button type="button" onClick={onClose} style={btn('primary')}>{goodMorning}</button>
          </div>
        </div>
      )}

      {/* ── Derrota: só o título e o botão (dono, R6, 19/10/2026) — a frase "nada foi perdido" saiu; a REGRA (perder não custa nada) segue valendo ── */}
      {phase === 'lost' && (
        <div aria-live="polite" style={{ display: 'contents' }}>
          {petNaCena(null)}
          <div className="sm2-pesadelo-texto">
          <p style={phaseTitle} data-nightmare-end="faded">{nightmareEndText('faded', language)}</p>
          <button type="button" onClick={onClose} style={btn('primary')}>{goodMorning}</button>
          </div>
        </div>
      )}
      </div>
    </RitualDialog>
  );
}

export default NightmareBattle;
